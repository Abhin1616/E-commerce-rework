import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { enqueueSnackbar } from 'notistack';
import { api } from '../../lib/api';
import { useShop } from '../../context/ShopContext';
import { errorMessage } from '../../lib/errorMessage';
import Field from '../../components/Field';

function Details({ user, onSaved }) {
    const { register, handleSubmit, formState: { errors, isSubmitting, isDirty } } = useForm({ values: { name: user.name, phone: String(user.phone), gender: user.gender } });

    const save = async (values) => {
        try {
            await api.patch('/profile', values);
            enqueueSnackbar('Details saved', { variant: 'success' });
            onSaved();
        } catch (err) {
            enqueueSnackbar(errorMessage(err), { variant: 'error' });
        }
    };

    return (
        <form onSubmit={handleSubmit(save)} className="panel space-y-4" noValidate>
            <h2 className="h-section">Your details</h2>
            <p className="text-sm text-muted">{user.email} · @{user.username}</p>
            <Field label="Name" id="name" error={errors.name} registration={register('name', { required: 'Enter your name' })} />
            <Field label="Phone" id="phone" inputMode="numeric" error={errors.phone} registration={register('phone', { required: 'Enter your phone number', pattern: { value: /^[1-9][0-9]{9}$/, message: 'Enter 10 digits' } })} />
            <Field label="Gender" id="gender" registration={register('gender')}>
                <option value="female">Female</option><option value="male">Male</option><option value="others">Others</option>
            </Field>
            <button type="submit" disabled={!isDirty || isSubmitting} className="btn-primary">Save details</button>
        </form>
    );
}

export default function CustomerProfile() {
    const { handleError } = useShop();
    const [user, setUser] = useState(null);

    const load = () => api.get('/profile').then((res) => setUser(res.data)).catch(handleError);
    useEffect(() => { load(); }, []);

    const remove = async (id) => {
        if (!window.confirm('Remove this address?')) return;
        try {
            await api.delete(`/profile/address/${id}`);
            enqueueSnackbar('Address removed', { variant: 'success' });
            load();
        } catch (err) {
            enqueueSnackbar(errorMessage(err), { variant: 'error' });
        }
    };

    if (!user) return <p className="wrap py-20 text-center text-muted">Loading your account…</p>;

    return (
        <div className="wrap max-w-5xl pt-8">
            <h1 className="h-page mb-6">Your account</h1>
            <div className="grid items-start gap-6 md:grid-cols-2">
                <Details user={user} onSaved={load} />
                <section className="panel">
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="h-section">Addresses</h2>
                        <Link className="link text-sm" to="/shoppingApp/profile/add-address">Add new</Link>
                    </div>
                    {!user.address.length && <p className="text-sm text-muted">Add an address to check out.</p>}
                    <ul className="divide-y divide-line">
                        {user.address.map((a) => (
                            <li key={a._id} className="py-3 text-sm">
                                <p className="font-semibold capitalize">{a.addressType}</p>
                                <p>{a.buildingName}, {a.street}, {a.district}, {a.state} {a.pincode}</p>
                                <p className="text-muted">{a.phone}</p>
                                <div className="mt-2 flex gap-4">
                                    <Link className="link" to={`/shoppingApp/profile/edit-address/${a._id}`}>Edit</Link>
                                    <button className="text-muted hover:underline" onClick={() => remove(a._id)}>Remove</button>
                                </div>
                            </li>
                        ))}
                    </ul>
                </section>
            </div>
        </div>
    );
}
