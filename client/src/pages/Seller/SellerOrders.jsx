import { Link } from 'react-router-dom';
import { useSeller } from '../../lib/useSeller';
import { money } from '../../lib/shop';
import { dateTime } from '../../lib/format';
import PageState from '../../components/PageState';

export default function SellerOrders() {
    const { data, error } = useSeller('/home/view-orders');
    if (!data) return <PageState error={error} />;
    const orders = data.sellerOrders;

    return (
        <>
            <h1 className="h-page mb-6">Orders</h1>
            {!orders.length && <p className="panel text-sm text-muted">No orders yet. They appear here when someone buys your product.</p>}
            <ul className="space-y-3">
                {orders.map((order) => (
                    <li key={order._id}>
                        <Link to={`/shoppingApp/seller/view-orders/${order._id}`} className="flex flex-wrap items-center gap-4 rounded-3xl bg-white p-5 text-sm transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-espresso/10">
                            <span className="flex -space-x-4">
                                {order.products.slice(0, 3).map((item) => <img key={item.product._id} src={item.product.image?.[0]?.url} alt="" className="h-14 w-14 rounded-full bg-tile object-contain p-1 ring-2 ring-white" />)}
                            </span>
                            <span className="min-w-[10rem] flex-1">
                                <span className="block font-semibold">{order.customer?.name || 'Deleted account'}</span>
                                <span className="text-muted">{dateTime(order.createdAt)} · #{order._id.slice(-6)}</span>
                            </span>
                            <span className="font-semibold">{money(order.products.reduce((sum, item) => sum + item.total, 0))}</span>
                        </Link>
                    </li>
                ))}
            </ul>
        </>
    );
}
