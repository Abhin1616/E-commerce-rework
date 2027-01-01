// End to end against a real database. Skipped unless TEST_MONGODB_URL is set, for example:
//   TEST_MONGODB_URL=mongodb://127.0.0.1:27017/cart16_test npm test
// The database is emptied first, so its name must end in _test.
import test from 'node:test';
import assert from 'node:assert/strict';

const url = process.env.TEST_MONGODB_URL;

test('an order from checkout to delivery, and a cancelled one', { skip: !url && 'TEST_MONGODB_URL not set' }, async (t) => {
    const { default: mongoose } = await import('mongoose');
    process.env.MONGODB_URL = url;
    process.env.SECRET ||= 'test-secret';
    const { default: app } = await import('../app.js');
    await mongoose.connect(url);
    assert.ok(mongoose.connection.name.endsWith('_test'), 'refusing to empty a database not ending in _test');
    await mongoose.connection.dropDatabase();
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
    const product = await Product.create({ seller: (await Seller.findOne())._id, productName: 'Mug', description: 'A mug', price: 300, quantity: 6, category: 'Kitchen' });
    const saved = await Address.create({ ...address, addressType: 'home', buildingName: 'A', phone: 9000000001 });
    await Customer.updateOne({}, { $push: { address: saved._id } });

    const buy = () => call('POST', '/customer/home/products/order', { productId: String(product._id), paymentMethod: 'cod', address: { _id: String(saved._id) } }, buyer);
    const stock = async () => (await Product.findById(product._id)).quantity;
    const orders = async (status = '') => (await call('GET', `/seller/home/view-orders${status && `?status=${status}`}`, null, seller)).data;

    assert.equal((await buy()).status, 200);
    const first = (await orders('placed')).sellerOrders[0]._id;
    const move = (id, status) => call('PATCH', `/seller/home/view-orders/${id}/status`, { status }, seller);

    assert.equal((await move(first, 'delivered')).status, 409, 'stages cannot be skipped');
    for (const status of ['packed', 'shipped']) assert.equal((await move(first, status)).status, 200);
    const cancel = (id) => call('POST', `/customer/home/products/order-history/${id}/cancel`, null, buyer);
    assert.equal((await cancel(first)).status, 409, 'a shipped order cannot be cancelled');
    assert.equal((await move(first, 'delivered')).status, 200);

    assert.equal((await buy()).status, 200);
    assert.equal(await stock(), 4);
    const second = (await orders('placed')).sellerOrders[0]._id;
    assert.equal((await cancel(second)).status, 200);
    assert.equal(await stock(), 5, 'cancelling puts the stock back');
    assert.equal((await cancel(second)).status, 409, 'and only once');
    assert.equal(await stock(), 5);
    assert.equal((await move(second, 'packed')).status, 409);

    const stats = (await call('GET', '/seller/home/view-sales-statistics', null, seller)).data;
    assert.deepEqual([stats.revenue, stats.units, stats.orders, stats.averageOrder], [300, 1, 1, 300], 'cancelled orders are not sales');
    assert.equal(stats.daily.length, 30);
    assert.equal(stats.daily.at(-1).revenue, 300);
    assert.equal(stats.topProducts[0].name, 'Mug');
    assert.equal(stats.lowStock[0].quantity, 5);
    assert.deepEqual([(await orders()).counts.delivered, (await orders()).counts.cancelled], [1, 1]);

    const quick = (body, token = seller) => call('PATCH', `/seller/home/products/${product._id}/quick`, body, token);
    assert.equal((await quick({ quantity: 20 })).data.product.quantity, 20);
    assert.equal((await quick({ price: -1 })).status, 400);
    assert.equal((await quick({ quantity: 1 }, buyer)).status, 401);
});
