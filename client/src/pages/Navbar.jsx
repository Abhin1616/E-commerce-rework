import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { MagnifyingGlassIcon, ShoppingBagIcon, UserIcon } from '@heroicons/react/24/outline';
import { useShop } from '../context/ShopContext';
import { api } from '../lib/api';
import { CATEGORIES, money } from '../lib/shop';
import Logo from '../components/Logo';

// Search box that suggests products while you type. Arrow keys and Enter work.
function Search() {
    const navigate = useNavigate();
    const [params] = useSearchParams();
    const { pathname } = useLocation();
    const [text, setText] = useState(params.get('q') || '');
    const [found, setFound] = useState([]);
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(-1);

    useEffect(() => { setText(params.get('q') || ''); setOpen(false); }, [params, pathname]);

    useEffect(() => {
        let current = true;
        setActive(-1);
        if (text.trim().length < 2) { setFound([]); return undefined; }
        const timer = setTimeout(() => {
            api.get('/products', { params: { q: text.trim(), limit: 5 } })
                .then((res) => current && setFound(res.data.products))
                .catch(() => {});
        }, 250);
        return () => { current = false; clearTimeout(timer); };
    }, [text]);

    const go = (path) => { setOpen(false); document.activeElement.blur(); navigate(path); };
    const submit = (event) => {
        event.preventDefault();
        if (open && found[active]) return go(`/shoppingApp/products/${found[active]._id}`);
        const q = text.trim();
        go(q ? `/shoppingApp/shop?q=${encodeURIComponent(q)}` : '/shoppingApp/shop');
    };
    const keys = (event) => {
        if (event.key === 'Escape') setOpen(false);
        if (!found.length || !['ArrowDown', 'ArrowUp'].includes(event.key)) return;
        event.preventDefault();
        setActive((i) => (i + (event.key === 'ArrowDown' ? 1 : -1) + found.length) % found.length);
    };
    const show = open && found.length > 0;

    return (
        <form onSubmit={submit} role="search" className="relative w-full max-w-xl" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
            <input type="search" aria-label="Search products" role="combobox" aria-expanded={show} aria-controls="suggestions"
                aria-activedescendant={show && active >= 0 ? `suggestion-${active}` : undefined}
                value={text} maxLength={50} onChange={(e) => { setText(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onKeyDown={keys}
                placeholder="Search products" autoComplete="off"
                className="h-11 w-full rounded-full border-0 bg-cream/10 pl-12 pr-4 text-sm text-cream placeholder:text-cream/60 focus:placeholder:text-muted focus:bg-cream focus:text-espresso focus:outline-none focus:ring-2 focus:ring-sand peer" />
            <MagnifyingGlassIcon className="pointer-events-none absolute left-4 top-3 h-5 w-5 text-cream/60 peer-focus:text-espresso" />
            {show && (
                <ul id="suggestions" role="listbox" className="absolute inset-x-0 z-30 mt-2 overflow-hidden rounded-3xl bg-white p-2 text-espresso shadow-2xl">
                    {found.map((p, i) => (
                        <li key={p._id} id={`suggestion-${i}`} role="option" aria-selected={i === active}>
                            <button type="button" tabIndex={-1} onMouseDown={(e) => e.preventDefault()} onClick={() => go(`/shoppingApp/products/${p._id}`)} className={`flex w-full items-center gap-3 rounded-2xl p-2 text-left text-sm hover:bg-cream ${i === active ? 'bg-cream' : ''}`}>
                                <img src={p.image?.[0]?.url} alt="" className="h-12 w-12 rounded-xl bg-tile object-contain p-1" />
                                <span className="flex-1">{p.productName}<span className="block text-xs text-muted">{p.category}</span></span>
                                <span className="font-semibold">{money(p.price)}</span>
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </form>
    );
}

const Navbar = () => {
    const { userType, count, logout, setDrawerOpen } = useShop();
    const { pathname, search } = useLocation();
    const [tucked, setTucked] = useState(false);
    const last = useRef(0);
    const selected = new URLSearchParams(search).get('category') || '';
    const sellerArea = userType === 'seller' || pathname.startsWith('/shoppingApp/seller');
    const item = 'flex items-center gap-1.5 text-sm text-cream/80 transition hover:text-cream';

    // Hide the category bar while scrolling down, bring it back on the way up.
    useEffect(() => {
        const onScroll = () => {
            const y = window.scrollY;
            if (Math.abs(y - last.current) < 8) return;
            setTucked(y > 160 && y > last.current);
            last.current = y;
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    return (
        <header className="sticky top-0 z-20 bg-espresso text-cream">
            <div className="wrap flex flex-wrap items-center gap-x-8 gap-y-3 py-3.5">
                <Link to={userType === 'seller' ? '/shoppingApp/seller/home' : '/shoppingApp/home'} className="shrink-0"><Logo className="h-6 w-auto sm:h-7" /></Link>
                {!sellerArea && <div className="order-last flex w-full justify-center md:order-none md:w-auto md:flex-1"><Search /></div>}
                <nav aria-label="Account" className="ml-auto flex items-center gap-4 sm:gap-6">
                    {!userType && <Link to="/shoppingApp/login" className={item}><UserIcon className="h-5 w-5" />Sign in</Link>}
                    {userType === 'customer' && <><Link to="/shoppingApp/profile" className={item}><UserIcon className="h-5 w-5" /><span className="hidden sm:inline">Account</span><span className="sr-only sm:hidden">Account</span></Link><Link to="/shoppingApp/view-order-history" className={item}>Orders</Link></>}
                    {userType && <button onClick={logout} className={item}>Sign out</button>}
                    {!sellerArea && (
                        <button data-cart onClick={() => setDrawerOpen(true)} className={`${item} relative`} aria-label={`Cart, ${count} items`}>
                            <ShoppingBagIcon className="h-6 w-6" />
                            {count > 0 && <span key={count} className="page-in absolute -right-2 -top-2 grid h-5 min-w-[1.25rem] place-items-center rounded-full bg-sand px-1 text-xs font-semibold text-espresso">{count}</span>}
                        </button>
                    )}
                </nav>
            </div>
            {!sellerArea && (
                <nav aria-label="Categories" className={`grid transition-all duration-300 focus-within:grid-rows-[1fr] ${tucked ? 'grid-rows-[0fr]' : 'grid-rows-[1fr]'}`}>
                    <ul className="wrap no-scrollbar flex min-h-0 gap-1 overflow-x-auto overflow-y-hidden text-sm">
                        {['', ...CATEGORIES].map((category) => (
                            <li key={category} className="pb-2.5">
                                <Link to={category ? `/shoppingApp/shop?category=${category}` : '/shoppingApp/shop'}
                                    className={`block whitespace-nowrap rounded-full px-4 py-1.5 transition ${pathname === '/shoppingApp/shop' && selected === category ? 'bg-sand text-espresso' : 'text-cream/70 hover:bg-cream/10 hover:text-cream'}`}>
                                    {category || 'All products'}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
            )}
        </header>
    );
};

export default Navbar;
