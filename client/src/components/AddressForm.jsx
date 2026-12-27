import { useForm } from 'react-hook-form';
import Field from './Field';
import { STATES } from '../lib/shop';

const FIELDS = ['addressType', 'buildingName', 'street', 'district', 'state', 'pincode', 'phone', 'landmark'];

export default function AddressForm({ title, values, submitLabel, onSave }) {
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
        values: values && Object.fromEntries(FIELDS.map((key) => [key, String(values[key] ?? '')])),
    });
    const required = (message) => ({ required: message, setValueAs: (v) => v.trim() });

    // The server rejects an empty landmark, so leave it out.
    const submit = ({ landmark, ...rest }) => onSave(landmark?.trim() ? { ...rest, landmark: landmark.trim() } : rest);

    return (
        <div className="mx-auto w-full max-w-2xl px-5 pt-10">
            <form onSubmit={handleSubmit(submit)} className="panel grid gap-4 sm:grid-cols-2 sm:!p-8" noValidate>
                <h1 className="h-page sm:col-span-2">{title}</h1>
                <Field label="Address type" id="addressType" error={errors.addressType} registration={register('addressType')}>
                    <option value="home">Home</option><option value="work">Work</option>
                </Field>
                <Field label="Phone" id="phone" inputMode="numeric" error={errors.phone} registration={register('phone', { required: 'Enter a phone number', pattern: { value: /^[1-9][0-9]{9}$/, message: 'Enter 10 digits' } })} />
                <Field label="House or building" id="buildingName" error={errors.buildingName} registration={register('buildingName', required('Enter the house or building'))} />
                <Field label="Street" id="street" error={errors.street} registration={register('street', required('Enter the street'))} />
                <Field label="District" id="district" error={errors.district} registration={register('district', required('Enter the district'))} />
                <Field label="State" id="state" error={errors.state} registration={register('state', { required: 'Choose a state' })}>
                    <option value="">Choose a state</option>
                    {STATES.map((s) => <option key={s}>{s}</option>)}
                </Field>
                <Field label="Pincode" id="pincode" inputMode="numeric" error={errors.pincode} registration={register('pincode', { required: 'Enter the pincode', pattern: { value: /^[1-9][0-9]{5}$/, message: 'Enter 6 digits' } })} />
                <Field label="Landmark (optional)" id="landmark" registration={register('landmark')} />
                <button type="submit" disabled={isSubmitting} className="btn-primary py-3 sm:col-span-2">{submitLabel}</button>
            </form>
        </div>
    );
}
