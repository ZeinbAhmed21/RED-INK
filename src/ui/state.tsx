import React, { createContext, useContext, useMemo } from '../vendor/react';
import { useStoredSave } from '../save';
import type { SaveHealth } from '../save';
import { useCaseNumber } from './case';
import type { Case } from '../cases/types';

export type TextSize = 'sm' | 'md' | 'lg';

/** One case's progress. Every case keeps its own, so opening a second case does not show the
 *  first one's finds, and going back to a closed case finds it as it was left. */
export type CaseSave = {
    seen: string[];
    asked: Record<string, string[]>;
    wrongs: number;
    visits: number;
    triedPeople: string[];
    triedEv: string[];
    step: number;
    closed: boolean;
    /** the charge she picked when the case closed, in her words, kept so the closed file carries
     *  the accusation she wrote on it */
    charge?: string | null;
    witness: string | null;
    /** the room has already changed once; it does not change again */
    gap: boolean;
    /** she has walked into this case before: the room is not new to her any more */
    entered?: boolean;
    /** how many times she has opened each spot: a second look is what a second reading waits for */
    looks?: Record<string, number>;
};

/** What the save holds: the settings, one case's progress per case number, and the cases she
 *  has finished at least once. Starting a case again clears its progress, and it must not
 *  take the later cases away with it: the doors she has opened stay open. */
export type Save = {
    v: 2;
    sound: boolean;
    text: TextSize;
    cases: Record<string, CaseSave>;
    cleared?: number[];
};

export const EMPTY_CASE: CaseSave = {
    seen: [],
    asked: {},
    wrongs: 0,
    visits: 0,
    triedPeople: [],
    triedEv: [],
    step: 1,
    closed: false,
    witness: null,
    gap: false,
};

export const EMPTY: Save = { v: 2, sound: true, text: 'md', cases: {}, cleared: [] };

/** A save from before the second case: one flat progress, belonging to the first case. */
type OldSave = CaseSave & { v: 1; sound: boolean; text: TextSize };

export function migrate(raw: unknown): Save {
    const old = raw as OldSave | Save | null;
    if (!old || typeof old !== 'object') return EMPTY;
    if ((old as Save).v === 2) {
        const s = old as Save;
        const cases = s.cases || {};
        // a save written before the cleared list existed has none, and its own closed cases must
        // count as cleared or one restart locks every door behind it
        const fromClosed = Object.keys(cases)
            .filter((k) => cases[k] && cases[k].closed)
            .map((k) => Number(k));
        const cleared = (s.cleared || []).concat(fromClosed.filter((n) => (s.cleared || []).indexOf(n) < 0));
        return { v: 2, sound: s.sound !== false, text: s.text || 'md', cases, cleared };
    }
    const o = old as OldSave;
    return {
        v: 2,
        sound: o.sound !== false,
        text: o.text || 'md',
        cleared: o.closed ? [1] : [],
        cases: {
            1: {
                seen: o.seen || [],
                asked: o.asked || {},
                wrongs: o.wrongs || 0,
                visits: o.visits || 0,
                triedPeople: o.triedPeople || [],
                triedEv: o.triedEv || [],
                step: o.step || 1,
                closed: !!o.closed,
                witness: o.witness || null,
                gap: !!o.gap,
            },
        },
    };
}

/** What a change to a case's progress looks like: fields to merge, or a function of the case as
 *  it stands. */
export type Patch = Partial<CaseSave> | ((prev: CaseSave) => Partial<CaseSave>);

/** The settings, and the progress of the case on screen, as one object for a screen to read. */
export type View = CaseSave & { sound: boolean; text: TextSize };

type Ctx = {
    save: View;
    /** every case's progress, for a list that shows them all at once */
    cases: Record<string, CaseSave>;
    ready: boolean;
    patch: (p: Patch) => void;
    /** the settings, which belong to the browser rather than to a case */
    settings: (p: { sound?: boolean; text?: TextSize }) => void;
    /** clear one case and only that one; the caller names it, so no screen can clear a case
     *  it is not standing in */
    reset: (caseN: number) => void;
    /** the cases she has finished at least once, whatever their save says now */
    cleared: number[];
    seenSpot: (id: string) => void;
    askedFor: (id: string) => string[];
    /** whether the save is landing, and whether a second tab is writing it too */
    saveHealth: SaveHealth;
};

