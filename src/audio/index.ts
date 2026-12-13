/* Game audio: all of it generated in the page. No files, no network. */

type Kind = 'click' | 'note' | 'wrong' | 'close' | 'key' | 'keyWall' | 'bolt' | 'ask' | 'gap' | 'enter' | 'ink' | 'stamp' | 'refuse';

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
        g.connect(streetGain || (master as GainNode));
        s.start(t);
        s.stop(t + 5.6);
    } catch (e) {
        /* ignore */
    }
}

let toneKind = '';
/** the flat's voice once the case has changed: darker, lower, and it stays that way */
let roomMoodDark = false;
let flatMood: ((dark: boolean) => void) | null = null;
let toneStop: (() => void) | null = null;
let streetGain: GainNode | null = null;
let streetLp: BiquadFilterNode | null = null;

/** How much of the street is left once she is inside a room, and how far away it sits.
 *  A room always speaks first; the city is only the bed under it. */
const STREET: Record<string, [number, number]> = {
    '': [1, 380],
    flat: [0.34, 300],
    shop: [0.24, 240],
    studio: [0.05, 170],
    workshop: [0.12, 200],
    washroom: [0.08, 190],
};

function roomFlat(c: AudioContext, out: GainNode): (() => void)[] {
    const stops: (() => void)[] = [];
    // the same bed, with one hand on it: when the case has changed the mains drop and the
    // air closes down, and it stays there for as long as she is in the room
    const mood: { lp?: BiquadFilterNode; g?: GainNode; ag?: GainNode; air?: BiquadFilterNode } = {};
    // a flat that is lived in: the mains through the wall, and a fridge that breathes
    const hum = c.createOscillator();
    hum.type = 'sawtooth';
    hum.frequency.value = 50;
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 190;
    const g = c.createGain();
    g.gain.value = 0.016;
    hum.connect(lp);
    lp.connect(g);
    g.connect(out);
    hum.start();
    stops.push(() => hum.stop());

    const h2 = c.createOscillator();
    h2.type = 'sine';
    h2.frequency.value = 100;
    const g2 = c.createGain();
    g2.gain.value = 0.006;
    h2.connect(g2);
    g2.connect(out);
    h2.start();
    stops.push(() => h2.stop());

    const breath = c.createOscillator();
    breath.frequency.value = 0.07;
    const bg = c.createGain();
    bg.gain.value = 0.008;
    breath.connect(bg);
    bg.connect(g.gain);
    breath.start();
    stops.push(() => breath.stop());

    const air = noiseSource(c);
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 320;
    bp.Q.value = 0.6;
    const ag = c.createGain();
    ag.gain.value = 0.012;
    air.connect(bp);
    bp.connect(ag);
    ag.connect(out);
    air.start();
    stops.push(() => air.stop());
    flatMood = (dark: boolean) => {
        const t = c.currentTime;
        mood.lp?.frequency.setTargetAtTime(dark ? 120 : 190, t, 0.25);
        mood.g?.gain.setTargetAtTime(dark ? 0.011 : 0.016, t, 0.25);
        mood.air?.frequency.setTargetAtTime(dark ? 230 : 320, t, 0.25);
        mood.ag?.gain.setTargetAtTime(dark ? 0.006 : 0.012, t, 0.25);
    };
    mood.lp = lp;
    mood.g = g;
    mood.ag = ag;
    mood.air = bp;
    flatMood(roomMoodDark);
    return stops;
}

/** The room's voice, told what state the case is in. Called whenever the flat changes, and
 *  again on every walk in, so a room she has already changed is wrong before she looks. */
export function setRoomMood(dark: boolean) {
    roomMoodDark = dark;
    flatMood?.(dark);
}

