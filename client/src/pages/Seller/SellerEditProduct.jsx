import { useNavigate, useParams } from 'react-router-dom';
import { enqueueSnackbar } from 'notistack';
import { sellerApi } from '../../lib/api';
import { useSeller } from '../../lib/useSeller';
import { errorMessage } from '../../lib/errorMessage';
import ProductForm from '../../components/ProductForm';
import PageState from '../../components/PageState';

export default function SellerEditProduct() {
    const { productId } = useParams();
    const navigate = useNavigate();
    const { data: product, error } = useSeller(`/home/products/${productId}`);
    if (!product) return <PageState error={error} />;

    const save = async (data) => {
        try {
            await sellerApi.patch(`/home/products/${productId}`, data);
            enqueueSnackbar('Product saved', { variant: 'success' });
            navigate(`/shoppingApp/seller/view-product/${productId}`);
        } catch (err) {
            enqueueSnackbar(errorMessage(err), { variant: 'error' });
        }
    };
    return <ProductForm title="Edit product" product={product} submitLabel="Save changes" onSave={save} />;
}
