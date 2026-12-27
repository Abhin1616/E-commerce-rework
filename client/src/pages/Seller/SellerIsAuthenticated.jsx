import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { sellerApi } from '../../lib/api';
import PageState from '../../components/PageState';
import SellerLayout from '../../components/SellerLayout';

export default function SellerIsAuthenticated({ children }) {
    const [ok, setOk] = useState(null);

    useEffect(() => {
        sellerApi.get('/verify-token').then(() => setOk(true)).catch(() => setOk(false));
    }, []);

    if (ok === null) return <div className="wrap pt-10"><PageState /></div>;
    if (!ok) return <Navigate to="/shoppingApp/seller/login" replace />;
    return <SellerLayout>{children}</SellerLayout>;
}
