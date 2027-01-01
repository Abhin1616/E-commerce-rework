import { useState } from 'react';
import { enqueueSnackbar } from 'notistack';
import { sellerApi } from '../lib/api';
import { CANCEL_REASONS, NEXT_ACTION, statusOf } from '../lib/orderStatus';

// The next step for an order. Shows one button for each stage its items are in,
// and a way to cancel while something is still unshipped.
export default function SellerOrderActions({ order, onDone, fail }) {
    const [busy, setBusy] = useState(false);
    const [cancelling, setCancelling] = useState(false);
    const [reason, setReason] = useState('');
    const stages = Object.keys(NEXT_ACTION).filter((stage) => order.products.some((item) => statusOf(item) === stage));
    const canCancel = order.products.some((item) => ['placed', 'packed'].includes(statusOf(item)));

    const send = async (request) => {
        setBusy(true);
        try {
            const { data } = await request();
            enqueueSnackbar(data.message, { variant: 'success' });
        } catch (err) {
            fail(err);
        }
        // Reload either way: after an error the order on screen is out of date.
        await onDone();
        setBusy(false);
        setCancelling(false);
    };

    if (cancelling) {
        return (
            <div className="flex flex-wrap items-center gap-2">
                <select aria-label="Reason for cancelling" value={reason} onChange={(e) => setReason(e.target.value)} className="field !w-auto !rounded-full !py-2">
                    <option value="">Why are you cancelling?</option>
                    {Object.entries(CANCEL_REASONS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                </select>
                <button disabled={busy || !reason} onClick={() => send(() => sellerApi.post(`/home/view-orders/${order._id}/cancel`, { reason }))} className="btn-primary !py-2.5 text-sm">Cancel items</button>
                <button disabled={busy} onClick={() => setCancelling(false)} className="btn-line !py-2 text-sm">Keep order</button>
            </div>
        );
    }

    return (
        <>
            {canCancel && <button disabled={busy} onClick={() => setCancelling(true)} className="btn-line !py-2 text-sm">Cancel</button>}
            {stages.map((stage) => (
                <button key={stage} disabled={busy} onClick={() => send(() => sellerApi.patch(`/home/view-orders/${order._id}/status`, { status: NEXT_ACTION[stage].to }))} className="btn-primary !py-2.5 text-sm">{NEXT_ACTION[stage].label}</button>
            ))}
        </>
    );
}
