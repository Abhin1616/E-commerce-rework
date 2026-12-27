import Field from './Field';
import { STATES } from '../lib/shop';

const phone = { required: 'Enter your phone number', pattern: { value: /^[1-9][0-9]{9}$/, message: 'Enter 10 digits' } };

// Fields shared by seller sign-up and the seller profile.
export default function SellerFields({ register, errors }) {
    const required = (message) => ({ required: message, setValueAs: (v) => v.trim() });
    return (
        <>
            <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Your name" id="name" autoComplete="name" error={errors.name} registration={register('name', required('Enter your name'))} />
                <Field label="Business name" id="businessName" error={errors.businessName} registration={register('businessName', required('Enter the business name'))} />
                <Field label="Phone" id="phone" inputMode="numeric" error={errors.phone} registration={register('phone', phone)} />
                <Field label="Gender" id="gender" error={errors.gender} registration={register('gender', { required: 'Choose one' })}>
                    <option value="">Choose</option><option value="female">Female</option><option value="male">Male</option><option value="others">Others</option>
                </Field>
                <Field label="Street" id="street" error={errors.address?.street} registration={register('address.street', required('Enter the street'))} />
                <Field label="District" id="district" error={errors.address?.district} registration={register('address.district', required('Enter the district'))} />
                <Field label="State" id="state" error={errors.address?.state} registration={register('address.state', { required: 'Choose a state' })}>
                    <option value="">Choose</option>{STATES.map((s) => <option key={s}>{s}</option>)}
                </Field>
                <Field label="Pincode" id="pincode" inputMode="numeric" error={errors.address?.pincode} registration={register('address.pincode', { required: 'Enter the pincode', pattern: { value: /^[1-9][0-9]{5}$/, message: 'Enter 6 digits' } })} />
            </div>
        </>
    );
}
