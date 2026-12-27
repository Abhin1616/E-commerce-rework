import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { enqueueSnackbar } from 'notistack';
import { api } from '../../lib/api';
import { useShop } from '../../context/ShopContext';
import AddressForm from '../../components/AddressForm';

export default function CustomerEditAddress() {
    const { addressId } = useParams();
    const navigate = useNavigate();
    const { handleError } = useShop();
    const [address, setAddress] = useState(null);

    useEffect(() => {
        api.get(`/profile/address/${addressId}`)
            .then((res) => setAddress(res.data))
            .catch((err) => { handleError(err); navigate('/shoppingApp/profile'); });
    }, [addressId]);

    const save = async (values) => {
        try {
            await api.patch(`/profile/address/${addressId}`, values);
            enqueueSnackbar('Address saved', { variant: 'success' });
            navigate('/shoppingApp/profile');
        } catch (err) {
            handleError(err);
        }
    };

    if (!address) return <p className="wrap py-20 text-center text-muted">Loading address…</p>;
    return <AddressForm title="Edit address" values={address} submitLabel="Save address" onSave={save} />;
}
