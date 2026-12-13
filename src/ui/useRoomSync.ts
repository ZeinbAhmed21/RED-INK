import { useEffect } from '../vendor/react';
import { setMuted, setRoomMood } from '../audio';
import type { EngineHandle } from '../engine/engine';

/** What the room is told after it is built: how far the case has moved, what is written on
 *  the wall, whether the sound is on, and whether the place has changed. */
export type RoomSync = { stage: number; ink: string[]; sound: boolean; gap: boolean; flicker: boolean };

export function useRoomSync(engineRef: { current: EngineHandle | null }, room: RoomSync) {
    const { stage, ink, sound, gap, flicker } = room;

    useEffect(() => {
        engineRef.current?.setStage(stage);
    }, [stage]);

    useEffect(() => {
        engineRef.current?.setInk(ink);
    }, [ink]);

    useEffect(() => {
        setMuted(!sound);
    }, [sound]);

    // A man caught contradicting himself, and the lamp answers once: it dips and comes back.
    // Nothing is written on the screen for it.
    useEffect(() => {
        if (flicker) engineRef.current?.pulseLight();
    }, [flicker]);

    // The change is drawn, never said: the light is lower and the glass has stopped
    // showing the man at the desk. Nothing here writes a word on the screen.
    useEffect(() => {
        engineRef.current?.setMirrorGap(gap);
        engineRef.current?.setDim(gap);
        engineRef.current?.setWatching(gap);
        setRoomMood(gap);
    }, [gap]);
}
