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

export default function CustomerHome() {
    return (
        <>
            <DealBanner />
            {/* The first row overlaps the lower edge of the opening screen. */}
            <div className="relative z-10 -mt-14">
                <div className="wrap"><div className="rounded-3xl bg-white p-5 shadow-xl shadow-espresso/10 sm:p-6">
                    <ul className="grid gap-4 text-sm sm:grid-cols-3 sm:divide-x sm:divide-line">
                        {[['₹100 off every ₹2,000', 'Applied at checkout'], ['₹40 delivery', 'Charged once per order'], ['Cash on delivery', '₹10 extra']].map(([a, b]) => (
                            <li key={a} className="sm:px-6"><p className="font-display text-xl">{a}</p><p className="text-muted">{b}</p></li>
                        ))}
                    </ul>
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
