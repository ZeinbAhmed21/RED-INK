import React from '../vendor/react';

type Props = {
    /** she is standing at the glass, looking back into the room through it */
    mirrorMode: boolean;
    note: string | null;
    /** the line the room says over her shoulder */
    whisper: string;
    /** this case's own word for the place, so the glass never names another one */
    placeName: string;
    onLeaveGlass: () => void;
};

/** The line across the top of the room: what it says to her, or the way back out of the glass. */
export function RoomTopline({ mirrorMode, note, whisper, placeName, onLeaveGlass }: Props) {
    return (
        <div className="ri-topline">
            {mirrorMode && !note ? (
                <button type="button" className="ri-glass-back" onClick={onLeaveGlass}>
                    {'ارجعي تقفي في ' + placeName}
                </button>
            ) : (
                <p className="ri-whisper">{whisper}</p>
            )}
            {note || mirrorMode ? null : (
                <p className="ri-whisper ri-whisper-hint">اسحبي بإيدك تبصي حوالين، واقربي من أي حاجة ودوسي عليها.</p>
            )}
        </div>
    );
}
