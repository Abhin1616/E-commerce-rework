import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { jwtDecode } from 'jwt-decode';
import { enqueueSnackbar } from 'notistack';
import { sellerApi } from '../../lib/api';
import { errorMessage } from '../../lib/errorMessage';
import AuthLayout from '../../components/AuthLayout';
import Field from '../../components/Field';

export default function SellerLogin() {
    const navigate = useNavigate();
    const { register, handleSubmit, formState: { errors, isSubmitting }, resetField } = useForm();

    const onSubmit = async (values) => {
        try {
            const { data } = await sellerApi.post('/login', values);
            localStorage.setItem('token', data.token);
            localStorage.setItem('expiryTime', jwtDecode(data.token).exp);
            localStorage.setItem('userType', 'seller');
            enqueueSnackbar('Signed in', { variant: 'success' });
            navigate('/shoppingApp/seller/home', { replace: true });
        } catch (err) {
            enqueueSnackbar(errorMessage(err), { variant: 'error' });
            resetField('password');
        }
    };

    return (
        <AuthLayout title="Seller sign in" points={['Seller accounts', 'Add and edit products, with photos.', 'See your orders and earnings.']}>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                <Field label="Email or username" id="identifier" autoComplete="username" error={errors.identifier} registration={register('identifier', { required: 'Enter your email or username' })} />
                <Field label="Password" id="password" type="password" autoComplete="current-password" error={errors.password} registration={register('password', { required: 'Enter your password' })} />
                <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-3.5">{isSubmitting ? 'Signing in…' : 'Sign in'}</button>
            </form>
            <p className="mt-6 text-sm">Want to sell here? <Link className="link" to="/shoppingApp/seller/register">Create a seller account</Link></p>
            <p className="mt-1 text-sm">Shopping instead? <Link className="link" to="/shoppingApp/login">Customer sign in</Link></p>
        </AuthLayout>
    );
}
