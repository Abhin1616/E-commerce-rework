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

// A buyer can cancel until something has been shipped. The stock goes back on sale.
export async function cancelOrder(orderId, customerId) {
    const order = await Order.findOneAndUpdate(
        { _id: orderId, customer: customerId, 'products.status': { $nin: ['shipped', 'delivered', 'cancelled'] } },
        { $set: { 'products.$[].status': 'cancelled', 'products.$[].cancelledAt': new Date() } },
    ).lean();
    if (!order) return false;
    await releaseStock(order.products.map(({ product, quantity }) => ({ product: { _id: product }, quantity })));
    return true;
}
