// Which case the screen is showing. The path says it, so a case is a route and nothing else:
// every screen reads its own case from here instead of importing one case's folder.

import { CASES, CASE_ONE, getCase } from '../cases';
import type { Case } from '../cases/types';
import { usePath } from './router';

/** The case number a path names, or 1 when it names none. */
export function caseNumberFromPath(path: string): number {
    const m = /^\/case\/(\d+)(\/|$)/.exec(path);
    return m ? Number(m[1]) : 1;
}

export function useCaseNumber(): number {
    return caseNumberFromPath(usePath());
}

/** The case this screen is showing. A number with no case behind it reads as the first one. */
export function useCase(): Case {
    return getCase(useCaseNumber()) || CASE_ONE;
}

/** A path inside the case on screen. */
export function casePath(n: number, rest?: string): string {
    return '/case/' + n + (rest ? '/' + rest : '');
}

/** A path inside the case on screen, as a function of the rest of the path. */
export function useCasePaths(): (rest?: string) => string {
    const n = useCaseNumber();
    return (rest?: string) => casePath(n, rest);
}

/** The case list, with the number of each case in front of it. */
export function caseList(): { n: number; title: string; open: boolean }[] {
    return CASES;
}
