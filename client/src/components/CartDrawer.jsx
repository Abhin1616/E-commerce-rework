import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { Dialog, Transition } from '@headlessui/react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { useShop } from '../context/ShopContext';
import { money } from '../lib/shop';
import CartLine from './CartLine';
import OfferProgress from './OfferProgress';

export default function CartDrawer() {
    const { cart, userType, drawerOpen, setDrawerOpen } = useShop();
    const close = () => setDrawerOpen(false);

    return (
        <Transition.Root show={drawerOpen} as={Fragment}>
            <Dialog as="div" className="relative z-20" onClose={close}>
                <Transition.Child as={Fragment} enter="duration-300" enterFrom="opacity-0" enterTo="opacity-100" leave="duration-200" leaveFrom="opacity-100" leaveTo="opacity-0">
                    <div className="fixed inset-0 bg-espresso/50 transition-opacity" />
                </Transition.Child>
                <Transition.Child as={Fragment} enter="transform transition ease-out duration-300" enterFrom="translate-x-full" enterTo="translate-x-0" leave="transform transition ease-in duration-200" leaveFrom="translate-x-0" leaveTo="translate-x-full">
                    <Dialog.Panel className="fixed inset-y-0 right-0 flex w-full max-w-md flex-col bg-white sm:inset-y-3 sm:right-3 sm:overflow-hidden sm:rounded-3xl text-espresso shadow-2xl">
                        <div className="flex items-center justify-between border-b border-line px-5 py-4">
                            <Dialog.Title className="h-section">Your cart</Dialog.Title>
                            <button onClick={close} aria-label="Close cart"><XMarkIcon className="h-6 w-6" /></button>
                        </div>
                        {cart.items.length ? (
                            <>
                                <ul data-lenis-prevent className="flex-1 divide-y divide-line overflow-y-auto px-5">
                                    {cart.items.map((item) => <CartLine key={item.product._id} item={item} />)}
                                </ul>
                                <div className="border-t border-line bg-cream p-5">
                                    <OfferProgress subtotal={cart.subtotal} />
                                    <div className="mt-4 flex justify-between font-semibold"><span>Subtotal</span><span>{money(cart.subtotal)}</span></div>
                                    <p className="mt-1 text-sm text-muted">Delivery and discount are added at checkout.</p>
                                    <Link to="/shoppingApp/checkout" onClick={close} className="btn-primary mt-4 w-full">Checkout</Link>
                                    <Link to="/shoppingApp/cart" onClick={close} className="btn-line mt-2 w-full">View cart</Link>
                                </div>
                            </>
                        ) : (
                            <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
                                <p className="h-section">Your cart is empty</p>
                                <p className="text-sm text-muted">{userType ? 'Products you add will show up here.' : 'Sign in to add products.'}</p>
                                <Link to={userType ? '/shoppingApp/shop' : '/shoppingApp/login'} onClick={close} className="btn-primary mt-2">{userType ? 'Browse products' : 'Sign in'}</Link>
                            </div>
                        )}
                    </Dialog.Panel>
                </Transition.Child>
            </Dialog>
        </Transition.Root>
    );
}
