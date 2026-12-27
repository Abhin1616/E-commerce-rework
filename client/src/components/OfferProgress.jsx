import { FREE_DELIVERY_FROM, money } from '../lib/shop';

// How close the cart is to free delivery.
export default function OfferProgress({ subtotal }) {
    const left = Math.max(FREE_DELIVERY_FROM - subtotal, 0);
    return (
        <div>
            <p className="text-sm">{left ? `Add ${money(left)} more for free delivery.` : 'Delivery is free on this order.'}</p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-espresso/10">
                <div className="h-full rounded-full bg-caramel transition-all duration-700" style={{ width: `${Math.min(subtotal / FREE_DELIVERY_FROM, 1) * 100}%` }} />
            </div>
        </div>
    );
}
