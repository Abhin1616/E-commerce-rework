import { useLocation, useNavigate } from 'react-router-dom';
import { enqueueSnackbar } from 'notistack';
import { api } from '../../lib/api';
import { useShop } from '../../context/ShopContext';
import AddressForm from '../../components/AddressForm';

export default function CustomerAddAddress() {
    const navigate = useNavigate();
    const { state } = useLocation();
    const { handleError } = useShop();

    const save = async (address) => {
        try {
            await api.post('/profile/address', address);
            enqueueSnackbar('Address added', { variant: 'success' });
            navigate(state?.next || '/shoppingApp/profile', { replace: true, state: { productId: state?.productId } });
        } catch (err) {
            handleError(err);
        }
    };

    return <AddressForm title="Add an address" submitLabel="Save address" onSave={save} />;
}
