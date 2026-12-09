/* Game audio: all of it generated in the page. No files, no network. */

type Kind = 'click' | 'note' | 'wrong' | 'close' | 'key' | 'keyWall' | 'bolt' | 'ask' | 'gap';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuf: AudioBuffer | null = null;
let started = false;
let muted = false;
let carTimer: number | null = null;

function ensure(): AudioContext | null {
    if (ctx) return ctx;
    try {
        const C: any = (window as any).AudioContext || (window as any).webkitAudioContext;
        if (!C) return null;
        const c = new C();
        const m = c.createGain();
        m.gain.value = muted ? 0 : 1;
        m.connect(c.destination);
        const len = Math.floor(c.sampleRate * 2);
        const buf = c.createBuffer(1, len, c.sampleRate);
        const d = buf.getChannelData(0);
        let last = 0;
        for (let i = 0; i < len; i++) {
            const w = Math.random() * 2 - 1;
            last = (last + 0.02 * w) / 1.02;
            d[i] = last * 3.2;
        }
        ctx = c;
        master = m;
        noiseBuf = buf;
    } catch (e) {
        ctx = null;
    }
    return ctx;
}

function noiseSource(c: AudioContext) {
    const s = c.createBufferSource();
    if (noiseBuf) s.buffer = noiseBuf;
    s.loop = true;
    return s;
}

function distantCar() {
    const c = ctx;
    if (!c || !master) return;
    try {
        const s = noiseSource(c);
        const bp = c.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 420;
        bp.Q.value = 0.7;
        const g = c.createGain();
        const t = c.currentTime;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.03, t + 1.6);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 5.5);
        bp.frequency.setValueAtTime(300, t);
        bp.frequency.linearRampToValueAtTime(620, t + 2.4);
        bp.frequency.linearRampToValueAtTime(260, t + 5.4);
        s.connect(bp);
        bp.connect(g);
        g.connect(master);
        s.start(t);
        s.stop(t + 5.6);
    } catch (e) {
        /* ignore */
    }
}

let toneKind = '';
let toneStop: (() => void) | null = null;

/** The room's own sound, laid under the street: a studio has no window on the city. */
export function setRoomTone(kind: string) {
    if (kind === toneKind) return;
    const c = ensure();
    if (!c || !master) return;
    if (toneStop) {
        try {
            toneStop();
        } catch (e) {
            /* ignore */
        }
        toneStop = null;
    }
    toneKind = kind;
    if (kind !== 'studio') return;
    try {
        if (c.state === 'suspended') c.resume();
        // a sealed room: mains hum through a wall, and a fan that turns slow
        const hum = c.createOscillator();
        hum.type = 'sawtooth';
        hum.frequency.value = 49;
        const lp = c.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 130;
        const g = c.createGain();
        g.gain.value = 0.012;
        hum.connect(lp);
        lp.connect(g);
        g.connect(master);
        hum.start();
        const fan = c.createOscillator();
        fan.frequency.value = 0.13;
        const fg = c.createGain();
        fg.gain.value = 0.005;
        fan.connect(fg);
        fg.connect(g.gain);
        fan.start();
        // the street outside is nearly gone in here
        const muffle = c.createBiquadFilter();
        muffle.type = 'lowpass';
        muffle.frequency.value = 180;
        muffle.connect(master);
        toneStop = () => {
            try {
                hum.stop();
                fan.stop();
            } catch (e) {
                /* ignore */
            }
        };
    } catch (e) {
        /* ignore */
    }
}

