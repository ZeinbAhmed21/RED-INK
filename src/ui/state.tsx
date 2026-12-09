import React, { createContext, useContext, useMemo } from '../vendor/react';
import { useStoredSave } from '../save';

export type TextSize = 'sm' | 'md' | 'lg';

export type Save = {
    v: 1;
    seen: string[];
    asked: Record<string, string[]>;
    wrongs: number;
    visits: number;
    triedPeople: string[];
    triedEv: string[];
    step: number;
    closed: boolean;
    sound: boolean;
    text: TextSize;
    witness: string | null;
    /** the flat has already changed once; it does not change again */
    gap: boolean;
};

export const EMPTY: Save = {
    v: 1,
    seen: [],
    asked: {},
    wrongs: 0,
    visits: 0,
    triedPeople: [],
    triedEv: [],
    step: 1,
    closed: false,
    sound: true,
    text: 'md',
    witness: null,
    gap: false,
};

/** A change to the save: fields to merge, or a function of the save as it stands. */
export type Patch = Partial<Save> | ((prev: Save) => Partial<Save>);

type Ctx = {
    save: Save;
    ready: boolean;
    patch: (p: Patch) => void;
    reset: () => void;
    seenSpot: (id: string) => void;
    askedFor: (id: string) => string[];
};

const GameCtx = createContext<Ctx | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
    const [save, setSave, ready] = useStoredSave<Save>('redink.save.v1', EMPTY);

    // built on the save as it stands, not on the one this render was drawn from: two
    // changes in the same tap both land
    const patch = (p: Patch) => {
        setSave((prev) => ({ ...prev, ...(typeof p === 'function' ? p(prev) : p) }));
    };

    const reset = () => {
        setSave((prev) => ({ ...EMPTY, sound: prev.sound, text: prev.text }));
    };

    const value = useMemo<Ctx>(
        () => ({
            save,
            ready,
            patch,
            reset,
            seenSpot: (id: string) => {
                patch((prev) => (prev.seen.indexOf(id) >= 0 ? {} : { seen: prev.seen.concat([id]) }));
            },
            askedFor: (id: string) => save.asked[id] || [],
        }),
        [save, ready],
    );

    return <GameCtx.Provider value={value}>{children}</GameCtx.Provider>;
}

export function useGame(): Ctx {
    const c = useContext(GameCtx);
    if (!c) throw new Error('no game context');
    return c;
}

export function needMet(need: { spot?: string; said?: [string, string] }, save: Save): boolean {
    if (need.spot && save.seen.indexOf(need.spot) < 0) return false;
    if (need.said) {
        const [w, q] = need.said;
        if ((save.asked[w] || []).indexOf(q) < 0) return false;
    }
    return true;
}

export const scaleFor = (t: TextSize) => (t === 'sm' ? 0.92 : t === 'lg' ? 1.18 : 1);
