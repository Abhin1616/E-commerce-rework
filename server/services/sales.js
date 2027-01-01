import mongoose from 'mongoose';
import Order from '../models/order.js';
import Product from '../models/product.js';
import { lateFilter, sellerProductIds } from './orders.js';
import { daysLeft } from './stockForecast.js';

export const LOW_STOCK = 5;
const RUNNING_OUT_DAYS = 14;
const DAY = 24 * 60 * 60 * 1000;
// Days and months are counted in Indian time, whatever timezone the server is in.
const TIMEZONE = 'Asia/Kolkata';
const dayKey = (date) => new Intl.DateTimeFormat('en-CA', { timeZone: TIMEZONE }).format(date);

// The dashboard numbers. MongoDB does the adding up, so the server never loads every order.
export async function salesSummary(sellerId, now = new Date()) {
    const ids = await sellerProductIds(sellerId);
    const sold = { $match: { status: { $ne: 'cancelled' } } };
    const sum = { revenue: { $sum: '$total' }, units: { $sum: '$quantity' } };
    const by = (format) => [sold, { $group: { _id: { $dateToString: { format, date: '$createdAt', timezone: TIMEZONE } }, ...sum } }, { $sort: { _id: 1 } }];

    const [[facets], products, late] = await Promise.all([
        Order.aggregate([
            { $match: { 'products.product': { $in: ids } } },
            { $unwind: '$products' },
            { $match: { 'products.product': { $in: ids } } },
            {
                $project: {
                    createdAt: 1, product: '$products.product', quantity: '$products.quantity', total: '$products.total',
                    status: { $ifNull: ['$products.status', 'placed'] },
                },
            },
            {
                $facet: {
                    totals: [sold, { $group: { _id: null, ...sum, orders: { $addToSet: '$_id' } } }, { $project: { revenue: 1, units: 1, orders: { $size: '$orders' } } }],
                    pending: [{ $group: { _id: { status: '$status', order: '$_id' } } }, { $group: { _id: '$_id.status', count: { $sum: 1 } } }],
                    daily: by('%Y-%m-%d'),
                    monthly: by('%Y-%m'),
                    recent: [sold, { $match: { createdAt: { $gte: new Date(now.getTime() - 30 * DAY) } } }, { $group: { _id: '$product', ...sum } }],
                    top: [sold, { $group: { _id: '$product', ...sum } }, { $sort: { revenue: -1, _id: 1 } }, { $limit: 5 }],
                },
            },
        ]),
        Product.find({ seller: new mongoose.Types.ObjectId(String(sellerId)) }).select('productName quantity image isAvailable').lean(),
        Order.countDocuments(lateFilter(ids, now.getTime())),
    ]);

    const { revenue = 0, units = 0, orders = 0 } = facets.totals[0] || {};
    const waiting = Object.fromEntries(facets.pending.map(({ _id, count }) => [_id, count]));
    const days = new Map(facets.daily.map((day) => [day._id, day]));
    const names = new Map((await Product.find({ _id: { $in: facets.top.map((p) => p._id) } }).select('productName image').lean()).map((p) => [String(p._id), p]));

    const soldLately = new Map(facets.recent.map((p) => [String(p._id), p.units]));
    const restock = products
        .filter((p) => p.isAvailable)
        .map((p) => {
            const sold = soldLately.get(String(p._id)) || 0;
            return { _id: p._id, name: p.productName, quantity: p.quantity, image: p.image?.[0]?.url, sold, daysLeft: daysLeft({ quantity: p.quantity, sold, listedAt: p._id.getTimestamp().getTime(), now: now.getTime() }) };
        })
        .filter((p) => p.quantity <= LOW_STOCK || (p.daysLeft !== null && p.daysLeft <= RUNNING_OUT_DAYS))
        // Soonest to run out first. Products with no forecast follow, lowest stock first.
        .sort((a, b) => (a.quantity && (a.daysLeft ?? Infinity)) - (b.quantity && (b.daysLeft ?? Infinity)) || a.quantity - b.quantity)
        .slice(0, 6);
    // The 30 days before the ones on the chart, to compare against.
    const chartStart = dayKey(new Date(now.getTime() - 29 * DAY));
    const previousStart = dayKey(new Date(now.getTime() - 59 * DAY));
    const previous = facets.daily.filter((d) => d._id >= previousStart && d._id < chartStart)
        .reduce((total, d) => ({ revenue: total.revenue + d.revenue, units: total.units + d.units }), { revenue: 0, units: 0 });

    return {
        revenue,
        units,
        orders,
        averageOrder: orders ? Math.round(revenue / orders) : 0,
        pending: { toPack: waiting.placed || 0, toShip: waiting.packed || 0, inTransit: waiting.shipped || 0 },
        // Every one of the last 30 days, including days with no sales.
        daily: Array.from({ length: 30 }, (_, i) => {
            const date = dayKey(new Date(now.getTime() - (29 - i) * DAY));
            return { date, revenue: days.get(date)?.revenue || 0, units: days.get(date)?.units || 0 };
        }),
        monthly: facets.monthly.map(({ _id, ...rest }) => ({ month: _id, ...rest })),
        topProducts: facets.top.map((p) => ({ ...p, name: names.get(String(p._id))?.productName, image: names.get(String(p._id))?.image?.[0]?.url })),
        previous,
        late,
        lowCount: products.filter((p) => p.quantity > 0 && p.quantity <= LOW_STOCK).length,
        restock,
    };
}