const GameCtx = createContext<Ctx | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
    const [stored, setStored, ready, saveHealth] = useStoredSave<Save>('redink.save.v1', EMPTY);
    const n = useCaseNumber();
    const all = useMemo(() => migrate(stored), [stored]);
    const current = all.cases[n] || EMPTY_CASE;
    const save = useMemo<View>(() => ({ ...current, sound: all.sound, text: all.text }), [current, all.sound, all.text]);

    // built on the save as it stands, not on the one this render was drawn from: two
    // changes in the same tap both land
    const patch = (p: Patch) => {
        setStored((prev) => {
            const s = migrate(prev);
            const cur = s.cases[n] || EMPTY_CASE;
            const next = { ...cur, ...(typeof p === 'function' ? p(cur) : p) };
            const cleared =
                next.closed && (s.cleared || []).indexOf(n) < 0 ? (s.cleared || []).concat([n]) : s.cleared || [];
            return { ...s, cleared, cases: { ...s.cases, [n]: next } };
        });
    };

    const settings = (p: { sound?: boolean; text?: TextSize }) => {
        setStored((prev) => ({ ...migrate(prev), ...p }));
    };

    // starting a case again clears that case, not the other ones. The case is named by the
    // caller: the route's own number is 1 everywhere outside a case, so reading it here
    // made the settings screen wipe case 1 from anywhere.
    const reset = (caseN: number) => {
        setStored((prev) => {
            const s = migrate(prev);
            const cases = { ...s.cases };
            const wasClosed = Boolean(cases[caseN] && cases[caseN].closed);
            delete cases[caseN];
            // a case she had finished stays behind her, whatever the restart does to its progress
            const cleared =
                wasClosed && (s.cleared || []).indexOf(caseN) < 0 ? (s.cleared || []).concat([caseN]) : s.cleared || [];
            return { ...s, cleared, cases };
        });
    };

    const value = useMemo<Ctx>(
        () => ({
            save,
            cases: all.cases,
            cleared: all.cleared || [],
            ready,
            patch,
            settings,
            reset,
            seenSpot: (id: string) => {
                patch((prev) => (prev.seen.indexOf(id) >= 0 ? {} : { seen: prev.seen.concat([id]) }));
            },
            askedFor: (id: string) => save.asked[id] || [],
            saveHealth,
        }),
        [save, all, ready, n, saveHealth],
    );

    return <GameCtx.Provider value={value}>{children}</GameCtx.Provider>;
}

export function useGame(): Ctx {
    const c = useContext(GameCtx);
    if (!c) throw new Error('no game context');
    return c;
}

/** What a journal line waits for, against the progress it is checked on. */
export function needMet(need: { spot?: string; said?: [string, string] }, save: { seen: string[]; asked: Record<string, string[]> }): boolean {
    if (need.spot && save.seen.indexOf(need.spot) < 0) return false;
    if (need.said) {
        const [w, q] = need.said;
        if ((save.asked[w] || []).indexOf(q) < 0) return false;
    }
    return true;
}

/** Whether a case's door is behind her: closed now, or closed at least once. Starting a case
 *  again clears its progress and must not take the later cases away with it. */
export function doneFn(cases: Record<string, CaseSave>, cleared: number[]): (m: number) => boolean {
    return (m: number) => (cleared || []).indexOf(m) >= 0 || Boolean(cases[m] && cases[m].closed);
}

/** How many of the room's own spots she has looked at. A case's extra spots belong to its
 *  own mechanic and are not part of the count, so this can never read 14 of 12. It is here
 *  rather than on one screen because the front page and the cases list both count it. */
export function spotsSeen(c: Case, seen: string[]): number {
    return seen.filter((id) => c.data.spots.some((sp) => sp.id === id)).length;
}

export const scaleFor = (t: TextSize) => (t === 'sm' ? 0.92 : t === 'lg' ? 1.18 : 1);
