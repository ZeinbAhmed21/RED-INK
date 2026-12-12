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

/** Writes the save and says whether it landed. A host can refuse the assignment to
 *  window.name as quietly as it refuses storage, so the copy in the tab is read back
 *  rather than trusted. */
export function writeSave<T>(key: string, value: T): boolean {
    const json = JSON.stringify(value);
    const s = store();
    if (s) {
        try {
            s.setItem(key, json);
            return true;
        } catch (e) {
            /* fall through to the tab */
        }
    }
    memory[key] = value;
    try {
        window.name = NAME_PREFIX + json;
        return window.name === NAME_PREFIX + json;
    } catch (e) {
        return false;
    }
}

/** What the save is doing, for the one screen that tells her about it. */
export type SaveHealth = {
    /** the last write did not land: the game is running from this page alone */
    failed: boolean;
    /** another tab wrote the save, and this tab has taken what it wrote */
    otherTab: boolean;
};

/** The save, loaded once on mount and written on every change. */
export function useStoredSave<T extends object>(key: string, initial: T) {
    const [value, setValue] = useState<T>(initial);
    const [ready, setReady] = useState(false);
    const [health, setHealth] = useState<SaveHealth>({ failed: false, otherTab: false });
    // the value as it stands, so two updates in the same tap build on each other
    // instead of the second one starting again from the state of the last render
    const latest = useRef<T>(initial);

    // A screen can ask for a change before the stored save has been read: React runs the
    // child's effects first, and the room screen marks her as inside the room on mount. That
    // write used to land on storage first, so the read that followed found an empty save and
    // the whole game was wiped by a reload. Nothing is written until the read is done, and
    // anything asked for before then is applied on top of what was stored.
    const loaded = useRef(false);
    const waiting = useRef<((prev: T) => T)[]>([]);

    useEffect(() => {
        const stored = readSave<T>(key);
        let merged = initial;
        if (stored && typeof stored === 'object') {
            merged = { ...initial, ...stored };
        }
        // a change asked for before the read is a change to keep, whether or not there was
        // anything stored to merge it into
        const asked = waiting.current.length > 0;
        for (const change of waiting.current) merged = change(merged);
        waiting.current = [];
        latest.current = merged;
        setValue(merged);
        loaded.current = true;
        if (stored || asked) persist(merged);
        setReady(true);
        // the key never changes at runtime
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key]);

    // A write that did not land is the one thing a save must not keep quiet about: the
    // settings screen reads this and says so.
    const persist = (v: T) => {
        const ok = writeSave(key, v);
        setHealth((h) => (h.failed === !ok ? h : { ...h, failed: !ok }));
    };

    const set = (next: T | ((prev: T) => T)) => {
        const change = (prev: T): T => (typeof next === 'function' ? (next as (prev: T) => T)(prev) : next);
        const v = change(latest.current);
        latest.current = v;
        setValue(v);
        if (loaded.current) persist(v);
        else waiting.current.push(change);
    };

    // Two tabs write the same key, and the browser keeps the last write. That rule is not
    // something this game can undo, so it does not pretend to: when the other tab writes, this
    // one takes what it wrote, and the settings say the game is open twice.
    useEffect(() => {
        const onStorage = (e: StorageEvent) => {
            if (e.key !== key || !e.newValue) return;
            let parsed: unknown;
            try {
                parsed = JSON.parse(e.newValue);
            } catch (err) {
                return;
            }
            if (!parsed || typeof parsed !== 'object') return;
            const incoming = { ...initial, ...(parsed as T) } as T;
            if (JSON.stringify(incoming) === JSON.stringify(latest.current)) return;
            latest.current = incoming;
            setValue(incoming);
            setHealth((h) => (h.otherTab ? h : { ...h, otherTab: true }));
        };
        window.addEventListener('storage', onStorage);
        return () => window.removeEventListener('storage', onStorage);
        // the key never changes at runtime
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key]);

    return [value, set, ready, health] as const;
}
