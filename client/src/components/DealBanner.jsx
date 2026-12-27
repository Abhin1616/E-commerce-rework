import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRightIcon, PauseIcon, PlayIcon } from '@heroicons/react/24/solid';
import gsap from 'gsap';
import { api } from '../lib/api';
import { money } from '../lib/shop';

// Only offers the shop really applies go here.
const SLIDES = [
    { word: 'Watches', title: '₹100 off every ₹2,000', text: 'Taken off your order at checkout.', category: 'Accessories', cta: 'Shop accessories' },
    { word: 'Tech', title: 'Laptops and phones', text: 'Tablets and accessories for them too.', category: 'Electronics', cta: 'Shop electronics' },
    { word: 'Home', title: 'Furniture and decor', text: 'Beds, sofas, lamps and plants.', category: 'Home', cta: 'Shop home' },
];
const SECONDS = 6;
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function DealBanner() {
    const [index, setIndex] = useState(0);
    const [paused, setPaused] = useState(reduced);
    const [held, setHeld] = useState(false);
    const [stars, setStars] = useState({});
    const stage = useRef(null);
    const touch = useRef(0);
    const slide = SLIDES[index];
    const star = stars[slide.category];

    useEffect(() => {
        SLIDES.forEach(({ category }) => {
            api.get('/products', { params: { category, sort: 'price-desc', limit: 1 } })
                .then((res) => setStars((old) => ({ ...old, [category]: res.data.products[0] })))
                .catch(() => {});
        });
    }, []);

    useEffect(() => {
        if (paused || held) return undefined;
        const timer = setTimeout(() => setIndex((i) => (i + 1) % SLIDES.length), SECONDS * 1000);
        return () => clearTimeout(timer);
    }, [index, paused, held]);

    useLayoutEffect(() => {
        if (reduced()) return undefined;
        const context = gsap.context(() => {
            gsap.from('[data-copy]', { yPercent: 40, opacity: 0, duration: 0.8, stagger: 0.09, ease: 'power4.out' });
            gsap.from('[data-word]', { xPercent: 12, opacity: 0, duration: 1.4, ease: 'power3.out' });
            gsap.from('[data-star]', { y: 60, scale: 0.85, rotate: 6, opacity: 0, duration: 1.1, ease: 'power3.out' });
        }, stage);
        return () => context.revert();
    }, [index, star?._id]);

    // The product drifts a little towards the pointer.
    const tilt = (event) => {
        if (reduced() || event.pointerType !== 'mouse') return;
        const box = event.currentTarget.getBoundingClientRect();
        gsap.to('[data-drift]', { x: ((event.clientX - box.left) / box.width - 0.5) * 30, y: ((event.clientY - box.top) / box.height - 0.5) * 20, duration: 0.8 });
    };
    const swipe = (event) => {
        const distance = event.changedTouches[0].clientX - touch.current;
        if (Math.abs(distance) > 50) setIndex((i) => (i + (distance < 0 ? 1 : -1) + SLIDES.length) % SLIDES.length);
    };

    return (
        <section aria-roledescription="carousel" aria-label="Offers" className="overflow-hidden bg-espresso text-cream"
            onPointerMove={tilt} onTouchStart={(e) => { touch.current = e.touches[0].clientX; }} onTouchEnd={swipe}>
            <div ref={stage} className="wrap relative grid min-h-[34rem] items-center gap-6 pb-36 pt-10 md:grid-cols-[1.1fr_1fr] lg:min-h-[40rem]">
                <p data-word aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-2 select-none text-center font-display text-[24vw] font-light leading-none text-cream/[0.05] md:top-8 md:text-right xl:text-[20rem]">{slide.word}</p>
                <div className="relative z-10" onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
                    <h1 data-copy className="max-w-xl font-display text-[clamp(2.75rem,6.5vw,5.5rem)] font-light leading-[1.02] tracking-tight">{slide.title}</h1>
                    <p data-copy className="mt-5 text-lg text-cream/70">{slide.text}</p>
                    <div data-copy className="mt-8"><Link to={`/shoppingApp/shop?category=${slide.category}`} className="btn bg-sand px-7 py-3.5 text-espresso hover:bg-cream">{slide.cta}<ArrowRightIcon className="h-4 w-4" /></Link></div>
                </div>
                <div className="relative z-10 flex h-64 items-center justify-center md:h-[28rem]">
                    <div aria-hidden="true" className="absolute aspect-square h-[92%] rounded-full bg-gradient-to-b from-caramel to-espresso-soft" />
                    {star && (
                        <div data-drift className="relative h-full w-full">
                            <Link data-star to={`/shoppingApp/products/${star._id}`} className="block h-full w-full">
                                <img src={star.image?.[0]?.url} alt={star.productName} className="h-full w-full object-contain p-4 drop-shadow-[0_30px_30px_rgba(0,0,0,0.45)]" />
                            </Link>
                            <p data-star className="absolute bottom-0 right-0 rounded-2xl bg-cream/10 px-4 py-3 text-sm backdrop-blur-md">
                                <span className="block max-w-[11rem] truncate">{star.productName}</span>
                                <span className="font-semibold text-sand">{money(star.price)}</span>
                            </p>
                        </div>
                    )}
                </div>
                <div className="absolute inset-x-5 bottom-24 z-10 flex items-center gap-3 sm:inset-x-8 lg:inset-x-12">
                    {SLIDES.map((s, i) => (
                        <button key={s.word} onClick={() => setIndex(i)} aria-label={`Show offer ${i + 1}: ${s.title}`} aria-current={i === index} className="h-6 w-16">
                            <span className="block h-0.5 w-full overflow-hidden bg-cream/20">
                                <span key={`${index}-${paused}-${held}`} className="block h-full origin-left bg-sand"
                                    style={i !== index ? { transform: 'scaleX(0)' } : paused || held ? {} : { animation: `fill ${SECONDS}s linear forwards` }} />
                            </span>
                        </button>
                    ))}
                    <button onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play offers' : 'Pause offers'} className="text-cream/60 hover:text-cream">
                        {paused ? <PlayIcon className="h-4 w-4" /> : <PauseIcon className="h-4 w-4" />}
                    </button>
                </div>
            </div>
        </section>
    );
}
