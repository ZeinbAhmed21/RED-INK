import React, { useEffect, useRef, useState } from '../vendor/react';
import type { Witness } from '../cases/types';

type Props = {
    witness: Witness;
    asked: string[];
    clips: Record<string, string>;
    sound: boolean;
    onAsk: (id: string) => void;
    onClose: () => void;
};

export function RoomConversation({ witness, asked, clips, sound, onAsk, onClose }: Props) {
    const [line, setLine] = useState({ id: 'intro', text: witness.intro });
    const [playing, setPlaying] = useState(false);
    const [unavailable, setUnavailable] = useState(false);
    // how much of the line is on the screen: null means all of it. While the voice is talking
    // the words arrive with it, so her eyes and her ears are on the same word.
    const [shown, setShown] = useState<number | null>(null);
    const words = useRef<string[]>([]);
    const reveal = useRef<number | null>(null);
    const audio = useRef<HTMLAudioElement | null>(null);
    const active = useRef(true);
    useEffect(() => {
        active.current = true;
        return () => {
            active.current = false;
            audio.current?.pause();
            audio.current = null;
            if (reveal.current !== null) window.clearInterval(reveal.current);
        };
    }, []);
    useEffect(() => {
        if (!sound) audio.current?.pause();
    }, [sound]);

    function stopReveal() {
        if (reveal.current !== null) {
            window.clearInterval(reveal.current);
            reveal.current = null;
        }
    }

    // one word at a time, at the pace of the take: the line is already written, and it is
    // uncovered as he says it rather than appearing whole
    function revealWords(take: HTMLAudioElement) {
        const total = words.current.length;
        const dur = take.duration;
        stopReveal();
        if (!total || !isFinite(dur) || dur <= 0) {
            setShown(null);
            return;
        }
        let n = 1;
        setShown(n);
        reveal.current = window.setInterval(() => {
            n += 1;
            if (n >= total) {
                stopReveal();
                setShown(null);
                return;
            }
            setShown(n);
        }, (dur * 1000) / total);
    }

    function speak(id: string, text: string) {
        audio.current?.pause();
        audio.current = null;
        stopReveal();
        words.current = text.split(/\s+/).filter(Boolean);
        setShown(null);
        setLine({ id, text });
        setPlaying(false);
        setUnavailable(false);
        if (!sound || !clips[id]) return;
        const take = new Audio(clips[id]);
        audio.current = take;
        const current = () => active.current && audio.current === take;
        take.onplaying = () => {
            if (!current()) return;
            setPlaying(true);
            revealWords(take);
        };
        take.onpause = take.onended = () => {
            if (!current()) return;
            setPlaying(false);
            stopReveal();
            setShown(null);
        };
        take.onerror = () => { if (current()) setUnavailable(true); };
        void take.play().catch(() => { if (current()) setUnavailable(true); });
    }

    return (
        <section className="ri-sheet ri-conversation" aria-label={witness.name}>
            <header className="ri-dialog-header">
                <h2>{witness.name}</h2>
                <button className="ri-dialog-small" type="button" onClick={onClose}>خلاص</button>
            </header>
            <div className="ri-dialog-caption" data-playing={playing ? '1' : '0'} aria-live="polite">
                <p>
                    {shown === null
                        ? line.text
                        : words.current.map((w, i) =>
                              i < shown ? (
                                  <span key={i}>{w + ' '}</span>
                              ) : (
                                  <span key={i} style={{ visibility: 'hidden' }}>{w + ' '}</span>
                              ),
                          )}
                </p>
            </div>
            {sound && clips[line.id] ? (
                <button className="ri-dialog-small" type="button" onClick={() => speak(line.id, line.text)}>
                    {line.id === 'intro' ? 'اسمعيه' : 'اسمعي تاني'}
                </button>
            ) : null}
            {unavailable ? <p className="ri-hint">الصوت ما اشتغلش. تقدري تقري الكلام فوق.</p> : null}
            <div className="ri-dialog-questions">
                {witness.questions.filter(q => !asked.includes(q.id) && (!q.needs || asked.includes(q.needs))).map(q => (
                    <button className="ri-qbtn" type="button" key={q.id} onClick={() => {
                        speak(q.id, q.answer);
                        onAsk(q.id);
                    }}>{q.text}</button>
                ))}
            </div>
        </section>
    );
}
