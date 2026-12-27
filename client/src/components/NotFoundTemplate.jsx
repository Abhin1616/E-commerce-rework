import EmptyState from './EmptyState';

export default function NotFoundTemplate() {
    return <EmptyState title="Page not found" text="The address may be wrong, or the page has moved." to="/shoppingApp/home" action="Go to the home page" />;
}
