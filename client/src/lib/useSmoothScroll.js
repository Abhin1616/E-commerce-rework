import { useEffect, useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let lenis = null;

export function useSmoothScroll() {
    const { key } = useLocation();

    useEffect(() => {
        // Stop the browser putting an old scroll position back on Back and Forward.
        window.history.scrollRestoration = 'manual';
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
        lenis = new Lenis({ autoRaf: true, lerp: 0.11 });
        lenis.on('scroll', ScrollTrigger.update);
        return () => { lenis.destroy(); lenis = null; };
    }, []);

    // Lenis keeps its own scroll position, so it has to be told as well as the window.
    useLayoutEffect(() => {
        lenis?.scrollTo(0, { immediate: true, force: true });
        window.scrollTo(0, 0);
    }, [key]);
}
