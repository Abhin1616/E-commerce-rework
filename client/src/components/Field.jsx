import { useState } from 'react';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';

// A labelled input, select or textarea that shows its own error.
export default function Field({ label, id, error, registration, children, type, textarea, ...props }) {
    const [shown, setShown] = useState(false);
    const common = { id, 'aria-invalid': !!error, className: `field ${error ? '!border-red-600' : ''}`, ...registration, ...props };
    const password = type === 'password';

    return (
        <div>
            <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
            <div className="relative">
                {children ? <select {...common}>{children}</select>
                    : textarea ? <textarea rows={5} {...common} />
                        : <input type={password && shown ? 'text' : type} {...common} />}
                {password && (
                    <button type="button" onClick={() => setShown((s) => !s)} aria-label={shown ? 'Hide password' : 'Show password'} className="absolute right-4 top-3 text-muted hover:text-espresso">
                        {shown ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                    </button>
                )}
            </div>
            {error && <p className="page-in mt-1 text-xs font-medium text-red-700">{error.message}</p>}
        </div>
    );
}
