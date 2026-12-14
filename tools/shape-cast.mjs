// Give a baked cast its own faces and builds: one head for everyone is the failure this fixes.
// Usage: node tools/shape-cast.mjs <baked-in.json> <shaped-out.json>
import fs from 'node:fs';
const [, , inFile, outFile] = process.argv;
if (!inFile || !outFile) {
    console.error('usage: node tools/shape-cast.mjs <baked-in.json> <shaped-out.json>');
    process.exit(1);
}
const src = JSON.parse(fs.readFileSync(inFile, 'utf8'));

const smooth = (t) => { const x = Math.min(1, Math.max(0, t)); return x * x * (3 - 2 * x); };
const band = (y, c, w) => smooth(1 - Math.abs(y - c) / w);

// age and build, per character. Everything is a warp of the baked mesh: no new art style.
const SPEC = {
    bento:   { h: 1.00, sh: 1.04, belly: 0.25, jaw: 1.02, headW: 1.02, noseW: 1.15, noseL: -0.1, mouthW: 1.05, eyeGap: 1.02, chinW: 1.05 },
    breno:   { h: 1.06, sh: 1.06, headW: 0.97, headH: 1.00, noseW: 0.92, mouthW: 0.95, eyeGap: 0.98, forehead: 0.3 },
    caetano: { h: 0.955, sh: 0.88, headW: 0.97, headH: 1.02, jaw: 0.93, hollow: 0.2, young: 1, noseW: 0.94, mouthW: 0.95, eyeGap: 0.98 },
    cardim:  { h: 0.97, sh: 1.00, belly: 0.45, jaw: 1.08, sag: 1.0, hollow: 0.7, squint: 0.85, lip: 0.85, brow: 0.8, stoop: 0.55, headH: 1.02, headW: 1.0, noseW: 1.08, noseL: 0.3, mouthW: 0.90, eyeGap: 0.98 },
    cody:    { h: 1.08, sh: 1.16, chest: 1.10, headW: 0.97, headH: 1.03, noseW: 0.94, mouthW: 1.00 },
    dito:    { h: 1.03, sh: 1.24, chest: 1.14, belly: 1.0, jaw: 1.20, sag: 0.9, hollow: 0.6, squint: 1.0, lip: 0.8, brow: 1.0, stoop: 0.45, headW: 1.12, headD: 1.06, noseW: 1.30, noseL: 0.6, mouthW: 0.90, eyeGap: 0.94, chinW: 1.15 },
    fiona:   { h: 0.97, sh: 0.92, headW: 0.95, jaw: 0.86, hollow: 0.25, lip: 0.25, noseW: 0.90, mouthW: 1.05, eyeGap: 1.02 },
    ines:    { h: 0.95, sh: 0.94, headW: 0.95, jaw: 0.90, hollow: 0.2, lip: 0.35, sag: 0.3, noseW: 0.97, mouthW: 1.00, eyeGap: 1.03 },
    lu:      { h: 0.96, sh: 0.90, headW: 0.98, jaw: 0.93, young: 1, noseW: 1.05, mouthW: 1.02, eyeGap: 0.99 },
    lucia:   { h: 0.925, sh: 0.95, headW: 0.97, jaw: 0.94, hollow: 0.35, sag: 0.35, lip: 0.45, squint: 0.35, noseW: 1.06, mouthW: 0.97, eyeGap: 1.00 },
    marta:   { h: 0.965, sh: 0.96, headW: 0.96, jaw: 0.93, hollow: 0.6, sag: 0.6, squint: 0.7, lip: 0.55, stoop: 0.5, brow: 0.45, noseW: 1.00, noseL: 0.25, mouthW: 0.95, eyeGap: 0.98 },
    rafa:    { h: 1.00, sh: 1.02, headW: 0.99, headH: 1.00, jaw: 0.96, young: 1, noseW: 0.94, mouthW: 0.97, eyeGap: 1.00 },
    rosa:    { h: 0.93, sh: 0.92, headW: 0.97, jaw: 0.93, hollow: 0.55, sag: 0.5, lip: 0.55, squint: 0.45, noseW: 1.03, mouthW: 1.00, eyeGap: 1.00, chinW: 0.97 },
    tiao:    { h: 1.02, sh: 1.10, belly: 0.45, jaw: 1.06, headW: 1.01, noseW: 1.12, noseL: 0.3, mouthW: 1.03 },
    zelia:   { h: 0.925, sh: 0.90, headW: 0.97, jaw: 0.95, hollow: 0.65, sag: 0.9, squint: 0.8, lip: 0.85, brow: 0.6, stoop: 0.85, headH: 1.02, noseW: 1.06, noseL: 0.25, mouthW: 0.92, eyeGap: 0.96, forehead: 0.3 },
};


