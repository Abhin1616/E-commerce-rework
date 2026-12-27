import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../../lib/api';
import { errorMessage } from '../../lib/errorMessage';
import { CATEGORIES } from '../../lib/shop';
import EmptyState from '../../components/EmptyState';
import ProductGrid, { CardSkeleton, GRID } from '../../components/ProductGrid';

const LIMIT = 20;
const PRICES = [
    { id: '', label: 'Any price' },
    { id: '0-999', label: 'Under ₹1,000', max: 999 },
    { id: '1000-4999', label: '₹1,000 to ₹4,999', min: 1000, max: 4999 },
    { id: '5000-19999', label: '₹5,000 to ₹19,999', min: 5000, max: 19999 },
    { id: '20000-', label: '₹20,000 and up', min: 20000 },
];

// Search results and category pages. Filters are kept in the address bar, so Back works.
export default function CustomerShop() {
    const [params, setParams] = useSearchParams();
    const q = params.get('q') || '';
    const category = params.get('category') || '';
    const sort = params.get('sort') || 'newest';
    const range = PRICES.find((p) => p.id === (params.get('price') || '')) || PRICES[0];
    const [state, setState] = useState({ status: 'loading', products: [], total: 0, page: 1 });
    const [attempt, setAttempt] = useState(0);
    const [more, setMore] = useState(false);
    const query = { q: q || undefined, category: category || undefined, sort, min: range.min, max: range.max, limit: LIMIT };
    const key = JSON.stringify(query);

    useEffect(() => {
        // Ignore an older answer that arrives after a newer search.
        let current = true;
        setState((old) => ({ ...old, status: 'loading' }));
        window.scrollTo({ top: 0 });
        api.get('/products', { params: { ...query, page: 1 } })
            .then((res) => current && setState({ status: 'ready', page: 1, key, ...res.data }))
            .catch((err) => current && setState({ status: 'error', products: [], total: 0, page: 1, message: errorMessage(err) }));
        return () => { current = false; };
    }, [key, attempt]);

    const loadMore = async () => {
        setMore(true);
        try {
            const { data } = await api.get('/products', { params: { ...query, page: state.page + 1 } });
            setState((old) => (old.key === key ? { ...old, products: [...old.products, ...data.products], total: data.total, page: old.page + 1 } : old));
        } catch (err) {
            setState((old) => ({ ...old, status: 'error', message: errorMessage(err) }));
        }
        setMore(false);
    };

    const update = (name, value) => {
        const next = new URLSearchParams(params);
        if (value) next.set(name, value); else next.delete(name);
        setParams(next);
    };
    const title = q ? `Results for “${q}”` : category || 'All products';
    const pill = (on) => (on ? 'chip-on' : 'chip');

    return (
        <div className="wrap pt-10">
            <h1 className="h-page">{title}</h1>
            <p className="mt-2 text-sm text-muted" aria-live="polite">{state.status === 'ready' ? `${state.total} ${state.total === 1 ? 'product' : 'products'}` : ' '}</p>

            <div className="mt-6 space-y-3 border-y border-espresso/10 py-4">
                <div className="no-scrollbar flex gap-2 overflow-x-auto p-0.5" role="group" aria-label="Category">
                    {['', ...CATEGORIES].map((c) => <button key={c} aria-pressed={category === c} onClick={() => update('category', c)} className={`${pill(category === c)} whitespace-nowrap`}>{c || 'All'}</button>)}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="no-scrollbar flex gap-2 overflow-x-auto p-0.5" role="group" aria-label="Price">
                        {PRICES.map((p) => <button key={p.id} aria-pressed={range.id === p.id} onClick={() => update('price', p.id)} className={`${pill(range.id === p.id)} whitespace-nowrap`}>{p.label}</button>)}
                    </div>
                    <label className="flex items-center gap-2 text-sm">Sort by
                        <select value={sort} onChange={(e) => update('sort', e.target.value)} className="field !w-auto !rounded-full !py-2">
                            <option value="newest">Newest</option>
                            <option value="price-asc">Price: low to high</option>
                            <option value="price-desc">Price: high to low</option>
                        </select>
                    </label>
                </div>
            </div>

            <div className="pt-8">
                {state.status === 'loading' && <div className={GRID}>{Array.from({ length: 8 }, (_, i) => <CardSkeleton key={i} />)}</div>}
                {state.status === 'error' && <EmptyState title="Products did not load" text={state.message} action="Try again" onClick={() => setAttempt((n) => n + 1)} />}
                {state.status === 'ready' && !state.products.length && <EmptyState title="Nothing matches" text="Try another word or a wider price range." action="Clear filters" onClick={() => setParams({})} />}
                {state.status === 'ready' && <ProductGrid products={state.products} />}
                {state.status === 'ready' && state.products.length < state.total && (
                    <div className="mt-14 text-center">
                        <p className="text-sm text-muted">Showing {state.products.length} of {state.total}</p>
                        <button onClick={loadMore} disabled={more} className="btn-dark mt-3">{more ? 'Loading…' : 'Load more'}</button>
                    </div>
                )}
            </div>
        </div>
    );
}
