// Placeholder while a seller page loads, or the reason it did not.
export default function PageState({ error }) {
    if (error) return <p role="alert" className="panel text-sm">{error}</p>;
    return (
        <div aria-label="Loading" className="space-y-4">
            <div className="shimmer h-10 w-1/3" /><div className="shimmer h-32" /><div className="shimmer h-64" />
        </div>
    );
}
