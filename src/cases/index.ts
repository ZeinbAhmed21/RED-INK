// The case registry. One line per case; the engine and the shell only ever read from here.

import { caseOne } from './case-01';
import { caseTwo } from './case-02';
import { caseThree } from './case-03';
import type { Case, CaseMeta } from './types';

export const CASES: CaseMeta[] = [
    { n: 1, title: 'الشقة المقفولة', open: true },
    { n: 2, title: 'الساعة اللي بتسبق ٢٠ دقيقة', open: true },
    { n: 3, title: 'الشاهد اللي شاف الأوضة في المراية', open: true },
    { n: 4, title: 'الدش اللي اشتغل في ساعة مفيش مياه', open: false },
    { n: 5, title: 'الاعتراف اللي كان كدب', open: false },
    { n: 6, title: 'الجنازة اللي اتعملت مرتين', open: false },
    { n: 7, title: 'الكرسي الناقص', open: false },
    { n: 8, title: 'الشاهدة العمياء', open: false },
];

const BUILT: Record<number, Case> = { 1: caseOne, 2: caseTwo, 3: caseThree };

export function getCase(n: number): Case | null {
    return BUILT[n] || null;
}

export const CASE_ONE = caseOne;
