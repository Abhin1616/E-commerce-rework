import ProductCard from './ProductCard';

export const GRID = 'grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-6 xl:grid-cols-4';

export function CardSkeleton() {
    return (
        <div aria-hidden="true">
            <div className="shimmer aspect-[4/5] !rounded-3xl" />
            <div className="shimmer mt-3 h-4 w-3/4" />
        </div>
    );
}

export default function ProductGrid({ products, className = GRID }) {
    return <div className={className}>{products.map((p) => <ProductCard key={p._id} product={p} />)}</div>;
}
