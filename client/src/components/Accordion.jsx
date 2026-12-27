import { PlusIcon } from '@heroicons/react/24/outline';

export default function Accordion({ title, open, children }) {
    return (
        <details className="group border-b border-espresso/10" open={open}>
            <summary className="flex cursor-pointer list-none items-center justify-between py-4 font-semibold">
                {title}<PlusIcon className="h-5 w-5 transition duration-300 group-open:rotate-45" />
            </summary>
            <div className="pb-5 text-sm leading-7 text-muted">{children}</div>
        </details>
    );
}
