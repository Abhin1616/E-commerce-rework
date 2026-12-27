import { test } from 'node:test';
import assert from 'node:assert/strict';
import { orderPrice } from '../utils/pricing.js';
import { pagination, escapeRegex } from '../utils/query.js';
import { reserveStock } from '../services/stock.js';
import Product from '../models/product.js';

// Stands in for the database: the same "only if enough is left" rule, held in memory.
function fakeStock(stock) {
    Product.findOneAndUpdate = async (filter, update) => {
        const wanted = filter.quantity.$gte;
        if (stock[filter._id] === undefined || stock[filter._id] < wanted) return null;
        stock[filter._id] += update.$inc.quantity;
        return { _id: filter._id, price: 100 };
    };
    Product.updateOne = async (filter, update) => { stock[filter._id] += update.$inc.quantity; };
    return stock;
}

test('price is worked out from the subtotal and payment method', () => {
    assert.equal(orderPrice(498, 'upi'), 538);
    assert.equal(orderPrice(499, 'upi'), 499);
    assert.equal(orderPrice(4000, 'cod'), 4010);
});

test('page size is capped', () => {
    assert.deepEqual(pagination({ page: '2', limit: '100000' }), { limit: 50, skip: 50 });
});

test('search text is not treated as a pattern', () => {
    assert.equal(escapeRegex('a+(b)'), 'a\\+\\(b\\)');
});

test('the last unit cannot be sold twice', async () => {
    const stock = fakeStock({ a: 1 });
    const order = [{ productId: 'a', quantity: 1 }];
    const results = await Promise.all([reserveStock(order), reserveStock(order)]);
    assert.equal(results.filter(Boolean).length, 1);
    assert.equal(stock.a, 0);
});

test('if one item is out of stock, nothing is taken', async () => {
    const stock = fakeStock({ a: 5, b: 0 });
    const result = await reserveStock([{ productId: 'a', quantity: 2 }, { productId: 'b', quantity: 1 }]);
    assert.equal(result, null);
    assert.equal(stock.a, 5);
});
