import { useForm } from 'react-hook-form';
import { enqueueSnackbar } from 'notistack';
import { useSeller } from '../../lib/useSeller';
import { sellerApi } from '../../lib/api';
import PageState from '../../components/PageState';
import SellerFields from '../../components/SellerFields';

function ProfileForm({ seller, onSaved, fail }) {
    const { register, handleSubmit, formState: { errors, isSubmitting, isDirty } } = useForm({
        values: {
            name: seller.name, businessName: seller.businessName, phone: String(seller.phone), gender: seller.gender,
            address: { ...seller.address, pincode: String(seller.address.pincode) },
        },
    });
    const save = async (values) => {
        const { street, district, state, pincode } = values.address;
        try {
            await sellerApi.patch('/profile', { ...values, address: { street, district, state, pincode } });
            enqueueSnackbar('Profile saved', { variant: 'success' });
            onSaved();
        } catch (err) {
            fail(err);
        }
    };
    return (
        <form onSubmit={handleSubmit(save)} className="panel space-y-5" noValidate>
            <p className="text-sm text-muted">{seller.email} · @{seller.username}</p>
            <SellerFields register={register} errors={errors} />
            <button type="submit" disabled={!isDirty || isSubmitting} className="btn-primary">Save changes</button>
        </form>
    );
}

export default function SellerProfile() {
    const { data, error, load, fail } = useSeller('/profile');
    if (!data) return <PageState error={error} />;
    return (
        <>
            <h1 className="h-page mb-6">{data.businessName}</h1>
            <ProfileForm seller={data} onSaved={load} fail={fail} />
        </>
    );
}
