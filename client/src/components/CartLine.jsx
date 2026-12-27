import { Link } from 'react-router-dom';
import { MinusIcon, PlusIcon } from '@heroicons/react/24/outline';
import { useShop } from '../context/ShopContext';
import { MAX_PER_ITEM, money } from '../lib/shop';

export default function CartLine({ item }) {
    const { changeCart } = useShop();
    const { product, quantity } = item;
    const limit = Math.min(MAX_PER_ITEM, product.quantity);
    const step = 'grid h-8 w-8 place-items-center disabled:opacity-30';

    return (
        <li className="flex gap-4 py-5">
            <Link to={`/shoppingApp/products/${product._id}`} className="h-24 w-24 shrink-0 rounded-2xl bg-tile">
                <img src={product.image?.[0]?.url} alt="" className="h-full w-full object-contain p-2" />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex justify-between gap-3">
                    <Link to={`/shoppingApp/products/${product._id}`} className="text-sm font-medium hover:underline">{product.productName}</Link>
                    <p className="text-sm font-semibold">{money(item.price)}</p>
                </div>
                {product.quantity < quantity && <p className="mt-1 text-xs font-semibold text-red-700">Only {product.quantity} in stock. Lower the quantity.</p>}
                <div className="mt-auto flex items-center justify-between pt-2">
                    <div className="flex items-center rounded-full border border-line">
                        <button className={step} disabled={quantity <= 1} onClick={() => changeCart(product._id, 'decrease')} aria-label={`One fewer ${product.productName}`}><MinusIcon className="h-4 w-4" /></button>
                        <span className="w-8 text-center text-sm">{quantity}</span>
                        <button className={step} disabled={quantity >= limit} onClick={() => changeCart(product._id, 'increase')} aria-label={`One more ${product.productName}`}><PlusIcon className="h-4 w-4" /></button>
                    </div>
                    <button onClick={() => changeCart(product._id, 'remove')} className="text-sm text-muted underline-offset-4 hover:text-espresso hover:underline">Remove</button>
                </div>
            </div>
        </li>
    );
}
