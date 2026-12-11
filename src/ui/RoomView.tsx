import React, { useEffect, useRef, useState } from '../vendor/react';
import { play, setMuted, setRoomTone, startAmbient } from '../audio';
import { createEngine } from '../engine/engine';
import type { EngineHandle } from '../engine/engine';
import { useCase } from './case';

type Props = {
    /** which case's room this is: a different case is a different place, built again */
    caseId: number;
    stage: number;
    ink: string[];
    visits: number;
    found: number;
    gap: boolean;
    sound: boolean;
    onSeen: (id: string) => void;
    /** she has been in this room before: no first walk, no door coming up */
    entered: boolean;
    onEnter: () => void;
    onFps?: (n: number) => void;
};

export function RoomView(props: Props) {
    const c = useCase();
    // the twelve, and whatever only exists inside this case's own mechanic
    const allSpots = c.data.spots.concat(c.data.extraSpots || []);
    const spotById = (id: string) => allSpots.filter((s) => s.id === id)[0];
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const wrapRef = useRef<HTMLDivElement | null>(null);
    const [stageH, setStageH] = useState(420);
    const engineRef = useRef<EngineHandle | null>(null);
    const [note, setNote] = useState<string | null>(null);
    const [inspecting, setInspecting] = useState(false);
    const [wiped, setWiped] = useState(false);
    const [failed, setFailed] = useState(false);
    // she is standing at the mirror, looking back into the room through it
    const [mirrorMode, setMirrorMode] = useState(false);
    const [stickPressed, setStickPressed] = useState(false);
    const [stick, setStick] = useState<{ x: number; y: number } | null>(null);
    const stickRef = useRef<HTMLDivElement | null>(null);
    const propsRef = useRef(props);
    propsRef.current = props;
    // Read once, when the room is built: the animation must not be cancelled halfway by the
    // save saying she has now walked in.
    const firstWalk = useRef(props.entered !== true);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        // nothing from the last case's room carries over into this one
        setRoomTone(c.tone || '');
        setMirrorMode(false);
        // The first time she walks into a case the room is not simply there: it comes up out
        // of the dark, and the air of it arrives before anything else does. It happens once
        // per case, and coming back from her notes is not walking in for the first time.
        if (!props.entered) {
            play('enter');
            props.onEnter();
        }
        setNote(null);
        setWiped(false);
        setInspecting(false);
        const engine = createEngine(canvas, c.buildRoom(), {
            onPick: (id: string) => {
                rememberScroll();
                // the glass is a way of standing, not a note: the room turns round
                if (id === 'mirror') {
                    engineRef.current?.setMirrorView(true);
                    setMirrorMode(true);
                    play('keyWall');
                }
                engineRef.current?.setMove(0, 0);
                setStick(null);
                setStickPressed(false);
                setNote(id);
                setWiped(false);
                setInspecting(id.indexOf('ink-') !== 0);
                // the mark is not a note like the others: it is written in front of her
                play(id.indexOf('ink-') === 0 ? 'ink' : 'note');
                if (id.indexOf('ink-') !== 0) propsRef.current.onSeen(id);
            },
            onFps: (n: number) => propsRef.current.onFps?.(n),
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
    }, [props.caseId]);

    useEffect(() => {
        const el = wrapRef.current;
        if (!el) return;
        const measure = () => {
            const w = el.clientWidth || 360;
            const h = w >= 700 ? Math.min(Math.round(w * 0.6), 520) : Math.min(Math.max(Math.round(w * 1.3), 300), 540);
            setStageH(h);
        };
        measure();
        const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
        ro?.observe(el);
        window.addEventListener('resize', measure);
        return () => {
            ro?.disconnect();
            window.removeEventListener('resize', measure);
        };
    }, []);

    useEffect(() => {
        engineRef.current?.setStage(props.stage);
    }, [props.stage]);

    useEffect(() => {
        engineRef.current?.setInk(props.ink);
    }, [props.ink]);

    useEffect(() => {
        setMuted(!props.sound);
    }, [props.sound]);

    // The change is drawn, never said: the light is lower and the glass has stopped
    // showing the man at the desk. Nothing here writes a word on the screen.
    useEffect(() => {
        engineRef.current?.setMirrorGap(props.gap);
        engineRef.current?.setDim(props.gap);
        engineRef.current?.setWatching(props.gap);
    }, [props.gap]);

    // keyboard walking, for a desktop browser
    useEffect(() => {
        const keys: Record<string, boolean> = {};
        const apply = () => {
            const x = (keys['d'] || keys['arrowright'] ? 1 : 0) - (keys['a'] || keys['arrowleft'] ? 1 : 0);
            const y = (keys['w'] || keys['arrowup'] ? 1 : 0) - (keys['s'] || keys['arrowdown'] ? 1 : 0);
            engineRef.current?.setMove(x, y);
        };
        const down = (e: KeyboardEvent) => {
            const k = e.key.toLowerCase();
            if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].indexOf(k) >= 0) {
                keys[k] = true;
                apply();
            }
        };
        const up = (e: KeyboardEvent) => {
            const k = e.key.toLowerCase();
            if (keys[k]) {
                keys[k] = false;
                apply();
            }
        };
        window.addEventListener('keydown', down);
        window.addEventListener('keyup', up);
        return () => {
            window.removeEventListener('keydown', down);
            window.removeEventListener('keyup', up);
        };
    }, []);

    const moveStick = (clientX: number, clientY: number) => {
        const el = stickRef.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        let dx = clientX - cx;
        let dy = clientY - cy;
        const max = r.width / 2 - 8;
        const d = Math.hypot(dx, dy);
        if (d > max) {
            dx = (dx / d) * max;
            dy = (dy / d) * max;
        }
        setStick({ x: dx, y: dy });
        engineRef.current?.setMove(dx / max, -dy / max);
    };

    // Opening a note makes the page taller, and the browser scrolls whatever container holds
    // the room to keep the sheet in view. Closing the note took the sheet away but left that
    // scroll behind, so the title and the back link ended up off the top of the page and the
    // room jumped the first time anything moved again. The room's own scroll is remembered
    // when a note opens and put back the moment it closes.
    const savedScroll = useRef<Array<[Element, number, number]>>([]);
    const rememberScroll = () => {
        const list: Array<[Element, number, number]> = [];
        let el: Element | null = wrapRef.current;
        while (el) {
            if (el.scrollHeight > el.clientHeight + 1) list.push([el, el.scrollTop, el.scrollLeft]);
            el = el.parentElement;
        }
        const root = document.scrollingElement;
        if (root) list.push([root, root.scrollTop, root.scrollLeft]);
        savedScroll.current = list;
    };
    const restoreScroll = () => {
        const list = savedScroll.current;
        savedScroll.current = [];
        if (!list.length) return;
        const put = () => {
            for (const [el, top, left] of list) {
                el.scrollTop = top;
                el.scrollLeft = left;
            }
        };
        put();
        requestAnimationFrame(put);
    };

    const leaveMirror = () => {
        engineRef.current?.setMirrorView(false);
        setMirrorMode(false);
        play('click');
    };

    const closeNote = () => {
        const active = document.activeElement as HTMLElement | null;
        if (active && active.blur) active.blur();
        setNote(null);
        setInspecting(false);
        // closing a note from inside the glass leaves her standing at the glass
        if (!mirrorMode) engineRef.current?.leave();
        restoreScroll();
        play('click');
    };

    const spot = note && note.indexOf('ink-') !== 0 ? spotById(note) : null;
    const inkIndex = note && note.indexOf('ink-') === 0 ? Number(note.slice(4)) : -1;
    const inkWord = inkIndex >= 0 ? props.ink[inkIndex] || '' : '';
    // A hotspot with nothing written about it yet: the case will have them, and a player who
    // taps one should get a line in the game's own voice, not an empty sheet.
    const noNote = !!note && !spot && inkIndex < 0;
    const whisper = c.whisperFor(props.found);

    return (
        <div className="ri-room">
            <div className="ri-stage" ref={wrapRef} style={{ height: stageH }}>
                <canvas
                    ref={canvasRef}
                    className={firstWalk.current ? 'ri-canvas ri-enter' : 'ri-canvas'}
                    aria-label={c.roomLabel}
                />
                {failed ? (
                    <div className="ri-fallback">
                        المتصفح ده مش شغال فيه الرسم ثلاثي الأبعاد. جرّبي متصفح تاني، أو افتحي اللينك من كروم.
                    </div>
                ) : null}

                {note || mirrorMode ? null : (
                <div
                    ref={stickRef}
                    className={stickPressed ? 'ri-stick is-pressed' : 'ri-stick'}
                    role="group"
                    aria-label="حركة"
                    onPointerDown={(e) => {
                        setStickPressed(true);
                        try {
                            e.currentTarget.setPointerCapture(e.pointerId);
                        } catch (err) {
                            /* a pointer the browser has already dropped */
                        }
                        startAmbient();
                        moveStick(e.clientX, e.clientY);
                    }}
                    onPointerMove={(e) => {
                        if (e.buttons || e.pointerType === 'touch') moveStick(e.clientX, e.clientY);
                    }}
                    onTouchStart={(e) => {
                        setStickPressed(true);
                        startAmbient();
                        const t = e.touches[0];
                        if (t) moveStick(t.clientX, t.clientY);
                    }}
                    onTouchMove={(e) => {
                        const t = e.touches[0];
                        if (t) moveStick(t.clientX, t.clientY);
                    }}
                    onTouchEnd={() => {
                        setStickPressed(false);
                        setStick(null);
                        engineRef.current?.setMove(0, 0);
                    }}
                    onTouchCancel={() => {
                        setStickPressed(false);
                        setStick(null);
                        engineRef.current?.setMove(0, 0);
                    }}
                    onPointerUp={(e) => {
                        try {
                            e.currentTarget.releasePointerCapture(e.pointerId);
                        } catch (err) {
                            /* the pointer is already gone */
                        }
                        setStickPressed(false);
                        setStick(null);
                        engineRef.current?.setMove(0, 0);
                    }}
                    onPointerCancel={() => {
                        setStickPressed(false);
                        setStick(null);
                        engineRef.current?.setMove(0, 0);
                    }}
                >
                    <span
                        className="ri-stick-nub"
                        style={stick ? { transform: `translate(${stick.x}px, ${stick.y}px)` } : undefined}
                    />
                </div>
                )}

                <div className="ri-topline">
                    {mirrorMode && !note ? (
                        <button type="button" className="ri-glass-back" onClick={leaveMirror}>
                            {'ارجعي تقفي في ' + c.placeName}
                        </button>
                    ) : (
                        <p className="ri-whisper">{whisper}</p>
                    )}
                    {note || mirrorMode ? null : (
                        <p className="ri-whisper ri-whisper-hint">اسحبي بإيدك تبصي حوالين، واقربي من أي حاجة ودوسي عليها.</p>
                    )}
                </div>

                {note ? (
                    <div className="ri-sheet" role="dialog" aria-label="اللي شفتيه">
                        {spot ? <div className="ri-sheet-head">{spot.label}</div> : null}
                        {inkIndex >= 0 ? <div className="ri-sheet-head">حبر أحمر على الحيطة</div> : null}
                        {inkIndex >= 0 && inkWord ? <div className="ri-ink-word ri-ink-draw">{inkWord}</div> : null}
                        {spot || noNote || (inkIndex >= 0 && !inkWord) ? (
                            <p className="ri-body">
                                {noNote
                                    ? 'مفيش حاجة مكتوبة عن ده لسه. بس إحساسك إن فيه حاجة هنا مش غلط.'
                                    : spot
                                    ? spot.note
                                    : 'حبر أحمر على الحيطة، ولسه مش مقروء من هنا.'}
                            </p>
                        ) : null}
                        {inkIndex === 0 ? (
                            <div>
                                <p className="ri-hint">
                                    {wiped
                                        ? 'مسحتيه بإيدك. الحبر مش بينشف، ومش بيروح.'
                                        : 'الحبر لسه طري كأنه اتكتب دلوقتي.'}
                                </p>
                                {!wiped ? (
                                    <button
                                        type="button"
                                        className="ri-qbtn"
                                        onClick={() => {
                                            setWiped(true);
                                            play('note');
                                        }}
                                    >
                                        امسحيه بإيدك
                                    </button>
                                ) : null}
                            </div>
                        ) : null}
                        {inspecting ? <p className="ri-hint">اسحبي على الحاجة بإيدك عشان تلفيها وتشوفيها من كل ناحية.</p> : null}
                        <button type="button" className="file-button ri-btn" data-variant="secondary" onClick={closeNote}>
                            {c.returnLabel}
                        </button>
                    </div>
                ) : null}
            </div>
        </div>
    );
}