function roomShop(c: AudioContext, out: GainNode): (() => void)[] {
    const stops: (() => void)[] = [];
    const hum = c.createOscillator();
    hum.type = 'sawtooth';
    hum.frequency.value = 50;
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 150;
    const g = c.createGain();
    g.gain.value = 0.013;
    hum.connect(lp);
    lp.connect(g);
    g.connect(out);
    hum.start();
    stops.push(() => hum.stop());

    const air = noiseSource(c);
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 700;
    bp.Q.value = 0.5;
    const ag = c.createGain();
    ag.gain.value = 0.009;
    air.connect(bp);
    bp.connect(ag);
    ag.connect(out);
    air.start();
    stops.push(() => air.stop());

    // the clocks, and not one of them agreeing with another
    const clock = (period: number, gain: number) => {
        let id = 0;
        const step = () => {
            try {
                const s = noiseSource(c);
                const hp = c.createBiquadFilter();
                hp.type = 'bandpass';
                hp.frequency.value = 2400 + Math.random() * 900;
                hp.Q.value = 3;
                const tg = c.createGain();
                const t = c.currentTime;
                tg.gain.setValueAtTime(0.0001, t);
                tg.gain.exponentialRampToValueAtTime(gain, t + 0.004);
                tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
                s.connect(hp);
                hp.connect(tg);
                tg.connect(out);
                s.start(t);
                s.stop(t + 0.07);
            } catch (e) {
                /* ignore */
            }
            id = window.setTimeout(step, period * 1000 + (Math.random() * 40 - 20));
        };
        step();
        return () => window.clearTimeout(id);
    };
    stops.push(clock(1.0, 0.012), clock(0.86, 0.009), clock(1.17, 0.007));
    return stops;
}

function roomWashroom(c: AudioContext, out: GainNode): (() => void)[] {
    const stops: (() => void)[] = [];
    // a stone room with water in it: the mains through the floor, and a tap that will not
    // quite close, dripping into the trough at its own uneven pace
    const hum = c.createOscillator();
    hum.type = 'sawtooth';
    hum.frequency.value = 60;
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 150;
    const g = c.createGain();
    g.gain.value = 0.013;
    hum.connect(lp);
    lp.connect(g);
    g.connect(out);
    hum.start();
    stops.push(() => hum.stop());

    // the room is tile: a short bright tail on everything, and nothing soft to catch it
    const air = noiseSource(c);
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 900;
    bp.Q.value = 0.8;
    const ag = c.createGain();
    ag.gain.value = 0.004;
    air.connect(bp);
    bp.connect(ag);
    ag.connect(out);
    air.start();
    stops.push(() => air.stop());

    // the drip: a small water drop, two or three seconds apart, never the same gap twice
    let id = 0;
    const drip = () => {
        try {
            const o = c.createOscillator();
            o.type = 'sine';
            const t = c.currentTime;
            o.frequency.setValueAtTime(1150 + Math.random() * 260, t);
            o.frequency.exponentialRampToValueAtTime(430, t + 0.09);
            const dg = c.createGain();
            dg.gain.setValueAtTime(0.0001, t);
            dg.gain.exponentialRampToValueAtTime(0.02, t + 0.006);
            dg.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
            o.connect(dg);
            dg.connect(out);
            o.start(t);
            o.stop(t + 0.14);
        } catch (e) {
            /* ignore */
        }
        id = window.setTimeout(drip, 2100 + Math.random() * 1900);
    };
    drip();
    stops.push(() => window.clearTimeout(id));
    return stops;
}

function roomWorkshop(c: AudioContext, out: GainNode): (() => void)[] {
    const stops: (() => void)[] = [];
    // a workshop at night: the ballast of a strip light, the room's own hush, and a blade
    // cooling somewhere on the bench, ticking to itself
    const hum = c.createOscillator();
    hum.type = 'sawtooth';
    hum.frequency.value = 100;
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 130;
    const g = c.createGain();
    g.gain.value = 0.011;
    hum.connect(lp);
    lp.connect(g);
    g.connect(out);
    hum.start();
    stops.push(() => hum.stop());

    const air = noiseSource(c);
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 500;
    bp.Q.value = 0.6;
    const ag = c.createGain();
    ag.gain.value = 0.006;
    air.connect(bp);
    bp.connect(ag);
    ag.connect(out);
    air.start();
    stops.push(() => air.stop());

    // the saw's blade, cooling: one small metal tick every couple of seconds
    let id = 0;
    const tick = () => {
        try {
            const s = noiseSource(c);
            const hp = c.createBiquadFilter();
            hp.type = 'bandpass';
            hp.frequency.value = 1700 + Math.random() * 500;
            hp.Q.value = 4;
            const tg = c.createGain();
            const t = c.currentTime;
            tg.gain.setValueAtTime(0.0001, t);
            tg.gain.exponentialRampToValueAtTime(0.008, t + 0.005);
            tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
            s.connect(hp);
            hp.connect(tg);
            tg.connect(out);
            s.start(t);
            s.stop(t + 0.06);
        } catch (e) {
            /* ignore */
        }
        id = window.setTimeout(tick, 2100 + Math.random() * 700);
    };
    tick();
    stops.push(() => window.clearTimeout(id));
    return stops;
}

