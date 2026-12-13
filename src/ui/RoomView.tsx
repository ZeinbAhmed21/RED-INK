import React, { useRef, useState } from '../vendor/react';
import { play } from '../audio';
import { useCase } from './case';
import { RoomStage } from './RoomStage';
import { RoomStick } from './RoomStick';
import { RoomTopline } from './RoomTopline';
import { RoomSheet } from './RoomSheet';
import { RoomConversation } from './RoomConversation';
import { ezzatClips } from '../cases/case-01/witnessAudio';
import { useRoomEngine } from './useRoomEngine';
import { useRoomSheet } from './useRoomSheet';
import type { Spot } from '../cases/types';
import { useRoomSync } from './useRoomSync';
import { useKeyboardWalk } from './useKeyboardWalk';
import { useScrollMemory } from './useScrollMemory';
import { useStageHeight } from './useStageHeight';

type Props = {
    /** which case's room this is: a different case is a different place, built again */
    caseId: number;
    stage: number;
    ink: string[];
    visits: number;
    found: number;
    gap: boolean;
    /** she has just put the call and the claim side by side, and the light answers it */
    flicker: boolean;
    sound: boolean;
    onSeen: (id: string) => void;
    onAsk: (witnessId: string, questionId: string) => void;
    /** who she has heard out: a spot can say more once one of them has spoken */
    asked: Record<string, string[]>;
    /** how many times she has opened each spot, kept in the save so the book can read it too */
    looks: Record<string, number>;
    /** one more look at a spot */
    onLook: (id: string) => void;
    /** she has been in this room before: no first walk, no door coming up */
    entered: boolean;
    onEnter: () => void;
    onFps?: (n: number) => void;
};

/** The room, on the screen: the drawing, the stick she walks with, the line over it, and the
 *  sheet a tap brings up. */
export function RoomView(props: Props) {
    const c = useCase();
    // the twelve, and whatever only exists inside this case's own mechanic
    const allSpots = c.data.spots.concat(c.data.extraSpots || []);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const wrapRef = useRef<HTMLDivElement | null>(null);
    const propsRef = useRef(props);
    propsRef.current = props;
    // Read once, when the room is built: the animation must not be cancelled halfway by the
    // save saying she has now walked in.
    const firstWalk = useRef(props.entered !== true);

    const sheet = useRoomSheet(allSpots, props.ink);
    const witness = props.caseId === 1 && sheet.note === 'witness:ezzat'
        ? c.data.witnesses.find(w => w.id === 'ezzat') : undefined;
    // the glass is the hot the case names, and 'mirror' only as the default: a room whose
    // glass is called something else used to be a room where the glass did not open
    const glassId = c.mirrorSpot || 'mirror';
    // A note can have a second reading: the case may tie it to a witness who has spoken, and
    // case 6 ties it to a second look. The first note stays: what she saw the first time is
    // not taken away by what she sees the second.
    const secondReading = (sp: Spot): string | null => {
        const after = sp.noteAfter;
        if (!after) return null;
        const heard = sp.afterWitness ? (props.asked[sp.afterWitness] || []).length > 0 : false;
        // the count is raised when she opens a spot, so one is already a second look
        const again = (props.looks[sp.id] || 0) >= 1;
        return heard || again ? after : null;
    };
    const scroll = useScrollMemory(wrapRef);
    // A case can be read by ear as well as by eye. The switch is only there for a case that has
    // written down what its things sound like, so a room with nothing to hear has no switch.
    const sounds = c.data.sounds || null;
    const [listening, setListening] = useState(false);

    const { engineRef, failed } = useRoomEngine({
        canvasRef,
        caseId: props.caseId,
        tone: c.tone || '',
        buildRoom: () => c.buildRoom(),
        entered: props.entered,
        onEnter: () => propsRef.current.onEnter(),
        beginRoom: sheet.beginRoom,
        glassHot: glassId,
        onPick: (id: string) => {
            scroll.remember();
            // the glass is a way of standing, not a note: the room turns round
            if (id === glassId) {
                engineRef.current?.setMirrorView(true);
                sheet.atGlass();
                play('keyWall');
            }
            engineRef.current?.setMove(0, 0);
            sheet.open(id);
            // the mark is not a note like the others: it is written in front of her
            play(id.indexOf('ink-') === 0 ? 'ink' : 'note');
            if (!id.startsWith('ink-') && !id.startsWith('witness:')) propsRef.current.onSeen(id);
        },
        onFps: (n: number) => propsRef.current.onFps?.(n),
    });
    const stageH = useStageHeight(wrapRef);
    useRoomSync(engineRef, { stage: props.stage, ink: props.ink, sound: props.sound, gap: props.gap, flicker: props.flicker });
    useKeyboardWalk(engineRef);

    const leaveMirror = () => {
        engineRef.current?.setMirrorView(false);
        sheet.leaveGlass();
        play('click');
    };

    const closeNote = () => {
        const active = document.activeElement as HTMLElement | null;
        if (active && active.blur) active.blur();
        // a look is finished when the note closes: counting it here is what makes the second
        // reading a second reading, instead of arriving on the first one
        const seenId = sheet.note;
        if (seenId && !seenId.startsWith('ink-') && !seenId.startsWith('witness:')) propsRef.current.onLook(seenId);
        sheet.closeSheet();
        // closing a note from inside the glass leaves her standing at the glass
        if (!sheet.mirrorMode) engineRef.current?.leave();
        scroll.restore();
        play('click');
    };

    return (
        <div className="ri-room">
            <RoomStage
                wrapRef={wrapRef}
                canvasRef={canvasRef}
                height={stageH}
                entering={firstWalk.current}
                label={c.roomLabel}
                failed={failed}
            >
                {sheet.note || sheet.mirrorMode ? null : (
                    <RoomStick
                        onMove={(x: number, y: number) => engineRef.current?.setMove(x, y)}
                        onStop={() => engineRef.current?.setMove(0, 0)}
                    />
                )}

                {sounds && !sheet.note && !sheet.mirrorMode ? (
                    <button
                        type="button"
                        className="ri-listen"
                        data-on={listening ? '1' : '0'}
                        aria-pressed={listening}
                        onClick={() => {
                            setListening((v) => !v);
                            play('click');
                        }}
                    >
                        {listening ? 'بتسمعي' : 'اسمعي'}
                    </button>
                ) : null}

                <RoomTopline
                    mirrorMode={sheet.mirrorMode}
                    note={sheet.note}
                    whisper={c.whisperFor(props.found)}
                    placeName={c.placeName}
                    onLeaveGlass={leaveMirror}
                />

                {witness ? (
                    <RoomConversation
                        witness={witness}
                        asked={props.asked[witness.id] || []}
                        clips={ezzatClips}
                        sound={props.sound}
                        onAsk={(id) => props.onAsk(witness.id, id)}
                        onClose={closeNote}
                    />
                ) : sheet.note ? (
                    <RoomSheet
                        spot={sheet.spot}
                        noteText={sheet.spot ? sheet.spot.note : ''}
                        noteAfter={sheet.spot ? secondReading(sheet.spot) : null}
                        sound={listening && sheet.spot && sounds ? sounds[sheet.spot.id] || null : null}
                        inkIndex={sheet.inkIndex}
                        inkWord={sheet.inkWord}
                        noNote={sheet.noNote}
                        wiped={sheet.wiped}
                        inspecting={sheet.inspecting}
                        returnLabel={c.returnLabel}
                        onWipe={() => {
                            sheet.wipe();
                            play('note');
                        }}
                        onClose={closeNote}
                    />
                ) : null}
            </RoomStage>
        </div>
    );
}
