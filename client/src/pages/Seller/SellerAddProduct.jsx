import { useNavigate } from 'react-router-dom';
import { enqueueSnackbar } from 'notistack';
import { sellerApi } from '../../lib/api';
import { errorMessage } from '../../lib/errorMessage';
import ProductForm from '../../components/ProductForm';

export default function SellerAddProduct() {
    const navigate = useNavigate();
    const save = async (data) => {
        try {
            await sellerApi.post('/home', data);
            enqueueSnackbar('Product added', { variant: 'success' });
            navigate('/shoppingApp/seller/products');
        } catch (err) {
            enqueueSnackbar(errorMessage(err), { variant: 'error' });
        }
    };
    return <ProductForm title="Add product" submitLabel="Add product" onSave={save} />;
}
