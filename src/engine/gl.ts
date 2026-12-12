import { add, cross, dot, norm, sub } from './math';
import type { Vec3 } from './math';

export type Geom = { pos: number[]; nrm: number[]; uv: number[]; idx: number[] };

export const emptyGeom = (): Geom => ({ pos: [], nrm: [], uv: [], idx: [] });

function pushQuad(g: Geom, p: Vec3[], n: Vec3, uv: number[][]) {
    const b = g.pos.length / 3;
    for (let i = 0; i < 4; i++) {
        g.pos.push(p[i][0], p[i][1], p[i][2]);
        g.nrm.push(n[0], n[1], n[2]);
        g.uv.push(uv[i][0], uv[i][1]);
    }
    g.idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
}

export function addQuad(g: Geom, p: Vec3[], n: Vec3, uv: number[][]) {
    pushQuad(g, p, n, uv);
}

/** axis aligned box from min to max, uv tiled every `tile` metres */
export function addBox(g: Geom, min: Vec3, max: Vec3, tile = 1) {
    const [x0, y0, z0] = min;
    const [x1, y1, z1] = max;
    const w = x1 - x0;
    const h = y1 - y0;
    const d = z1 - z0;
    const u = (v: number) => v / tile;
    pushQuad(
        g,
        [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]],
        [0, 0, 1],
        [[0, 0], [u(w), 0], [u(w), u(h)], [0, u(h)]],
    );
    pushQuad(
        g,
        [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]],
        [0, 0, -1],
        [[0, 0], [u(w), 0], [u(w), u(h)], [0, u(h)]],
    );
    pushQuad(
        g,
        [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]],
        [1, 0, 0],
        [[0, 0], [u(d), 0], [u(d), u(h)], [0, u(h)]],
    );
    pushQuad(
        g,
        [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]],
        [-1, 0, 0],
        [[0, 0], [u(d), 0], [u(d), u(h)], [0, u(h)]],
    );
    pushQuad(
        g,
        [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]],
        [0, 1, 0],
        [[0, 0], [u(w), 0], [u(w), u(d)], [0, u(d)]],
    );
    pushQuad(
        g,
        [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]],
        [0, -1, 0],
        [[0, 0], [u(w), 0], [u(w), u(d)], [0, u(d)]],
    );
}

/** vertical cylinder standing on y0, capped */
export function addCylinder(g: Geom, cx: number, cz: number, y0: number, y1: number, r: number, segs = 12, tile = 1) {
    const h = y1 - y0;
    for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        const c0 = Math.cos(a0);
        const s0 = Math.sin(a0);
        const c1 = Math.cos(a1);
        const s1 = Math.sin(a1);
        const n0: Vec3 = [c0, 0, s0];
        const n1: Vec3 = [c1, 0, s1];
        const b = g.pos.length / 3;
        const u0 = (i / segs) * ((2 * Math.PI * r) / tile);
        const u1 = ((i + 1) / segs) * ((2 * Math.PI * r) / tile);
        g.pos.push(cx + c0 * r, y0, cz + s0 * r);
        g.pos.push(cx + c1 * r, y0, cz + s1 * r);
        g.pos.push(cx + c1 * r, y1, cz + s1 * r);
        g.pos.push(cx + c0 * r, y1, cz + s0 * r);
        g.nrm.push(n0[0], 0, n0[2], n1[0], 0, n1[2], n1[0], 0, n1[2], n0[0], 0, n0[2]);
        g.uv.push(u0, 0, u1, 0, u1, h / tile, u0, h / tile);
        // wound the way the outward normal points: the renderer culls back faces
        g.idx.push(b, b + 2, b + 1, b, b + 3, b + 2);
    }
    // caps
    const top = g.pos.length / 3;
    g.pos.push(cx, y1, cz);
    g.nrm.push(0, 1, 0);
    g.uv.push(0.5, 0.5);
    for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        g.pos.push(cx + Math.cos(a) * r, y1, cz + Math.sin(a) * r);
        g.nrm.push(0, 1, 0);
        g.uv.push(0.5 + Math.cos(a) * 0.5, 0.5 + Math.sin(a) * 0.5);
    }
    for (let i = 0; i < segs; i++) g.idx.push(top, top + 2 + i, top + 1 + i);
}

