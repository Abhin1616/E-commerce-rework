import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { enqueueSnackbar } from 'notistack';
import { CheckCircleIcon } from '@heroicons/react/24/outline';
import { api } from '../../lib/api';
import { useShop } from '../../context/ShopContext';
import { errorMessage } from '../../lib/errorMessage';
import { money, orderSummary } from '../../lib/shop';
import OrderSummary from '../../components/OrderSummary';
import EmptyState from '../../components/EmptyState';

const PAYMENTS = [
    { id: 'upi', label: 'UPI' },
    { id: 'card', label: 'Card' },
    { id: 'cod', label: 'Cash on delivery (₹10 extra)' },
];

export default function CustomerCheckout() {
    const productId = useLocation().state?.productId; // set by "Buy now"
    const navigate = useNavigate();
    const { handleError, refreshCart, cart } = useShop();
    const [data, setData] = useState(null);
    const [addressId, setAddressId] = useState('');
    const [payment, setPayment] = useState('');
    const [placing, setPlacing] = useState(false);
    const [done, setDone] = useState(false);
    // Sent with the order, so a double click or a retry cannot buy twice.
    const [requestId] = useState(() => crypto.randomUUID?.()); // only on https or localhost

    useEffect(() => {
        api.post('/home/checkout', productId ? { productId } : {})
            .then((res) => {
                if (!res.data.userDetails) return setData({ empty: true });
                setData(res.data);
                setAddressId(res.data.userDetails.address[0]._id);
            })
            .catch((err) => {
                const message = err.response?.data?.message || '';
                if (message === 'Add your Address') {
                    enqueueSnackbar('Add a delivery address first', { variant: 'info' });
                    return navigate('/shoppingApp/profile/add-address', { replace: true, state: { next: '/shoppingApp/checkout', productId } });
                }
                if (message.startsWith('Uh-oh!')) {
                    enqueueSnackbar(message, { variant: 'error' });
                    return navigate('/shoppingApp/cart', { replace: true });
                }
                setData({ empty: true });
                handleError(err);
            });
    }, []);

    if (done) {
        return (
            <div className="mx-auto max-w-md px-4 py-20 text-center">
                <CheckCircleIcon className="mx-auto h-16 w-16 text-green-800" />
                <h1 className="h-page mt-4">Order placed</h1>
                <p className="mt-2 text-sm text-muted">You can see it in your orders.</p>
                <div className="mt-6 flex justify-center gap-3">
                    <Link to="/shoppingApp/view-order-history" className="btn-primary">View orders</Link>
                    <Link to="/shoppingApp/home" className="btn-line">Keep shopping</Link>
                </div>
            </div>
        );
    }
    if (!data) return <p className="wrap py-20 text-center text-muted">Loading checkout…</p>;
    if (data.empty) return <EmptyState title="Nothing to check out" />;

    const { userDetails, product } = data;
    const items = product
        ? [{ product, quantity: 1 }]
        : cart.items;
    const summary = orderSummary(data.grandTotal, payment);

    const placeOrder = async (event) => {
        event.preventDefault();
        if (!payment) return enqueueSnackbar('Choose how you want to pay', { variant: 'info' });
        setPlacing(true);
        try {
            const address = userDetails.address.find((a) => a._id === addressId);
            await api.post('/home/products/order', { paymentMethod: payment, address, productId, requestId });
            setDone(true);
            window.scrollTo({ top: 0 });
            refreshCart();
        } catch (err) {
            enqueueSnackbar(errorMessage(err), { variant: 'error' });
        }
        setPlacing(false);
    };

    const choice = (checked) => `flex cursor-pointer gap-3 rounded-2xl border-2 p-4 text-sm transition ${checked ? 'border-caramel bg-cream' : 'border-line hover:border-espresso/30'}`;

    return (
        <form onSubmit={placeOrder} className="wrap pt-8">
            <h1 className="h-page mb-6">Checkout</h1>
            <div className="grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
                <div className="space-y-6">
                    <fieldset className="panel">
                        <legend className="sr-only">Delivery address</legend>
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="h-section flex items-center gap-3"><span className="grid h-8 w-8 place-items-center rounded-full bg-espresso font-sans text-sm text-cream">1</span>Delivery address</h2>
                            <Link className="link text-sm" to="/shoppingApp/profile/add-address" state={{ next: '/shoppingApp/checkout', productId }}>Add new</Link>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            {userDetails.address.map((a) => (
                                <label key={a._id} className={choice(a._id === addressId)}>
                                    <input type="radio" name="address" className="mt-1 accent-caramel" checked={a._id === addressId} onChange={() => setAddressId(a._id)} />
                                    <span>
                                        <span className="font-semibold capitalize">{a.addressType}</span><br />
                                        {a.buildingName}, {a.street}<br />{a.district}, {a.state} {a.pincode}<br />{a.phone}
                                    </span>
                                </label>
                            ))}
                        </div>
                    </fieldset>
                    <fieldset className="panel">
                        <legend className="sr-only">Payment</legend>
                        <h2 className="h-section flex items-center gap-3 mb-2"><span className="grid h-8 w-8 place-items-center rounded-full bg-espresso font-sans text-sm text-cream">2</span>Payment</h2>
                        <p className="mb-4 text-sm text-muted">This is a demo store, so no money is taken and no payment details are needed.</p>
                        <div className="grid gap-3">
                            {PAYMENTS.map((p) => (
                                <label key={p.id} className={choice(payment === p.id)}>
                                    <input type="radio" name="payment" className="mt-0.5 accent-caramel" checked={payment === p.id} onChange={() => setPayment(p.id)} />
                                    {p.label}
                                </label>
                            ))}
                        </div>
                    </fieldset>
                </div>
                <aside className="panel lg:sticky lg:top-28">
                    <h2 className="mb-3 font-semibold">Your order</h2>
                    <ul className="mb-4 space-y-3">
                        {items.map(({ product: p, quantity }) => (
                            <li key={p._id} className="flex items-center gap-3 text-sm">
                                <img src={p.image?.[0]?.url} alt="" className="h-14 w-14 shrink-0 rounded bg-tile object-contain p-1" />
                                <span className="flex-1">{p.productName} × {quantity}</span>
                                <span>{money(p.price * quantity)}</span>
                            </li>
                        ))}
                    </ul>
                    <OrderSummary summary={summary} />
                    <button type="submit" disabled={placing} className="btn-primary mt-5 w-full py-3">{placing ? 'Placing order…' : `Place order · ${money(summary.total)}`}</button>
                </aside>
            </div>
        </form>
    );
}
