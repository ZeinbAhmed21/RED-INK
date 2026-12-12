import { addBlob, addDisc, addLoft, addSlab, addSurface, addTube, emptyGeom } from './gl';
import type { Geom } from './gl';
import type { Prop } from './room';
import type { Vec3 } from './math';

/**
 * A person. The shape is built here out of shaped surfaces rather than boxes: a skull with a
 * jaw and a brow, a nose, eyelids, a hairline, shoulders that slope, sleeves that taper, hands
 * with fingers, trousers with knees. Nothing in this file names a case or a character: a case
 * says what a person looks like and this draws them, so every witness in every case can be
 * drawn the same way.
 */
export type FigureLook = {
    skin: Vec3;
    hair: Vec3;
    coat: Vec3;
    shirt: Vec3;
    trousers: Vec3;
    shoes: Vec3;
    hairStyle?: 'short' | 'crop' | 'scarf' | 'bald';
    beard?: boolean;
    /** 1 is about 1.74 m tall */
    height?: number;
    /** 1 is an ordinary build: wider or narrower shoulders and limbs */
    build?: number;
};

export type FigurePose = 'stand' | 'sit';

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

export function buildFigure(look: FigureLook, at: Vec3, yaw: number, pose: FigurePose = 'stand'): Prop[] {
    const H = look.height ?? 1;
    const B = look.build ?? 1;
    const seated = pose === 'sit';

    const skin = emptyGeom();
    const hair = emptyGeom();
    const coat = emptyGeom();
    const shirt = emptyGeom();
    const trousers = emptyGeom();
    const shoes = emptyGeom();
    const white = emptyGeom();
    const iris = emptyGeom();
    const brass = emptyGeom();

    // ---- where the joints are ----
    const hipY = (seated ? 0.47 : 0.90) * H;
    const shift = hipY - 0.90 * H; // the torso and arms ride on the hips
    const headCY = hipY + 0.705 * H;
    const headCZ = 0.006;

    /** a point on the head, in the head's own metres, put where the head is */
    const hp = (x: number, y: number, z: number): Vec3 => [x * B, headCY + y * H, headCZ + z * B];

    // ---- the head ----
    // a brow, a cheekbone, a jaw and a chin are pushes in and out of one ellipsoid; the eyes
    // are set in sockets rather than painted on
    const bumps: [number, number, number, number, number][] = [
        [0.030, 0.030, 0.072, 0.024, 0.006], // brow ridge
        [-0.030, 0.030, 0.072, 0.024, 0.006],
        [0.033, 0.008, 0.084, 0.018, -0.005], // eye socket
        [-0.033, 0.008, 0.084, 0.018, -0.005],
        [0.052, -0.012, 0.052, 0.022, 0.005], // cheekbone
        [-0.052, -0.012, 0.052, 0.022, 0.005],
        [0.043, -0.048, 0.056, 0.020, -0.004], // cheek hollow
        [-0.043, -0.048, 0.056, 0.020, -0.004],
        [0, -0.096, 0.062, 0.020, 0.005], // chin
        [0, 0.060, 0.066, 0.035, 0.003], // forehead
        [0, 0.010, -0.082, 0.045, 0.004], // back of the skull
        [0.056, -0.062, 0.008, 0.026, 0.003], // jaw corner
        [-0.056, -0.062, 0.008, 0.026, 0.003],
        [0, -0.030, 0.082, 0.014, 0.002], // above the lip
        [0, -0.064, 0.070, 0.014, 0.002], // below the lip
        [0.070, 0.046, -0.010, 0.020, -0.003], // temple
        [-0.070, 0.046, -0.010, 0.020, -0.003],
    ];

    const headAt = (grow: number) => (u: number, v: number): Vec3 => {
        const phi = (1 - v) * Math.PI;
        const th = u * Math.PI * 2;
        const sp = Math.sin(phi);
        const cp = Math.cos(phi);
        let x = sp * Math.cos(th) * 0.085;
        const y = cp * 0.118;
        let z = sp * Math.sin(th) * 0.105;
        // the lower head narrows to a jaw, and the back of it stays round
        const down = clamp01((-y / 0.118 - 0.1) / 0.9);
        const front = clamp01((z / 0.105 + 0.25) / 1.25);
        const jaw = 1 - 0.28 * down * front;
        x *= jaw;
        z *= 1 - 0.15 * down * front;
        let d = grow;
        for (const b of bumps) {
            const dx = x - b[0];
            const dy = y - b[1];
            const dz = z - b[2];
            const q = (dx * dx + dy * dy + dz * dz) / (2 * b[3] * b[3]);
            d += b[4] * Math.exp(-q);
        }
        // push along the skull's own normal
        const nx = x / (0.085 * 0.085);
        const ny = y / (0.118 * 0.118);
        const nz = z / (0.105 * 0.105);
        const nl = Math.hypot(nx, ny, nz) || 1;
        return [x + (nx / nl) * d * 1, headCY + (y + (ny / nl) * d) * H, headCZ + (z + (nz / nl) * d) * B];
    };

    addSurface(skin, headAt(0), 40, 30, { centre: [0, headCY, headCZ] });

    // ears
    for (const s of [-1, 1]) {
        const e = hp(s * 0.079, -0.004, -0.008);
        addBlob(skin, e, [0.009 * B, 0.027 * H, 0.018 * B], 12, 8);
        addBlob(iris, hp(s * 0.082, -0.004, -0.002), [0.0035 * B, 0.014 * H, 0.009 * B], 8, 6);
    }

    // nose: a bridge that widens to the tip
    addLoft(
        skin,
        [
            { y: headCY + 0.044 * H, rx: 0.009 * B, rz: 0.011 * B, cz: headCZ + 0.082 * B },
            { y: headCY + 0.016 * H, rx: 0.011 * B, rz: 0.013 * B, cz: headCZ + 0.09 * B },
            { y: headCY - 0.008 * H, rx: 0.017 * B, rz: 0.015 * B, cz: headCZ + 0.098 * B },
            { y: headCY - 0.024 * H, rx: 0.022 * B, rz: 0.014 * B, cz: headCZ + 0.099 * B },
            { y: headCY - 0.033 * H, rx: 0.019 * B, rz: 0.01 * B, cz: headCZ + 0.094 * B },
        ],
        14,
    );
    for (const s of [-1, 1]) {
        addBlob(iris, hp(s * 0.014, -0.031, 0.096), [0.005 * B, 0.004 * H, 0.004 * B], 8, 6);
    }

    // lips and the line between them
    addBlob(skin, hp(0, -0.043, 0.092), [0.024 * B, 0.006 * H, 0.009 * B], 14, 8);
    addBlob(skin, hp(0, -0.054, 0.091), [0.021 * B, 0.007 * H, 0.009 * B], 14, 8);
    addBlob(iris, hp(0, -0.0485, 0.1005), [0.017 * B, 0.0011 * H, 0.003 * B], 12, 6);

    // eyes: a ball set into the socket, an iris standing on it, and lids over the top
    for (const s of [-1, 1]) {
        const c = hp(s * 0.034, 0.006, 0.086);
        addBlob(white, c, [0.0098 * B, 0.0098 * H, 0.0098 * B], 16, 12);
        addBlob(iris, hp(s * 0.034, 0.006, 0.0922), [0.005 * B, 0.005 * H, 0.005 * B], 12, 8);
        // the upper lid, then the lower, as arcs of skin over the ball
        for (const [a0, a1, rad, thick] of [
            [0.34, 0.80, 0.0122, 0.0034],
            [0.64, 0.94, 0.0118, 0.0026],
        ] as [number, number, number, number][]) {
            const path: Vec3[] = [];
            for (let i = 0; i <= 6; i++) {
                const t = a0 + ((a1 - a0) * i) / 6;
                const ang = Math.PI * (t + 0.5);
                path.push(hp(s * 0.034 + Math.cos(ang) * rad * 0.98, 0.006 + Math.sin(ang) * rad * 1.0, 0.0875));
            }
            addTube(skin, path, [thick * B, thick * B * 1.1, thick * B], 8, 1, true);
        }
        // the brow
        const brow: Vec3[] = [];
        for (let i = 0; i <= 6; i++) {
            const t = i / 6;
            brow.push(hp(s * (0.013 + 0.042 * t), 0.028 + 0.003 * Math.sin(t * Math.PI), 0.0925 - 0.004 * t));
        }
        addTube(hair, brow, [0.004 * B, 0.0046 * B, 0.0034 * B], 8, 1, true);
    }

    // ---- hair ----
    if (look.hairStyle !== 'bald') {
        const style = look.hairStyle || 'short';
        const edgeAt = (th: number) => {
            const fz = Math.cos(th); // 1 at the front, -1 at the back
            const fx = Math.abs(Math.sin(th));
            if (style === 'scarf') return 1.72;
            if (style === 'crop') return 1.0 + 0.4 * (0.5 - 0.5 * fz) + 0.08 * fx;
            return 1.1 + 0.48 * (0.5 - 0.5 * fz) + 0.1 * fx * (1 - Math.max(0, fz));
        };
        // the hair is the same skull, pushed out a little, cut off at the hairline: it cannot
        // sink into the head the way a second, separately shaped cap would
        addSurface(hair, headAt(0.011), 40, 30, {
            centre: [0, headCY, headCZ],
            keep: (p) => {
                const x = p[0] / B;
                const y = (p[1] - headCY) / H;
                const z = (p[2] - headCZ) / B;
                const phi = Math.atan2(Math.hypot(x / 0.085, z / 0.105), y / 0.118);
                const th = Math.atan2(x / 0.085, z / 0.105);
                return phi < edgeAt(th);
            },
        });
        if (style === 'scarf') {
            // the cloth falls over the neck and the shoulders
            addLoft(
                hair,
                [
                    { y: headCY - 0.06 * H, rx: 0.088 * B, rz: 0.098 * B, cz: headCZ - 0.01 },
                    { y: headCY - 0.14 * H, rx: 0.1 * B, rz: 0.105 * B, cz: headCZ - 0.02 },
                    { y: headCY - 0.22 * H, rx: 0.14 * B, rz: 0.115 * B, cz: headCZ - 0.02 },
                    { y: headCY - 0.28 * H, rx: 0.19 * B, rz: 0.13 * B, cz: headCZ - 0.02 },
                ],
                20,
            );
        }
        if (look.beard) {
            addSurface(hair, headAt(0.0018), 40, 30, {
                centre: [0, headCY, headCZ],
                keep: (p) => {
                    const y = (p[1] - headCY) / H;
                    const z = (p[2] - headCZ) / B;
                    const x = p[0] / B;
                    const onJaw = y < -0.072 && y > -0.135 && z > -0.04;
                    const sideburn = Math.abs(x) > 0.052 && y < -0.02 && y > -0.1 && z > -0.02;
                    return onJaw || sideburn;
                },
            });
        }
    }

    // ---- neck ----
    addLoft(
        skin,
        [
            { y: hipY + 0.5 * H, rx: 0.054 * B, rz: 0.052 * B, cz: 0.004 },
            { y: hipY + 0.56 * H, rx: 0.05 * B, rz: 0.049 * B, cz: 0.004 },
            { y: headCY - 0.09 * H, rx: 0.052 * B, rz: 0.05 * B, cz: 0.004 },
        ],
        16,
    );

    // ---- the body ----
    const ty = (v: number) => hipY + (v - 0.90) * H;
    addLoft(
        coat,
        [
            { y: ty(0.84), rx: 0.166 * B, rz: 0.11 * B, p: 2.3 },
            { y: ty(0.92), rx: 0.161 * B, rz: 0.108 * B, p: 2.3 },
            { y: ty(1.00), rx: 0.152 * B, rz: 0.104 * B, p: 2.3 },
            { y: ty(1.10), rx: 0.152 * B, rz: 0.104 * B, p: 2.3 },
            { y: ty(1.20), rx: 0.164 * B, rz: 0.108 * B, p: 2.3 },
            { y: ty(1.30), rx: 0.178 * B, rz: 0.112 * B, p: 2.3 },
            { y: ty(1.38), rx: 0.178 * B, rz: 0.11 * B, p: 2.3 },
            { y: ty(1.43), rx: 0.158 * B, rz: 0.098 * B, p: 2.2 },
        ],
        32,
        0.14,
    );

    // collar, shirt and lapels
    addLoft(
        coat,
        [
            { y: ty(1.41), rx: 0.072 * B, rz: 0.07 * B, cz: 0.004 },
            { y: ty(1.45), rx: 0.076 * B, rz: 0.074 * B, cz: 0.004 },
            { y: ty(1.475), rx: 0.072 * B, rz: 0.07 * B, cz: 0.004 },
        ],
        18,
    );
    addLoft(
        shirt,
        [
            { y: ty(1.43), rx: 0.056 * B, rz: 0.055 * B, cz: 0.004 },
            { y: ty(1.465), rx: 0.058 * B, rz: 0.057 * B, cz: 0.004 },
            { y: ty(1.485), rx: 0.056 * B, rz: 0.055 * B, cz: 0.004 },
        ],
        18,
    );
    for (const y of [1.30, 1.22, 1.14]) {
        addDisc(brass, [0, ty(y), 0.113 * B], [0, 0, 1], 0.0085 * B, 10);
    }
    // ---- arms and hands ----
    for (const s of [-1, 1]) {
        const sh: Vec3 = [s * 0.152 * B, ty(1.4), 0];
        const el: Vec3 = [s * 0.202 * B, ty(1.14), 0.012];
        const wr: Vec3 = [s * 0.214 * B, ty(0.885), 0.032];
        addTube(coat, [sh, el, wr], [0.068 * B, 0.05 * B, 0.038 * B], 18, 0.14);
        // cuff
        addTube(coat, [wr, [wr[0], wr[1] - 0.02 * H, wr[2] + 0.002]], [0.038 * B, 0.037 * B], 14, 0.4, false);

        // the hand: a palm, four fingers and a thumb, hanging with the arm
        const px = s * 0.214 * B;
        const pz = 0.036;
        addLoft(
            skin,
            [
                { y: wr[1] - 0.004 * H, rx: 0.03 * B, rz: 0.024 * B, cz: pz, p: 2.4 },
                { y: wr[1] - 0.032 * H, rx: 0.041 * B, rz: 0.03 * B, cz: pz + 0.004, p: 2.6 },
                { y: wr[1] - 0.062 * H, rx: 0.043 * B, rz: 0.028 * B, cz: pz + 0.002, p: 2.8 },
                { y: wr[1] - 0.078 * H, rx: 0.04 * B, rz: 0.024 * B, cz: pz, p: 2.8 },
            ],
            16,
            0.3,
        );
        for (let i = 0; i < 4; i++) {
            const fx = px + s * (i - 1.5) * 0.0128 * B;
            const top = wr[1] - 0.074 * H;
            const len = (0.046 - Math.abs(i - 1.2) * 0.004) * H;
            addTube(
                skin,
                [
                    [fx, top, pz + 0.002],
                    [fx, top - len * 0.55, pz + 0.016],
                    [fx, top - len, pz + 0.026],
                ],
                [0.0094 * B, 0.0088 * B, 0.0078 * B],
                8,
                0.3,
            );
        }
        addTube(
            skin,
            [
                [px + s * 0.03 * B, wr[1] - 0.03 * H, pz + 0.012],
                [px + s * 0.042 * B, wr[1] - 0.055 * H, pz + 0.03],
                [px + s * 0.04 * B, wr[1] - 0.075 * H, pz + 0.042],
            ],
            [0.0105 * B, 0.0095 * B, 0.008 * B],
            8,
            0.3,
        );
    }

    // ---- legs ----
    addLoft(
        trousers,
        [
            { y: ty(0.84), rx: 0.152 * B, rz: 0.1 * B, p: 2.4 },
            { y: ty(0.9), rx: 0.148 * B, rz: 0.098 * B, p: 2.4 },
            { y: ty(0.97), rx: 0.142 * B, rz: 0.095 * B, p: 2.4 },
        ],
        26,
        0.14,
    );
    for (const s of [-1, 1]) {
        const hip: Vec3 = [s * 0.076 * B, hipY, 0];
        const knee: Vec3 = seated ? [s * 0.08 * B, hipY + 0.02 * H, 0.40 * H] : [s * 0.079 * B, 0.50 * H, 0.006];
        const ankle: Vec3 = seated ? [s * 0.08 * B, 0.10 * H, 0.42 * H] : [s * 0.077 * B, 0.10 * H, 0];
        addTube(trousers, [hip, knee, ankle], [0.088 * B, 0.079 * B, 0.058 * B], 16, 0.14);
        const foot: Vec3 = seated ? [s * 0.08 * B, 0.045 * H, 0.5 * H] : [s * 0.079 * B, 0.045 * H, 0.045 * H];
        addBlob(shoes, foot, [0.052 * B, 0.042 * H, 0.115 * B], 18, 12);
        addBlob(shoes, [foot[0], 0.016 * H, foot[2]], [0.054 * B, 0.017 * H, 0.117 * B], 16, 10);
    }

    return [
        { part: { geom: coat, tex: 'plaster', tint: look.coat, shine: 0.05 }, at, yaw },
        { part: { geom: trousers, tex: 'plaster', tint: look.trousers, shine: 0.04 }, at, yaw },
        { part: { geom: shirt, tex: 'plaster', tint: look.shirt, shine: 0.08 }, at, yaw },
        { part: { geom: skin, tex: 'plaster', tint: look.skin, shine: 0.14 }, at, yaw },
        { part: { geom: hair, tex: 'plaster', tint: look.hair, shine: 0.34 }, at, yaw },
        { part: { geom: shoes, tex: 'plaster', tint: look.shoes, shine: 0.28 }, at, yaw },
        { part: { geom: white, tex: 'plaster', tint: [2.3, 2.2, 2.0], shine: 0.6 }, at, yaw },
        { part: { geom: iris, tex: 'plaster', tint: [0.5, 0.3, 0.2], shine: 0.7 }, at, yaw },
        { part: { geom: brass, tex: 'brass', tint: [1.5, 1.15, 0.5], shine: 0.45 }, at, yaw },
    ];
}

/** A chair, so a seated person has something to sit on. Two boxes and four legs. */
export function chairGeom(): Geom {
    const g = emptyGeom();
    addSlab(
        g,
        [
            [-0.22, 0.45, -0.22],
            [0.22, 0.45, -0.22],
            [0.22, 0.45, 0.22],
            [-0.22, 0.45, 0.22],
        ],
        [0, -0.04, 0],
    );
    addSlab(
        g,
        [
            [-0.22, 0.45, -0.22],
            [0.22, 0.45, -0.22],
            [0.22, 0.92, -0.22],
            [-0.22, 0.92, -0.22],
        ],
        [0, 0, 0.04],
    );
    for (const x of [-0.19, 0.19]) {
        for (const z of [-0.19, 0.19]) {
            addSlab(
                g,
                [
                    [x - 0.02, 0, z - 0.02],
                    [x + 0.02, 0, z - 0.02],
                    [x + 0.02, 0.45, z - 0.02],
                    [x - 0.02, 0.45, z - 0.02],
                ],
                [0, 0, 0.04],
            );
        }
    }
    return g;
}
