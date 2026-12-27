import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRightIcon } from '@heroicons/react/24/outline';
import { api } from '../../lib/api';
import { money } from '../../lib/shop';
import { useReveal } from '../../lib/useReveal';
import DealBanner from '../../components/DealBanner';
import ProductRow from '../../components/ProductRow';

const BLOCKS = [
    { category: 'Electronics', tone: 'bg-espresso text-cream', size: 'col-span-2 row-span-2', big: true },
    { category: 'Fashion', tone: 'bg-caramel text-white', size: 'col-span-2', wide: true },
    { category: 'Accessories', tone: 'bg-sand', size: '' },
    { category: 'Beauty', tone: 'bg-white', size: '' },
    { category: 'Home', tone: 'bg-tile', size: 'col-span-2', wide: true },
    { category: 'Kitchen', tone: 'bg-espresso-soft text-cream', size: '' },
    { category: 'Sports', tone: 'bg-white', size: '' },
];

function CategoryMosaic() {
    const [covers, setCovers] = useState({});
    const ref = useReveal();
    useEffect(() => {
        BLOCKS.forEach(({ category }) => {
            api.get('/products', { params: { category, sort: 'price-desc', limit: 1 } })
                .then((res) => setCovers((old) => ({ ...old, [category]: res.data.products[0]?.image?.[0]?.url })))
                .catch(() => {});
        });
    }, []);

    return (
        <section ref={ref} className="wrap mt-16">
            <h2 className="h-section mb-7">Shop by category</h2>
            <ul className="grid auto-rows-[11rem] grid-cols-2 gap-3 sm:gap-4 md:auto-rows-[14rem] md:grid-cols-4">
                {BLOCKS.map(({ category, tone, size, big, wide }) => (
                    <li key={category} data-reveal className={size}>
                        <Link to={`/shoppingApp/shop?category=${category}`} className={`group relative block h-full overflow-hidden rounded-3xl p-5 sm:p-6 ${tone}`}>
                            <span className={`relative z-10 flex items-center justify-between font-display ${big ? 'text-4xl sm:text-5xl' : 'text-2xl'}`}>{category}<ArrowUpRightIcon className="h-5 w-5 transition duration-300 group-hover:rotate-45" /></span>
                            {covers[category] && <img src={covers[category]} alt="" loading="lazy"
                                className={`absolute object-contain drop-shadow-2xl transition duration-500 ease-out group-hover:-rotate-3 group-hover:scale-110 ${big ? '-bottom-4 right-0 h-[75%] w-full' : wide ? '-bottom-4 right-2 h-[88%] w-3/5' : '-bottom-3 right-0 h-[68%] w-4/5'}`} />}
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}

// One product shown large, to break up the rows.
function Spotlight({ category, sort, flip }) {
    const [product, setProduct] = useState(null);
    useEffect(() => {
        api.get('/products', { params: { category, sort, limit: 1 } }).then((res) => setProduct(res.data.products[0])).catch(() => {});
    }, []);
    if (!product) return null;
    return <SpotlightBody product={product} flip={flip} />;
}

function SpotlightBody({ product, flip }) {
    const ref = useReveal();
    return (
        <section ref={ref} className="wrap mt-24">
            <div className="grid items-center gap-8 md:grid-cols-2 md:gap-16">
                <div data-reveal className={`aspect-square overflow-hidden rounded-[2.5rem] bg-tile ${flip ? 'md:order-2' : ''}`}>
                    <img src={product.image?.[0]?.url} alt={product.productName} loading="lazy" className="h-full w-full object-contain p-10 transition duration-700 hover:scale-105" />
                </div>
                <div>
                    <p data-reveal className="text-sm font-semibold text-caramel">{product.category}</p>
                    <h2 data-reveal className="mt-3 font-display text-4xl font-light leading-tight sm:text-6xl">{product.productName}</h2>
                    <p data-reveal className="mt-5 max-w-md leading-7 text-muted">{product.description}</p>
                    <div data-reveal className="mt-8 flex items-center gap-6">
                        <Link to={`/shoppingApp/products/${product._id}`} className="btn-dark">View product</Link>
                        <p className="text-2xl font-semibold">{money(product.price)}</p>
                    </div>
                </div>
            </div>
        </section>
    );
}

// Shortcuts into the shop. The ids match the price filters on the shop page.
const BUDGETS = [
    { id: '0-999', label: 'Under ₹1,000', max: 999 },
    { id: '1000-4999', label: '₹1,000 to ₹4,999', min: 1000, max: 4999 },
    { id: '5000-19999', label: '₹5,000 to ₹19,999', min: 5000, max: 19999 },
    { id: '20000-', label: '₹20,000 and up', min: 20000 },
];

function Budgets() {
    const [counts, setCounts] = useState({});

    useEffect(() => {
        BUDGETS.forEach(({ id, min, max }) => {
            api.get('/products', { params: { min, max, limit: 1 } })
                .then((res) => setCounts((old) => ({ ...old, [id]: res.data.total })))
                .catch(() => {});
        });
    }, []);

    return (
        <ul className="grid grid-cols-2 gap-y-4 text-sm lg:grid-cols-4 lg:divide-x lg:divide-line">
            {BUDGETS.map(({ id, label }) => (
                <li key={id} className="px-2 lg:px-4">
                    <Link to={`/shoppingApp/shop?price=${id}`} className="group block rounded-xl px-2 py-1 transition hover:bg-tile">
                        <p className="font-display text-lg group-hover:text-caramel sm:text-xl">{label}</p>
                        <p className="min-h-5 text-muted">{counts[id] === undefined ? '' : `${counts[id]} ${counts[id] === 1 ? 'product' : 'products'}`}</p>
                    </Link>
                </li>
            ))}
        </ul>
    );
}

export default function CustomerHome() {
    return (
        <>
            <DealBanner />
            {/* The first row overlaps the lower edge of the opening screen. */}
            <div className="relative z-10 -mt-14">
                <div className="wrap"><div className="rounded-3xl bg-white p-5 shadow-xl shadow-espresso/10 sm:p-6">
                    <Budgets />
                </div></div>
            </div>
            <CategoryMosaic />
            <ProductRow title="New arrivals" sort="newest" />
            <Spotlight category="Home" sort="price-desc" />
            <ProductRow title="Electronics" category="Electronics" />
            <ProductRow title="Fashion" category="Fashion" />
            <Spotlight category="Beauty" sort="price-desc" flip />
            <ProductRow title="Kitchen" category="Kitchen" />
        </>
    );
}
