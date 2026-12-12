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
uniform vec3 uAmb;
uniform vec3 uFog;
uniform float uShine;
// everything behind this plane is dropped: the mirror pass uses it so the wall the
// mirror hangs on cannot stand between the reflected eye and the room
uniform vec4 uClip;
out vec4 frag;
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

  float win = max(dot(N, normalize(uWinDir)), 0.0);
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
