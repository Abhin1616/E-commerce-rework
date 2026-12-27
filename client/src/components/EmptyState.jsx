import { Link } from 'react-router-dom';

export default function EmptyState({ title, text, to = '/shoppingApp/shop', action = 'Browse products', onClick }) {
    return (
        <div className="mx-auto max-w-md px-4 py-24 text-center">
            <h2 className="h-section">{title}</h2>
            {text && <p className="mt-2 text-sm text-muted">{text}</p>}
            {onClick
                ? <button onClick={onClick} className="btn-primary mt-6">{action}</button>
                : <Link to={to} className="btn-primary mt-6">{action}</Link>}
        </div>
    );
}
