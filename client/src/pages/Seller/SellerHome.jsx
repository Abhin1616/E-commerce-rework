import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSeller } from '../../lib/useSeller';
import { money } from '../../lib/shop';
import PageState from '../../components/PageState';
import SalesChart from '../../components/SalesChart';

const RANGES = { daily: 'Last 30 days', monthly: 'Last 12 months' };

// The last 12 months, ending with this one, filled from the months that had sales.
function lastTwelveMonths(monthly) {
    const now = new Date();
    return Array.from({ length: 12 }, (_, i) => {
        const date = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1);
        const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        const found = monthly.find((m) => m.month === month);
        return { label: date.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' }), revenue: found?.revenue || 0, units: found?.units || 0 };
    });
}

export default function SellerHome() {
    const { data, error } = useSeller('/home/view-sales-statistics');
    const [measure, setMeasure] = useState('revenue');
    const [range, setRange] = useState('daily');
    if (!data) return <PageState error={error} />;

    const points = range === 'daily'
        ? data.daily.map((d) => ({ ...d, label: new Date(`${d.date}T00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) }))
        : lastTwelveMonths(data.monthly);
    const format = measure === 'revenue' ? money : (n) => `${n} sold`;
    const total = points.reduce((sum, p) => sum + p[measure], 0);
    // Only compared when there is something to compare with.
    const before = range === 'daily' ? data.previous[measure] : 0;
    const change = before ? Math.round(((total - before) / before) * 100) : null;
    const best = Math.max(...data.topProducts.map((p) => p.revenue), 1);

    const todo = [
        { label: 'Orders to pack', count: data.pending.toPack, to: '/shoppingApp/seller/view-orders?status=placed' },
        { label: 'Ready to ship', count: data.pending.toShip, to: '/shoppingApp/seller/view-orders?status=packed' },
        { label: 'On the way', count: data.pending.inTransit, to: '/shoppingApp/seller/view-orders?status=shipped' },
        { label: 'Low on stock', count: data.lowCount, to: '/shoppingApp/seller/products?show=low' },
    ];
    const totals = [['Revenue', money(data.revenue)], ['Orders', data.orders], ['Units sold', data.units], ['Average order', money(data.averageOrder)]];
    const chip = (active) => (active ? 'chip-on' : 'chip');

    return (
        <>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <h1 className="h-page">Dashboard</h1>
                <Link to="/shoppingApp/seller/add-product" className="btn-primary">Add product</Link>
            </div>

            {data.late > 0 && (
                <Link to="/shoppingApp/seller/view-orders?late=1" className="mb-3 block rounded-2xl bg-red-50 px-5 py-4 text-sm font-medium text-red-800 hover:underline">
                    {data.late === 1 ? '1 order has' : `${data.late} orders have`} waited more than 2 days to ship.
                </Link>
            )}

            <ul className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                {todo.map(({ label, count, to }) => (
                    <li key={label}>
                        <Link to={to} className={`block rounded-3xl p-5 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-espresso/10 ${count ? 'bg-sand' : 'bg-white'}`}>
                            <p className="font-display text-4xl font-light">{count}</p>
                            <p className="mt-1 text-sm font-medium">{label}</p>
                        </Link>
                    </li>
                ))}
            </ul>

            <dl className="mt-3 grid grid-cols-2 gap-y-6 rounded-3xl bg-espresso p-6 text-cream xl:grid-cols-4">
                {totals.map(([label, value]) => (
                    <div key={label}><dt className="text-sm text-cream/60">{label}</dt><dd className="mt-1 font-display text-3xl font-light">{value}</dd></div>
                ))}
            </dl>

            <section className="panel mt-3">
                <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className="text-sm text-muted">{measure === 'revenue' ? 'Revenue' : 'Units sold'}, {RANGES[range].toLowerCase()}</p>
                        <p className="font-display text-3xl font-light">{measure === 'revenue' ? money(total) : total}</p>
                        {change !== null && <p className={`text-sm ${change < 0 ? 'text-red-700' : 'text-green-800'}`}>{change === 0 ? 'Same as' : `${Math.abs(change)}% ${change > 0 ? 'more' : 'less'} than`} the 30 days before</p>}
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {[['revenue', 'Revenue'], ['units', 'Units']].map(([id, label]) => <button key={id} aria-pressed={measure === id} onClick={() => setMeasure(id)} className={chip(measure === id)}>{label}</button>)}
                        <select aria-label="Time range" value={range} onChange={(e) => setRange(e.target.value)} className="field !w-auto !rounded-full !py-2">
                            {Object.entries(RANGES).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                        </select>
                    </div>
                </div>
                <SalesChart labels={points.map((p) => p.label)} values={points.map((p) => p[measure])} format={format} />
            </section>

            <div className="mt-3 grid grid-cols-1 items-start gap-3 xl:grid-cols-2">
                <section className="panel">
                    <h2 className="h-section mb-4">Top products</h2>
                    {!data.topProducts.length && <p className="text-sm text-muted">Your best sellers appear here after your first order.</p>}
                    <ul className="space-y-4">
                        {data.topProducts.map((p) => (
                            <li key={p._id}>
                                <Link to={`/shoppingApp/seller/view-product/${p._id}`} className="flex items-center gap-3 text-sm">
                                    <img src={p.image} alt="" className="h-12 w-12 shrink-0 rounded-xl bg-tile object-contain p-1" />
                                    <span className="min-w-0 flex-1">
                                        <span className="flex justify-between gap-3"><span className="truncate font-medium">{p.name}</span><span className="font-semibold">{money(p.revenue)}</span></span>
                                        <span className="mt-1.5 block h-1.5 rounded-full bg-tile"><span className="block h-full rounded-full bg-caramel" style={{ width: `${(p.revenue / best) * 100}%` }} /></span>
                                        <span className="mt-1 block text-xs text-muted">{p.units} sold</span>
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>
                <section className="panel">
                    <h2 className="h-section mb-4">Restock soon</h2>
                    {!data.restock.length && <p className="text-sm text-muted">Nothing is running low.</p>}
                    <ul className="divide-y divide-line">
                        {data.restock.map((p) => (
                            <li key={p._id}>
                                <Link to={`/shoppingApp/seller/view-product/${p._id}`} className="flex items-center gap-3 py-3 text-sm">
                                    <img src={p.image} alt="" className="h-12 w-12 shrink-0 rounded-xl bg-tile object-contain p-1" />
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate font-medium">{p.name}</span>
                                        {p.sold > 0 && <span className="text-xs text-muted">{p.sold} sold in 30 days</span>}
                                    </span>
                                    <span className="text-right">
                                        <span className="block font-semibold text-red-700">{p.quantity ? `${p.quantity} left` : 'Sold out'}</span>
                                        {p.quantity > 0 && p.daysLeft !== null && <span className="text-xs text-muted">{p.daysLeft < 1 ? 'under a day' : `about ${p.daysLeft} ${p.daysLeft === 1 ? 'day' : 'days'}`} at this rate</span>}
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>
            </div>
        </>
    );
}
