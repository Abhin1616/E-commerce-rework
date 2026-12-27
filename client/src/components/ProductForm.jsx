import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { enqueueSnackbar } from 'notistack';
import { PhotoIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { CATEGORIES } from '../lib/shop';
import Field from './Field';

const MAX_FILES = 5;
const MAX_BYTES = 2 * 1024 * 1024; // the same limits the server applies

export default function ProductForm({ title, product, submitLabel, onSave }) {
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
        defaultValues: { productName: product?.productName, description: product?.description, category: product?.category || '', price: product?.price, quantity: product?.quantity },
    });
    const [files, setFiles] = useState([]);
    const [previews, setPreviews] = useState([]);
    const [over, setOver] = useState(false);
    const categories = [...new Set([...CATEGORIES, product?.category].filter(Boolean))];

    useEffect(() => {
        const urls = files.map((file) => URL.createObjectURL(file));
        setPreviews(urls);
        return () => urls.forEach((url) => URL.revokeObjectURL(url));
    }, [files]);

    const add = (list) => {
        const picked = [...list];
        const good = picked.filter((f) => ['image/jpeg', 'image/png'].includes(f.type) && f.size <= MAX_BYTES);
        if (good.length < picked.length) enqueueSnackbar('Only JPG or PNG photos up to 2 MB can be added', { variant: 'info' });
        if (files.length + good.length > MAX_FILES) enqueueSnackbar(`Up to ${MAX_FILES} photos at a time`, { variant: 'info' });
        setFiles([...files, ...good].slice(0, MAX_FILES));
    };

    const submit = async (values) => {
        if (!product && !files.length) return enqueueSnackbar('Add at least one photo', { variant: 'info' });
        const data = new FormData();
        Object.entries(values).forEach(([key, value]) => data.append(key, value));
        files.forEach((file) => data.append('image', file));
        await onSave(data);
    };

    return (
        <form onSubmit={handleSubmit(submit)} noValidate>
            <h1 className="h-page mb-6">{title}</h1>
            <div className="grid items-start gap-4 xl:grid-cols-[1.3fr_1fr]">
                <div className="panel space-y-4">
                    <Field label="Product name" id="productName" error={errors.productName} registration={register('productName', { required: 'Enter a name', minLength: { value: 3, message: 'Use at least 3 letters' } })} />
                    <Field label="Description" id="description" textarea error={errors.description} registration={register('description', { required: 'Describe the product', minLength: { value: 3, message: 'Use at least 3 letters' } })} />
                    <div className="grid gap-4 sm:grid-cols-3">
                        <Field label="Category" id="category" error={errors.category} registration={register('category', { required: 'Choose a category' })}>
                            <option value="">Choose</option>{categories.map((c) => <option key={c}>{c}</option>)}
                        </Field>
                        <Field label="Price (₹)" id="price" type="number" error={errors.price} registration={register('price', { required: 'Enter a price', min: { value: 1, message: 'At least ₹1' } })} />
                        <Field label="Stock" id="quantity" type="number" error={errors.quantity} registration={register('quantity', { required: 'Enter the stock', min: { value: 0, message: 'Cannot be negative' } })} />
                    </div>
                </div>
                <div className="panel">
                    <p className="mb-3 text-sm font-medium">{product ? 'Add more photos' : 'Photos'}</p>
                    <label onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}
                        className={`flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed px-4 py-10 text-center text-sm transition focus-within:border-caramel ${over ? 'border-caramel bg-cream' : 'border-line hover:border-caramel'}`}>
                        <PhotoIcon className="h-8 w-8 text-caramel" />
                        <span className="mt-2 font-semibold">Drop photos here or choose files</span>
                        <span className="text-muted">JPG or PNG, up to 2 MB each</span>
                        <input type="file" accept="image/png,image/jpeg" multiple className="sr-only" onChange={(e) => { add(e.target.files); e.target.value = ''; }} />
                    </label>
                    <div className="mt-3 flex flex-wrap gap-3">
                        {product?.image?.map((image) => <img key={image.url} src={image.url} alt="Current photo" className="h-20 w-20 rounded-2xl bg-tile object-contain p-1" />)}
                        {previews.map((url, i) => (
                            <div key={url} className="relative h-20 w-20">
                                <img src={url} alt={`New photo ${i + 1}`} className="h-full w-full rounded-2xl bg-tile object-cover ring-2 ring-caramel" />
                                <button type="button" onClick={() => setFiles(files.filter((_, n) => n !== i))} aria-label={`Remove new photo ${i + 1}`} className="absolute -right-2 -top-2 rounded-full bg-espresso p-1 text-cream"><XMarkIcon className="h-3 w-3" /></button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            <button type="submit" disabled={isSubmitting} className="btn-primary mt-6 px-10">{isSubmitting ? 'Saving…' : submitLabel}</button>
        </form>
    );
}
