import axios from 'axios';

export const API = import.meta.env.VITE_API_URL || 'http://localhost:3000';

// Shop pages use this: it knows the server address and adds the sign-in token.
export const api = axios.create({ baseURL: `${API}/shoppingApp/customer` });

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

export const session = {
    get type() {
        const token = localStorage.getItem('token');
        const expiry = Number(localStorage.getItem('expiryTime'));
        return token && Date.now() < expiry * 1000 ? localStorage.getItem('userType') : null;
    },
    clear() {
        ['token', 'expiryTime', 'userType'].forEach((key) => localStorage.removeItem(key));
    },
};

// True when the server says the sign-in is missing, expired or belongs to a seller.
export const isSignedOut = (err) => [401, 403].includes(err.response?.status);

export const sellerApi = axios.create({ baseURL: `${API}/shoppingApp/seller` });
sellerApi.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});
