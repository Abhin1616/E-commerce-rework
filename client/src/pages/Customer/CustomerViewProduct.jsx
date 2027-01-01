import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowsPointingOutIcon } from '@heroicons/react/24/outline';
import { api, session } from '../../lib/api';
import { useShop } from '../../context/ShopContext';
import { errorMessage } from '../../lib/errorMessage';
import { money } from '../../lib/shop';
import Accordion from '../../components/Accordion';
import EmptyState from '../../components/EmptyState';
import ProductRow from '../../components/ProductRow';
import PhotoViewer from '../../components/PhotoViewer';

export default function CustomerViewProduct() {
    const { productId } = useParams();
    const navigate = useNavigate();
    const { addToCart, userType } = useShop();
    const [product, setProduct] = useState(null);
    const [error, setError] = useState('');
    const [photo, setPhoto] = useState(0);
    const [ships, setShips] = useState(null);
    const [viewing, setViewing] = useState(false);
    const [broken, setBroken] = useState([]);
    const [busy, setBusy] = useState(false);
    const [passed, setPassed] = useState(false);
    const buttons = useRef(null);

    useEffect(() => {
        setProduct(null);
        setShips(null);
        setError('');
        setPhoto(0);
        setViewing(false);
        setBroken([]);
        api.get(`/home/products/${productId}`)
            .then((res) => { setProduct(res.data.product); setShips(res.data.dispatchDays); })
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
    // A photo that fails to load is left out, so there is no empty box.
    const photos = (product.image || []).filter((image) => !broken.includes(image.url));
    const shown = photos[photo] || photos[0];
    const drop = (url) => { setBroken((old) => [...old, url]); setPhoto(0); };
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
                        {photos.length > 1 && (
                            <div className="flex gap-3 sm:flex-col">
                                {photos.map((image, i) => (
                                    <button key={image.url} onClick={() => setPhoto(i)} aria-label={`Show photo ${i + 1}`} aria-pressed={image === shown}
                                        className={`h-20 w-20 rounded-2xl bg-tile ring-2 transition ${image === shown ? 'ring-caramel' : 'ring-transparent hover:ring-espresso/20'}`}>
                                        <img src={image.url} alt="" onError={() => drop(image.url)} className="h-full w-full object-contain p-2" />
                                    </button>
                                ))}
                            </div>
                        )}
                        <button onClick={() => setViewing(true)} aria-label="View photos full screen"
                            className="group relative aspect-square flex-1 cursor-zoom-in overflow-hidden rounded-[2rem] bg-tile lg:aspect-auto lg:h-[min(40rem,calc(100vh-12.5rem))]">
                            {shown && <img data-main-photo key={shown.url} src={shown.url} alt={product.productName} onError={() => drop(shown.url)} className="absolute inset-0 h-full w-full object-contain p-8" />}
                            <span aria-hidden="true" className="absolute bottom-4 right-4 rounded-full bg-white p-3 shadow-md transition group-hover:bg-espresso group-hover:text-cream"><ArrowsPointingOutIcon className="h-5 w-5" /></span>
                        </button>
                        <PhotoViewer photos={photos} index={Math.min(photo, Math.max(photos.length - 1, 0))} name={product.productName} open={viewing} onClose={() => setViewing(false)} onChange={setPhoto} />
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
                            <Accordion title="Delivery">
                                {ships && <p>This seller usually ships within {ships === 1 ? 'a day' : `${ships} days`}.</p>}
                                <p>Free on orders of ₹499 or more, ₹40 below that.</p><p>Cash on delivery adds ₹10.</p>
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
