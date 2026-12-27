import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSeller } from '../../lib/useSeller';
import { money } from '../../lib/shop';
import PageState from '../../components/PageState';
import SalesChart from '../../components/SalesChart';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function SellerHome() {
    const { data, error } = useSeller('/home/view-sales-statistics');
    const [measure, setMeasure] = useState('sales');
    const [year, setYear] = useState(String(new Date().getFullYear()));
    if (!data) return <PageState error={error} />;

    const sales = measure === 'sales';
    const monthly = sales ? data.salesPerMonth : data.productsPerMonth;
    const values = MONTHS.map((_, i) => monthly[`${i + 1}-${year}`] || 0);
    const years = [...new Set([...Object.keys(data.salesPerYear), String(new Date().getFullYear())])].sort();
    const format = sales ? money : (n) => `${n} sold`;

    return (
        <>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <h1 className="h-page">Dashboard</h1>
                <Link to="/shoppingApp/seller/add-product" className="btn-primary">Add product</Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl bg-espresso p-7 text-cream"><p className="text-sm text-cream/60">Total earnings</p><p className="mt-2 font-display text-5xl font-light">{money(data.totalSales)}</p></div>
                <div className="rounded-3xl bg-sand p-7"><p className="text-sm">Products sold</p><p className="mt-2 font-display text-5xl font-light">{data.totalProductsSold}</p></div>
            </div>
            <section className="panel mt-4">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex gap-2">
                        {[['sales', 'Earnings'], ['units', 'Units sold']].map(([id, label]) => (
                            <button key={id} aria-pressed={measure === id} onClick={() => setMeasure(id)} className={measure === id ? 'chip-on' : 'chip'}>{label}</button>
                        ))}
                    </div>
                    <label className="flex items-center gap-2 text-sm">Year
                        <select value={year} onChange={(e) => setYear(e.target.value)} className="field !w-auto !rounded-full !py-2">{years.map((y) => <option key={y}>{y}</option>)}</select>
                    </label>
                </div>
                <SalesChart labels={MONTHS} values={values} format={format} />
                {!data.totalProductsSold && <p className="mt-4 text-sm text-muted">No sales yet. They appear here after your first order.</p>}
            </section>
        </>
    );
}