function roomStudio(c: AudioContext, out: GainNode): (() => void)[] {
    const stops: (() => void)[] = [];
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
    g.connect(out);
    hum.start();
    stops.push(() => hum.stop());

    const fan = c.createOscillator();
    fan.frequency.value = 0.13;
    const fg = c.createGain();
    fg.gain.value = 0.005;
    fan.connect(fg);
    fg.connect(g.gain);
    fan.start();
    stops.push(() => fan.stop());
    return stops;
}

/** The room's own sound, laid over the street: every room speaks first, and the city
 *  underneath it is only as loud as the room lets it be. */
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
    try {
        if (c.state === 'suspended') c.resume();
    } catch (e) {
        /* ignore */
    }
    const [level, cutoff] = STREET[kind] || STREET[''];
    if (streetGain && streetLp) {
        streetGain.gain.setTargetAtTime(0.05 * level, c.currentTime, 0.9);
        streetLp.frequency.setTargetAtTime(cutoff, c.currentTime, 0.9);
    }
    const out = c.createGain();
    out.gain.value = 1;
    out.connect(master);
    let stops: (() => void)[] = [];
    try {
        if (kind === 'flat') stops = roomFlat(c, out);
        else if (kind === 'shop') stops = roomShop(c, out);
        else if (kind === 'studio') stops = roomStudio(c, out);
        else if (kind === 'workshop') stops = roomWorkshop(c, out);
        else if (kind === 'washroom') stops = roomWashroom(c, out);
    } catch (e) {
        /* ignore */
    }
    toneStop = () => {
        stops.forEach((f) => {
            try {
                f();
            } catch (e) {
                /* ignore */
            }
        });
        try {
            out.disconnect();
        } catch (e) {
            /* ignore */
        }
    };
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
        // kept in hand so a room can put a wall between her and the street
        streetGain = g;
        streetLp = lp;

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
        } else if (kind === 'refuse') {
            // a tap that goes nowhere still makes a sound: the scuff of a shoe on the floor,
            // small enough to read as her own foot and not as the game complaining
            hit(c, 220, 1.4, 0.16, 0.05);
            blip(c, 74, 0.14, 0.05, 'sine', 60);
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
        } else if (kind === 'stamp') {
            // the heel of a hand coming down on a file: one thump, no ring to it
            hit(c, 160, 1.1, 0.14, 0.085);
            blip(c, 72, 0.28, 0.06, 'sine', 44);
        } else if (kind === 'ink') {
            // a felt tip pulled across plaster: the drag first, then the squeak of it
            const s = noiseSource(c);
            const bp = c.createBiquadFilter();
            bp.type = 'bandpass';
            bp.Q.value = 1.4;
            const g = c.createGain();
            const t = c.currentTime;
            bp.frequency.setValueAtTime(1500, t);
            bp.frequency.linearRampToValueAtTime(700, t + 0.55);
            g.gain.setValueAtTime(0.0001, t);
            g.gain.exponentialRampToValueAtTime(0.05, t + 0.06);
            g.gain.exponentialRampToValueAtTime(0.0001, t + 0.62);
            s.connect(bp);
            bp.connect(g);
            g.connect(master);
            s.start(t);
            s.stop(t + 0.66);
            blip(c, 2100, 0.09, 0.012, 'sine', 1500);
        } else if (kind === 'enter') {
            // Walking in: the air of a room she has not been in yet, and the floor taking her
            // weight under it. No chord, nothing that sounds like a prize.
            const s = noiseSource(c);
            const lp = c.createBiquadFilter();
            lp.type = 'lowpass';
            const g = c.createGain();
            const t = c.currentTime;
            lp.frequency.setValueAtTime(190, t);
            lp.frequency.linearRampToValueAtTime(760, t + 1.1);
            g.gain.setValueAtTime(0.0001, t);
            g.gain.exponentialRampToValueAtTime(0.055, t + 0.4);
            g.gain.exponentialRampToValueAtTime(0.0001, t + 1.7);
            s.connect(lp);
            lp.connect(g);
            g.connect(master);
            s.start(t);
            s.stop(t + 1.8);
            blip(c, 62, 0.9, 0.045, 'sine', 42);
        } else if (kind === 'bolt') {
            hit(c, 900, 1.1, 0.3, 0.05);
            window.setTimeout(() => hit(c, 420, 1.6, 0.16, 0.045), 120);
        }
    } catch (e) {
        /* ignore */
    }
}
