import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, session } from '../../lib/api';
import { useShop } from '../../context/ShopContext';
import { errorMessage } from '../../lib/errorMessage';
import { money } from '../../lib/shop';
import Accordion from '../../components/Accordion';
import EmptyState from '../../components/EmptyState';
import ProductRow from '../../components/ProductRow';

// The photo gets bigger under the mouse, following the pointer.
function ZoomPhoto({ src, alt }) {
    const [origin, setOrigin] = useState(null);
    const move = (event) => {
        if (event.pointerType !== 'mouse') return;
        const box = event.currentTarget.getBoundingClientRect();
        setOrigin(`${((event.clientX - box.left) / box.width) * 100}% ${((event.clientY - box.top) / box.height) * 100}%`);
    };
    return (
        <div onPointerMove={move} onPointerLeave={() => setOrigin(null)} className="aspect-square flex-1 cursor-zoom-in overflow-hidden rounded-[2rem] bg-tile">
            <img data-main-photo key={src} src={src} alt={alt} style={origin ? { transformOrigin: origin, transform: 'scale(2)' } : undefined} className="page-in h-full w-full object-contain p-8 transition-transform duration-200" />
        </div>
    );
}

export default function CustomerViewProduct() {
    const { productId } = useParams();
    const navigate = useNavigate();
    const { addToCart, userType } = useShop();
    const [product, setProduct] = useState(null);
    const [error, setError] = useState('');
    const [photo, setPhoto] = useState(0);
    const [busy, setBusy] = useState(false);
    const [passed, setPassed] = useState(false);
    const buttons = useRef(null);

    useEffect(() => {
        setProduct(null);
        setError('');
        setPhoto(0);
        window.scrollTo({ top: 0 });
        api.get(`/home/products/${productId}`)
            .then((res) => setProduct(res.data.product))
            .catch((err) => setError(err.response?.data?.error || errorMessage(err)));
    }, [productId]);

    // Show a bar with the buy button once the main buttons are scrolled past.
    useEffect(() => {
        const onScroll = () => setPassed(!!buttons.current && buttons.current.getBoundingClientRect().bottom < 0);
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    if (error) return <EmptyState title="This product is not available" text={error} />;
    if (!product) {
        return (
            <div className="wrap grid gap-10 pt-10 md:grid-cols-2" aria-label="Loading product">
                <div className="shimmer aspect-square !rounded-[2rem]" />
                <div className="space-y-4"><div className="shimmer h-12 w-3/4" /><div className="shimmer h-8 w-1/4" /><div className="shimmer h-40" /></div>
            </div>
        );
    }

    const available = product.isAvailable && product.quantity > 0;
    const shop = userType !== 'seller';
    const add = async () => { setBusy(true); await addToCart(product._id, document.querySelector('[data-main-photo]')); setBusy(false); };
    const buyNow = () => {
        if (session.type !== 'customer') return navigate('/shoppingApp/login', { state: { from: `/shoppingApp/products/${product._id}` } });
        navigate('/shoppingApp/checkout', { state: { productId: product._id } });
    };

    return (
        <>
            <div className="wrap pt-6">
                <nav aria-label="Breadcrumb" className="mb-5 text-sm text-muted">
                    <Link className="hover:underline" to="/shoppingApp/home">Shop</Link> / <Link className="hover:underline" to={`/shoppingApp/shop?category=${encodeURIComponent(product.category)}`}>{product.category}</Link>
                </nav>
                <div className="grid items-start gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
                    <div className="flex flex-col-reverse gap-3 sm:flex-row lg:sticky lg:top-24">
                        {product.image?.length > 1 && (
                            <div className="flex gap-3 sm:flex-col">
                                {product.image.map((image, i) => (
                                    <button key={image.url} onClick={() => setPhoto(i)} aria-label={`Show photo ${i + 1}`} aria-pressed={i === photo}
                                        className={`h-20 w-20 rounded-2xl bg-tile ring-2 transition ${i === photo ? 'ring-caramel' : 'ring-transparent hover:ring-espresso/20'}`}>
                                        <img src={image.url} alt="" className="h-full w-full object-contain p-2" />
                                    </button>
                                ))}
                            </div>
                        )}
                        <ZoomPhoto src={product.image?.[photo]?.url} alt={product.productName} />
                    </div>
                    <div>
                        <h1 className="h-page">{product.productName}</h1>
                        <p className="mt-5 text-3xl font-semibold">{money(product.price)}</p>
                        <p className="mt-3 flex items-center gap-2 text-sm">
                            <span className={`h-2 w-2 rounded-full ${available ? 'bg-green-700' : 'bg-red-700'}`} />
                            {!available ? 'Out of stock' : product.quantity <= 5 ? `Only ${product.quantity} left` : 'In stock'}
                        </p>
                        {shop && (
                            <div ref={buttons} className="mt-8 space-y-3">
                                <button className="btn-primary w-full py-4" onClick={add} disabled={!available || busy}>{busy ? 'Adding…' : 'Add to cart'}</button>
                                <button className="btn-line w-full py-4" onClick={buyNow} disabled={!available}>Buy now</button>
                            </div>
                        )}
                        <div className="mt-8 border-t border-espresso/10">
                            <Accordion title="About this product" open><p className="whitespace-pre-line">{product.description}</p></Accordion>
                            <Accordion title="Delivery and discounts">
                                <p>Delivery is ₹40 per order.</p><p>You get ₹100 off for every ₹2,000 in your order.</p><p>Cash on delivery adds ₹10.</p>
                            </Accordion>
                        </div>
                    </div>
                </div>
            </div>
            <ProductRow title={`More in ${product.category}`} category={product.category} exclude={product._id} />
            {shop && available && (
                <div aria-hidden={!passed} inert={passed ? undefined : ''} className={`fixed inset-x-3 bottom-3 z-10 mx-auto flex max-w-2xl items-center gap-4 rounded-full bg-espresso p-2 pl-5 text-cream shadow-2xl transition duration-300 ${passed ? '' : 'translate-y-24 opacity-0'}`}>
                    <p className="min-w-0 flex-1 truncate text-sm">{product.productName}</p>
                    <p className="font-semibold">{money(product.price)}</p>
                    <button onClick={add} disabled={busy} className="btn bg-sand text-espresso hover:bg-cream">Add to cart</button>
                </div>
            )}
        </>
    );
}
