import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { enqueueSnackbar } from 'notistack';
import { api, API, isSignedOut, session } from '../lib/api';
import { errorMessage } from '../lib/errorMessage';
import { flyToCart } from '../lib/flyToCart';

const ShopContext = createContext(null);
export const useShop = () => useContext(ShopContext);

export function ShopProvider({ children }) {
    const location = useLocation();
    const navigate = useNavigate();
    const [userType, setUserType] = useState(session.type);
    const [cart, setCart] = useState({ items: [], subtotal: 0, loaded: false });
    const [drawerOpen, setDrawerOpen] = useState(false);

    // Sign-in pages write to localStorage, so look again after every page change.
    useEffect(() => {
        const type = session.type;
        if (!type && localStorage.getItem('token')) session.clear();
        setUserType(type);
        setDrawerOpen(false);
    }, [location.pathname]);

    const signInAgain = useCallback(() => {
        session.clear();
        setUserType(null);
        setDrawerOpen(false);
        navigate('/shoppingApp/login', { state: { from: location.pathname } });
    }, [navigate, location.pathname]);

    const handleError = useCallback((err) => {
        if (isSignedOut(err)) {
            enqueueSnackbar('Sign in to continue', { variant: 'info' });
            signInAgain();
        } else {
            enqueueSnackbar(errorMessage(err), { variant: 'error' });
        }
    }, [signInAgain]);

    const refreshCart = useCallback(async () => {
        if (session.type !== 'customer') return setCart({ items: [], subtotal: 0, loaded: true });
        try {
            const { data } = await api.get('/home/products/cart');
            // The server answers with a plain message when the cart is empty.
            setCart({ items: data.products || [], subtotal: data.grandTotal || 0, loaded: true });
        } catch (err) {
            setCart({ items: [], subtotal: 0, loaded: true });
            if (!isSignedOut(err)) enqueueSnackbar(errorMessage(err), { variant: 'error' });
        }
    }, []);

    useEffect(() => { refreshCart(); }, [userType, refreshCart]);

    const addToCart = async (productId, photo) => {
        if (session.type !== 'customer') { signInAgain(); return false; }
        try {
            await api.post(`/home/products/${productId}/add-to-cart`);
            await refreshCart();
            // The drawer covers the cart icon, so it opens after the photo lands.
            await flyToCart(photo);
            setDrawerOpen(true);
            return true;
        } catch (err) {
            handleError(err);
            return false;
        }
    };

    // action: increase, decrease or remove
    const changeCart = async (productId, action) => {
        try {
            await api.post(`/home/products/cart/${productId}/${action}`);
        } catch (err) {
            handleError(err);
        }
        await refreshCart();
    };

    const logout = async () => {
        try {
            await axios.get(`${API}/shoppingApp/logout`, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });
        } catch {
            // Sign out on this device even if the server cannot be reached.
        }
        session.clear();
        setUserType(null);
        setCart({ items: [], subtotal: 0, loaded: true });
        enqueueSnackbar('Signed out', { variant: 'success' });
        navigate('/shoppingApp/login');
    };

    const count = cart.items.reduce((sum, item) => sum + item.quantity, 0);

    return (
        <ShopContext.Provider value={{ userType, cart, count, addToCart, changeCart, refreshCart, handleError, logout, drawerOpen, setDrawerOpen }}>
            {children}
        </ShopContext.Provider>
    );
}
