import { Link, useSearchParams } from 'react-router-dom';
import { useSeller } from '../../lib/useSeller';
import { money } from '../../lib/shop';
import { dateTime } from '../../lib/format';
import { STATUS, statusOf } from '../../lib/orderStatus';
import PageState from '../../components/PageState';
import StatusBadge from '../../components/StatusBadge';
import SellerOrderActions from '../../components/SellerOrderActions';

export default function SellerOrders() {
    const [params, setParams] = useSearchParams();
    const status = params.get('status') || '';
    const page = Number(params.get('page')) || 1;
    const { data, error, load, fail } = useSeller(`/home/view-orders?page=${page}&limit=10${status && `&status=${status}`}`);
    if (!data) return <PageState error={error} />;

    const tabs = [['', 'All'], ...Object.entries(STATUS).map(([id, { label }]) => [id, label])];

    return (
        <>
            <h1 className="h-page mb-6">Orders</h1>
            <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto">
                {tabs.map(([id, label]) => (
                    <button key={id} aria-pressed={status === id} onClick={() => setParams(id ? { status: id } : {})} className={`shrink-0 ${status === id ? 'chip-on' : 'chip'}`}>
                        {label}{id && ` (${data.counts[id]})`}
                    </button>
                ))}
            </div>
            {!data.sellerOrders.length && <p className="panel text-sm text-muted">{status ? `No orders are ${STATUS[status].label.toLowerCase()} right now.` : 'No orders yet. They appear here when someone buys your product.'}</p>}
            <ul className="space-y-3">
                {data.sellerOrders.map((order) => (
                    <li key={order._id} className="rounded-3xl bg-white p-5 text-sm">
                        <div className="flex flex-wrap justify-between gap-2 border-b border-line pb-3">
                            <p><Link to={`/shoppingApp/seller/view-orders/${order._id}`} className="font-semibold hover:underline">Order #{order._id.slice(-6)}</Link><span className="ml-3 text-muted">{dateTime(order.createdAt)}</span></p>
                            <p className="text-muted">{order.payment.paymentMethod === 'cod' ? 'Cash on delivery' : 'Paid online'}</p>
                        </div>
                        <ul className="divide-y divide-line">
                            {order.products.map((item) => (
                                <li key={item.product._id} className="flex items-center gap-4 py-3">
                                    <img src={item.product.image?.[0]?.url} alt="" className="h-14 w-14 shrink-0 rounded-xl bg-tile object-contain p-1" />
                                    <span className="min-w-0 flex-1"><span className="block truncate font-medium">{item.product.productName}</span><span className="text-muted">Quantity {item.quantity}, {money(item.total)}</span></span>
                                    <StatusBadge status={statusOf(item)} />
                                </li>
                            ))}
                        </ul>
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                            <p><span className="font-semibold">{order.customer?.name || 'Deleted account'}</span><span className="text-muted">, {order.shippingAddress.district} {order.shippingAddress.pincode}</span></p>
                            <div className="flex gap-2"><SellerOrderActions order={order} onDone={load} fail={fail} /></div>
                        </div>
                    </li>
                ))}
            </ul>
            {data.pages > 1 && (
                <div className="mt-6 flex items-center justify-center gap-3 text-sm">
                    <button className="btn-line" disabled={page <= 1} onClick={() => setParams({ ...(status && { status }), page: page - 1 })}>Previous</button>
                    <span>Page {page} of {data.pages}</span>
                    <button className="btn-line" disabled={page >= data.pages} onClick={() => setParams({ ...(status && { status }), page: page + 1 })}>Next</button>
                </div>
            )}
        </>
    );
}