export function startAmbient() {
    const c = ensure();
    if (!c || !master || started) return;
    started = true;
    try {
        if (c.state === 'suspended') c.resume();
        const bed = noiseSource(c);
        const lp = c.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 380;
        const g = c.createGain();
        g.gain.value = 0.05;
        bed.connect(lp);
        lp.connect(g);
        g.connect(master);
        bed.start();

        const lfo = c.createOscillator();
        lfo.frequency.value = 0.05;
        const lg = c.createGain();
        lg.gain.value = 0.014;
        lfo.connect(lg);
        lg.connect(g.gain);
        lfo.start();

        [55, 82.4].forEach((f, i) => {
            const o = c.createOscillator();
            o.type = 'sine';
            o.frequency.value = f;
            const og = c.createGain();
            og.gain.value = i ? 0.007 : 0.011;
            o.connect(og);
            og.connect(master as GainNode);
            o.start();
        });

        carTimer = window.setInterval(distantCar, 21000);
        window.setTimeout(distantCar, 6000);
    } catch (e) {
        /* ignore */
    }
}

export function setMuted(next: boolean) {
    muted = next;
    const c = ensure();
    if (!c || !master) return;
    try {
        master.gain.setTargetAtTime(next ? 0 : 1, c.currentTime, 0.08);
    } catch (e) {
        /* ignore */
    }
}

export function isMuted() {
    return muted;
}

export function stopAmbient() {
    if (carTimer !== null) {
        window.clearInterval(carTimer);
        carTimer = null;
    }
}

function blip(c: AudioContext, freq: number, dur: number, gain: number, type: OscillatorType, slideTo?: number) {
    if (!master) return;
    const o = c.createOscillator();
    o.type = type;
    const g = c.createGain();
    const t = c.currentTime;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(master);
    o.start(t);
    o.stop(t + dur + 0.02);
}

function hit(c: AudioContext, freq: number, q: number, dur: number, gain: number) {
    if (!master) return;
    const s = noiseSource(c);
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = freq;
    bp.Q.value = q;
    const g = c.createGain();
    const t = c.currentTime;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(bp);
    bp.connect(g);
    g.connect(master);
    s.start(t);
    s.stop(t + dur + 0.02);
}

export function play(kind: Kind) {
    const c = ensure();
    if (!c || !master) return;
    try {
        if (c.state === 'suspended') c.resume();
        if (kind === 'click') {
            hit(c, 1500, 1.2, 0.05, 0.05);
        } else if (kind === 'note') {
            hit(c, 2600, 0.8, 0.09, 0.03);
            window.setTimeout(() => hit(c, 1900, 0.8, 0.07, 0.02), 60);
        } else if (kind === 'ask') {
            blip(c, 300, 0.12, 0.03, 'sine', 260);
        } else if (kind === 'wrong') {
            blip(c, 96, 0.5, 0.06, 'sine', 58);
            hit(c, 320, 0.9, 0.25, 0.02);
        } else if (kind === 'close') {
            [196, 261.6, 392].forEach((f, i) => {
                window.setTimeout(() => blip(c, f, 2.6, 0.035, 'sine'), i * 180);
            });
        } else if (kind === 'key') {
            hit(c, 2400, 2.5, 0.045, 0.05);
            window.setTimeout(() => hit(c, 1800, 2.2, 0.05, 0.04), 140);
        } else if (kind === 'keyWall') {
            hit(c, 2400, 2.5, 0.05, 0.006);
            window.setTimeout(() => hit(c, 1800, 2.2, 0.05, 0.005), 140);
        } else if (kind === 'gap') {
            // Five steps coming up the room behind her, each one nearer than the last, and
            // then nothing at all. No sting, no shout: the silence is the loud part.
            for (let i = 0; i < 5; i++) {
                const at = i * 640;
                const gain = 0.032 + i * 0.014;
                const freq = 168 - i * 9;
                window.setTimeout(() => hit(c, freq, 1.15, gain, 0.1), at);
                window.setTimeout(() => hit(c, freq * 1.9, 2.4, gain * 0.5, 0.05), at + 12);
            }
            window.setTimeout(() => blip(c, 47, 5.2, 0.045, 'sine', 36), 3400);
        } else if (kind === 'bolt') {
            hit(c, 900, 1.1, 0.3, 0.05);
            window.setTimeout(() => hit(c, 420, 1.6, 0.16, 0.045), 120);
        }
    } catch (e) {
        /* ignore */
    }
}