// What each of them was doing when she walked in. The pack bakes one frame of a clip, and its
// clips are gestures and strides, none of them a lean or a hand on a frame, so the poses are
// built into the mesh: a body tilted off its own feet, an arm brought up to a doorframe.
const POSE = {
    dito: { tilt: 0.085, arm: 0.12 },
    marta: { tilt: 0.035, arm: 0.78 },
    rafa: { weight: 1.5, yaw: -0.26, headTurn: 0.34 },
    cardim: { slump: 1 },
};

function pose(p, spec) {
    if (!spec) return;
    const n = p.length / 3;
    const ys = p.filter((_, i) => i % 3 === 1);
    const top = Math.max(...ys);
    if (spec.hip) {
        for (let i = 0; i < n; i++) {
            const y = p[i * 3 + 1];
            if (y < top * 0.56) p[i * 3] += 0.022 * spec.hip * (1 - y / (top * 0.56));
        }
    }
    if (spec.tilt) {
        const a = spec.tilt, ca = Math.cos(a), sa = Math.sin(a);
        for (let i = 0; i < n; i++) {
            const x = p[i * 3], y = p[i * 3 + 1];
            p[i * 3] = x * ca - y * sa;
            p[i * 3 + 1] = x * sa + y * ca;
        }
    }
    if (spec.weight) {
        // the weight goes onto one leg: the body settles over it, the other leg carries nothing
        const w = spec.weight, ankle = top * 0.06, hip = top * 0.52;
        for (let i = 0; i < n; i++) {
            const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2];
            if (y > ankle) {
                const k = Math.min(1, (y - ankle) / (hip - ankle));
                p[i * 3] = x - 0.05 * w * k;
            }
            if (x > 0.02 && y < hip * 0.95) {
                const k = 1 - y / (hip * 0.95);
                p[i * 3 + 2] = z + 0.045 * w * k;
                p[i * 3] = p[i * 3] + 0.012 * w * k;
            }
            if (y > top * 0.76 && y < top * 0.90 && x > 0) p[i * 3 + 1] = y - 0.014 * w;
        }
    }
    if (spec.slump) {
        // the weight has gone forward: everything above the hips folds over the desk
        const hip = top * 0.34;
        const a = spec.slump * 0.62, ca = Math.cos(a), sa = Math.sin(a);
        for (let i = 0; i < n; i++) {
            const y = p[i * 3 + 1], z = p[i * 3 + 2];
            if (y > hip) {
                const dy = y - hip;
                p[i * 3 + 1] = hip + dy * ca - z * sa;
                p[i * 3 + 2] = dy * sa + z * ca;
            }
        }
    }
    if (spec.headTurn) {
        // the head alone, turned about the neck: he heard her come in and looked up
        const neck = top * 0.80;
        const a = spec.headTurn, ca = Math.cos(a), sa = Math.sin(a);
        for (let i = 0; i < n; i++) {
            if (p[i * 3 + 1] < neck) continue;
            const x = p[i * 3], z = p[i * 3 + 2];
            p[i * 3] = x * ca - z * sa;
            p[i * 3 + 2] = x * sa + z * ca;
        }
    }
    if (spec.yaw) {
        const a = spec.yaw, ca = Math.cos(a), sa = Math.sin(a);
        for (let i = 0; i < n; i++) {
            const x = p[i * 3], z = p[i * 3 + 2];
            p[i * 3] = x * ca - z * sa;
            p[i * 3 + 2] = x * sa + z * ca;
        }
    }
    if (spec.arm) {
        const shX = 0.15, shY = top * 0.795;
        const a = spec.arm * 1.25, ca = Math.cos(a), sa = Math.sin(a);
        for (let i = 0; i < n; i++) {
            const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2];
            if (x > shX && y < shY && y > top * 0.5) {
                const dy = y - shY, dz = z;
                p[i * 3 + 1] = shY + dy * ca - dz * sa;
                p[i * 3 + 2] = dy * sa + dz * ca;
            }
        }
    }
}

