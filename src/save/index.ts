// The save file: one JSON object in localStorage.
// If storage is not available (private mode, or a viewer that blocks it) it falls
// back to memory, so the game keeps working and simply does not survive a reload.

import { useEffect, useState } from 'react';

const memory: Record<string, unknown> = {};

function storage(): Storage | null {
    try {
        const s = window.localStorage;
        const probe = '__redink_probe__';
        s.setItem(probe, '1');
        s.removeItem(probe);
        return s;
    } catch (e) {
        return null;
    }
}

export function storageAvailable(): boolean {
    return storage() !== null;
}

export function readSave<T>(key: string): T | null {
    const s = storage();
    if (!s) {
        const v = memory[key];
        return v === undefined ? null : (v as T);
    }
    const raw = s.getItem(key);
    if (!raw) return null;
    try {
        return JSON.parse(raw) as T;
    } catch (e) {
        return null;
    }
}

export function writeSave<T>(key: string, value: T): void {
    const s = storage();
    if (!s) {
        memory[key] = value;
        return;
    }
    try {
        s.setItem(key, JSON.stringify(value));
    } catch (e) {
        memory[key] = value;
    }
}

export function clearSave(key: string): void {
    const s = storage();
    if (s) {
        try {
            s.removeItem(key);
        } catch (e) {
            /* nothing to do */
        }
    }
    delete memory[key];
}

/** The save, loaded once on mount and written on every change. */
export function useStoredSave<T extends object>(key: string, initial: T) {
    const [value, setValue] = useState<T>(initial);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        const stored = readSave<T>(key);
        if (stored && typeof stored === 'object') setValue({ ...initial, ...stored });
        setReady(true);
        // the key never changes at runtime
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key]);

    const set = (next: T) => {
        setValue(next);
        writeSave(key, next);
    };

    return [value, set, ready] as const;
}

