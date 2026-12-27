import { money } from '../lib/shop';

// How close the cart is to the next ₹100 off.
export default function OfferProgress({ subtotal }) {
    const earned = Math.floor(subtotal / 2000) * 100;
    const left = 2000 - (subtotal % 2000);
    return (
        <div>
            <p className="text-sm">{earned > 0 && <strong>{money(earned)} off. </strong>}Add {money(left)} more to get {earned > 0 ? 'another ' : ''}₹100 off.</p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-espresso/10">
                <div className="h-full rounded-full bg-caramel transition-all duration-700" style={{ width: `${((subtotal % 2000) / 2000) * 100}%` }} />
            </div>
        </div>
    );
}
