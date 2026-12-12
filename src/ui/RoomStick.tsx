import React, { useRef, useState } from '../vendor/react';
import { startAmbient } from '../audio';

type Props = {
    /** how hard she is pushing, in the engine's own -1..1 numbers */
    onMove: (x: number, y: number) => void;
    /** her thumb is off the stick */
    onStop: () => void;
};

/** The thumb stick she walks with. It holds its own position: the room only hears the push. */
export function RoomStick({ onMove, onStop }: Props) {
    const [pressed, setPressed] = useState(false);
    const [stick, setStick] = useState<{ x: number; y: number } | null>(null);
    const stickRef = useRef<HTMLDivElement | null>(null);

    const move = (clientX: number, clientY: number) => {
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
        onMove(dx / max, -dy / max);
    };

    const stop = () => {
        setPressed(false);
        setStick(null);
        onStop();
    };

    return (
        <div
            ref={stickRef}
            className={pressed ? 'ri-stick is-pressed' : 'ri-stick'}
            role="group"
            aria-label="حركة"
            onPointerDown={(e) => {
                setPressed(true);
                try {
                    e.currentTarget.setPointerCapture(e.pointerId);
                } catch (err) {
                    /* a pointer the browser has already dropped */
                }
                startAmbient();
                move(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
                if (e.buttons || e.pointerType === 'touch') move(e.clientX, e.clientY);
            }}
            onTouchStart={(e) => {
                setPressed(true);
                startAmbient();
                const t = e.touches[0];
                if (t) move(t.clientX, t.clientY);
            }}
            onTouchMove={(e) => {
                const t = e.touches[0];
                if (t) move(t.clientX, t.clientY);
            }}
            onTouchEnd={stop}
            onTouchCancel={stop}
            onPointerUp={(e) => {
                try {
                    e.currentTarget.releasePointerCapture(e.pointerId);
                } catch (err) {
                    /* the pointer is already gone */
                }
                stop();
            }}
            onPointerCancel={stop}
        >
            <span
                className="ri-stick-nub"
                style={stick ? { transform: `translate(${stick.x}px, ${stick.y}px)` } : undefined}
            />
        </div>
    );
}
