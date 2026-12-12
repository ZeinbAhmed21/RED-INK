import React from '../vendor/react';
import type { Spot } from '../cases/types';

type Props = {
    /** the thing she tapped, when the case has something written about it */
    spot: Spot | null;
    /** the note as she first read it */
    noteText: string;
    /** what she sees in it now, once something has changed: kept beside the first, not instead */
    noteAfter: string | null;
    /** which of the case's red words this is, or -1 when it is not a mark */
    inkIndex: number;
    inkWord: string;
    /** a hotspot the case has not written about yet */
    noNote: boolean;
    wiped: boolean;
    inspecting: boolean;
    /** what the thing sounds like, when the case is one that is read by ear and she is listening */
    sound: string | null;
    /** the case's own words for the way back */
    returnLabel: string;
    onWipe: () => void;
    onClose: () => void;
};

/** The sheet that comes up when she taps something in the room: what it is, what it says. */
export function RoomSheet(props: Props) {
    const { spot, noteText, noteAfter, sound, inkIndex, inkWord, noNote, wiped, inspecting, returnLabel, onWipe, onClose } = props;
    return (
        <div className="ri-sheet" role="dialog" aria-label="اللي شفتيه">
            {spot ? <div className="ri-sheet-head">{spot.label}</div> : null}
            {inkIndex >= 0 ? <div className="ri-sheet-head">حبر أحمر على الحيطة</div> : null}
            {inkIndex >= 0 && inkWord ? <div className="ri-ink-word ri-ink-draw">{inkWord}</div> : null}
            {sound ? (
                <p className="ri-sound">
                    <span className="ri-sound-label">الصوت</span>
                    {sound}
                </p>
            ) : null}
            {spot || noNote || (inkIndex >= 0 && !inkWord) ? (
                <p className="ri-body">
                    {noNote
                        ? 'مفيش حاجة مكتوبة عن ده لسه. بس إحساسك إن فيه حاجة هنا مش غلط.'
                        : spot
                        ? noteText
                        : 'حبر أحمر على الحيطة، ولسه مش مقروء من هنا.'}
                </p>
            ) : null}
            {spot && noteAfter ? <p className="ri-body ri-ev-body">{noteAfter}</p> : null}
            {inkIndex === 0 ? (
                <div>
                    <p className="ri-hint">
                        {wiped
                            ? 'مسحتيه بإيدك. الحبر مش بينشف، ومش بيروح.'
                            : 'الحبر لسه طري كأنه اتكتب دلوقتي.'}
                    </p>
                    {!wiped ? (
                        <button type="button" className="ri-qbtn" onClick={onWipe}>
                            امسحيه بإيدك
                        </button>
                    ) : null}
                </div>
            ) : null}
            {inspecting ? <p className="ri-hint">اسحبي على الحاجة بإيدك عشان تلفيها وتشوفيها من كل ناحية.</p> : null}
            <button type="button" className="file-button ri-btn" data-variant="secondary" onClick={onClose}>
                {returnLabel}
            </button>
        </div>
    );
}
