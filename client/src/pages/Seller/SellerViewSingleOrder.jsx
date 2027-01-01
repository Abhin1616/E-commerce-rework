import { Link, useParams } from 'react-router-dom';
import { useSeller } from '../../lib/useSeller';
import { money } from '../../lib/shop';
import { dateTime } from '../../lib/format';
import PageState from '../../components/PageState';
import StatusBadge from '../../components/StatusBadge';
import OrderTimeline, { stageTimes } from '../../components/OrderTimeline';
import SellerOrderActions from '../../components/SellerOrderActions';
import { orderStage, statusOf } from '../../lib/orderStatus';

export default function SellerViewSingleOrder() {
    const { orderId } = useParams();
    const { data: order, error, load, fail } = useSeller(`/home/view-orders/${orderId}`);
    if (!order) return <PageState error={error} />;
    const a = order.shippingAddress;

    return (
        <>
            <Link className="link text-sm" to="/shoppingApp/seller/view-orders">Back to orders</Link>
            <h1 className="h-page mt-3">Order #{order._id.slice(-6)}</h1>
            <p className="mt-1 text-sm text-muted">{dateTime(order.createdAt)}</p>
            <div className="panel mt-6">
                <OrderTimeline stage={orderStage(order.products)} times={stageTimes(order.products, order.createdAt)} />
                <div className="mt-5 flex flex-wrap justify-end gap-2 empty:hidden"><SellerOrderActions order={order} onDone={load} fail={fail} /></div>
            </div>
            <div className="mt-4 grid items-start gap-4 xl:grid-cols-[1.5fr_1fr]">
                <ul className="panel divide-y divide-line !py-2">
                    {order.products.map((item) => (
                        <li key={item.product._id} className="flex items-center gap-4 py-4 text-sm">
                            <img src={item.product.image?.[0]?.url} alt="" className="h-20 w-20 rounded-2xl bg-tile object-contain p-1" />
                            <span className="flex-1"><Link className="font-semibold hover:underline" to={`/shoppingApp/seller/view-product/${item.product._id}`}>{item.product.productName}</Link><span className="block text-muted">Quantity {item.quantity}</span></span>
                            <StatusBadge status={statusOf(item)} />
                            <span className="font-semibold">{money(item.total)}</span>
                        </li>
                    ))}
                </ul>
                <div className="panel text-sm leading-7">
                    <h2 className="h-section mb-3">Deliver to</h2>
                    <p className="font-semibold">{order.customer?.name}</p>
                    <p>{a.buildingName}, {a.street}<br />{a.district}, {a.state} {a.pincode}{a.landmark && <><br />{a.landmark}</>}</p>
                    <p>{a.phone}</p>
                </div>
            </div>
        </>
    );
}
