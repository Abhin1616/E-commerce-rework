import { useState } from 'react';
import { Link } from 'react-router-dom';
import { enqueueSnackbar } from 'notistack';
import { useSeller } from '../../lib/useSeller';
import { sellerApi } from '../../lib/api';
import { money } from '../../lib/shop';
import PageState from '../../components/PageState';
import Switch from '../../components/Switch';

export default function SellerViewAddedProducts() {
    const { data, error, fail, setData } = useSeller('/home/products');
    const [text, setText] = useState('');
    const [limit, setLimit] = useState(25);
    if (!data) return <PageState error={error} />;

    const matches = data.filter((p) => p.productName.toLowerCase().includes(text.trim().toLowerCase()));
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
            <div className="panel !py-2">
                {!matches.length && <p className="py-6 text-center text-sm text-muted">{data.length ? 'No product has that name.' : 'You have not added a product yet.'}</p>}
                <ul className="divide-y divide-line">
                    {matches.slice(0, limit).map((p) => (
                        <li key={p._id} className="flex flex-wrap items-center gap-4 py-4 text-sm">
                            <img src={p.image?.[0]?.url} alt="" loading="lazy" className="h-16 w-16 rounded-2xl bg-tile object-contain p-1" />
                            <div className="min-w-[10rem] flex-1">
                                <Link className="font-semibold hover:underline" to={`/shoppingApp/seller/view-product/${p._id}`}>{p.productName}</Link>
                                <p className="text-muted">{p.category}</p>
                            </div>
                            <p className="w-24 font-semibold">{money(p.price)}</p>
                            <p className={`w-24 ${p.quantity < 1 ? 'font-semibold text-red-700' : ''}`}>{p.quantity < 1 ? 'Sold out' : `${p.quantity} in stock`}</p>
                            <Switch checked={p.isAvailable} onChange={() => toggle(p._id)} label={`Show ${p.productName} in the shop`} />
                        </li>
                    ))}
                </ul>
            </div>
            {matches.length > limit && <div className="mt-6 text-center"><button className="btn-line" onClick={() => setLimit((n) => n + 25)}>Show more</button></div>}
        </>
    );
}
