/** Which art direction the rooms are shown in. Chosen once at the door, then carried across
 *  the whole game: the same room, the same people, a different mood. */
export type LookId = '1' | '2' | '3';

const asked = typeof location === 'undefined' ? '' : new URLSearchParams(location.search).get('look');

/** 1 dark and close, 2 cold and clinical, 3 the street through the bars. */
export const LOOK: LookId = asked === '2' ? '2' : asked === '3' ? '3' : '1';

/** The look is also a class on the page, so the type and the panels change with it. */
if (typeof document !== 'undefined') document.documentElement.dataset.look = LOOK;