export function addSphere(g: Geom, c: Vec3, r: number, segs = 10, rings = 7) {
    const base = g.pos.length / 3;
    for (let y = 0; y <= rings; y++) {
        const v = y / rings;
        const phi = v * Math.PI;
        for (let x = 0; x <= segs; x++) {
            const u = x / segs;
            const theta = u * Math.PI * 2;
            const nx = Math.sin(phi) * Math.cos(theta);
            const ny = Math.cos(phi);
            const nz = Math.sin(phi) * Math.sin(theta);
            g.pos.push(c[0] + nx * r, c[1] + ny * r, c[2] + nz * r);
            g.nrm.push(nx, ny, nz);
            g.uv.push(u, 1 - v);
        }
    }
    for (let y = 0; y < rings; y++) {
        for (let x = 0; x < segs; x++) {
            const a = base + y * (segs + 1) + x;
            const b = a + segs + 1;
            g.idx.push(a, a + 1, b, a + 1, b + 1, b);
        }
    }
}


/* ---- shaped surfaces -------------------------------------------------------
 * A body is not made of boxes. These build a surface out of a function of two
 * parameters and take the normals from the surface itself, so a shoulder, a cheek or a
 * sleeve reads round rather than faceted. Nothing here knows what is being drawn.
 */

const TINY = 1e-4;

/** wind a triangle the way its own normals point: the renderer culls back faces */
function pushTri(g: Geom, base: number, a: number, b: number, c: number, P: Vec3[], N: Vec3[]) {
    const ab = sub(P[b], P[a]);
    const ac = sub(P[c], P[a]);
    const fn = cross(ab, ac);
    const nx = N[a][0] + N[b][0] + N[c][0];
    const ny = N[a][1] + N[b][1] + N[c][1];
    const nz = N[a][2] + N[b][2] + N[c][2];
    if (fn[0] * nx + fn[1] * ny + fn[2] * nz < 0) g.idx.push(base + a, base + c, base + b);
    else g.idx.push(base + a, base + b, base + c);
}

/**
 * A surface given as p(u, v). `u` runs around when the surface is closed and across when it
 * is not; `v` runs along. Normals come from the surface, and every triangle is wound the way
 * its normal points, so a shape is never inside out. `keep` drops triangles by their middle,
 * which is how a hairline or a beard is cut out of a whole head.
 */
export function addSurface(
    g: Geom,
    f: (u: number, v: number) => Vec3,
    nu: number,
    nv: number,
    opts: { closedU?: boolean; uv?: [number, number]; centre?: Vec3; keep?: (p: Vec3) => boolean } = {},
) {
    const closed = opts.closedU !== false;
    const cols = closed ? nu : nu + 1;
    const base = g.pos.length / 3;
    const P: Vec3[] = [];
    const N: Vec3[] = [];
    let cx = 0;
    let cy = 0;
    let cz = 0;
    for (let j = 0; j <= nv; j++) {
        for (let i = 0; i < cols; i++) {
            const p = f(i / nu, j / nv);
            P.push(p);
            cx += p[0];
            cy += p[1];
            cz += p[2];
        }
    }
    const n = P.length || 1;
    const C: Vec3 = opts.centre || [cx / n, cy / n, cz / n];
    for (let j = 0; j <= nv; j++) {
        const v = j / nv;
        for (let i = 0; i < cols; i++) {
            const u = i / nu;
            const p = P[j * cols + i];
            const du = sub(f(u + TINY, v), f(u - TINY, v));
            const dv = sub(f(u, Math.min(1, v + TINY)), f(u, Math.max(0, v - TINY)));
            let nn = norm(cross(dv, du));
            if (!isFinite(nn[0]) || (nn[0] === 0 && nn[1] === 0 && nn[2] === 0)) nn = norm(sub(p, C));
            if (dot(nn, sub(p, C)) < 0) nn = [-nn[0], -nn[1], -nn[2]];
            N.push(nn);
            g.pos.push(p[0], p[1], p[2]);
            g.nrm.push(nn[0], nn[1], nn[2]);
            g.uv.push((i / nu) * (opts.uv ? opts.uv[0] : 1), v * (opts.uv ? opts.uv[1] : 1));
        }
    }
    const spans = closed ? cols : cols - 1;
    for (let j = 0; j < nv; j++) {
        for (let i = 0; i < spans; i++) {
            const i2 = (i + 1) % cols;
            const a = j * cols + i;
            const a2 = j * cols + i2;
            const b = (j + 1) * cols + i;
            const b2 = (j + 1) * cols + i2;
            if (opts.keep) {
                const mid: Vec3 = [
                    (P[a][0] + P[a2][0] + P[b][0] + P[b2][0]) / 4,
                    (P[a][1] + P[a2][1] + P[b][1] + P[b2][1]) / 4,
                    (P[a][2] + P[a2][2] + P[b][2] + P[b2][2]) / 4,
                ];
                if (!opts.keep(mid)) continue;
            }
            pushTri(g, base, a, a2, b, P, N);
            pushTri(g, base, a2, b2, b, P, N);
        }
    }
}

