export default function Switch({ checked, onChange, label }) {
    return (
        <button type="button" role="switch" aria-checked={checked} aria-label={label} title={checked ? 'Listed in the shop' : 'Hidden from the shop'} onClick={onChange}
            className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? 'bg-caramel' : 'bg-espresso/20'}`}>
            <span className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${checked ? 'translate-x-5' : ''}`} />
        </button>
    );
}
