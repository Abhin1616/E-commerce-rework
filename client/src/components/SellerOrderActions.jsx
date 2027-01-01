import { useState } from 'react';
import { enqueueSnackbar } from 'notistack';
import { sellerApi } from '../lib/api';
import { NEXT_ACTION, statusOf } from '../lib/orderStatus';

// The next step for an order. Shows one button for each stage its items are in.
export default function SellerOrderActions({ order, onDone, fail }) {
    const [busy, setBusy] = useState(false);
    const stages = Object.keys(NEXT_ACTION).filter((stage) => order.products.some((item) => statusOf(item) === stage));

    const move = async (to) => {
        setBusy(true);
        try {
            const { data } = await sellerApi.patch(`/home/view-orders/${order._id}/status`, { status: to });
            enqueueSnackbar(data.message, { variant: 'success' });
        } catch (err) {
            fail(err);
        }
        // Reload either way: after an error the order on screen is out of date.
        await onDone();
        setBusy(false);
    };

    return stages.map((stage) => (
        <button key={stage} disabled={busy} onClick={() => move(NEXT_ACTION[stage].to)} className="btn-primary !py-2.5 text-sm">{NEXT_ACTION[stage].label}</button>
    ));
}
