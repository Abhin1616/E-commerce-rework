import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckIcon, PlusIcon } from '@heroicons/react/24/outline';
import { useShop } from '../context/ShopContext';
import { money } from '../lib/shop';

export default function ProductCard({ product }) {
    const { addToCart, userType } = useShop();
    const [status, setStatus] = useState('idle');
    const photo = useRef(null);
    const soldOut = product.quantity < 1;
    const [first, second] = product.image || [];

    const add = async () => {
        setStatus('adding');
        const added = await addToCart(product._id, photo.current);
        setStatus(added ? 'added' : 'idle');
        if (added) setTimeout(() => setStatus('idle'), 1600);
    };

    return (
        <article className="group relative">
            <Link to={`/shoppingApp/products/${product._id}`} className="block">
                <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-tile">
                    <img ref={photo} src={first?.url} alt="" loading="lazy" className={`absolute inset-0 h-full w-full object-contain p-5 transition duration-500 ease-out group-hover:scale-110 ${second ? 'group-hover:opacity-0' : ''} ${soldOut ? 'opacity-40' : ''}`} />
                    {second && <img src={second.url} alt="" loading="lazy" className="absolute inset-0 h-full w-full scale-95 object-contain p-5 opacity-0 transition duration-500 ease-out group-hover:scale-110 group-hover:opacity-100" />}
                    {soldOut && <span className="absolute left-3 top-3 rounded-full bg-espresso px-3 py-1 text-xs font-semibold text-cream">Sold out</span>}
                    {!soldOut && product.quantity <= 5 && <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-semibold text-caramel">{product.quantity} left</span>}
                </div>
                <div className="mt-3 flex items-start justify-between gap-3 px-1">
                    <h3 className="line-clamp-2 text-sm leading-snug">{product.productName}</h3>
                    <p className="text-sm font-semibold">{money(product.price)}</p>
                </div>
            </Link>
            {userType !== 'seller' && !soldOut && (
                <div className="pointer-events-none absolute inset-x-0 top-0 aspect-[4/5]">
                    <button onClick={add} disabled={status === 'adding'} aria-label={`Add ${product.productName} to cart`}
                        className={`pointer-events-auto absolute bottom-3 right-3 flex h-11 items-center gap-2 rounded-full px-3 text-sm font-semibold shadow-lg shadow-espresso/10 transition duration-300 focus-visible:translate-y-0 focus-visible:opacity-100 lg:translate-y-3 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100 ${status === 'added' ? '!translate-y-0 bg-espresso text-cream !opacity-100' : 'bg-white hover:bg-caramel hover:text-white'}`}>
                        {status === 'added' ? <><CheckIcon className="h-5 w-5" />Added</> : <PlusIcon className={`h-5 w-5 ${status === 'adding' ? 'animate-spin' : ''}`} />}
                    </button>
                </div>
            )}
        </article>
    );
}
