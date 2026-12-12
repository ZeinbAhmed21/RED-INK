// The case registry. One line per case; the engine and the shell only ever read from here.

import { caseOne } from './case-01';
import { caseTwo } from './case-02';
import { caseThree } from './case-03';
import { caseFour } from './case-04';
import { caseFive } from './case-05';
import { caseSix } from './case-06';
import { caseSeven } from './case-07';
import { caseEight } from './case-08';
import type { Case, CaseMeta } from './types';

export const CASES: CaseMeta[] = [
    { n: 1, title: 'الشقة المقفولة', open: true },
    { n: 2, title: 'الساعة اللي بتسبق ٢٠ دقيقة', open: true },
    { n: 3, title: 'الشاهد اللي شاف الأوضة في المراية', open: true },
    { n: 4, title: 'الدش اللي اشتغل في ساعة مفيش مياه', open: true },
    { n: 5, title: 'الاعتراف اللي كان كدب', open: true },
    { n: 6, title: 'الجنازة اللي اتعملت مرتين', open: true },
    { n: 7, title: 'الكرسي الناقص', open: true },
    { n: 8, title: 'الشاهدة العمياء', open: true },
];

/** The order the doors open in. A case is reachable only once every case before it is closed.
 *  All eight are in it now: the last door is the one the whole story has been walking towards. */
export const CHAIN = [1, 2, 3, 4, 5, 6, 7, 8];

/** Whether a case can be walked into, given which cases are closed. */
export function reachable(n: number, closed: (m: number) => boolean): boolean {
    const i = CHAIN.indexOf(n);
    if (i < 0) return false;
    for (let k = 0; k < i; k++) {
        if (!closed(CHAIN[k])) return false;
    }
    return true;
}

/** The earliest case still standing between her and this one, or null when nothing is. */
export function firstUnsolved(n: number, closed: (m: number) => boolean): number | null {
    const i = CHAIN.indexOf(n);
    if (i < 0) return null;
    for (let k = 0; k < i; k++) {
        if (!closed(CHAIN[k])) return CHAIN[k];
    }
    return null;
}

/** The case that opens the door to this one, or null for the first. */
export function before(n: number): number | null {
    const i = CHAIN.indexOf(n);
    return i > 0 ? CHAIN[i - 1] : null;
}

const BUILT: Record<number, Case> = { 1: caseOne, 2: caseTwo, 3: caseThree, 4: caseFour, 5: caseFive, 6: caseSix, 7: caseSeven, 8: caseEight };

export function getCase(n: number): Case | null {
    return BUILT[n] || null;
}

export const CASE_ONE = caseOne;