function cr(a: number, b: number, c: number, d: number, t: number) {
    const t2 = t * t;
    const t3 = t2 * t;
    return 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
}

/** a cross section of a loft: a rounded rectangle unless `p` makes it rounder (2) or squarer */
export type Ring = { y: number; cx?: number; cz?: number; rx: number; rz: number; p?: number };

/** a body stacked out of rings: a torso, a sleeve, a neck, a shoe */
export function addLoft(g: Geom, rings: Ring[], segs = 24, tile = 1, capEnds = false) {
    const n = rings.length;
    const at = (i: number) => rings[Math.max(0, Math.min(n - 1, i))];
    const param = (v: number) => {
        const t = v * (n - 1);
        const i = Math.min(n - 2, Math.floor(t));
        const f = t - i;
        const a = at(i - 1);
        const b = at(i);
        const c = at(i + 1);
        const d = at(i + 2);
        return {
            y: cr(a.y, b.y, c.y, d.y, f),
            cx: cr(a.cx || 0, b.cx || 0, c.cx || 0, d.cx || 0, f),
            cz: cr(a.cz || 0, b.cz || 0, c.cz || 0, d.cz || 0, f),
            rx: cr(a.rx, b.rx, c.rx, d.rx, f),
            rz: cr(a.rz, b.rz, c.rz, d.rz, f),
            p: cr(a.p || 2, b.p || 2, c.p || 2, d.p || 2, f),
        };
    };
    const f = (u: number, v: number): Vec3 => {
        const r = param(v);
        const ang = u * Math.PI * 2;
        const c = Math.cos(ang);
        const s = Math.sin(ang);
        const e = 2 / Math.max(1.4, r.p);
        const x = Math.sign(c) * Math.pow(Math.abs(c), e);
        const z = Math.sign(s) * Math.pow(Math.abs(s), e);
        return [r.cx + x * r.rx, r.y, r.cz + z * r.rz];
    };
    const mid = param(0.5);
    const top = rings[n - 1];
    const bottom = rings[0];
    addSurface(g, f, segs, Math.max(8, (n - 1) * 9), {
        centre: [mid.cx, mid.y, mid.cz],
        uv: [Math.max(1, (2 * Math.PI * mid.rx) / tile), Math.max(1, Math.abs(top.y - bottom.y) / tile)],
    });
    if (capEnds) {
        addDisc(g, [top.cx || 0, top.y, top.cz || 0], [0, 1, 0], Math.min(top.rx, top.rz), segs);
        addDisc(g, [bottom.cx || 0, bottom.y, bottom.cz || 0], [0, -1, 0], Math.min(bottom.rx, bottom.rz), segs);
    }
}

