import { CheckCircleIcon } from '@heroicons/react/24/solid';

export const PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,30}$/;

const RULES = [
    ['8 to 30 characters', (v) => v.length >= 8 && v.length <= 30],
    ['A capital and a small letter', (v) => /[a-z]/.test(v) && /[A-Z]/.test(v)],
    ['A number', (v) => /\d/.test(v)],
    ['One of @ $ ! % * ? &', (v) => /[@$!%*?&]/.test(v)],
];

export default function PasswordRules({ value = '' }) {
    return (
        <ul className="grid grid-cols-2 gap-1.5 text-xs">
            {RULES.map(([label, test]) => (
                <li key={label} className={`flex items-center gap-1.5 ${test(value) ? 'text-green-800' : 'text-muted'}`}>
                    <CheckCircleIcon className={`h-4 w-4 ${test(value) ? '' : 'opacity-30'}`} />{label}
                </li>
            ))}
        </ul>
    );
}
