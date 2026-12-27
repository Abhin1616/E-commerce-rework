import { money } from '../lib/shop';

export default function OrderSummary({ summary }) {
    const row = 'flex justify-between';
    return (
        <dl className="space-y-2 text-sm">
            <div className={row}><dt>Subtotal</dt><dd>{money(summary.subtotal)}</dd></div>
            {summary.discount > 0 && <div className={`${row} text-green-800`}><dt>Discount</dt><dd>−{money(summary.discount)}</dd></div>}
            <div className={row}><dt>Delivery</dt><dd>{money(summary.delivery)}</dd></div>
            {summary.cod > 0 && <div className={row}><dt>Cash on delivery fee</dt><dd>{money(summary.cod)}</dd></div>}
            <div className={`${row} border-t border-line pt-3 text-base font-semibold`}><dt>Total</dt><dd>{money(summary.total)}</dd></div>
        </dl>
    );
}
