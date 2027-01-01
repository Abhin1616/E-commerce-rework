import { NavLink } from 'react-router-dom';
import { ChartBarIcon, ClipboardDocumentListIcon, PlusCircleIcon, Squares2X2Icon, UserCircleIcon } from '@heroicons/react/24/outline';

const LINKS = [
    { to: '/shoppingApp/seller/home', label: 'Dashboard', icon: ChartBarIcon },
    { to: '/shoppingApp/seller/products', label: 'Products', icon: Squares2X2Icon },
    { to: '/shoppingApp/seller/add-product', label: 'Add product', icon: PlusCircleIcon },
    { to: '/shoppingApp/seller/view-orders', label: 'Orders', icon: ClipboardDocumentListIcon },
    { to: '/shoppingApp/seller/profile', label: 'Profile', icon: UserCircleIcon },
];

export default function SellerLayout({ children }) {
    return (
        <div className="wrap grid grid-cols-1 gap-8 pt-8 lg:grid-cols-[13rem_1fr]">
            <nav aria-label="Seller" className="no-scrollbar flex gap-1 overflow-x-auto lg:sticky lg:top-24 lg:flex-col lg:self-start">
                {LINKS.map(({ to, label, icon: Icon }) => (
                    <NavLink key={to} to={to} className={({ isActive }) => `flex items-center gap-3 whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-medium transition ${isActive ? 'bg-espresso text-cream' : 'hover:bg-white'}`}>
                        <Icon className="h-5 w-5" />{label}
                    </NavLink>
                ))}
            </nav>
            <div className="min-w-0">{children}</div>
        </div>
    );
}
