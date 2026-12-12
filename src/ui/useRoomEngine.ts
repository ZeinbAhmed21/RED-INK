import { useEffect, useRef, useState } from '../vendor/react';
import { play, setRoomTone } from '../audio';
import { createEngine } from '../engine/engine';
import type { EngineHandle } from '../engine/engine';
import type { Room } from '../engine/room';

/** What building a room needs from the screen: the canvas it draws on, the case it belongs to,
 *  and what to do when the room comes up or a tap lands in it. */
export type RoomEngineOptions = {
    canvasRef: { current: HTMLCanvasElement | null };
    caseId: number;
    /** the room's own sound, or nothing */
    tone: string;
    buildRoom: () => Room;
    /** she has been in this room before: no first walk, no door coming up */
    entered: boolean;
    onEnter: () => void;
    onPick: (id: string) => void;
    onFps?: (n: number) => void;
    /** the hot that is the glass in this room: a tap on it turns her round, not over a page */
    glassHot: string;
    /** a room is being built: whatever the last one was showing goes away */
    beginRoom: () => void;
};

/** The room itself: built once per case, disposed when she walks out of it. */
export function useRoomEngine(opts: RoomEngineOptions) {
    const { canvasRef, caseId } = opts;
    // The engine is built on the case, and the taps it reports have to land on the newest
    // render's handlers, so they are read through a ref instead of being captured.
    const latest = useRef(opts);
    latest.current = opts;
    const engineRef = useRef<EngineHandle | null>(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const o = latest.current;
        // nothing from the last case's room carries over into this one
        setRoomTone(o.tone || '');
        o.beginRoom();
        // The first time she walks into a case the room is not simply there: it comes up out
        // of the dark, and the air of it arrives before anything else does. It happens once
        // per case, and coming back from her notes is not walking in for the first time.
        if (!o.entered) {
            play('enter');
            o.onEnter();
        }
        const engine = createEngine(canvas, o.buildRoom(), {
            onPick: (id: string) => latest.current.onPick(id),
            glassHot: latest.current.glassHot,
            onFps: (n: number) => latest.current.onFps?.(n),
            onRefuse: () => play('refuse'),
        });
        if (!engine) {
            setFailed(true);
            return;
        }
        engineRef.current = engine;
        const holder = canvas as unknown as Record<string, unknown>;
        holder['__engine'] = engine;
        const w = window as unknown as Record<string, unknown>;
        w['__redink'] = engine;
        return () => {
            setRoomTone('');
            engine.dispose();
            engineRef.current = null;
            if (holder['__engine'] === engine) delete holder['__engine'];
            if (w['__redink'] === engine) delete w['__redink'];
        };
        // another case means another room: the old one is disposed and this one is built
    }, [caseId]);

    return { engineRef, failed };
}
