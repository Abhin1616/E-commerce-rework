import { STATUS } from '../lib/orderStatus';

export default function StatusBadge({ status }) {
    return <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${STATUS[status].tone}`}>{STATUS[status].label}</span>;
}
