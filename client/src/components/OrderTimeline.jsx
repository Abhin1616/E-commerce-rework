import { CheckIcon } from '@heroicons/react/24/solid';
import { STATUS, STEPS } from '../lib/orderStatus';
import { dateTime } from '../lib/format';

// Where an order is. `times` holds the date each stage was reached, when known.
export default function OrderTimeline({ stage, times = {} }) {
    if (stage === 'cancelled') return <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-800">Cancelled{times.cancelled && ` on ${dateTime(times.cancelled)}`}</p>;
    const reached = STEPS.indexOf(stage);
    return (
        <ol className="grid grid-cols-4 text-center text-xs sm:text-sm">
            {STEPS.map((step, i) => (
                <li key={step} aria-current={i === reached ? 'step' : undefined} className="relative">
                    {i > 0 && <span aria-hidden="true" className={`absolute right-1/2 top-3 h-0.5 w-full ${i <= reached ? 'bg-caramel' : 'bg-line'}`} />}
                    <span className={`relative mx-auto flex h-6 w-6 items-center justify-center rounded-full ${i <= reached ? 'bg-caramel text-white' : 'border-2 border-line bg-white'}`}>
                        {i <= reached && <CheckIcon className="h-3.5 w-3.5" />}
                    </span>
                    <span className={`mt-2 block ${i <= reached ? 'font-semibold' : 'text-muted'}`}>{STATUS[step].label}</span>
                    {times[step] && <span className="block text-[11px] text-muted">{dateTime(times[step])}</span>}
                </li>
            ))}
        </ol>
    );
}

// The date each stage was reached by every item still in the order.
export function stageTimes(items, placedAt) {
    const latest = (field) => items.map((item) => item[field]).filter(Boolean).sort().at(-1);
    return { placed: placedAt, packed: latest('packedAt'), shipped: latest('shippedAt'), delivered: latest('deliveredAt'), cancelled: latest('cancelledAt') };
}
