import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { useShop } from '../../context/ShopContext';
import { money } from '../../lib/shop';
import EmptyState from '../../components/EmptyState';
import StatusBadge from '../../components/StatusBadge';
import OrderTimeline, { stageTimes } from '../../components/OrderTimeline';
import { orderStage, statusOf } from '../../lib/orderStatus';
import { enqueueSnackbar } from 'notistack';
import { errorMessage } from '../../lib/errorMessage';

const PAID_BY = { upi: 'UPI', card: 'Card', cod: 'Cash on delivery' };

export default function CustomerOrders() {
    const { handleError } = useShop();
    const [orders, setOrders] = useState(null);

    const load = () => api.get('/home/products/order-history')
        .then(({ data }) => {
            // The server answers with a plain message when there are no orders.
            if (!data.otherDetails) return setOrders([]);
            setOrders(data.otherDetails.map(([payment, address, date, id, createdAt], i) => ({ payment, address, date, id, createdAt, items: data.allOrderedProducts[i] })));
        })
        .catch((err) => { setOrders([]); handleError(err); });

    useEffect(() => { load(); }, []);

    const cancel = async (id) => {
        if (!window.confirm('Cancel this order?')) return;
        try {
            await api.post(`/home/products/order-history/${id}/cancel`);
            enqueueSnackbar('Order cancelled', { variant: 'success' });
        } catch (err) {
            enqueueSnackbar(errorMessage(err), { variant: 'error' });
        }
        load();
    };

    if (!orders) return <p className="wrap py-20 text-center text-muted">Loading your orders…</p>;
    if (!orders.length) return <EmptyState title="No orders yet" text="Your orders will be listed here." />;

    return (
        <div className="wrap max-w-4xl pt-8">
            <h1 className="h-page mb-6">Your orders</h1>
            <ul className="space-y-5">
                {orders.map((order) => (
                    <li key={order.id} className="panel">
                        <div className="flex flex-wrap justify-between gap-2 border-b border-line pb-3 text-sm">
                            <p>{order.date}</p>
                            <p className="font-semibold">{money(order.payment.payedPrice)} · {PAID_BY[order.payment.paymentMethod]}</p>
                        </div>
                        <div className="py-5"><OrderTimeline stage={orderStage(order.items)} times={stageTimes(order.items, order.createdAt)} /></div>
                        <ul className="divide-y divide-line border-t border-line">
                            {order.items.map((item, i) => (
                                <li key={item.product?._id || i} className="flex items-center gap-4 py-3 text-sm">
                                    <img src={item.product?.image?.[0]?.url} alt="" className="h-16 w-16 shrink-0 rounded-xl bg-tile object-contain p-1" />
                                    <span className="flex-1">
                                        {item.product ? <Link className="font-medium hover:underline" to={`/shoppingApp/products/${item.product._id}`}>{item.product.productName}</Link> : 'Product no longer listed'}
                                        <span className="block text-muted">Quantity {item.quantity}</span>
                                    </span>
                                    {order.items.length > 1 && <StatusBadge status={statusOf(item)} />}
                                    <span>{money(item.total)}</span>
                                </li>
                            ))}
                        </ul>
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3 text-sm">
                            <p className="text-muted">Delivering to {order.address.buildingName}, {order.address.street}, {order.address.district}, {order.address.state} {order.address.pincode}</p>
                            {order.items.every((item) => ['placed', 'packed'].includes(statusOf(item))) && <button onClick={() => cancel(order.id)} className="btn-line !py-2 text-sm">Cancel order</button>}
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}
