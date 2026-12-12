import { useRef } from '../vendor/react';

/** The room's own scroll, kept while a note is open and put back the moment it closes.
 *
 *  Opening a note makes the page taller, and the browser scrolls whatever container holds the
 *  room to keep the sheet in view. Closing the note took the sheet away but left that scroll
 *  behind, so the title and the back link ended up off the top of the page and the room jumped
 *  the first time anything moved again. */
export function useScrollMemory(wrapRef: { current: HTMLDivElement | null }) {
    const savedScroll = useRef<Array<[Element, number, number]>>([]);

    const remember = () => {
        const list: Array<[Element, number, number]> = [];
        let el: Element | null = wrapRef.current;
        while (el) {
            if (el.scrollHeight > el.clientHeight + 1) list.push([el, el.scrollTop, el.scrollLeft]);
            el = el.parentElement;
        }
        const root = document.scrollingElement;
        if (root) list.push([root, root.scrollTop, root.scrollLeft]);
        savedScroll.current = list;
    };

    const restore = () => {
        const list = savedScroll.current;
        savedScroll.current = [];
        if (!list.length) return;
        const put = () => {
            for (const [el, top, left] of list) {
                el.scrollTop = top;
                el.scrollLeft = left;
            }
        };
        put();
        requestAnimationFrame(put);
    };

    return { remember, restore };
}
