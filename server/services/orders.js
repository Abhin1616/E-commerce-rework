import Order from '../models/order.js';
import Product from '../models/product.js';
import { releaseStock } from './stock.js';

// Each item in an order moves through these stages, one at a time.
export const NEXT_STATUS = { placed: 'packed', packed: 'shipped', shipped: 'delivered' };
export const ORDER_STATUSES = ['placed', 'packed', 'shipped', 'delivered', 'cancelled'];

// Orders made before statuses existed have no value stored, and count as "placed".
const stored = (status) => (status === 'placed' ? { $in: ['placed', null] } : status);

export const sellerProductIds = (sellerId) => Product.find({ seller: sellerId }).distinct('_id');

export const itemFilter = (productIds, status) => ({
    products: { $elemMatch: { product: { $in: productIds }, ...(status && { status: stored(status) }) } },
});

// Moves this seller's items to the next stage. The check and the change are one database
// operation, so a buyer cancelling at the same moment cannot be overwritten.
export async function advanceOrder(orderId, sellerId, to) {
    const from = Object.keys(NEXT_STATUS).find((status) => NEXT_STATUS[status] === to);
    const ids = await sellerProductIds(sellerId);
    const result = await Order.updateOne(
        { _id: orderId, ...itemFilter(ids, from) },
        { $set: { 'products.$[item].status': to, [`products.$[item].${to}At`]: new Date() } },
        { arrayFilters: [{ 'item.product': { $in: ids }, 'item.status': stored(from) }] },
    );
    return result.modifiedCount > 0;
}

const OPEN = ['placed', 'packed', null];
export const CANCEL_REASONS = ['out_of_stock', 'damaged', 'cannot_deliver'];

const restock = (items) => releaseStock(items.map(({ product, quantity }) => ({ product: { _id: product }, quantity })));

// A buyer can cancel until something has been shipped. What was still open goes back on sale.
// Items a seller already cancelled are left as they are.
export async function cancelOrder(orderId, customerId) {
    const before = await Order.findOneAndUpdate(
        { _id: orderId, customer: customerId, 'products.status': { $nin: ['shipped', 'delivered'] }, products: { $elemMatch: { status: { $in: OPEN } } } },
        { $set: { 'products.$[item].status': 'cancelled', 'products.$[item].cancelledAt': new Date() } },
        { arrayFilters: [{ 'item.status': { $in: OPEN } }] },
    ).lean();
    if (!before) return false;
    await restock(before.products.filter((item) => OPEN.includes(item.status ?? null)));
    return true;
}

// A seller can cancel their own unshipped items, and has to say why.
export async function cancelBySeller(orderId, sellerId, reason) {
    const ids = await sellerProductIds(sellerId);
    const before = await Order.findOneAndUpdate(
        { _id: orderId, products: { $elemMatch: { product: { $in: ids }, status: { $in: OPEN } } } },
        { $set: { 'products.$[item].status': 'cancelled', 'products.$[item].cancelledAt': new Date(), 'products.$[item].cancelReason': reason } },
        { arrayFilters: [{ 'item.product': { $in: ids }, 'item.status': { $in: OPEN } }] },
    ).lean();
    if (!before) return false;
    // Missing or damaged units are not on the shelf, so they must not be sold again.
    if (reason === 'cannot_deliver') {
        const mine = new Set(ids.map(String));
        await restock(before.products.filter((item) => mine.has(String(item.product)) && OPEN.includes(item.status ?? null)));
    }
    return true;
}

// Orders still not shipped two days after they were placed.
export const LATE_AFTER = 48 * 60 * 60 * 1000;
export const lateFilter = (productIds, now = Date.now()) => ({
    createdAt: { $lt: new Date(now - LATE_AFTER) },
    products: { $elemMatch: { product: { $in: productIds }, status: { $in: OPEN } } },
});
