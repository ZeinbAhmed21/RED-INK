import { useEffect, useState } from '../vendor/react';

/** How tall the room's stage is: as wide as the card, and never taller than a phone screen. */
export function useStageHeight(wrapRef: { current: HTMLDivElement | null }): number {
    const [stageH, setStageH] = useState(420);

    useEffect(() => {
        const el = wrapRef.current;
        if (!el) return;
        const measure = () => {
            const w = el.clientWidth || 360;
            const h = w >= 700 ? Math.min(Math.round(w * 0.6), 520) : Math.min(Math.max(Math.round(w * 1.3), 300), 540);
            setStageH(h);
        };
        measure();
        const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
        ro?.observe(el);
        window.addEventListener('resize', measure);
        return () => {
            ro?.disconnect();
            window.removeEventListener('resize', measure);
        };
    }, []);

    return stageH;
}
