import { useEffect } from '../vendor/react';
import type { EngineHandle } from '../engine/engine';

/** Keyboard walking, for a desktop browser. */
export function useKeyboardWalk(engineRef: { current: EngineHandle | null }) {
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
}
