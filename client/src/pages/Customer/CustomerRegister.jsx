import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { enqueueSnackbar } from 'notistack';
import { api } from '../../lib/api';
import { errorMessage } from '../../lib/errorMessage';
import AuthLayout from '../../components/AuthLayout';
import Field from '../../components/Field';
import PasswordRules, { PASSWORD } from '../../components/PasswordRules';

export default function CustomerRegister() {
    const navigate = useNavigate();
    const { register, handleSubmit, formState: { errors, isSubmitting }, watch } = useForm();

    const onSubmit = async ({ firstName, lastName, ...values }) => {
        try {
            await api.post('/register', { ...values, name: `${firstName} ${lastName}`.trim() });
            enqueueSnackbar('Account created. Sign in to continue.', { variant: 'success' });
            navigate('/shoppingApp/login');
        } catch (err) {
            enqueueSnackbar(errorMessage(err), { variant: 'error' });
        }
    };

    return (
        <AuthLayout title="Create an account" points={['₹100 off every ₹2,000', 'Delivery is ₹40 per order.', 'Cash on delivery adds ₹10.']}>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                <div className="grid grid-cols-2 gap-3">
                    <Field label="First name" id="firstName" autoComplete="given-name" error={errors.firstName} registration={register('firstName', { required: 'Enter your first name' })} />
                    <Field label="Last name" id="lastName" autoComplete="family-name" error={errors.lastName} registration={register('lastName', { required: 'Enter your last name' })} />
                </div>
                <Field label="Username" id="username" autoComplete="username" error={errors.username} registration={register('username', { required: 'Choose a username', pattern: { value: /^[a-zA-Z0-9]{3,30}$/, message: 'Use 3 to 30 letters or numbers' } })} />
                <Field label="Email" id="email" type="email" autoComplete="email" error={errors.email} registration={register('email', { required: 'Enter your email', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' } })} />
                <div className="grid grid-cols-2 gap-3">
                    <Field label="Phone" id="phone" inputMode="numeric" autoComplete="tel" error={errors.phone} registration={register('phone', { required: 'Enter your phone number', pattern: { value: /^[1-9][0-9]{9}$/, message: 'Enter 10 digits' } })} />
                    <Field label="Gender" id="gender" error={errors.gender} registration={register('gender', { required: 'Choose one' })}>
                        <option value="">Choose</option><option value="female">Female</option><option value="male">Male</option><option value="others">Others</option>
                    </Field>
                </div>
                <Field label="Password" id="password" type="password" autoComplete="new-password" error={errors.password}
                    registration={register('password', { required: 'Choose a password', pattern: { value: PASSWORD, message: 'The password does not meet the rules below' } })} />
                <PasswordRules value={watch('password')} />
                <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-3">{isSubmitting ? 'Creating…' : 'Create account'}</button>
            </form>
            <p className="mt-5 text-sm">Already have an account? <Link className="link" to="/shoppingApp/login">Sign in</Link></p>
        </AuthLayout>
    );
}
