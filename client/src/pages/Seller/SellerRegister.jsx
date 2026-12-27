import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { enqueueSnackbar } from 'notistack';
import { sellerApi } from '../../lib/api';
import { errorMessage } from '../../lib/errorMessage';
import AuthLayout from '../../components/AuthLayout';
import Field from '../../components/Field';
import PasswordRules, { PASSWORD } from '../../components/PasswordRules';
import SellerFields from '../../components/SellerFields';

export default function SellerRegister() {
    const navigate = useNavigate();
    const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm();

    const onSubmit = async (values) => {
        try {
            await sellerApi.post('/register', values);
            enqueueSnackbar('Seller account created. Sign in to continue.', { variant: 'success' });
            navigate('/shoppingApp/seller/login');
        } catch (err) {
            enqueueSnackbar(errorMessage(err), { variant: 'error' });
        }
    };

    return (
        <AuthLayout title="Start selling" points={['Seller accounts', 'Add and edit products, with photos.', 'See your orders and earnings.']}>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                <SellerFields register={register} errors={errors} />
                <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Username" id="username" autoComplete="username" error={errors.username} registration={register('username', { required: 'Choose a username', pattern: { value: /^[a-zA-Z0-9]{3,30}$/, message: 'Use 3 to 30 letters or numbers' } })} />
                    <Field label="Email" id="email" type="email" autoComplete="email" error={errors.email} registration={register('email', { required: 'Enter your email', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' } })} />
                </div>
                <Field label="Password" id="password" type="password" autoComplete="new-password" error={errors.password} registration={register('password', { required: 'Choose a password', pattern: { value: PASSWORD, message: 'The password does not meet the rules below' } })} />
                <PasswordRules value={watch('password')} />
                <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-3.5">{isSubmitting ? 'Creating…' : 'Create seller account'}</button>
            </form>
            <p className="mt-6 text-sm">Already selling? <Link className="link" to="/shoppingApp/seller/login">Sign in</Link></p>
        </AuthLayout>
    );
}
