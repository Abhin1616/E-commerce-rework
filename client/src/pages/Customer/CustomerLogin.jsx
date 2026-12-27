import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { jwtDecode } from 'jwt-decode';
import { enqueueSnackbar } from 'notistack';
import { api } from '../../lib/api';
import { errorMessage } from '../../lib/errorMessage';
import AuthLayout from '../../components/AuthLayout';
import Field from '../../components/Field';

export default function CustomerLogin() {
    const navigate = useNavigate();
    const location = useLocation();
    const { register, handleSubmit, formState: { errors, isSubmitting }, resetField } = useForm();

    const onSubmit = async (values) => {
        try {
            const { data } = await api.post('/login', values);
            localStorage.setItem('token', data.token);
            localStorage.setItem('expiryTime', jwtDecode(data.token).exp);
            localStorage.setItem('userType', 'customer');
            enqueueSnackbar('Signed in', { variant: 'success' });
            navigate(location.state?.from || '/shoppingApp/home', { replace: true });
        } catch (err) {
            enqueueSnackbar(errorMessage(err), { variant: 'error' });
            resetField('password');
        }
    };

    return (
        <AuthLayout title="Sign in" points={['₹100 off every ₹2,000', 'Delivery is ₹40 per order.', 'Cash on delivery adds ₹10.']}>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                <Field label="Email or username" id="identifier" autoComplete="username" error={errors.identifier} registration={register('identifier', { required: 'Enter your email or username' })} />
                <Field label="Password" id="password" type="password" autoComplete="current-password" error={errors.password} registration={register('password', { required: 'Enter your password' })} />
                <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-3">{isSubmitting ? 'Signing in…' : 'Sign in'}</button>
            </form>
            <p className="mt-5 text-sm">New here? <Link className="link" to="/shoppingApp/register">Create an account</Link></p>
            <p className="mt-1 text-sm">Selling? <Link className="link" to="/shoppingApp/seller/login">Seller sign in</Link></p>
        </AuthLayout>
    );
}
