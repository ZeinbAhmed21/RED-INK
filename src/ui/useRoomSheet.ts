import { useState } from '../vendor/react';
import type { Spot } from '../cases/types';

const spotById = (spots: Spot[], id: string) => spots.filter((s) => s.id === id)[0];

/** What the room is showing over itself: a note, the glass, or nothing. */
export type RoomSheetState = {
    note: string | null;
    inspecting: boolean;
    wiped: boolean;
    mirrorMode: boolean;
    spot: Spot | null;
    inkIndex: number;
    inkWord: string;
    /** a hotspot with nothing written about it yet */
    noNote: boolean;
    /** a room was just built: the last one's note is not carried over */
    beginRoom: () => void;
    /** a tap in the room landed on this id */
    open: (id: string) => void;
    /** she wiped the mark with her hand */
    wipe: () => void;
    /** she stepped up to the glass */
    atGlass: () => void;
    /** she stepped back out of it */
    leaveGlass: () => void;
    /** the sheet is closed, from the glass or from the room */
    closeSheet: () => void;
};

/** Which note the room has open, and what that note is made of. */
export function useRoomSheet(spots: Spot[], ink: string[]): RoomSheetState {
    const [note, setNote] = useState<string | null>(null);
    const [inspecting, setInspecting] = useState(false);
    const [wiped, setWiped] = useState(false);
    // she is standing at the mirror, looking back into the room through it
    const [mirrorMode, setMirrorMode] = useState(false);

    const spot = note && note.indexOf('ink-') !== 0 ? spotById(spots, note) : null;
    const inkIndex = note && note.indexOf('ink-') === 0 ? Number(note.slice(4)) : -1;
    const inkWord = inkIndex >= 0 ? ink[inkIndex] || '' : '';
    // A hotspot with nothing written about it yet: the case will have them, and a player who
    // taps one should get a line in the game's own voice, not an empty sheet.
    const noNote = !!note && !spot && inkIndex < 0;

    return {
        note,
        inspecting,
        wiped,
        mirrorMode,
        spot,
        inkIndex,
        inkWord,
        noNote,
        beginRoom: () => {
            setMirrorMode(false);
            setNote(null);
            setWiped(false);
            setInspecting(false);
        },
        open: (id: string) => {
            setNote(id);
            setWiped(false);
            setInspecting(id.indexOf('ink-') !== 0);
        },
        wipe: () => setWiped(true),
        atGlass: () => setMirrorMode(true),
        leaveGlass: () => setMirrorMode(false),
        closeSheet: () => {
            setNote(null);
            setInspecting(false);
        },
    };
}
