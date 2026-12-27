import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { enqueueSnackbar } from 'notistack';
import { useSeller } from '../../lib/useSeller';
import { sellerApi } from '../../lib/api';
import { money } from '../../lib/shop';
import PageState from '../../components/PageState';
import Switch from '../../components/Switch';

export default function SellerViewProduct() {
    const { productId } = useParams();
    const { data: product, error, fail, setData } = useSeller(`/home/products/${productId}`);
    const [photo, setPhoto] = useState(0);
    if (!product) return <PageState error={error} />;

    const toggle = async () => {
        try {
            const res = await sellerApi.patch(`/home/products/${productId}/toggle-availability`);
            setData(res.data.product);
            enqueueSnackbar(res.data.message, { variant: 'success' });
        } catch (err) {
            fail(err);
        }
    };

    return (
        <>
            <Link className="link text-sm" to="/shoppingApp/seller/products">Back to products</Link>
            <div className="mt-4 grid items-start gap-6 md:grid-cols-2">
                <div>
                    <div className="aspect-square rounded-3xl bg-tile"><img src={product.image?.[photo]?.url} alt={product.productName} className="h-full w-full object-contain p-6" /></div>
                    <div className="mt-3 flex flex-wrap gap-3">
                        {product.image?.length > 1 && product.image.map((image, i) => (
                            <button key={image.url} onClick={() => setPhoto(i)} aria-label={`Show photo ${i + 1}`} aria-pressed={i === photo} className={`h-20 w-20 rounded-2xl bg-tile ring-2 ${i === photo ? 'ring-caramel' : 'ring-transparent'}`}>
                                <img src={image.url} alt="" className="h-full w-full object-contain p-1" />
                            </button>
                        ))}
                    </div>
                </div>
                <div className="panel">
                    <h1 className="h-section">{product.productName}</h1>
                    <p className="mt-3 text-3xl font-semibold">{money(product.price)}</p>
                    <dl className="mt-5 divide-y divide-line text-sm">
                        <div className="flex justify-between py-3"><dt>Category</dt><dd>{product.category}</dd></div>
                        <div className="flex justify-between py-3"><dt>In stock</dt><dd>{product.quantity}</dd></div>
                        <div className="flex items-center justify-between py-3"><dt>Listed in the shop</dt><dd><Switch checked={product.isAvailable} onChange={toggle} label="Listed in the shop" /></dd></div>
                    </dl>
                    <p className="mt-3 whitespace-pre-line text-sm leading-7 text-muted">{product.description}</p>
                    <Link to={`/shoppingApp/seller/edit-product/${product._id}`} className="btn-primary mt-6 w-full">Edit product</Link>
                </div>
            </div>
        </>
    );
}
