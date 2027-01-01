import Order from '../models/order.js';
import { sellerProductIds } from './orders.js';

const DAY = 24 * 60 * 60 * 1000;
// Below this many shipped items the number says too little to show to a buyer.
export const MIN_SHIPPED = 5;

export function median(numbers) {
    const sorted = [...numbers].sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

// How many days this seller usually takes to ship, from their latest 50 shipped items.
export async function dispatchDays(sellerId) {
    const ids = await sellerProductIds(sellerId);
    const times = await Order.aggregate([
        { $match: { 'products.product': { $in: ids } } },
        { $unwind: '$products' },
        { $match: { 'products.product': { $in: ids }, 'products.shippedAt': { $ne: null } } },
        { $sort: { 'products.shippedAt': -1 } },
        { $limit: 50 },
        { $project: { took: { $subtract: ['$products.shippedAt', '$createdAt'] } } },
    ]);
    if (times.length < MIN_SHIPPED) return null;
    return Math.max(1, Math.ceil(median(times.map((t) => t.took)) / DAY));
}
