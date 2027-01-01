import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { enqueueSnackbar } from 'notistack';
import { useSeller } from '../../lib/useSeller';
import { sellerApi } from '../../lib/api';
import { money } from '../../lib/shop';
import PageState from '../../components/PageState';
import Switch from '../../components/Switch';
import NumberCell from '../../components/NumberCell';

const FILTERS = {
    all: ['All', () => true],
    live: ['Listed', (p) => p.isAvailable],
    hidden: ['Hidden', (p) => !p.isAvailable],
    low: ['Low stock', (p) => p.quantity > 0 && p.quantity <= 5],
    out: ['Sold out', (p) => p.quantity < 1],
};

export default function SellerViewAddedProducts() {
    const { data, error, fail, setData } = useSeller('/home/products');
    const [text, setText] = useState('');
    const [limit, setLimit] = useState(25);
    const [params, setParams] = useSearchParams();
    if (!data) return <PageState error={error} />;

    const show = FILTERS[params.get('show')] ? params.get('show') : 'all';
    const matches = data.filter((p) => FILTERS[show][1](p) && p.productName.toLowerCase().includes(text.trim().toLowerCase()));
    const save = async (id, change) => {
        try {
            const res = await sellerApi.patch(`/home/products/${id}/quick`, change);
            setData(data.map((p) => (p._id === id ? res.data.product : p)));
            enqueueSnackbar(res.data.message, { variant: 'success' });
        } catch (err) {
            fail(err);
            throw err;
        }
    };
    const toggle = async (id) => {
        try {
            const res = await sellerApi.patch(`/home/products/${id}/toggle-availability`);
            setData(data.map((p) => (p._id === id ? res.data.product : p)));
            enqueueSnackbar(res.data.message, { variant: 'success' });
        } catch (err) {
            fail(err);
        }
    };

    return (
        <>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <h1 className="h-page">Products</h1>
                <input type="search" aria-label="Search your products" placeholder="Search your products" value={text} onChange={(e) => { setText(e.target.value); setLimit(25); }} className="field max-w-xs !rounded-full" />
            </div>
            <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto">
                {Object.entries(FILTERS).map(([id, [label, test]]) => (
                    <button key={id} aria-pressed={show === id} onClick={() => { setParams(id === 'all' ? {} : { show: id }); setLimit(25); }} className={`shrink-0 ${show === id ? 'chip-on' : 'chip'}`}>{label} ({data.filter(test).length})</button>
                ))}
            </div>
            <div className="panel !py-2">
                {!matches.length && <p className="py-6 text-center text-sm text-muted">{data.length ? 'No products match.' : 'You have not added a product yet.'}</p>}
                <ul className="divide-y divide-line">
                    {matches.slice(0, limit).map((p) => (
                        <li key={p._id} className="flex flex-wrap items-center gap-4 py-4 text-sm">
                            <img src={p.image?.[0]?.url} alt="" loading="lazy" className="h-16 w-16 rounded-2xl bg-tile object-contain p-1" />
                            <div className="min-w-[10rem] flex-1">
                                <Link className="font-semibold hover:underline" to={`/shoppingApp/seller/view-product/${p._id}`}>{p.productName}</Link>
                                <p className="text-muted">{p.category}</p>
                            </div>
                            <NumberCell label="Price (₹)" value={p.price} min={1} onSave={(price) => save(p._id, { price })} />
                            <NumberCell label="Stock" value={p.quantity} min={0} warn={p.quantity <= 5} onSave={(quantity) => save(p._id, { quantity })} />
                            <Switch checked={p.isAvailable} onChange={() => toggle(p._id)} label={`Show ${p.productName} in the shop`} />
                        </li>
                    ))}
                </ul>
            </div>
            {matches.length > limit && <div className="mt-6 text-center"><button className="btn-line" onClick={() => setLimit((n) => n + 25)}>Show more</button></div>}
        </>
    );
}
