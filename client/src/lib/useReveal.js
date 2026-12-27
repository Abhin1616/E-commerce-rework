import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Brings the marked children in, one after another, the first time they are scrolled to.
export function useReveal() {
    const ref = useRef(null);
    useLayoutEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
        const context = gsap.context(() => {
            gsap.from('[data-reveal]', { y: 48, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: ref.current, start: 'top 85%', once: true } });
        }, ref);
        return () => context.revert();
    }, []);
    return ref;
}
