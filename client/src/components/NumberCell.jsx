import { useEffect, useState } from 'react';

// A number edited in place. It saves when you press Enter or leave the box.
export default function NumberCell({ label, value, min, warn, onSave }) {
    const [text, setText] = useState(String(value));
    useEffect(() => { setText(String(value)); }, [value]);

    const save = async () => {
        const number = Number(text);
        if (text === '' || !Number.isInteger(number) || number < min) return setText(String(value));
        if (number !== value) await onSave(number).catch(() => setText(String(value)));
    };

    return (
        <label className="block text-xs text-muted">{label}
            <input inputMode="numeric" value={text} onChange={(e) => setText(e.target.value.replace(/\D/g, ''))} onBlur={save}
                onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }}
                className={`mt-1 block w-24 rounded-xl border bg-white px-3 py-2 text-sm font-semibold outline-none focus:border-caramel ${warn ? 'border-red-300 text-red-700' : 'border-line text-espresso'}`} />
        </label>
    );
}
