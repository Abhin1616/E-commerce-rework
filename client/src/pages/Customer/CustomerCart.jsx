import { Link } from 'react-router-dom';
import { useShop } from '../../context/ShopContext';
import { money, orderSummary } from '../../lib/shop';
import OfferProgress from '../../components/OfferProgress';
import CartLine from '../../components/CartLine';
import EmptyState from '../../components/EmptyState';
import OrderSummary from '../../components/OrderSummary';

export default function CustomerCart() {
    const { cart, userType, count } = useShop();

    if (userType !== 'customer') return <EmptyState title="Sign in to see your cart" to="/shoppingApp/login" action="Sign in" />;
    if (!cart.loaded) return <p className="wrap py-20 text-center text-muted">Loading your cart…</p>;
    if (!cart.items.length) return <EmptyState title="Your cart is empty" text="Products you add will show up here." />;

    const short = cart.items.some((item) => item.product.quantity < item.quantity);

    return (
        <div className="wrap pt-8">
            <h1 className="h-page mb-6">Your cart</h1>
            <div className="grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
                <ul className="panel divide-y divide-line !py-2">
                    {cart.items.map((item) => <CartLine key={item.product._id} item={item} />)}
                </ul>
                <aside className="panel lg:sticky lg:top-28">
                    <div className="mb-6"><OfferProgress subtotal={cart.subtotal} /></div>
                    <h2 className="mb-4 font-semibold">Summary ({count} {count === 1 ? 'item' : 'items'})</h2>
                    <OrderSummary summary={orderSummary(cart.subtotal)} />
                    {short
                        ? <p className="mt-5 text-sm font-semibold text-red-700">Lower the quantities marked above to check out.</p>
                        : <Link to="/shoppingApp/checkout" className="btn-primary mt-5 w-full">Checkout</Link>}
                    <p className="mt-3 text-center text-sm text-muted">Cash on delivery adds {money(10)}.</p>
                </aside>
            </div>
        </div>
    );
}
