import { useEffect, useState } from 'react';
import { Dialog } from '@headlessui/react';
import { ChevronLeftIcon, ChevronRightIcon, XMarkIcon } from '@heroicons/react/24/outline';

// Full screen photos. Click a photo to magnify it, then move the mouse to look around.
export default function PhotoViewer({ photos, index, name, open, onClose, onChange }) {
    const [zoomed, setZoomed] = useState(false);
    const [origin, setOrigin] = useState('50% 50%');
    const many = photos.length > 1;
    const step = (by) => onChange((index + by + photos.length) % photos.length);

    useEffect(() => { setZoomed(false); }, [index, open]);

    const keys = (event) => {
        if (!many) return;
        if (event.key === 'ArrowRight') step(1);
        if (event.key === 'ArrowLeft') step(-1);
    };
    const look = (event) => {
        const box = event.currentTarget.getBoundingClientRect();
        setOrigin(`${((event.clientX - box.left) / box.width) * 100}% ${((event.clientY - box.top) / box.height) * 100}%`);
    };
    const round = 'absolute top-1/2 -translate-y-1/2 rounded-full bg-white p-3 shadow-lg hover:bg-cream';

    return (
        <Dialog open={open} onClose={onClose} className="relative z-50" onKeyDown={keys}>
            <Dialog.Panel data-lenis-prevent className="fixed inset-0 flex flex-col bg-tile text-espresso">
                <div className="flex items-center justify-between gap-4 px-5 py-4">
                    <Dialog.Title className="truncate font-display text-xl">{name}</Dialog.Title>
                    <button onClick={onClose} aria-label="Close photos" className="rounded-full p-2 hover:bg-espresso/10"><XMarkIcon className="h-6 w-6" /></button>
                </div>
                <div className="relative min-h-0 flex-1">
                    <button onClick={(e) => { look(e); setZoomed((z) => !z); }} onPointerMove={look} aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
                        className={`block h-full w-full overflow-hidden ${zoomed ? 'cursor-zoom-out touch-none' : 'cursor-zoom-in'}`}>
                        <img src={photos[index]?.url} alt={name} style={{ transformOrigin: origin, transform: zoomed ? 'scale(2.2)' : 'none' }} className="h-full w-full object-contain p-4 transition-transform duration-300" />
                    </button>
                    {many && (
                        <>
                            <button onClick={() => step(-1)} aria-label="Previous photo" className={`${round} left-4`}><ChevronLeftIcon className="h-5 w-5" /></button>
                            <button onClick={() => step(1)} aria-label="Next photo" className={`${round} right-4`}><ChevronRightIcon className="h-5 w-5" /></button>
                        </>
                    )}
                </div>
                <p className="py-4 text-center text-sm text-muted">{many ? `${index + 1} of ${photos.length}` : ''}</p>
            </Dialog.Panel>
        </Dialog>
    );
}