/** a limb: a tube swept along a path, thick at one end and thin at the other */
export function addTube(g: Geom, path: Vec3[], radii: number[], segs = 14, tile = 1, caps = true) {
    const n = path.length;
    const P = (i: number) => path[Math.max(0, Math.min(n - 1, i))];
    const R = (i: number) => radii[Math.max(0, Math.min(radii.length - 1, i))];
    const point = (v: number) => {
        const t = v * (n - 1);
        const i = Math.min(n - 2, Math.floor(t));
        const f = t - i;
        const c: Vec3 = [
            cr(P(i - 1)[0], P(i)[0], P(i + 1)[0], P(i + 2)[0], f),
            cr(P(i - 1)[1], P(i)[1], P(i + 1)[1], P(i + 2)[1], f),
            cr(P(i - 1)[2], P(i)[2], P(i + 1)[2], P(i + 2)[2], f),
        ];
        const tan = norm(sub(P(i + 1), P(i)));
        return { c, r: cr(R(i - 1), R(i), R(i + 1), R(i + 2), f), tan };
    };
    const frame = (t: Vec3): [Vec3, Vec3] => {
        const ref: Vec3 = Math.abs(t[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
        const a = norm(cross(ref, t));
        return [a, norm(cross(t, a))];
    };
    const f = (u: number, v: number): Vec3 => {
        const { c, r, tan } = point(v);
        const [A, B] = frame(tan);
        const ang = u * Math.PI * 2;
        const ca = Math.cos(ang);
        const sa = Math.sin(ang);
        return [
            c[0] + (A[0] * ca + B[0] * sa) * r,
            c[1] + (A[1] * ca + B[1] * sa) * r,
            c[2] + (A[2] * ca + B[2] * sa) * r,
        ];
    };
    const c0 = P(0);
    const c1 = P(n - 1);
    const centre: Vec3 = [(c0[0] + c1[0]) / 2, (c0[1] + c1[1]) / 2, (c0[2] + c1[2]) / 2];
    const mid = point(0.5);
    addSurface(g, f, segs, Math.max(10, (n - 1) * 8), {
        centre,
        uv: [Math.max(1, (2 * Math.PI * mid.r) / tile), Math.max(1, (2 * mid.r * (n - 1)) / tile)],
    });
    if (caps) {
        const a = point(0);
        const b = point(1);
        addDisc(g, a.c, [-a.tan[0], -a.tan[1], -a.tan[2]], a.r, segs);
        addDisc(g, b.c, b.tan, b.r, segs);
    }
}

/** a rounded lump: a head, a hand, a shoe. `disp` pushes the surface in or out at a point,
 *  which is how a brow or a cheekbone is cut into an ellipsoid. */
export function addBlob(
    g: Geom,
    c: Vec3,
    r: Vec3,
    segs = 20,
    rings = 14,
    disp?: (p: Vec3, n: Vec3) => number,
) {
    const f = (u: number, v: number): Vec3 => {
        const phi = (1 - v) * Math.PI;
        const th = u * Math.PI * 2;
        const sp = Math.sin(phi);
        const cp = Math.cos(phi);
        const dir: Vec3 = [sp * Math.cos(th), cp, sp * Math.sin(th)];
        let p: Vec3 = [c[0] + dir[0] * r[0], c[1] + dir[1] * r[1], c[2] + dir[2] * r[2]];
        if (disp) {
            const nn = norm([dir[0] / r[0], dir[1] / r[1], dir[2] / r[2]]);
            const d = disp(p, nn);
            p = [p[0] + nn[0] * d, p[1] + nn[1] * d, p[2] + nn[2] * d];
        }
        return p;
    };
    addSurface(g, f, segs, rings, { centre: c });
}

/** a flat cap for the end of a tube */
export function addDisc(g: Geom, c: Vec3, n: Vec3, r: number, segs = 16) {
    const nn = norm(n);
    const ref: Vec3 = Math.abs(nn[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    const A = norm(cross(ref, nn));
    const B = norm(cross(nn, A));
    const base = g.pos.length / 3;
    g.pos.push(c[0], c[1], c[2]);
    g.nrm.push(nn[0], nn[1], nn[2]);
    g.uv.push(0.5, 0.5);
    for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        g.pos.push(c[0] + (A[0] * ca + B[0] * sa) * r, c[1] + (A[1] * ca + B[1] * sa) * r, c[2] + (A[2] * ca + B[2] * sa) * r);
        g.nrm.push(nn[0], nn[1], nn[2]);
        g.uv.push(0.5 + ca * 0.5, 0.5 + sa * 0.5);
    }
    for (let i = 0; i < segs; i++) g.idx.push(base, base + 1 + i, base + 2 + i);
}

/** a thin slab standing on a four-sided outline: a lapel, a pocket flap, a cuff */
export function addSlab(g: Geom, quad: Vec3[], depth: Vec3) {
    const n = norm(cross(sub(quad[1], quad[0]), sub(quad[2], quad[0])));
    const back = quad.map((p) => add(p, depth));
    const uv = [[0, 0], [1, 0], [1, 1], [0, 1]];
    addQuad(g, quad, n, uv);
    addQuad(g, [back[1], back[0], back[3], back[2]], [-n[0], -n[1], -n[2]], uv);
    for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4;
        const sn = norm(cross(sub(quad[j], quad[i]), depth));
        addQuad(g, [quad[i], quad[j], back[j], back[i]], sn, uv);
    }
}

export type Mesh = { vao: WebGLVertexArrayObject; count: number; bufs: WebGLBuffer[]; itype: number };

export function upload(gl: WebGL2RenderingContext, g: Geom): Mesh | null {
    if (!g.idx.length) return null;
    const vao = gl.createVertexArray();
    if (!vao) return null;
    gl.bindVertexArray(vao);

    // the buffers are kept with the vao so a room can be thrown away without
    // leaking them: deleting a vao does not delete the buffers bound into it
    const bufs: WebGLBuffer[] = [];
    const buf = (data: number[], loc: number, size: number) => {
        const vbo = gl.createBuffer();
        if (!vbo) return;
        bufs.push(vbo);
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    };
    buf(g.pos, 0, 3);
    buf(g.nrm, 1, 3);
    buf(g.uv, 2, 2);

    const ibo = gl.createBuffer();
    if (!ibo) return null;
    bufs.push(ibo);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    // a mesh with more than 65535 vertices cannot be indexed in sixteen bits, and a room that
    // grew past that would have drawn silently wrong triangles. The widest index decides.
    const vertices = g.pos.length / 3;
    const wide = vertices > 65535;
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, wide ? new Uint32Array(g.idx) : new Uint16Array(g.idx), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return { vao, count: g.idx.length, bufs, itype: wide ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT };
}

export function compile(gl: WebGL2RenderingContext, vsSrc: string, fsSrc: string): WebGLProgram | null {
    const mk = (type: number, src: string) => {
        const s = gl.createShader(type);
        if (!s) return null;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
            // eslint-disable-next-line no-console
            console.error('shader', gl.getShaderInfoLog(s), src.slice(0, 400));
            return null;
        }
        return s;
    };
    const vs = mk(gl.VERTEX_SHADER, vsSrc);
    const fs = mk(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return null;
    const p = gl.createProgram();
    if (!p) return null;
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        // eslint-disable-next-line no-console
        console.error('link', gl.getProgramInfoLog(p));
        return null;
    }
    return p;
}

export const VS_LIT = `#version 300 es
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNrm;
layout(location=2) in vec2 aUv;
uniform mat4 uProj;
uniform mat4 uView;
uniform mat4 uModel;
out vec3 vWorld;
out vec3 vNrm;
out vec2 vUv;
void main() {
  vec4 w = uModel * vec4(aPos, 1.0);
  vWorld = w.xyz;
  vNrm = mat3(uModel) * aNrm;
  vUv = aUv;
  gl_Position = uProj * uView * w;
}`;

export const FS_LIT = `#version 300 es
precision highp float;
in vec3 vWorld;
in vec3 vNrm;
in vec2 vUv;
uniform sampler2D uTex;
uniform vec3 uTint;
uniform vec3 uCam;
uniform vec3 uLampPos;
uniform vec3 uFillPos;
uniform vec3 uFillColor;
uniform float uFillRange;
uniform vec3 uSafePos;
uniform vec3 uSafeColor;
uniform float uSafeRange;
uniform vec3 uSpillPos;
uniform vec3 uSpillColor;
uniform float uSpillRange;
uniform vec3 uLampDir;
uniform vec3 uLampColor;
uniform float uLampRange;
uniform vec3 uWinDir;
uniform vec3 uWinColor;
// the room's own shadow: a depth picture of the place, taken from the window and from the
// light that stands on the person she is talking to. Everything below reads it.
uniform highp sampler2D uShadowA;
uniform highp sampler2D uShadowB;
uniform mat4 uLightA;
uniform mat4 uLightB;
uniform float uShadowOn;
// the warm light a room puts on the person she is talking to
uniform vec3 uKeyPos;
uniform vec3 uKeyColor;
uniform float uKeyRange;
uniform vec3 uKeyDir;
uniform float uKeyCone;
uniform vec3 uAmb;
uniform vec3 uFog;
uniform float uShine;
// everything behind this plane is dropped: the mirror pass uses it so the wall the
// mirror hangs on cannot stand between the reflected eye and the room
uniform vec4 uClip;
out vec4 frag;

// How much of the light from one lamp reaches this point: nine taps of the depth picture,
// each asking whether the depth in the picture is nearer than this point is to the lamp.
float litBy(highp sampler2D map, mat4 vp, vec3 p, vec3 n) {
  vec4 c = vp * vec4(p + n * 0.055, 1.0);
  vec3 s = c.xyz / max(c.w, 0.0001) * 0.5 + 0.5;
  if (s.x < 0.003 || s.x > 0.997 || s.y < 0.003 || s.y > 0.997 || s.z > 1.0) return 1.0;
  float sum = 0.0;
  float t = 1.0 / 1024.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      float d = texture(map, s.xy + vec2(float(x), float(y)) * t * 1.6).r;
      sum += (s.z - 0.0035) <= d ? 1.0 : 0.0;
    }
  }
  return sum / 9.0;
}

void main() {
  if (dot(vWorld, uClip.xyz) < uClip.w) discard;
  vec3 base = texture(uTex, vUv).rgb * uTint;
  vec3 N = normalize(vNrm);
  vec3 toCam = uCam - vWorld;
  float camDist = length(toCam);
  vec3 V = toCam / max(camDist, 0.001);

  vec3 amb = uAmb * (0.62 + 0.38 * clamp(N.y * 0.5 + 0.5, 0.0, 1.0));

  vec3 Ld = uLampPos - vWorld;
  float d = length(Ld);
  vec3 L = Ld / max(d, 0.001);
  float att = clamp(1.0 - d / uLampRange, 0.0, 1.0);
  att *= att;
  float cone = smoothstep(0.28, 1.0, dot(-L, normalize(uLampDir)));
  float ndl = max(dot(N, L), 0.0);
  vec3 lit = uLampColor * att * cone * ndl;

  vec3 Fd = uFillPos - vWorld;
  float fd = length(Fd);
  vec3 FL = Fd / max(fd, 0.001);
  float fatt = clamp(1.0 - fd / uFillRange, 0.0, 1.0);
  fatt *= fatt;
  lit += uFillColor * fatt * max(dot(N, FL), 0.0);

  // the safelight, once the room has something to show: a red light in the darkroom, low
  // enough that it comes out through the doorway and lies on the floor of the front room
  vec3 Sd = uSafePos - vWorld;
  float sd = length(Sd);
  vec3 SL = Sd / max(sd, 0.001);
  float satt = clamp(1.0 - sd / uSafeRange, 0.0, 1.0);
  satt *= satt;
  lit += uSafeColor * satt * max(dot(N, SL), 0.0);

  // the same light where it lands in front of the door: no shadowing in this shader, so it is
  // kept short and low, which leaves it on the floor and off the door leaf standing behind the wall
  vec3 Pd = uSpillPos - vWorld;
  float pd = length(Pd);
  vec3 PL = Pd / max(pd, 0.001);
  float patt = clamp(1.0 - pd / uSpillRange, 0.0, 1.0);
  patt *= patt;
  lit += uSpillColor * patt * max(dot(N, PL), 0.0);

  vec3 Kd = uKeyPos - vWorld;
  float kdd = length(Kd);
  vec3 KL = Kd / max(kdd, 0.001);
  float katt = clamp(1.0 - kdd / uKeyRange, 0.0, 1.0);
  katt *= katt;
  float kcone = smoothstep(uKeyCone, 1.0, dot(-KL, normalize(uKeyDir)));
  float kshadow = uShadowOn > 0.5 ? litBy(uShadowB, uLightB, vWorld, N) : 1.0;
  lit += uKeyColor * katt * kcone * max(dot(N, KL), 0.0) * kshadow;

  // the window light travels into the room, so what it lights is the face turned towards it
  float win = max(dot(N, -normalize(uWinDir)), 0.0);
  if (win > 0.0 && uShadowOn > 0.5) win *= litBy(uShadowA, uLightA, vWorld, N);
  lit += uWinColor * win;

  vec3 col = base * (amb + lit);

  if (uShine > 0.001) {
    vec3 H = normalize(L + V);
    col += uLampColor * pow(max(dot(N, H), 0.0), 28.0) * uShine * att * cone;
    col += uWinColor * pow(max(dot(N, normalize(normalize(uWinDir) + V)), 0.0), 22.0) * uShine * 0.5;
  }

  col *= mix(0.9, 1.0, clamp(vWorld.y / 1.9, 0.0, 1.0));
  float fog = clamp(1.0 - camDist / 26.0, 0.0, 1.0);
  col = mix(uFog, col, 0.78 + 0.22 * fog);
  frag = vec4(col, 1.0);
}`;

export const VS_FLAT = `#version 300 es
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNrm;
layout(location=2) in vec2 aUv;
uniform mat4 uProj;
uniform mat4 uView;
uniform mat4 uModel;
out vec2 vUv;
out vec3 vWorld;
void main() {
  vec4 w = uModel * vec4(aPos, 1.0);
  vUv = aUv;
  vWorld = w.xyz;
  gl_Position = uProj * uView * w;
}`;

export const FS_FLAT = `#version 300 es
precision highp float;
in vec2 vUv;
in vec3 vWorld;
uniform sampler2D uTex;
uniform vec3 uTint;
uniform float uAlpha;
uniform vec3 uFog;
uniform vec3 uCam;
out vec4 frag;
void main() {
  vec4 t = texture(uTex, vUv);
  float a = t.a * uAlpha;
  vec3 rgb = t.rgb * uTint;
  float fog = clamp(1.0 - length(uCam - vWorld) / 15.0, 0.0, 1.0);
  rgb = mix(uFog, rgb, fog);
  frag = vec4(rgb, a);
}`;

export const VS_MIRROR = `#version 300 es
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNrm;
layout(location=2) in vec2 aUv;
uniform mat4 uProj;
uniform mat4 uView;
uniform mat4 uModel;
uniform mat4 uRefl;
out vec4 vRefl;
out vec2 vUv;
out vec3 vWorld;
void main() {
  vec4 w = uModel * vec4(aPos, 1.0);
  vRefl = uRefl * w;
  vUv = aUv;
  vWorld = w.xyz;
  gl_Position = uProj * uView * w;
}`;

export const FS_MIRROR = `#version 300 es
precision highp float;
in vec4 vRefl;
in vec2 vUv;
in vec3 vWorld;
uniform sampler2D uReflTex;
uniform sampler2D uTex;
uniform vec3 uTint;
// x: how much of the room the glass takes; y: how dark it goes at the edges
uniform vec2 uGlass;
uniform vec3 uCam;
uniform vec3 uFog;
out vec4 frag;
void main() {
  vec2 uv = vRefl.xy / max(vRefl.w, 0.001);
  vec3 refl = texture(uReflTex, clamp(uv, 0.001, 0.999)).rgb;
  vec3 dirt = texture(uTex, vUv).rgb;
  // a reflection is never as bright as the room it copies: silvered glass takes most of it
  vec3 col = refl * uGlass.x * dirt * uTint;
  col += vec3(0.012, 0.014, 0.017);
  // the room's light grazes the top of the glass and dies towards the sill
  col *= mix(0.82, 1.1, clamp(vUv.y, 0.0, 1.0));
  // an old mirror goes dark at the edges and loses the image there first
  float d = distance(vUv, vec2(0.5));
  float edge = smoothstep(0.64, 0.28, d);
  col = mix(col * uGlass.y, col, edge);
  // and it catches the room as a cold sheen at a grazing angle, so it reads as glass
  vec3 V = normalize(uCam - vWorld);
  col += vec3(0.05, 0.06, 0.075) * pow(clamp(1.0 - abs(V.z), 0.0, 1.0), 3.0);
  float fog = clamp(1.0 - length(uCam - vWorld) / 15.0, 0.0, 1.0);
  col = mix(uFog, col, fog);
  frag = vec4(col, 1.0);
}`;

export const VS_DEPTH = `#version 300 es
layout(location=0) in vec3 aPos;
uniform mat4 uProj;
uniform mat4 uView;
uniform mat4 uModel;
void main() {
  gl_Position = uProj * uView * uModel * vec4(aPos, 1.0);
}`;

export const FS_DEPTH = `#version 300 es
precision highp float;
void main() {}
`;
