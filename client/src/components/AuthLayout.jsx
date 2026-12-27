import { STORE_NAME } from '../lib/shop';

export default function AuthLayout({ title, text, points, children }) {
    return (
        <div className="wrap pt-6">
            <div className="grid overflow-hidden rounded-[2.5rem] bg-white lg:grid-cols-2">
                <aside className="relative hidden flex-col justify-end overflow-hidden bg-espresso p-12 text-cream lg:flex">
                    <div aria-hidden="true" className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-gradient-to-b from-caramel to-espresso-soft" />
                    <div aria-hidden="true" className="absolute -right-4 top-40 h-40 w-40 rounded-full bg-sand" />
                    <p className="relative font-display text-5xl font-light leading-tight">{points?.[0] || `Welcome to ${STORE_NAME}`}</p>
                    <ul className="relative mt-6 space-y-2 text-cream/70">{points?.slice(1).map((p) => <li key={p}>{p}</li>)}</ul>
                </aside>
                <div className="px-6 py-10 sm:px-14 sm:py-16">
                    <div className="mx-auto max-w-md">
                        <h1 className="h-page">{title}</h1>
                        {text && <p className="mt-2 text-sm text-muted">{text}</p>}
                        <div className="mt-8">{children}</div>
                    </div>
                </div>
            </div>
        </div>
    );
}
