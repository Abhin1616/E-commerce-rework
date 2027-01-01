// The promises the shop makes when things go wrong or happen at once. Needs a real database:
//   TEST_MONGODB_URL=mongodb://127.0.0.1:27017/cart16_trust_test npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { daysLeft } from '../services/stockForecast.js';

const DAY = 86400000;

test('days of stock left', () => {
    const now = Date.now();
    assert.equal(daysLeft({ quantity: 10, sold: 2, listedAt: now - 90 * DAY, now }), null, 'too few sales to say');
    assert.equal(daysLeft({ quantity: 10, sold: 60, listedAt: now - 90 * DAY, now }), 5);
    assert.equal(daysLeft({ quantity: 10, sold: 7, listedAt: now - DAY, now }), 10, 'a new listing counts as at least a week');
});

const url = process.env.TEST_MONGODB_URL && process.env.TEST_MONGODB_URL.replace(/_test(\?|$)/, '_trust_test$1');

test('no overselling, no double orders, honest cancellations', { skip: !url && 'TEST_MONGODB_URL not set' }, async (t) => {
    const { default: mongoose } = await import('mongoose');
    process.env.MONGODB_URL = url;
    process.env.SECRET ||= 'test-secret';
    const { default: app } = await import('../app.js');
    await mongoose.connect(url);
    assert.ok(mongoose.connection.name.endsWith('_test'), 'refusing to empty a database not ending in _test');
    await mongoose.connection.dropDatabase();
    for (const model of Object.values(mongoose.models)) await model.createIndexes();
    const server = app.listen(0);
    t.after(async () => { server.close(); await mongoose.disconnect(); });

    const base = `http://127.0.0.1:${server.address().port}/shoppingApp`;
    const call = async (method, path, body, token) => {
        const res = await fetch(base + path, {
            method,
            headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
            body: body && JSON.stringify(body),
        });
        return { status: res.status, data: await res.json() };
    };

    const password = 'Test@1234';
    const address = { street: 'MG Road', district: 'Ernakulam', state: 'Kerala', pincode: 682016 };
    await call('POST', '/seller/register', { name: 'S', username: 'seller1', email: 's@x.com', password, phone: 9000000002, businessName: 'Shop', gender: 'others', address });
    await call('POST', '/customer/register', { name: 'C', username: 'buyer1', email: 'c@x.com', password, phone: 9000000001, gender: 'others' });
    const seller = (await call('POST', '/seller/login', { identifier: 'seller1', password })).data.token;
    const buyer = (await call('POST', '/customer/login', { identifier: 'buyer1', password })).data.token;

    const { default: Seller } = await import('../models/seller.js');
    const { default: Customer } = await import('../models/customer.js');
    const { default: Address } = await import('../models/address.js');
    const { default: Product } = await import('../models/product.js');
    const { default: Order } = await import('../models/order.js');
    const sellerId = (await Seller.findOne())._id;
    const make = (productName, quantity) => Product.create({ seller: sellerId, productName, description: 'x', price: 300, quantity, category: 'Kitchen' });
    const saved = await Address.create({ ...address, addressType: 'home', buildingName: 'A', phone: 9000000001 });
    await Customer.updateOne({}, { $push: { address: saved._id } });
    const buy = (product, requestId) => call('POST', '/customer/home/products/order', { productId: String(product._id), requestId, paymentMethod: 'cod', address: { _id: String(saved._id) } }, buyer);
    const stock = async (product) => (await Product.findById(product._id)).quantity;

    // 25 purchases at the same moment, 5 units.
    const rare = await make('Rare', 5);
    const rush = await Promise.all(Array.from({ length: 25 }, () => buy(rare)));
    assert.equal(rush.filter((r) => r.status === 200).length, 5);
    assert.equal(await stock(rare), 0);
    assert.equal(await Order.countDocuments({ 'products.product': rare._id }), 5);

    // The same request 10 times at once, as a double click or a retry would send it.
    const mug = await make('Mug', 50);
    const id = crypto.randomUUID();
    const repeats = await Promise.all(Array.from({ length: 10 }, () => buy(mug, id)));
    assert.ok(repeats.every((r) => r.status === 200 || r.status === 409));
    assert.equal((await buy(mug, id)).status, 200, 'a later retry is told the order was placed');
    assert.equal(await Order.countDocuments({ 'products.product': mug._id }), 1);
    assert.equal(await stock(mug), 49);

    // A failed attempt does not use up the request id.
    const empty = await make('Empty', 0);
    const again = crypto.randomUUID();
    assert.equal((await buy(empty, again)).status, 400);
    await Product.updateOne({ _id: empty._id }, { quantity: 1 });
    assert.equal((await buy(empty, again)).status, 200);

    // Seller cancellations: stock returns only if the item is still on the shelf.
    const cancel = (order, reason) => call('POST', `/seller/home/view-orders/${order}/cancel`, { reason }, seller);
    const newOrder = async (product) => { assert.equal((await buy(product)).status, 200); return String((await Order.findOne({ 'products.product': product._id }).sort({ createdAt: -1 }))._id); };
    const bowl = await make('Bowl', 10);
    const first = await newOrder(bowl);
    assert.equal((await cancel(first, 'because')).status, 400);
    assert.equal((await cancel(first, 'damaged')).status, 200);
    assert.equal(await stock(bowl), 9, 'a damaged unit is not sold again');
    assert.equal((await cancel(first, 'damaged')).status, 409);
    const second = await newOrder(bowl);
    assert.equal((await cancel(second, 'cannot_deliver')).status, 200);
    assert.equal(await stock(bowl), 9, 'an undelivered unit goes back');

    // Buyer and seller cancelling at once must restock exactly once.
    const third = await newOrder(bowl);
    const both = await Promise.all([cancel(third, 'cannot_deliver'), call('POST', `/customer/home/products/order-history/${third}/cancel`, null, buyer)]);
    assert.deepEqual(both.map((r) => r.status).sort(), [200, 409]);
    assert.equal(await stock(bowl), 9);

    // Late orders and dispatch time.
    await Order.collection.updateMany({ 'products.product': rare._id }, { $set: { createdAt: new Date(Date.now() - 3 * DAY) } });
    const late = (await call('GET', '/seller/home/view-orders?late=1', null, seller)).data;
    assert.deepEqual([late.late, late.total], [5, 5]);
    const view = () => call('GET', `/customer/home/products/${rare._id}`);
    assert.equal((await view()).data.dispatchDays, null, 'hidden until 5 items have shipped');
    for (const order of late.sellerOrders) {
        for (const status of ['packed', 'shipped']) assert.equal((await call('PATCH', `/seller/home/view-orders/${order._id}/status`, { status }, seller)).status, 200);
    }
    assert.equal((await view()).data.dispatchDays, 4);

    const stats = (await call('GET', '/seller/home/view-sales-statistics', null, seller)).data;
    assert.equal(stats.late, 0);
    assert.equal(stats.restock[0].daysLeft, 0, 'the sold out, fast seller comes first');
});
