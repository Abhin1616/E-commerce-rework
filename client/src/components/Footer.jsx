import { Link } from 'react-router-dom';
import { CATEGORIES, STORE_NAME } from '../lib/shop';
import Logo from './Logo';

export default function Footer() {
    const link = 'text-cream/70 transition hover:text-sand';
    return (
        <footer className="mt-28 overflow-hidden rounded-t-[2.5rem] bg-espresso text-cream">
            <div className="wrap grid gap-10 pt-16 text-sm sm:grid-cols-3">
                <p className="max-w-xs text-cream/70">A portfolio project by Abhin Raj R. The products are samples and no money is taken.</p>
                <ul className="grid grid-cols-2 gap-2.5 self-start">
                    {CATEGORIES.map((c) => <li key={c}><Link className={link} to={`/shoppingApp/shop?category=${c}`}>{c}</Link></li>)}
                </ul>
                <ul className="space-y-2.5 sm:justify-self-end">
                    <li><Link className={link} to="/shoppingApp/seller/login">Seller sign in</Link></li>
                    <li><Link className={link} to="/shoppingApp/seller/register">Sell on {STORE_NAME}</Link></li>
                </ul>
            </div>
            <div aria-hidden="true" className="wrap pb-8 pt-14"><Logo faint className="h-auto w-full text-cream/10" /></div>
        </footer>
    );
}