function shape(id, v, s) {
    const p = Float64Array.from(v.pos);
    const n = p.length / 3;
    const yTop = Math.max(...p.filter((_, i) => i % 3 === 1));
    const chin = yTop - 0.215;
    // face feature heights, measured from the top of the head
    const browY = yTop - 0.125, eyeY = yTop - 0.103, noseY = yTop - 0.14, mouthY = yTop - 0.163;
    const jawY = yTop - 0.185, cheekY = yTop - 0.145;
    for (let i = 0; i < n; i++) {
        let x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2];
        // ---- the whole body: height first, then the parts that make a build ----
        y *= s.h;
        const top = yTop * s.h;
        const shoulderW = band(y, 1.38 * s.h, 0.11) * ((s.sh || 1) - 1);
        const chestW = band(y, 1.22 * s.h, 0.13) * ((s.chest || 1) - 1);
        x *= 1 + shoulderW + chestW;
        // a belly sits in front of the spine, not on the sides
        if (s.belly) {
            const w = band(y, 1.06 * s.h, 0.16) * Math.max(0, 1 - Math.abs(x) / 0.17);
            z += s.belly * 0.055 * w;
        }
        // the oldest stand bent, and the bend grows with height
        if (s.stoop) {
            const t = Math.max(0, (y - 0.95 * s.h) / (0.85 * s.h));
            z -= s.stoop * 0.075 * t * t;
        }
        // ---- the head, from the chin up ----
        const c = top - 0.215 * (s.headH || 1);
        const hw = band(y, c + 0.11, 0.14);
        if (hw > 0) {
            const ax = x, az = z;
            x = ax * (1 + ((s.headW || 1) - 1) * hw);
            z = az * (1 + ((s.headD || 1) - 1) * hw);
            // the skull's own shape: temples in, cheekbones out, jaw in again
            const temple = band(y, browY + 0.022, 0.028) * 0.975 + (1 - band(y, browY + 0.022, 0.028)) * 1;
            const cheek = band(y, cheekY + 0.004, 0.020) * 1.02 + (1 - band(y, cheekY + 0.004, 0.020)) * 1;
            x *= temple * cheek;
            // a sagged jaw: the lower face drops and widens
            const jw = band(y, jawY, 0.035);
            if (jw > 0) {
                x *= 1 + ((s.jaw || 1) - 1) * jw;
                if (s.sag) y -= s.sag * 0.011 * jw;
            }
            // hollow cheeks: the sides of the face come in
            if (s.hollow && z > -0.02) {
                const cw = band(y, cheekY, 0.032) * Math.min(1, Math.abs(x) / 0.05);
                x -= Math.sign(x) * s.hollow * 0.007 * cw;
            }
            // a heavier brow, and the eyes drawn in under it
            if (z > 0.02) {
                if (s.brow) z += s.brow * 0.006 * band(y, browY, 0.018);
                if (s.squint) y = eyeY + (y - eyeY) * (1 - 0.45 * s.squint * band(y, eyeY, 0.013));
                if (s.lip) y = mouthY + (y - mouthY) * (1 - 0.5 * s.lip * band(y, mouthY, 0.011));
                if (s.sag) {
                    // lines from the nose: a small pinch either side of it
                    const nw = band(y, noseY + 0.012, 0.02) * (Math.abs(x) > 0.012 && Math.abs(x) < 0.045 ? 1 : 0);
                    z -= s.sag * 0.004 * nw;
                }
            }
            if (z > 0.03) {
                const nw = band(y, noseY, 0.022) * (Math.abs(x) < 0.035 ? 1 : 0);
                if (s.noseW) x *= 1 + (s.noseW - 1) * nw;
                if (s.noseL) z += s.noseL * 0.007 * nw;
                const mw = band(y, mouthY, 0.014) * (Math.abs(x) < 0.055 ? 1 : 0);
                if (s.mouthW) x *= 1 + (s.mouthW - 1) * mw;
                const ew = band(y, eyeY, 0.014);
                if (s.eyeGap) x *= 1 + (s.eyeGap - 1) * ew;
                if (s.forehead) z += s.forehead * 0.008 * smooth((y - browY) / 0.03) * (y < top - 0.03 ? 1 : 0);
            }
            if (s.chinW && y < chin + 0.03) x *= 1 + (s.chinW - 1) * smooth((chin + 0.03 - y) / 0.03);
            if (s.young) {
                // a young face keeps its fullness and its chin
                y += s.young * 0.004 * band(y, chin + 0.01, 0.03);
            }
        }
        p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z;
    }
    // normals from the warped triangles, or the shading lies about the shape
    const nrm = new Float32Array(p.length);
    const idx = v.idx;
    for (let t = 0; t < idx.length; t += 3) {
        const a = idx[t] * 3, b = idx[t + 1] * 3, d = idx[t + 2] * 3;
        const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2];
        const vx = p[d] - p[a], vy = p[d + 1] - p[a + 1], vz = p[d + 2] - p[a + 2];
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        for (const o of [a, b, d]) { nrm[o] += nx; nrm[o + 1] += ny; nrm[o + 2] += nz; }
    }
    for (let i = 0; i < nrm.length; i += 3) {
        const l = Math.hypot(nrm[i], nrm[i + 1], nrm[i + 2]) || 1;
        nrm[i] /= l; nrm[i + 1] /= l; nrm[i + 2] /= l;
    }
    pose(p, POSE[id]);
    nrm.fill(0);
    for (let t = 0; t < idx.length; t += 3) {
        const a = idx[t] * 3, b = idx[t + 1] * 3, d = idx[t + 2] * 3;
        const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2];
        const vx = p[d] - p[a], vy = p[d + 1] - p[a + 1], vz = p[d + 2] - p[a + 2];
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        for (const o of [a, b, d]) { nrm[o] += nx; nrm[o + 1] += ny; nrm[o + 2] += nz; }
    }
    for (let i = 0; i < nrm.length; i += 3) {
        const l = Math.hypot(nrm[i], nrm[i + 1], nrm[i + 2]) || 1;
        nrm[i] /= l; nrm[i + 1] /= l; nrm[i + 2] /= l;
    }
    return { pos: Array.from(p), nrm: Array.from(nrm), uv: v.uv, idx: v.idx, tex: v.tex };
}

const out = {};
for (const [id, v] of Object.entries(src)) {
    const s = SPEC[id] || {};
    const shaped = shape(id, v, s);
    const ys = shaped.pos.filter((_, i) => i % 3 === 1);
    out[id] = shaped;
    console.log(id.padEnd(9), 'height', (Math.max(...ys)).toFixed(3));
}
fs.writeFileSync(outFile, JSON.stringify(out));
