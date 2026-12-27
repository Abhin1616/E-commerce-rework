import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { enqueueSnackbar } from 'notistack';
import { sellerApi, session, isSignedOut } from './api';
import { errorMessage } from './errorMessage';

// Loads one thing from the seller API and handles an expired sign-in.
export function useSeller(path) {
    const navigate = useNavigate();
    const [state, setState] = useState({ data: null, error: '' });

    const fail = useCallback((err) => {
        if (isSignedOut(err)) {
            session.clear();
            navigate('/shoppingApp/seller/login', { replace: true });
        } else {
            enqueueSnackbar(errorMessage(err), { variant: 'error' });
        }
    }, [navigate]);

    const load = useCallback(() => sellerApi.get(path)
        .then((res) => setState({ data: res.data, error: '' }))
        .catch((err) => { setState({ data: null, error: errorMessage(err) }); fail(err); }), [path, fail]);

    useEffect(() => { load(); }, [load]);

    return { ...state, load, fail, setData: (data) => setState({ data, error: '' }) };
}
