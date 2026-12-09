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
};

type Ctx = {
    save: Save;
    ready: boolean;
    patch: (p: Partial<Save>) => void;
    reset: () => void;
    seenSpot: (id: string) => void;
    askedFor: (id: string) => string[];
};

const GameCtx = createContext<Ctx | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
    const [save, setSave, ready] = useStoredSave<Save>('redink.save.v1', EMPTY);

    const patch = (p: Partial<Save>) => {
        setSave({ ...save, ...p });
    };

    const reset = () => {
        setSave({ ...EMPTY, sound: save.sound, text: save.text });
    };

    const value = useMemo<Ctx>(
        () => ({
            save,
            ready,
            patch,
            reset,
            seenSpot: (id: string) => {
                if (save.seen.indexOf(id) >= 0) return;
                patch({ seen: save.seen.concat([id]) });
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

