import gsap from 'gsap';

// Sends a copy of the product photo into the cart icon, so it is clear where the item went.
export function flyToCart(photo) {
    const cart = document.querySelector('[data-cart]');
    if (!photo || !cart || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return Promise.resolve();
    const from = photo.getBoundingClientRect();
    // Nothing to show if the photo has been scrolled out of view.
    if (!from.width || from.bottom < 0 || from.top > window.innerHeight) return Promise.resolve();
    const to = cart.getBoundingClientRect();

    const copy = photo.cloneNode();
    copy.alt = '';
    copy.className = 'pointer-events-none fixed z-[60] object-contain';
    copy.style.cssText = `left:${from.left}px;top:${from.top}px;width:${from.width}px;height:${from.height}px`;
    document.body.append(copy);

    const x = to.left + to.width / 2 - (from.left + from.width / 2);
    const y = to.top + to.height / 2 - (from.top + from.height / 2);

    return new Promise((resolve) => {
        // Different easing across and up gives the path a curve.
        gsap.timeline({
            onComplete: () => {
                copy.remove();
                gsap.fromTo(cart, { scale: 1.35 }, { scale: 1, duration: 0.45, ease: 'back.out(3)', clearProps: 'transform' });
                resolve();
            },
        })
            .to(copy, { x, duration: 0.7, ease: 'power1.in' }, 0)
            .to(copy, { y, duration: 0.7, ease: 'power3.in' }, 0)
            .to(copy, { scale: 24 / from.width, duration: 0.7, ease: 'power2.out' }, 0);
    });
}
