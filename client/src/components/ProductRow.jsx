import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import { api } from '../lib/api';
import ProductCard from './ProductCard';
import { CardSkeleton } from './ProductGrid';

// A sideways-scrolling row. Swipe on phones, arrows on desktop.
export default function ProductRow({ title, category, sort, exclude }) {
    const [products, setProducts] = useState(null);
    const track = useRef(null);

    useEffect(() => {
        api.get('/products', { params: { category, sort, limit: 12 } })
            .then((res) => setProducts(res.data.products.filter((p) => p._id !== exclude)))
            .catch(() => setProducts([]));
    }, [category, sort, exclude]);

    if (products && !products.length) return null;
    const scroll = (direction) => track.current.scrollBy({ left: direction * track.current.clientWidth * 0.8, behavior: 'smooth' });
    const arrow = 'hidden h-9 w-9 place-items-center rounded-full border border-espresso/20 hover:border-espresso sm:grid';

    return (
        <section className="wrap mt-20">
            <div className="mb-7 flex items-end justify-between gap-4">
                <h2 className="h-section">{title}</h2>
                <div className="flex items-center gap-3">
                    <Link className="link text-sm" to={category ? `/shoppingApp/shop?category=${category}` : '/shoppingApp/shop'}>See all</Link>
                    <button className={arrow} onClick={() => scroll(-1)} aria-label={`Scroll ${title} back`}><ChevronLeftIcon className="h-4 w-4" /></button>
                    <button className={arrow} onClick={() => scroll(1)} aria-label={`Scroll ${title} forward`}><ChevronRightIcon className="h-4 w-4" /></button>
                </div>
            </div>
            <div ref={track} className="no-scrollbar flex snap-x gap-4 sm:gap-6 overflow-x-auto">
                {(products || Array.from({ length: 5 })).map((p, i) => (
                    <div key={p?._id || i} className="w-[62%] shrink-0 snap-start sm:w-[38%] md:w-[30%] lg:w-[calc((100%-4.5rem)/4)]">
                        {p ? <ProductCard product={p} /> : <CardSkeleton />}
                    </div>
                ))}
            </div>
        </section>
    );
}
