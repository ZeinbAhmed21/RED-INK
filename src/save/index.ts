// The save file: one JSON object in localStorage.
// If storage is refused (private mode, or a host that blocks it) it falls back to
// sessionStorage, then to the tab itself, so the game still picks up where it was left.

import { useEffect, useRef, useState } from '../vendor/react';

const memory: Record<string, unknown> = {};

// Some hosts hand the page an origin that refuses storage altogether (the file viewer's
// frame and its asset host both do). Then the save lives in the tab itself: window.name
// survives a reload of the same tab, so the game still picks up where it was left.
const NAME_PREFIX = 'redink.save:';

function usable(get: () => Storage | null): Storage | null {
    try {
        const s = get();
        if (!s) return null;
        const probe = '__redink_probe__';
        s.setItem(probe, '1');
        s.removeItem(probe);
        return s;
    } catch (e) {
        return null;
    }
}

function store(): Storage | null {
    return usable(() => window.localStorage) || usable(() => window.sessionStorage);
}

export function storageAvailable(): boolean {
    return store() !== null;
}

export function readSave<T>(key: string): T | null {
    const s = store();
    if (s) {
        const raw = s.getItem(key);
        if (raw) {
            try {
                return JSON.parse(raw) as T;
            } catch (e) {
                return null;
            }
        }
        return null;
    }
    const named = window.name || '';
    if (named.indexOf(NAME_PREFIX) === 0) {
        try {
            return JSON.parse(named.slice(NAME_PREFIX.length)) as T;
        } catch (e) {
            return null;
        }
    }
    const v = memory[key];
    return v === undefined ? null : (v as T);
}

export function writeSave<T>(key: string, value: T): void {
    const s = store();
    if (s) {
        try {
            s.setItem(key, JSON.stringify(value));
            return;
        } catch (e) {
            /* fall through to the tab */
        }
    }
    memory[key] = value;
    try {
        window.name = NAME_PREFIX + JSON.stringify(value);
    } catch (e) {
        /* nothing else to do */
    }
}

export function clearSave(key: string): void {
    const s = store();
    if (s) {
        try {
            s.removeItem(key);
        } catch (e) {
            /* nothing to do */
        }
    }
    delete memory[key];
    try {
        window.name = '';
    } catch (e) {
        /* nothing to do */
    }
}

/** The save, loaded once on mount and written on every change. */
export function useStoredSave<T extends object>(key: string, initial: T) {
    const [value, setValue] = useState<T>(initial);
    const [ready, setReady] = useState(false);
    // the value as it stands, so two updates in the same tap build on each other
    // instead of the second one starting again from the state of the last render
    const latest = useRef<T>(initial);

    useEffect(() => {
        const stored = readSave<T>(key);
        if (stored && typeof stored === 'object') {
            const merged = { ...initial, ...stored };
            latest.current = merged;
            setValue(merged);
        }
        setReady(true);
        // the key never changes at runtime
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key]);

    const set = (next: T | ((prev: T) => T)) => {
        const v = typeof next === 'function' ? (next as (prev: T) => T)(latest.current) : next;
        latest.current = v;
        setValue(v);
        writeSave(key, v);
    };

    return [value, set, ready] as const;
}

