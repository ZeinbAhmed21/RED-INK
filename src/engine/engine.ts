import { modelTextures } from './modelTextures';
import { add, clamp, cross, dot, forward, len, lookAt, mul, mulS, norm, perspective, reflectPoint, sub, trs } from './math';
import type { Mat4, Vec3 } from './math';
import { compile, emptyGeom, FS_DEPTH, FS_FLAT, FS_LIT, FS_MIRROR, upload, VS_DEPTH, VS_FLAT, VS_LIT, VS_MIRROR, addQuad } from './gl';
import type { Geom, Mesh } from './gl';
import type { DecalSlot, Footprint, Obstacle, Part, Prop, Room, TexKey } from './room';
import * as tex from './textures';

/**
 * A character's picture is a set of patches with empty space between them, and a seam that runs
 * along the edge of a patch samples whatever happens to be beside it: the empty space, or the
 * cloth painted next door. Fill the empty space with the nearest patch's colour, a few texels
 * deep, so a seam can only ever find more of its own cloth.
 */
function padIslands(img: HTMLImageElement, passes: number): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return canvas;
    ctx.drawImage(img, 0, 0);
    const w = canvas.width;
    const h = canvas.height;
    const data = ctx.getImageData(0, 0, w, h);
    const p = data.data;
    // what counts as painted: anything that is not the flat black the space between patches is
    let painted = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) painted[i] = p[i * 4] + p[i * 4 + 1] + p[i * 4 + 2] > 6 ? 1 : 0;
    for (let pass = 0; pass < passes; pass++) {
        const next = painted.slice();
        for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
                const i = y * w + x;
                if (painted[i]) continue;
                let r = 0, g = 0, b = 0, n = 0;
                for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
                    const xx = x + dx, yy = y + dy;
                    if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
                    const j = yy * w + xx;
                    if (!painted[j]) continue;
                    r += p[j * 4]; g += p[j * 4 + 1]; b += p[j * 4 + 2]; n++;
                }
                if (!n) continue;
                p[i * 4] = r / n; p[i * 4 + 1] = g / n; p[i * 4 + 2] = b / n; p[i * 4 + 3] = 255;
                next[i] = 1;
            }
        }
        painted = next;
    }
    ctx.putImageData(data, 0, 0);
    return canvas;
}

export type EngineOpts = {
    onPick: (id: string) => void;
    /** the hot that stands for the glass in this room: a word may not steal a tap from it */
    glassHot?: string;
    onFps?: (fps: number) => void;
    /** a tap that moves her nowhere and opens nothing still has to say something */
    onRefuse?: (reason: 'nothing' | 'noway') => void;
};

export type EngineHandle = {
    setMove: (x: number, y: number) => void;
    setStage: (n: number) => void;
    setInk: (words: string[]) => void;
    setMirrorGap: (on: boolean) => void;
    setDim: (on: boolean) => void;
    setWatching: (on: boolean) => void;
    /** the light dips once, and comes back: the room noticed what she noticed */
    pulseLight: () => void;
    /** look back into the room from the glass, as the glass would show it */
    setMirrorView: (on: boolean) => void;
    inspect: (id: string) => void;
    leave: () => void;
    fps: () => number;
    project: (id: string) => { x: number; y: number } | null;
    eye: () => Vec3;
    dispose: () => void;
};

const FOV = 68 * (Math.PI / 180);
/** A glass takes in more of the room than her own eyes do: the view from the mirror is the
 *  wide one, which is also what lets it hold the counter wall and the card on it. */
const FOV_MIRROR = 94 * (Math.PI / 180);

/** A phone is taller than it is wide. On a tall screen the vertical field of view opens up so
 *  the room keeps its width, instead of the sides being cropped away by the shape of the glass. */
/** A box of space seen from far away, for a light that does not stand anywhere in particular. */
function ortho(half: number, near: number, far: number): Mat4 {
    const m = new Float32Array(16);
    m[0] = 1 / half;
    m[5] = 1 / half;
    m[10] = -2 / (far - near);
    m[14] = -(far + near) / (far - near);
    m[15] = 1;
    return m;
}

const fovFor = (aspect: number) => {
    const across = 0.95; // radians of the room's width we want on the screen
    if (aspect >= 0.95) return FOV;
    return Math.min(2 * Math.atan(Math.tan(across / 2) / aspect), 2.2);
};
const EYE_H = 1.58;
const SPEED = 1.15;

type InkQuad = { id: string; text: string; mesh: Mesh; model: Mat4; center: Vec3; half: Vec3 };

function planeGeom(w: number, h: number): Geom {
    const g = emptyGeom();
    addQuad(g, [[-w / 2, -h / 2, 0], [w / 2, -h / 2, 0], [w / 2, h / 2, 0], [-w / 2, h / 2, 0]], [0, 0, 1], [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
    ]);
    return g;
}

/** The red ink: the words a case writes on its own walls, the quads that carry them and the
 *  texture each word is painted into. It knows the slots a room offers and nothing else. */
/** The glass's own little room: the texture the reflection is drawn into, the frame
 *  buffer it hangs off, and the depth it needs. The engine sizes it; no case does. */
/** The soft dark under the furniture: one flat plane per contact patch the room declares,
 *  drawn with the flat program. It knows the patches and the program, nothing else. */
function createContactShadows(
    gl: WebGL2RenderingContext,
    flat: WebGLProgram,
    F: Record<string, WebGLUniformLocation | null>,
    mesh: Mesh | null,
    shadowTex: WebGLTexture | undefined,
    contacts: { pos: Vec3; w: number; d: number }[],
    useTex: (t: WebGLTexture | undefined) => void,
) {
    function draw(p: Mat4, v: Mat4, camPos: Vec3) {
        if (!mesh) return;
        gl.useProgram(flat);
        gl.uniformMatrix4fv(F.proj, false, p);
        gl.uniformMatrix4fv(F.view, false, v);
        gl.uniform3fv(F.cam, camPos);
        gl.uniform3fv(F.fog, [0.09, 0.095, 0.11]);
        gl.uniform3f(F.tint, 0, 0, 0);
        gl.uniform1f(F.alpha, 0.55);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        useTex(shadowTex);
        for (const c of contacts) {
            // a unit plane laid flat, scaled to the footprint under each piece of furniture
            const mm = new Float32Array(16);
            mm[0] = c.w;
            mm[5] = 1;
            mm[10] = c.d;
            mm[12] = c.pos[0];
            mm[13] = 0.014;
            mm[14] = c.pos[2];
            mm[15] = 1;
            gl.uniformMatrix4fv(F.model, false, mm);
            gl.bindVertexArray(mesh.vao);
            gl.drawElements(gl.TRIANGLES, mesh.count, mesh.itype, 0);
        }
        gl.depthMask(true);
        gl.disable(gl.BLEND);
    }


    return { draw };
}

/** Give a mesh's buffers back to the driver. Shared, because the ink words are their own
 *  small owner now and the engine's own meshes still go the same way. */
function killMesh(gl: WebGL2RenderingContext, mesh: Mesh | null) {
    if (!mesh) return;
    gl.deleteVertexArray(mesh.vao);
    for (const b of mesh.bufs) gl.deleteBuffer(b);
}

function createMirrorTarget(gl: WebGL2RenderingContext) {
    const size = 256;
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    const depth = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, size, size);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    return { tex, fbo, depth, size };
}

const INK_ASPECT = 4; // the ink sheet is 512 by 128

function createInk(gl: WebGL2RenderingContext, slots: DecalSlot[], cache: Map<string, WebGLTexture>) {
    let words: string[] = [];
    let quads: InkQuad[] = [];
    const meshCache = new Map<string, Mesh>();

    function texture(text: string): WebGLTexture | null {
        const key = 'ink:' + text;
        const hit = cache.get(key);
        if (hit) return hit;
        const c = tex.inkText(text);
        const t = gl.createTexture();
        if (!t) return null;
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        cache.set(key, t);
        return t;

    }

    function rebuild() {
        quads = [];

        for (let i = 0; i < words.length && i < slots.length; i++) {
            const text = words[i];
            if (!text) continue;
            const slot = slots[i];
            // the ink is painted on a 4:1 sheet, so the quad has to be 4:1 too or the writing is
            // stretched. Take the biggest 4:1 rectangle that fits the slot the room offered.
            const qw = Math.min(slot.w, slot.h * INK_ASPECT);
            const qh = qw / INK_ASPECT;
            const key = qw.toFixed(3) + 'x' + qh.toFixed(3);
            let mesh = meshCache.get(key);
            if (!mesh) {
                const m = upload(gl, planeGeom(qw, qh));
                if (!m) continue;
                meshCache.set(key, m);
                mesh = m;
            }
            quads.push({
                id: 'ink-' + i,
                text,
                mesh,
                model: trs(slot.pos, slot.rotY),
                center: slot.pos,
                // the tap box follows the slot's own angle: a word on a side wall runs
                // along z, so a box measured only in x would miss both its ends
                half: [
                (qw / 2) * Math.abs(Math.cos(slot.rotY)) + 0.05 * Math.abs(Math.sin(slot.rotY)),
                qh / 2,
                (qw / 2) * Math.abs(Math.sin(slot.rotY)) + 0.05 * Math.abs(Math.cos(slot.rotY)),
            ],
            });
        }
    }

    return {
        quads: () => quads,
        texture,
        set(next: string[]) {
            if (next.join('|') === words.join('|')) return;
            words = next.slice();
            rebuild();
        },
        dispose() {
            for (const m of meshCache.values()) killMesh(gl, m);
            meshCache.clear();
        },
    };
}

/** Where she may walk. The room declares the floor and the furniture it cannot be walked
 *  through; this decides what is standable, how close she may come to a piece, and the way
 *  round to whatever she tapped. It knows no room and no case, only a floor and obstacles. */
function createNav(walk: { bounds: Footprint; obstacles: Obstacle[] }, radius: number) {
    const BOUND = walk.bounds;
    const obstacles = walk.obstacles;

    // where the player may walk, and what they cannot walk through: the room declares it,
    // because it is the room's furniture and the room's walls, not the engine's
    // how close she may come to a piece: her own width unless the piece says otherwise
    const clearOf = (o: { clear?: number }) => (o.clear === undefined ? radius : o.clear);

    function collide(p: Vec3) {
    for (const o of obstacles) {
        const cx = clamp(p[0], o.x0, o.x1);
        const cz = clamp(p[2], o.z0, o.z1);
        const dx = p[0] - cx;
        const dz = p[2] - cz;
        const d2 = dx * dx + dz * dz;
        const r = clearOf(o);
        if (d2 < r * r) {
            const d = Math.sqrt(d2) || 0.0001;
            if (d2 < 1e-6) {
                p[0] = clamp(p[0], o.x0 - r, o.x1 + r);
            } else {
                p[0] = cx + (dx / d) * r;
                p[2] = cz + (dz / d) * r;
            }
        }
    }
    p[0] = clamp(p[0], BOUND.x0, BOUND.x1);
    p[2] = clamp(p[2], BOUND.z0, BOUND.z1);
    }

    // ---- getting there ----
    // Walking straight at what she tapped presses her into the plaster when a wall stands
    // between them, and the doorway is the only way through. The room already says which floor
    // she has and what she cannot walk through, so the way there is a search over that floor:
    // a doorway is a hole the search may pass through, and it needs no special case here.
    const CELL = 0.1;
    let navGrid: Uint8Array | null = null;
    let navW = 0;
    let navH = 0;

    function standable(x: number, z: number) {
    if (x < BOUND.x0 || x > BOUND.x1 || z < BOUND.z0 || z > BOUND.z1) return false;
    for (const o of obstacles) {
        const cx = clamp(x, o.x0, o.x1);
        const cz = clamp(z, o.z0, o.z1);
        const dx = x - cx;
        const dz = z - cz;
        const r = clearOf(o);
        if (dx * dx + dz * dz < r * r) return false;
    }
    return true;
    }

    function navBuild() {
    if (navGrid) return;
    navW = Math.max(2, Math.round((BOUND.x1 - BOUND.x0) / CELL) + 1);
    navH = Math.max(2, Math.round((BOUND.z1 - BOUND.z0) / CELL) + 1);
    navGrid = new Uint8Array(navW * navH);
    for (let j = 0; j < navH; j++) {
        for (let i = 0; i < navW; i++) {
            navGrid[j * navW + i] = standable(BOUND.x0 + i * CELL, BOUND.z0 + j * CELL) ? 1 : 0;
        }
    }
    }

    // whether a straight walk would press into anything. Sampled, because the furniture is
    // boxes and the step is short: a line that stays her own width clear of every box the whole
    // way is a line she can walk
    function walkable(ax: number, az: number, bx: number, bz: number) {
    const steps = Math.max(2, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.07));
    for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        if (!standable(ax + (bx - ax) * t, az + (bz - az) * t)) return false;
    }
    return true;
    }

    /** The way to a point: straight there when the room is open, round by whatever is in the
 *  way when it is not. Null when there is no way to walk it, so a tap on something she
 *  cannot reach does nothing rather than moving her a little way and stopping. */
    function plan(origin: Vec3, to: Vec3): Vec3[] | null {
    if (walkable(origin[0], origin[2], to[0], to[2])) return [to];
    navBuild();
    const grid = navGrid!;
    const at = (x: number, z: number) => [
        Math.min(navW - 1, Math.max(0, Math.round((x - BOUND.x0) / CELL))),
        Math.min(navH - 1, Math.max(0, Math.round((z - BOUND.z0) / CELL))),
    ];
    const [si, sj] = at(origin[0], origin[2]);
    let [gi, gj] = at(to[0], to[2]);
    // the point she tapped can sit a hair inside the furniture: take the nearest floor to it
    if (!grid[gj * navW + gi]) {
        let bestD = Infinity;
        for (let r = 1; r <= 8 && bestD === Infinity; r++) {
            for (let j = gj - r; j <= gj + r; j++) {
                for (let i = gi - r; i <= gi + r; i++) {
                    if (i < 0 || j < 0 || i >= navW || j >= navH) continue;
                    if (!grid[j * navW + i]) continue;
                    const d = Math.hypot(i - gi, j - gj);
                    if (d < bestD) { bestD = d; gi = i; gj = j; }
                }
            }
        }
        if (bestD === Infinity) return null;
    }
    const start = sj * navW + si;
    const goal = gj * navW + gi;
    const cameFrom = new Int32Array(navW * navH).fill(-1);
    const seen = new Uint8Array(navW * navH);
    const queue = new Int32Array(navW * navH);
    let head = 0;
    let tail = 0;
    queue[tail++] = start;
    seen[start] = 1;
    let found = false;
    while (head < tail) {
        const cur = queue[head++];
        if (cur === goal) { found = true; break; }
        const ci = cur % navW;
        const cj = (cur - ci) / navW;
        for (let k = 0; k < 4; k++) {
            const ni = ci + (k === 0 ? 1 : k === 1 ? -1 : 0);
            const nj = cj + (k === 2 ? 1 : k === 3 ? -1 : 0);
            if (ni < 0 || nj < 0 || ni >= navW || nj >= navH) continue;
            const n = nj * navW + ni;
            if (seen[n] || !grid[n]) continue;
            seen[n] = 1;
            cameFrom[n] = cur;
            queue[tail++] = n;
        }
    }
    if (!found) return null;
    const cells: Vec3[] = [];
    for (let c = goal; c !== -1; c = cameFrom[c]) {
        const ci = c % navW;
        const cj = (c - ci) / navW;
        cells.push([BOUND.x0 + ci * CELL, EYE_H, BOUND.z0 + cj * CELL]);
    }
    cells.reverse();
    // she does not need every step of the grid: keep the furthest point she can see from
    // where she is, so the walk is a few long strides instead of a shuffle
    const route: Vec3[] = [];
    let from: Vec3 = [origin[0], EYE_H, origin[2]];
    let i = 0;
    while (i < cells.length) {
        let far = i;
        for (let j = cells.length - 1; j > i; j--) {
            if (walkable(from[0], from[2], cells[j][0], cells[j][2])) { far = j; break; }
        }
        route.push(cells[far]);
        from = cells[far];
        if (far === cells.length - 1) break;
        i = far + 1;
    }
    if (!route.length) return null;
    route[route.length - 1] = to;
    return route;
    }

    return { collide, standable, plan };
    }

export function createEngine(canvas: HTMLCanvasElement, room: Room, opts: EngineOpts): EngineHandle | null {
    // One engine per canvas, by construction. A canvas hands back the same WebGL context
    // every time it is asked, so a second engine on the same canvas would share one context
    // with the first: two frame loops painting one buffer, and whichever disposed first
    // would take the context down under the other. The old one is disposed here, before
    // anything else in this function touches the canvas.
    const previous = (canvas as unknown as Record<string, unknown>)['__engine'] as EngineHandle | undefined;
    if (previous && previous.dispose) previous.dispose();
    // preserveDrawingBuffer is on because the loop stops painting when the room settles: without
    // it the browser is free to clear the drawing buffer after compositing, and a room that had
    // stopped painting could come back as an empty grey rectangle.
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
    if (!gl) return null;

    const lit = compile(gl, VS_LIT, FS_LIT);
    const flat = compile(gl, VS_FLAT, FS_FLAT);
    const mirrorProg = compile(gl, VS_MIRROR, FS_MIRROR);
    const depthProg = compile(gl, VS_DEPTH, FS_DEPTH);
    if (!lit || !flat || !mirrorProg || !depthProg) return null;

    const L = {
        proj: gl.getUniformLocation(lit, 'uProj'),
        view: gl.getUniformLocation(lit, 'uView'),
        model: gl.getUniformLocation(lit, 'uModel'),
        tex: gl.getUniformLocation(lit, 'uTex'),
        tint: gl.getUniformLocation(lit, 'uTint'),
        cam: gl.getUniformLocation(lit, 'uCam'),
        lampPos: gl.getUniformLocation(lit, 'uLampPos'),
        lampDir: gl.getUniformLocation(lit, 'uLampDir'),
        lampColor: gl.getUniformLocation(lit, 'uLampColor'),
        lampRange: gl.getUniformLocation(lit, 'uLampRange'),
        fillPos: gl.getUniformLocation(lit, 'uFillPos'),
        fillColor: gl.getUniformLocation(lit, 'uFillColor'),
        fillRange: gl.getUniformLocation(lit, 'uFillRange'),
        safePos: gl.getUniformLocation(lit, 'uSafePos'),
        safeColor: gl.getUniformLocation(lit, 'uSafeColor'),
        safeRange: gl.getUniformLocation(lit, 'uSafeRange'),
        spillPos: gl.getUniformLocation(lit, 'uSpillPos'),
        spillColor: gl.getUniformLocation(lit, 'uSpillColor'),
        spillRange: gl.getUniformLocation(lit, 'uSpillRange'),
        winDir: gl.getUniformLocation(lit, 'uWinDir'),
        winColor: gl.getUniformLocation(lit, 'uWinColor'),
        amb: gl.getUniformLocation(lit, 'uAmb'),
        keyPos: gl.getUniformLocation(lit, 'uKeyPos'),
        keyColor: gl.getUniformLocation(lit, 'uKeyColor'),
        keyRange: gl.getUniformLocation(lit, 'uKeyRange'),
        keyDir: gl.getUniformLocation(lit, 'uKeyDir'),
        keyCone: gl.getUniformLocation(lit, 'uKeyCone'),
        fog: gl.getUniformLocation(lit, 'uFog'),
        shine: gl.getUniformLocation(lit, 'uShine'),
        clip: gl.getUniformLocation(lit, 'uClip'),
        shadowA: gl.getUniformLocation(lit, 'uShadowA'),
        shadowB: gl.getUniformLocation(lit, 'uShadowB'),
        lightA: gl.getUniformLocation(lit, 'uLightA'),
        lightB: gl.getUniformLocation(lit, 'uLightB'),
        shadowOn: gl.getUniformLocation(lit, 'uShadowOn'),
    };
    const F = {
        proj: gl.getUniformLocation(flat, 'uProj'),
        view: gl.getUniformLocation(flat, 'uView'),
        model: gl.getUniformLocation(flat, 'uModel'),
        tex: gl.getUniformLocation(flat, 'uTex'),
        tint: gl.getUniformLocation(flat, 'uTint'),
        alpha: gl.getUniformLocation(flat, 'uAlpha'),
        fog: gl.getUniformLocation(flat, 'uFog'),
        cam: gl.getUniformLocation(flat, 'uCam'),
    };
    const M = {
        proj: gl.getUniformLocation(mirrorProg, 'uProj'),
        view: gl.getUniformLocation(mirrorProg, 'uView'),
        model: gl.getUniformLocation(mirrorProg, 'uModel'),
        refl: gl.getUniformLocation(mirrorProg, 'uRefl'),
        reflTex: gl.getUniformLocation(mirrorProg, 'uReflTex'),
        tex: gl.getUniformLocation(mirrorProg, 'uTex'),
        tint: gl.getUniformLocation(mirrorProg, 'uTint'),
        cam: gl.getUniformLocation(mirrorProg, 'uCam'),
        fog: gl.getUniformLocation(mirrorProg, 'uFog'),
        glass: gl.getUniformLocation(mirrorProg, 'uGlass'),
    };

    // ---- textures ----
    const texCache = new Map<string, WebGLTexture>();
    const makeTex = (key: TexKey, src: HTMLCanvasElement) => {
        const t = gl.createTexture();
        if (!t) return;
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
        texCache.set(key, t);
    };
    makeTex('plaster', tex.plaster());
    makeTex('floor', tex.floorBoards());
    makeTex('wood', tex.wood());
    makeTex('brass', tex.brass());
    makeTex('fabric', tex.fabric());
    makeTex('metal', tex.darkMetal());
    makeTex('paper', tex.paper());
    makeTex('news', tex.news());
    makeTex('light', tex.lightPatch());
    // a baked character brings its own painted picture, as a data URL in the bundle
    for (const [key, url] of modelTextures()) {
        const img = new Image();
        img.onload = () => {
            const t = gl.createTexture();
            if (!t) return;
            gl.bindTexture(gl.TEXTURE_2D, t);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, padIslands(img, 4));
            // no mipmaps: a mip level is an average of the whole picture, and the cloth painted
            // beside a seam would be averaged into it, drawing a bright line down the trousers
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            texCache.set(key, t);
        };
        img.src = url;
    }
    makeTex('night', tex.night());
    makeTex('grime', tex.glassGrime());
    makeTex('shadow', tex.contactShadow());
    makeTex('reach', tex.reachRing());

    // ---- ink ----
    const ink = createInk(gl, room.decals, texCache);

    // ---- meshes ----
    const staticMeshes = room.parts.map((p) => ({ part: p, mesh: upload(gl, p.geom) }));
    const propMeshes = room.props.map((p) => ({ prop: p, mesh: upload(gl, p.part.geom) }));
    const mirrorMesh = upload(gl, room.mirror.geom);
    // one square, turned to her and sized where it is drawn: the reach mark
    const reachMesh = upload(gl, planeGeom(1, 1));

    // ---- the room's own shadow ----
    // One depth picture taken from the window and one from the light that stands on the person
    // she is talking to. Both are drawn before the room, and the room asks them what is in the
    // way. It costs nothing in the download: the pictures are made on the phone, every frame.
    const SHADOW_SIZE = 1024;
    const makeShadow = () => {
        const tex = gl.createTexture();
        const fbo = gl.createFramebuffer();
        if (!tex || !fbo) return null;
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SHADOW_SIZE, SHADOW_SIZE, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
        // a depth picture is read with the nearest texel: filtering it is not allowed unless it
        // is being compared, and a picture that cannot be read would shadow the whole room
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.NONE);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex, 0);
        gl.drawBuffers([gl.NONE]);
        gl.readBuffer(gl.NONE);
        const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
        if (status !== gl.FRAMEBUFFER_COMPLETE) console.warn('shadow framebuffer incomplete', status);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        return { tex, fbo };
    };
    const shadowA = makeShadow();
    const shadowB = makeShadow();

    let bx0 = 1e9, by0 = 1e9, bz0 = 1e9, bx1 = -1e9, by1 = -1e9, bz1 = -1e9;
    for (const part of room.parts) {
        const g = part.geom;
        for (let i = 0; i < g.pos.length; i += 3) {
            bx0 = Math.min(bx0, g.pos[i]); bx1 = Math.max(bx1, g.pos[i]);
            by0 = Math.min(by0, g.pos[i + 1]); by1 = Math.max(by1, g.pos[i + 1]);
            bz0 = Math.min(bz0, g.pos[i + 2]); bz1 = Math.max(bz1, g.pos[i + 2]);
        }
    }
    const mid: Vec3 = [(bx0 + bx1) / 2, (by0 + by1) / 2, (bz0 + bz1) / 2];
    const reach = Math.max(bx1 - bx0, by1 - by0, bz1 - bz0) * 0.85 + 0.4;

    const winDir = norm([-0.85, -0.55, 0.14]);
    const winEye = sub(mid, mulS(winDir, reach * 3));
    const lightA = mul(ortho(reach, 0.1, reach * 7), lookAt(winEye, mid, [0, 1, 0]));

    const key = room.key;
    const keyCone = key ? clamp(key.cone === undefined ? 0.4 : key.cone, 0.05, 0.94) : 0.4;
    const keyDir = key ? norm(key.dir) : norm([0, -1, 0]);
    const lightB = key
        ? mul(
              perspective(Math.min(2 * Math.acos(keyCone) + 0.12, 2.6), 1, 0.08, key.range + 0.6),
              lookAt(key.pos, add(key.pos, keyDir), [0, 1, 0]),
          )
        : ortho(reach, 0.1, reach * 7);

    const IDENT = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
    const D = {
        proj: gl.getUniformLocation(depthProg, 'uProj'),
        view: gl.getUniformLocation(depthProg, 'uView'),
        model: gl.getUniformLocation(depthProg, 'uModel'),
    };

    /** Draw the room, and everyone in it, into the two depth pictures. */
    function renderShadows() {
        if (!shadowA || !shadowB) return;
        gl.useProgram(depthProg);
        gl.enable(gl.DEPTH_TEST);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
        gl.enable(gl.CULL_FACE);
        // a face turned away from the lamp still stops the light, and the room only ever sees
        // its lit side: drawing the far faces keeps a shadow from lifting off the floor
        gl.cullFace(gl.FRONT);
        for (const [target, vp] of [
            [shadowA, lightA],
            [shadowB, lightB],
        ] as const) {
            gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
            gl.viewport(0, 0, SHADOW_SIZE, SHADOW_SIZE);
            gl.clear(gl.DEPTH_BUFFER_BIT);
            gl.uniformMatrix4fv(D.view, false, IDENT);
            gl.uniformMatrix4fv(D.proj, false, vp);
            for (const s of staticMeshes) {
                if (!s.mesh || s.part.noShadow) continue;
                gl.uniformMatrix4fv(D.model, false, IDENT);
                gl.bindVertexArray(s.mesh.vao);
                gl.drawElements(gl.TRIANGLES, s.mesh.count, s.mesh.itype, 0);
            }
            for (const p of propMeshes) {
                if (!p.mesh || p.prop.part.emissive) continue;
                gl.uniformMatrix4fv(D.model, false, propModel(p.prop));
                gl.bindVertexArray(p.mesh.vao);
                gl.drawElements(gl.TRIANGLES, p.mesh.count, p.mesh.itype, 0);
            }
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.cullFace(gl.BACK);
    }

    const shadowMesh = upload(gl, planeGeom(1, 1));

    // ---- mirror target ----
    const mirrorTarget = createMirrorTarget(gl);
    const REFL_SIZE = mirrorTarget.size;
    const reflTex = mirrorTarget.tex;
    const reflFbo = mirrorTarget.fbo;
    const depthBuf = mirrorTarget.depth;

    // ---- camera state ----
    let eyePos: Vec3 = [room.spawn.at[0], EYE_H, room.spawn.at[1]];
    let yaw = room.spawn.yaw;
    let pitch = room.spawn.pitch;
    // When the glass stops agreeing with the room, the reflection pass drops the props
    // the case marked as hidden there. Off until the case asks for it.
    let aspect = 1;
    let mirrorGap = false;
    // she is standing at the glass, looking back into the room through it
    let mirrorView = false;
    // A room that has lost its light. Off until the case asks for it.
    let dimmed = false;
    // A room that has started watching back: the props marked faceCamera turn to follow her.
    let watching = false;
    // one dip of the lamp, from 1 back down to 0
    let lampPulse = 0;
    // a slow clock for the people in the room: they keep their own time
    let clock = 0;
    let moveX = 0;
    let moveY = 0;
    let walkTo: Vec3 | null = null;
    // the rest of the way, when getting there means going round something. A walk is a short
    // list of points she takes in turn, so a doorway is a point she walks through rather than a
    // line she presses into the wall
    let walkPath: Vec3[] = [];
    let pendingPick: string | null = null;
    // A walk can stop short when the furniture gets in the way. Once it stops making
    // progress the walk is over, so the thing she tapped still opens instead of leaving
    // her stood in front of it with nothing happening.
    let walkBest = Infinity;
    let walkStall = 0;

    type Cam = { eye: Vec3; yaw: number; pitch: number };
    let walking: Cam = { eye: eyePos, yaw, pitch };
    let inspectTarget: { id: string; center: Vec3; eye: Vec3; look: Vec3 } | null = null;
    let blend = 0;
    let blendFrom: Cam | null = null;
    let blendTo: Cam | null = null;

    let stage = 0;

    // where she may walk, and the way round to what she tapped: the room declares the floor
    // and the furniture, and the search over it lives in createNav above
    const RADIUS = 0.3;
    // How near a thing has to be for a tap to open it instead of walking to it. It is one
    // number because two things read it: the tap, and the mark that says a thing is in reach.
    // A mark that said "now" where the tap still walked away would be worse than no mark.
    const REACH = 2.0;
    const nav = createNav(room.walk, RADIUS);
    // the floor she may walk on, kept here too: a floor tap has to know whether the ray met
    // the floor inside the room or out past a wall
    const BOUND = room.walk.bounds;
    const contacts = createContactShadows(gl, flat, F, shadowMesh, texCache.get('shadow'), room.contacts, bindTex);
    const TURN_SPEED = 2.6;

    // ---- sizing ----
    let quality = 1;
    // set whenever something has moved: a drag, a walk, an inspect blend, a resize, new
    // ink. The loop paints on the frame after one of those and then goes quiet.
    let dirty = true;
    // whether a reach mark is on the screen this frame: a mark that pulses is a moving
    // picture, so the loop must not go quiet while one is up
    let cueOn = false;
    let cssW = 360;
    let cssH = 480;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let proj: Mat4 = perspective(FOV, 1, 0.05, 40);

    function resize() {
        const rect = canvas.getBoundingClientRect();
        cssW = Math.max(160, Math.round(rect.width));
        cssH = Math.max(160, Math.round(rect.height));
        const maxPixels = 1500000;
        let w = Math.round(cssW * dpr * quality);
        let h = Math.round(cssH * dpr * quality);
        const px = w * h;
        if (px > maxPixels) {
            const k = Math.sqrt(maxPixels / px);
            w = Math.round(w * k);
            h = Math.round(h * k);
        }
        if (canvas.width !== w || canvas.height !== h) {
            canvas.width = w;
            canvas.height = h;
        }
        proj = perspective(fovFor(cssW / cssH), cssW / cssH, 0.05, 40);
        aspect = cssW / cssH;
        dirty = true;
    }

    function propModel(prop: Prop): Mat4 {
        const moved = prop.from !== undefined && stage >= prop.from;
        let at = moved && prop.to ? prop.to : prop.at;
        if (prop.alive) {
            // only the ones she is not looking at: a breath, and nothing else. Small enough
            // that a still frame never catches it, slow enough that it never twitches.
            const away = norm([at[0] - eyePos[0], 0, at[2] - eyePos[2]]);
            const look = forward(yaw, 0);
            if (away[0] * look[0] + away[2] * look[2] < 0.72) {
                const phase = at[0] * 2.1 + at[2] * 1.7;
                const breath = Math.sin(clock * 1.15 + phase);
                at = [at[0] + breath * 0.006, at[1] + breath * 0.012, at[2]];
            }
        }
        if (watching && prop.faceCamera) {
            // turned about its own axis, so it keeps looking at her wherever she stands
            return trs(at, Math.atan2(eyePos[0] - at[0], eyePos[2] - at[2]));
        }
        return trs(at, prop.yaw ?? 0);
    }

    // ---- drawing ----
    function bindTex(t: WebGLTexture | undefined) {
        if (t) gl.bindTexture(gl.TEXTURE_2D, t);
    }

    function drawLitScene(p: Mat4, v: Mat4, camPos: Vec3, clip: [number, number, number, number], inMirror: boolean) {
        gl.useProgram(lit);
        gl.uniformMatrix4fv(L.proj, false, p);
        gl.uniformMatrix4fv(L.view, false, v);
        gl.uniform3fv(L.cam, camPos);
        gl.uniform4fv(L.clip, clip);
        // the dip takes the lamp itself down, not the whole frame: its pool shrinks and
        // the shadows it was holding open close in
        const lampK = (dimmed ? 0.4 : 1) * (1 - 0.86 * lampPulse);
        const ambK = dimmed ? 0.42 : 1;
        const fillK = dimmed ? 0.5 : 1;
        const winK = dimmed ? 0.6 : 1;
        gl.uniform3fv(L.lampPos, room.lamp.pos);
        gl.uniform3fv(L.lampDir, norm(room.lamp.dir));
        gl.uniform3f(L.lampColor, 2.6 * lampK, 2.2 * lampK, 1.6 * lampK);
        gl.uniform1f(L.lampRange, (dimmed ? 8.4 : 10.5) * (1 - 0.3 * lampPulse));
        gl.uniform3fv(L.fillPos, room.fill.pos);
        gl.uniform3fv(L.fillColor, mulS(room.fill.color, fillK));
        gl.uniform1f(L.fillRange, room.fill.range);
        // the safelight is dark until the room changes, and then it is the only warm thing in it
        const safe = room.safelight;
        const safeOn = !!safe && mirrorGap;
        gl.uniform3fv(L.safePos, safe ? safe.pos : [0, -50, 0]);
        gl.uniform3fv(L.safeColor, safeOn && safe ? safe.color : [0, 0, 0]);
        gl.uniform1f(L.safeRange, safe ? safe.range : 1);
        // and the same light as it arrives in front of the door
        const spill = room.spill;
        const spillOn = !!spill && mirrorGap;
        gl.uniform3fv(L.spillPos, spill ? spill.pos : [0, -50, 0]);
        gl.uniform3fv(L.spillColor, spillOn && spill ? spill.color : [0, 0, 0]);
        gl.uniform1f(L.spillRange, spill ? spill.range : 1);
        gl.uniform3fv(L.winDir, winDir);
        const winMul = (room.win ?? 1) * winK;
        gl.uniform3f(L.winColor, 0.7 * winMul, 0.82 * winMul, 1.05 * winMul);
        const key = room.key;
        gl.uniform3fv(L.keyPos, key ? key.pos : [0, -50, 0]);
        gl.uniform3fv(L.keyColor, key ? mulS(key.color, lampK) : [0, 0, 0]);
        gl.uniform1f(L.keyRange, key ? key.range : 1);
        gl.uniform3fv(L.keyDir, key ? norm(key.dir) : [0, -1, 0]);
        gl.uniform1f(L.keyCone, key && key.cone !== undefined ? key.cone : 0);
        const ambR = 0.82 * ambK * (room.amb ?? 1);
        gl.uniform3f(L.amb, ambR, ambR * 1.02, ambR * 1.1);
        gl.uniform3f(L.fog, 0.07, 0.075, 0.085);

        gl.uniformMatrix4fv(L.lightA, false, lightA);
        gl.uniformMatrix4fv(L.lightB, false, lightB);
        gl.uniform1f(L.shadowOn, shadowA && shadowB ? 1 : 0);
        if (shadowA && shadowB) {
            gl.activeTexture(gl.TEXTURE2);
            gl.bindTexture(gl.TEXTURE_2D, shadowA.tex);
            gl.uniform1i(L.shadowA, 2);
            gl.activeTexture(gl.TEXTURE3);
            gl.bindTexture(gl.TEXTURE_2D, shadowB.tex);
            gl.uniform1i(L.shadowB, 3);
            gl.activeTexture(gl.TEXTURE0);
        }

        const drawPart = (part: Part, mesh: Mesh | null, model: Mat4) => {
            if (!mesh) return;
            gl.uniformMatrix4fv(L.model, false, model);
            gl.uniform3fv(L.tint, part.tint);
            gl.uniform1f(L.shine, part.shine || 0);
            bindTex(texCache.get(part.tex));
            gl.bindVertexArray(mesh.vao);
            gl.drawElements(gl.TRIANGLES, mesh.count, mesh.itype, 0);
        };
        const I = trs([0, 0, 0]);
        for (const s of staticMeshes) drawPart(s.part, s.mesh, I);
        for (const p of propMeshes) {
            if (inMirror && p.prop.hideInMirror) continue;
            if (p.prop.shownFrom !== undefined && stage < p.prop.shownFrom) continue;
            drawPart(p.prop.part, p.mesh, propModel(p.prop));
        }
    }

    /** Light that is drawn, not computed: the shape a window throws across a floor and a wall.
     *  It adds itself to what is already there, so it can only ever brighten. */
    function drawLightPatches(p: Mat4, v: Mat4, camPos: Vec3) {
        const patches = propMeshes.filter((m) => m.prop.part.emissive);
        if (!patches.length) return;
        gl.useProgram(flat);
        gl.uniformMatrix4fv(F.proj, false, p);
        gl.uniformMatrix4fv(F.view, false, v);
        gl.uniform3fv(F.cam, camPos);
        gl.uniform3fv(F.fog, [0, 0, 0]);
        gl.uniform1f(F.alpha, 1);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
        gl.depthMask(false);
        const culled = gl.isEnabled(gl.CULL_FACE);
        gl.disable(gl.CULL_FACE);
        for (const m of patches) {
            if (m.prop.shownFrom !== undefined && stage < m.prop.shownFrom) continue;
            gl.uniformMatrix4fv(F.model, false, propModel(m.prop));
            gl.uniform3fv(F.tint, m.prop.part.tint);
            bindTex(texCache.get(m.prop.part.tex));
            gl.bindVertexArray(m.mesh.vao);
            gl.drawElements(gl.TRIANGLES, m.mesh.count, m.mesh.itype, 0);
        }
        if (culled) gl.enable(gl.CULL_FACE);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
    }

    function drawInk(p: Mat4, v: Mat4, camPos: Vec3) {
        const inkQuads = ink.quads();
        if (!inkQuads.length) return;
        gl.useProgram(flat);
        gl.uniformMatrix4fv(F.proj, false, p);
        gl.uniformMatrix4fv(F.view, false, v);
        gl.uniform3fv(F.cam, camPos);
        gl.uniform3fv(F.fog, [0.09, 0.095, 0.11]);
        gl.uniform3f(F.tint, 1, 1, 1);
        gl.uniform1f(F.alpha, 1);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        // the reflection pass turns back-face culling on and the main pass inherits it, so a
        // word painted on a wall could vanish depending on which side of it she stood. A
        // word is a flat sheet of paint: it is drawn from both sides.
        const culled = gl.isEnabled(gl.CULL_FACE);
        gl.disable(gl.CULL_FACE);
        for (const q of inkQuads) {
            const t = ink.texture(q.text);
            gl.uniformMatrix4fv(F.model, false, q.model);
            bindTex(t || undefined);
            gl.bindVertexArray(q.mesh.vao);
            gl.drawElements(gl.TRIANGLES, q.mesh.count, q.mesh.itype, 0);
        }
        gl.depthMask(true);
        gl.disable(gl.BLEND);
        if (culled) gl.enable(gl.CULL_FACE);
    }


    /** In reach is the same two metres the tap uses, and nothing else. It deliberately does not
     *  ask the blockers whether something stands in the way: a drawer sits on the desk, so the
     *  desk is always between her and it, and the tap opens it all the same. */
    function inReach(id: string): boolean {
        const h = room.hots.find((x) => x.id === id);
        if (!h) return false;
        const d = len(sub(h.center, eyePos));
        return d >= 0.05 && d < REACH;
    }

    /** The reach mark. A tap opens what is within two metres and walks to anything further, so
     *  the mark goes on the nearest thing a tap would open right now - drawn in the room, on the
     *  thing itself, not on the glass, so it cannot be read as a button or as part of the picture.
     *  It is put a few centimetres in front of what it marks and turns to face her, and it breathes
     *  slowly: a still ring can be mistaken for something painted there, a moving one cannot. */
    function drawReachCue(p: Mat4, v: Mat4, camPos: Vec3) {
        cueOn = false;
        if (!reachMesh || inspectTarget || mirrorView) return;
        const f = forward(yaw, pitch);
        // the way the picture is framed: it holds about 54 degrees across whatever the screen's
        // shape, and rather more up and down, so a thing is in the picture when it lies inside
        // that cone. Angles rather than pixels, so this is the same test on a phone and a desk.
        const r = norm(cross([0, 1, 0], f));
        const u = norm(cross(r, f));
        let best: { center: Vec3; half: Vec3 } | null = null;
        let bestD = Infinity;
        // How far off the middle of the picture a thing sits, as a share of half the picture:
        // 0 is dead centre, 1 is the edge. Both halves were measured on a frame with the mark
        // put at a known angle and read off the picture, not derived and hoped for.
        const HALF_ACROSS = 0.51;
        const HALF_UP = 0.85;
        let bestOff = Infinity;
        for (const h of room.hots) {
            if (h.onlyMirror) continue;
            const to = sub(h.center, eyePos);
            const d = len(to);
            if (d < 0.05 || d >= REACH) continue;
            const ahead = dot(to, f);
            if (ahead <= 0) continue;
            const fx = Math.atan2(Math.abs(dot(to, r)), ahead) / HALF_ACROSS;
            const fy = Math.atan2(Math.abs(dot(to, u)), ahead) / HALF_UP;
            // What she is looking at, not what is nearest in metres: standing beside a wardrobe
            // and looking across the room, the wardrobe is close but is not what she means.
            // And a thing whose mark would sit at the edge is not a candidate at all: half a
            // mark on the frame is a broken mark, so the next one along gets it instead.
            if (fx > 0.66 || fy > 0.74) continue;
            const off = Math.hypot(fx, fy);
            if (off >= bestOff) continue;
            if (!inReach(h.id)) continue;
            best = { center: h.center, half: h.half };
            bestD = d;
            bestOff = off;
        }
        if (!best) return;
        cueOn = true;
        const dir = norm(sub(eyePos, best.center));
        // The mark goes on the face of the thing that faces her, not on its middle: the middle
        // of a door is inside the door, and a ring drawn there is buried in the wood and never
        // seen. Where her line of sight meets the thing's own box is that face, for a door and
        // for a wardrobe alike, without a size guessed for each one.
        const toObj = norm(sub(best.center, eyePos));
        const face = hitBox(eyePos, toObj, best.center, best.half);
        const at = face !== null ? add(eyePos, mulS(toObj, Math.max(0.06, face - 0.03))) : best.center;
        const pulse = 0.5 + 0.5 * Math.sin(clock * 2.0);
        gl.useProgram(flat);
        gl.uniformMatrix4fv(F.proj, false, p);
        gl.uniformMatrix4fv(F.view, false, v);
        gl.uniform3fv(F.cam, camPos);
        gl.uniform3fv(F.fog, [0, 0, 0]);
        // The mark keeps its size on the screen rather than in the room: half a metre away and
        // two metres away it reads the same, which is what makes it a sign and not a sticker
        // that grows into the furniture when she stands next to it.
        const size = clamp(bestD * 0.13, 0.07, 0.32) * (1 + 0.06 * pulse);
        gl.uniformMatrix4fv(F.model, false, trs(at, Math.atan2(dir[0], dir[2]), size));
        gl.uniform3fv(F.tint, [1, 1, 1]);
        gl.uniform1f(F.alpha, 0.55 + 0.45 * pulse);
        bindTex(texCache.get('reach'));
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        const culled = gl.isEnabled(gl.CULL_FACE);
        gl.disable(gl.CULL_FACE);
        gl.bindVertexArray(reachMesh.vao);
        gl.drawElements(gl.TRIANGLES, reachMesh.count, reachMesh.itype, 0);
        if (culled) gl.enable(gl.CULL_FACE);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
    }

    function drawMirror(p: Mat4, v: Mat4, camPos: Vec3, reflMat: Mat4) {
        if (!mirrorMesh) return;
        gl.useProgram(mirrorProg);
        gl.uniformMatrix4fv(M.proj, false, p);
        gl.uniformMatrix4fv(M.view, false, v);
        // the case says where the glass is and which way it faces. The quad is built
        // facing +z, so it is turned to face the way the room's normal points; without
        // that turn it faces into the wall and the renderer culls it as a back face.
        const n = norm(room.mirror.normal);
        gl.uniformMatrix4fv(M.model, false, trs(room.mirror.plane, Math.atan2(n[0], n[2])));
        gl.uniformMatrix4fv(M.refl, false, reflMat);
        gl.uniform3fv(M.cam, camPos);
        gl.uniform3fv(M.fog, [0.09, 0.095, 0.11]);
        gl.uniform3f(M.tint, 1, 1, 1);
        const g = room.mirror.glass || [1.75, 1];
        gl.uniform2f(M.glass, g[0], g[1]);
        gl.activeTexture(gl.TEXTURE1);
        bindTex(reflTex || undefined);
        gl.uniform1i(M.reflTex, 1);
        gl.activeTexture(gl.TEXTURE0);
        bindTex(texCache.get('grime'));
        gl.uniform1i(M.tex, 0);
        gl.bindVertexArray(mirrorMesh.vao);
        gl.drawElements(gl.TRIANGLES, mirrorMesh.count, mirrorMesh.itype, 0);
    }

    const BIAS = new Float32Array([0.5, 0, 0, 0, 0, 0.5, 0, 0, 0, 0, 0.5, 0, 0.5, 0.5, 0.5, 1]);
    // a clip plane far enough away that the main pass drops nothing
    const NO_CLIP: [number, number, number, number] = [0, 0, 0, -1e9];

    function render() {
        const camPos = eyePos;
        const view = lookAt(eyePos, add(eyePos, forward(yaw, pitch)), [0, 1, 0]);
        // In the glass the room is the wrong way round: everything she is shown is drawn
        // with the picture flipped, so the writing on the walls runs backwards.
        let projMain: Mat4 = proj;
        if (mirrorView) {
            projMain = perspective(FOV_MIRROR, aspect, 0.05, 40);
            projMain[0] = -projMain[0];
        }
        // the mirror pass narrows the viewport to its own 256 square. If a frame dies between
        // that and the main pass, everything after it keeps drawing into that square: the
        // magnified mirror full-frame with black bands down the sides, and it never heals.
        // Every frame starts from the resting state, so one bad frame cannot stick.
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, canvas.width, canvas.height);
        renderShadows();

        // reflection pass
        const mp = room.mirror.plane;
        const mn = norm(room.mirror.normal);
        const eyeR = reflectPoint(eyePos, mp, mn);
        const tgt = add(eyePos, forward(yaw, pitch));
        const tgtR = reflectPoint(tgt, mp, mn);
        const upR = reflectPoint([0, 1, 0], [0, 0, 0], mn);
        const viewR = lookAt(eyeR, tgtR, upR);
        const reflMat = mul(BIAS, mul(proj, viewR));

        try {
        gl.bindFramebuffer(gl.FRAMEBUFFER, reflFbo);
        gl.viewport(0, 0, REFL_SIZE, REFL_SIZE);
        gl.clearColor(0.07, 0.075, 0.085, 1);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.enable(gl.CULL_FACE);
        gl.cullFace(gl.BACK);
        gl.enable(gl.DEPTH_TEST);
        // the reflected eye sits behind the mirror, outside the room, so the wall the
        // mirror hangs on is the first thing it would see. Drop everything on the far
        // side of the glass and the reflection is the room again.
        const clip: [number, number, number, number] = [mn[0], mn[1], mn[2], dot(mp, mn)];
        drawLitScene(proj, viewR, eyeR, clip, mirrorGap);
        } finally {
            gl.bindFramebuffer(gl.FRAMEBUFFER, null);
            gl.viewport(0, 0, canvas.width, canvas.height);
        }

        // main pass
        gl.clearColor(0.07, 0.075, 0.085, 1);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        drawLitScene(projMain, view, camPos, NO_CLIP, false);
        // the light that is drawn rather than computed, laid over the room once it is painted
        drawLightPatches(projMain, view, camPos);
        drawMirror(projMain, view, camPos, reflMat);
        contacts.draw(projMain, view, camPos);
        drawInk(projMain, view, camPos);
        drawReachCue(projMain, view, camPos);
        gl.bindVertexArray(null);
    }

    // ---- loop ----
    let raf = 0;
    // Set the moment this engine is disposed. A queued frame that still runs, or a stray
    // call from a screen that is already gone, sees this and does nothing at all, so a dead
    // loop can never paint over the room that replaced it.
    let dead = false;
    let last = 0;
    let frames = 0;
    let acc = 0;
    let fps = 0;
    let samples = 0;

    // A room standing still is a still picture. Drawing it sixty times a second costs a
    // phone battery and heat for no change on screen, so the loop only paints while one
    // of these is live, and stops painting once the room settles.
    function moving(): boolean {
        if (dirty) return true;
        if (cueOn) return true;
        if (blendTo || blendFrom) return true;
        if (walkTo || pendingPick) return true;
        if (Math.abs(moveX) > 0.02 || Math.abs(moveY) > 0.02) return true;
        return false;
    }

    function step(now: number) {
        if (dead) return;
        const dt = last ? Math.min((now - last) / 1000, 0.06) : 0.016;
        last = now;
        clock += dt;
        if (lampPulse > 0) {
            lampPulse = Math.max(0, lampPulse - dt * 1.8);
            dirty = true;
        }
        const paint = moving() || lampPulse > 0 || room.props.some((p) => p.alive);
        if (paint) {
            dirty = false;
            acc += dt;
            frames++;
        }
        if (frames >= 10 && acc > 0) {
            fps = frames / acc;
            frames = 0;
            acc = 0;
            opts.onFps?.(fps);
            // the frame counter is read off ten painted frames now, because a burst of
            // movement can be shorter than the thirty the old loop waited for. The
            // quality step stays on its old cadence: one adjustment per thirty frames.
            if (samples++ > 2 && samples % 3 === 0) {
                if (fps < 42 && quality > 0.6) {
                    quality = Math.max(0.6, quality - 0.15);
                    resize();
                } else if (fps > 57 && quality < 1) {
                    quality = Math.min(1, quality + 0.1);
                    resize();
                }
            }
        }

        if (blendTo && blendFrom) {
            blend = Math.min(1, blend + dt / 0.42);
            const t = blend * blend * (3 - 2 * blend);
            eyePos = [
                blendFrom.eye[0] + (blendTo.eye[0] - blendFrom.eye[0]) * t,
                blendFrom.eye[1] + (blendTo.eye[1] - blendFrom.eye[1]) * t,
                blendFrom.eye[2] + (blendTo.eye[2] - blendFrom.eye[2]) * t,
            ];
            yaw = blendFrom.yaw + (blendTo.yaw - blendFrom.yaw) * t;
            pitch = blendFrom.pitch + (blendTo.pitch - blendFrom.pitch) * t;
            if (blend >= 1) {
                blendFrom = null;
                blendTo = null;
            }
        } else if (!inspectTarget) {
            // walking
            let dx = 0;
            let dz = 0;
            if (Math.abs(moveX) > 0.02 || Math.abs(moveY) > 0.02) {
                const f = norm([Math.sin(yaw), 0, -Math.cos(yaw)]);
                const r = norm([Math.cos(yaw), 0, Math.sin(yaw)]);
                dx = r[0] * moveX + f[0] * moveY;
                dz = r[2] * moveX + f[2] * moveY;
                const l = Math.hypot(dx, dz);
                if (l > 1) {
                    dx /= l;
                    dz /= l;
                }
                walkTo = null;
                walkPath = [];
                pendingPick = null;
            } else if (walkTo) {
                const d = Math.hypot(walkTo[0] - eyePos[0], walkTo[2] - eyePos[2]);
                if (d < 0.18) {
                    // the next point of the way, or the end of it
                    if (walkPath.length) {
                        walkTo = walkPath.shift()!;
                        walkBest = Infinity;
                        walkStall = 0;
                    } else {
                        walkTo = null;
                    }
                } else {
                    const wx = (walkTo[0] - eyePos[0]) / d;
                    const wz = (walkTo[2] - eyePos[2]) / d;
                    // she turns to face where she is going before she goes, so a walk that has
                    // to go round by a doorway looks like walking and not like sliding sideways
                    const want = Math.atan2(wx, -wz);
                    let diff = want - yaw;
                    while (diff > Math.PI) diff -= Math.PI * 2;
                    while (diff < -Math.PI) diff += Math.PI * 2;
                    const turn = TURN_SPEED * dt;
                    yaw = Math.abs(diff) <= turn ? yaw + diff : yaw + Math.sign(diff) * turn;
                    if (Math.abs(diff) > 0.5) {
                        // still turning on the spot: the walk has not begun, so it is not stalled
                        walkBest = d;
                        walkStall = 0;
                    } else if (d < walkBest - 0.002) {
                        walkBest = d;
                        walkStall = 0;
                        dx = wx;
                        dz = wz;
                        if (d < 0.6) {
                            dx *= d / 0.6;
                            dz *= d / 0.6;
                        }
                    } else {
                        walkStall += dt;
                        if (walkStall > 0.5) walkTo = null;
                    }
                }
            }
            if (dx || dz) {
                const p: Vec3 = [eyePos[0] + dx * SPEED * dt, EYE_H, eyePos[2] + dz * SPEED * dt];
                nav.collide(p);
                eyePos = p;
                walking = { eye: eyePos, yaw, pitch };
            }
            if (pendingPick && walkTo === null) {
                const id = pendingPick;
                pendingPick = null;
                openInspect(id);
            }
        }

        if (paint) render();
        raf = requestAnimationFrame(step);
    }

    function openInspect(id: string) {
        const hot = room.hots.filter((h) => h.id === id)[0];
        if (!hot) return;
        const look = hot.look;
        const dir = norm(id.startsWith('witness:') ? sub(look, hot.eye) : sub(hot.eye, look));
        inspectTarget = { id, center: look, eye: hot.eye, look };
        blendFrom = { eye: eyePos, yaw, pitch };
        blendTo = {
            eye: hot.eye,
            yaw: Math.atan2(dir[0], -dir[2]),
            pitch: Math.asin(clamp(dir[1], -0.99, 0.99)),
        };
        blend = 0;
        opts.onPick(id);
    }

    function leaveInspect() {
        if (!inspectTarget) return;
        inspectTarget = null;
        blendFrom = { eye: eyePos, yaw, pitch };
        blendTo = { eye: walking.eye, yaw: walking.yaw, pitch: walking.pitch };
        blend = 0;
    }

    // ---- input ----
    let dragging = false;
    let dragStart = { x: 0, y: 0, t: 0 };
    let downPt = { x: 0, y: 0 };
    let lastPtr = { x: 0, y: 0 };
    let moved = 0;

    function onDown(e: PointerEvent) {
        dragging = true;
        dirty = true;
        moved = 0;
        dragStart = { x: e.clientX, y: e.clientY, t: performance.now() };
        lastPtr = { x: e.clientX, y: e.clientY };
        downPt = { x: e.clientX, y: e.clientY };
        // A pointer id that is not live any more throws here, and an uncaught throw in this
        // handler is what put the host's error banner over the room on every press. Capture
        // is a convenience, never a requirement: the drag and the tap work without it.
        try {
            canvas.setPointerCapture?.(e.pointerId);
        } catch (err) {
            /* the pointer was already gone */
        }
    }
    function onMove(e: PointerEvent) {
        if (!dragging) return;
        dirty = true;
        const dx = e.clientX - lastPtr.x;
        const dy = e.clientY - lastPtr.y;
        lastPtr = { x: e.clientX, y: e.clientY };
        moved += Math.abs(dx) + Math.abs(dy);
        if (moved < 6) return;
        if (inspectTarget) {
            // orbit the object
            const rad = len(sub(eyePos, inspectTarget.center));
            let y = yaw + dx * 0.006;
            let p = clamp(pitch - dy * 0.006, -1.1, 1.1);
            const dir = forward(y, p);
            const next = add(inspectTarget.center, mulS(dir, -rad));
            if (next[1] > 0.25 && next[1] < 2.45) {
                eyePos = next;
                yaw = y;
                pitch = p;
            }
        } else {
            yaw += dx * 0.0045;
            pitch = clamp(pitch - dy * 0.0045, -1.15, 1.15);
            walking = { eye: eyePos, yaw, pitch };
        }
    }
    function releaseCapture(e: PointerEvent) {
        // The mirror of the capture: a made-up or already-dropped pointer id throws here too,
        // so the release is best effort and never stops the drag state from clearing.
        try {
            canvas.releasePointerCapture?.(e.pointerId);
        } catch (err) {
            /* nothing to release */
        }
    }

    function onUp(e: PointerEvent) {
        if (!dragging) return;
        dragging = false;
        releaseCapture(e);
        dirty = true;
        const dt = performance.now() - dragStart.t;
        // A tap has to be a tap: a little movement, a short press, and an up point close to
        // the down point. Some input tools send a down and an up at two places with no move
        // in between, and that is a drag, not a tap, however few events it used.
        const travel = Math.hypot(e.clientX - downPt.x, e.clientY - downPt.y);
        if (moved < 12 && travel < 12 && dt < 700) handleTap(e.clientX, e.clientY);
    }

    function rayFrom(clientX: number, clientY: number): { o: Vec3; d: Vec3 } {
        const rect = canvas.getBoundingClientRect();
        let nx = ((clientX - rect.left) / rect.width) * 2 - 1;
        // the picture is flipped, so a tap on the left of the glass is a tap on the right
        if (mirrorView) nx = -nx;
        const ny = 1 - ((clientY - rect.top) / rect.height) * 2;
        const f = forward(yaw, pitch);
        const r = norm(cross(f, [0, 1, 0]));
        const u = cross(r, f);
        const tanY = Math.tan((mirrorView ? FOV_MIRROR : FOV) / 2);
        const aspect = rect.width / rect.height;
        const d = norm(add(f, add(mulS(r, nx * tanY * aspect), mulS(u, ny * tanY))));
        return { o: eyePos, d };
    }

    function hitBox(o: Vec3, d: Vec3, c: Vec3, h: Vec3): number | null {
        let tmin = 0;
        let tmax = 1000;
        for (let i = 0; i < 3; i++) {
            if (Math.abs(d[i]) < 1e-6) {
                if (o[i] < c[i] - h[i] || o[i] > c[i] + h[i]) return null;
            } else {
                const t1 = (c[i] - h[i] - o[i]) / d[i];
                const t2 = (c[i] + h[i] - o[i]) / d[i];
                const lo = Math.min(t1, t2);
                const hi = Math.max(t1, t2);
                tmin = Math.max(tmin, lo);
                tmax = Math.min(tmax, hi);
                if (tmin > tmax) return null;
            }
        }
        return tmin > 0 ? tmin : null;
    }

    // The tightest box under the finger wins, not the nearest one. Small things sit on or
    // in front of big ones (the phone on the desk, the pulled-out drawer in front of the
    // figure), so picking by distance alone made them untappable: the big box was always
    // hit first. The room gives each of those its own face, so this can be a rule and not
    // a set of hand-tuned numbers.
    function pickAt(cx: number, cy: number): { id: string; t: number } | null {
        const { o, d } = rayFrom(cx, cy);
        let best: { id: string; t: number; v: number } | null = null;
        // how far the ray gets before it runs into something solid: nothing past that can be
        // tapped, so a room with a wall in the middle of it does not hand out the far side
        let blockT = Infinity;
        if (room.blockers) {
            for (const b of room.blockers) {
                const bt = hitBox(o, d, b.center, b.half);
                if (bt !== null && bt < blockT) blockT = bt;
            }
        }
        // The tighter box wins only while it is roughly where the finger is. A small box that
        // overlaps a big one on screen but stands a stride behind it is not what she aimed at:
        // the window was being lost to the photo beside it because the photo's box is smaller.
        const NEAR_ENOUGH_M = 0.2;
        const tighter = (t: number | null, half: Vec3) => {
            if (t === null) return false;
            if (!best) return true;
            const v = half[0] * half[1] * half[2];
            if (t > best.t + NEAR_ENOUGH_M) return false;
            if (v < best.v) return true;
            return v === best.v && t < best.t;
        };
        for (const h of room.hots) {
            if (h.onlyMirror && !mirrorView) continue;
            const t = hitBox(o, d, h.center, h.half);
            if (t !== null && t > blockT) continue;
            if (tighter(t, h.half)) best = { id: h.id, t: t as number, v: h.half[0] * h.half[1] * h.half[2] };
        }
        let inkHit: { id: string; t: number } | null = null;
        for (const q of ink.quads()) {
            const t = hitBox(o, d, q.center, q.half);
            if (t === null || t > blockT) continue;
            if (!inkHit || t < inkHit.t) inkHit = { id: q.id, t };
            if (!best || t <= best.t + 0.02) best = { id: q.id, t, v: q.half[0] * q.half[1] * q.half[2] };
        }
        // A word is painted on the face of something, so it sits a few centimetres behind that
        // thing's own box: a tap that lands on the writing is a tap on the writing. That includes
        // the glass: the name written on it is the one thing in the room she has to be able to
        // read, and refusing it there made the glass a dead end in five rooms.
        if (inkHit && best && inkHit.t - best.t <= 0.12) {
            return { id: inkHit.id, t: inkHit.t };
        }
        return best ? { id: best.id, t: best.t } : null;
    }

    // Silence is the one answer a tap may not get. If a tap opens no note and moves her
    // nowhere, she hears her own shoe on the floor and reads a line saying why.
    let refuseEl: HTMLDivElement | null = null;
    let refuseTimer = 0;
    function refuse(reason: 'nothing' | 'noway') {
        opts.onRefuse?.(reason);
        const host = canvas.parentElement;
        if (!host) return;
        if (!refuseEl) {
            refuseEl = document.createElement('div');
            refuseEl.className = 'ri-refuse';
            refuseEl.setAttribute('aria-live', 'polite');
            refuseEl.style.cssText =
                'position:absolute;left:50%;bottom:12%;transform:translateX(-50%);' +
                'padding:6px 12px;border-radius:14px;background:rgba(12,8,8,0.72);' +
                'color:#e8dcc8;font:14px/1.5 system-ui,sans-serif;pointer-events:none;' +
                'opacity:0;transition:opacity 160ms ease;white-space:nowrap;z-index:5';
            host.appendChild(refuseEl);
        }
        refuseEl.textContent = reason === 'noway' ? 'مش قادر أوصل هناك من هنا' : 'مفيش حاجة هنا';
        refuseEl.style.opacity = '1';
        window.clearTimeout(refuseTimer);
        refuseTimer = window.setTimeout(() => {
            if (refuseEl) refuseEl.style.opacity = '0';
        }, 1300);
    }

    // A thumb is not a pixel. Within a thumb's width of where she touched, the nearest thing she
    // can see is the thing she meant: a hook twelve pixels across, a desk whose middle is covered
    // by the man in the chair, a backdrop in front of the mirror. The radius is in screen pixels
    // and becomes an angle through the vertical field of view, so the reach is the same on a phone
    // and on a larger screen. Nothing behind a wall counts.
    //
    // It stays local on purpose. Making "nearest wins" the rule for the whole room changed what a
    // tap meant everywhere: a walked round went from no walks to fifty and from 79 s to 192 s,
    // because taps that used to refuse or open started walking to something across the room.
    const THUMB_PX = () => Math.max(16, Math.min(30, Math.round(cssH / 22)));
    // How far the middle of a hotspot sits from the tap, in screen pixels: the hotspot's own
    // middle, projected where it lands on the canvas, measured to the finger. It used to be
    // measured from the middle of the screen, which made a hotspot anywhere near the middle win
    // every tap in the room. A prop in front of it does not change this: the backdrop standing in
    // front of the hook hides its body, not its middle, and her thumb is on the hook's middle.
    function projPx(cx: number, cy: number, id: string): number {
        const rect = canvas.getBoundingClientRect();
        const f = forward(yaw, pitch);
        const r = norm(cross(f, [0, 1, 0]));
        const u = cross(r, f);
        const tanY = Math.tan((mirrorView ? FOV_MIRROR : FOV) / 2);
        const aspect = rect.width / rect.height;
        for (const h of room.hots) {
            if (h.id !== id) continue;
            if (h.onlyMirror && !mirrorView) return Infinity;
            const to = sub(h.center, eyePos);
            const dist = len(to);
            if (dist < 0.05) return Infinity;
            const dir = mulS(to, 1 / dist);
            const z = dot(dir, f);
            if (z <= 0.05) return Infinity;
            const nx = dot(dir, r) / (z * tanY * aspect);
            const ny = dot(dir, u) / (z * tanY);
            // where the middle actually lands on the canvas, flipped the way the glass flips it
            const sx = (mirrorView ? 1 - (nx + 1) / 2 : (nx + 1) / 2) * rect.width;
            const sy = ((1 - ny) / 2) * rect.height;
            return Math.hypot(cx - sx, cy - sy);
        }
        return Infinity;
    }
    // The nearest hotspot whose middle falls inside a thumb's width of the tap, and which she can
    // see: nothing behind a wall counts.
    function thumbPick(cx: number, cy: number, radiusPx: number): { id: string; t: number; px: number } | null {
        let near: { id: string; t: number; px: number } | null = null;
        for (const h of room.hots) {
            if (h.onlyMirror && !mirrorView) continue;
            const px = projPx(cx, cy, h.id);
            if (px > radiusPx) continue;
            const to = sub(h.center, eyePos);
            const dist = len(to);
            if (dist < 0.05) continue;
            let blocked = false;
            if (room.blockers) {
                for (const b of room.blockers) {
                    const bt = hitBox(eyePos, mulS(to, 1 / dist), b.center, b.half);
                    if (bt !== null && bt < dist - 0.15) {
                        blocked = true;
                        break;
                    }
                }
            }
            if (blocked) continue;
            if (!near || px < near.px) near = { id: h.id, t: dist, px };
        }
        return near;
    }

    function handleTap(cx: number, cy: number) {
        if (inspectTarget) return;
        let best = pickAt(cx, cy);
        // The tightest box stays the rule, except where her thumb is on something's middle. If the
        // middle of the thing the tightest box found is itself inside the thumb radius, that box
        // wins and nothing is substituted. If it is not, the nearest middle inside the radius wins:
        // the hook is what she aimed at, and the roll in front of it is scenery.
        const radius = THUMB_PX();
        // A word on the wall is a small, exact target: once the ray has hit the writing, the
        // thumb's reach must not hand the tap to the thing it is painted on.
        const onWriting = Boolean(best && best.id.indexOf('ink-') === 0);
        const near = onWriting ? null : thumbPick(cx, cy, radius);
        if (near && (!best || near.id !== best.id)) {
            const bestPx = best ? projPx(cx, cy, best.id) : Infinity;
            if (!best || bestPx > radius) best = { id: near.id, t: near.t };
        }
        // standing at the glass she does not walk to what she sees: it is behind her
        if (mirrorView) {
            if (best) opts.onPick(best.id);
            else refuse('nothing');
            return;
        }
        if (best) {
            const hot = room.hots.find((h) => h.id === best!.id);
            if (best.id.startsWith('ink-')) {
                opts.onPick(best.id);
                return;
            }
            const target = hot?.center;
            if (!target) {
                refuse('nothing');
                return;
            }
            const dist = len(sub(target, eyePos));
            if (dist < REACH) {
                openInspect(best.id);
            } else {
                const dir = norm([target[0] - eyePos[0], 0, target[2] - eyePos[2]]);
                const stop: Vec3 = [target[0] - dir[0] * 1.15, EYE_H, target[2] - dir[2] * 1.15];
                const p = stop.slice() as Vec3;
                nav.collide(p);
                const way = nav.plan(eyePos, p);
                // no way to walk there: she stays where she is. A short walk that stops at the
                // wall reads as a broken room, and opening the note from across a wall is worse
                if (!way) {
                    refuse('noway');
                    return;
                }
                walkPath = way.slice(1);
                walkTo = way[0];
                pendingPick = best.id;
                walkBest = Infinity;
                walkStall = 0;
            }
            return;
        }
        // floor tap: walk there. The ray is cast here because pickAt casts its own and
        // keeps it to itself, which is how this branch came to read an undefined `d`.
        const { o, d } = rayFrom(cx, cy);
        if (Math.abs(d[1]) <= 0.15) {
            refuse('nothing');
            return;
        }
        if (Math.abs(d[1]) > 0.15) {
            const t = (0.02 - o[1]) / d[1];
            if (t <= 0) refuse('nothing');
            if (t > 0) {
                const fx = o[0] + d[0] * t;
                const fz = o[2] + d[2] * t;
                // a tap whose ray meets the floor past the floor she may walk on was a tap on a
                // wall or on something beyond the room. Walking to the nearest allowed point
                // leaves her nose to the plaster with nothing else in frame, so this does nothing.
                if (fx < BOUND.x0 || fx > BOUND.x1 || fz < BOUND.z0 || fz > BOUND.z1) {
                    refuse('nothing');
                    return;
                }
                const p: Vec3 = [fx, EYE_H, fz];
                nav.collide(p);
                const way = nav.plan(eyePos, p);
                if (!way) {
                    refuse('noway');
                    return;
                }
                walkPath = way.slice(1);
                walkTo = way[0];
                pendingPick = null;
            }
        }
    }

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);

    const onResize = () => resize();
    window.addEventListener('resize', onResize);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => resize()) : null;
    ro?.observe(canvas);

    resize();
    raf = requestAnimationFrame(step);

    const self: EngineHandle = {
        setMove(x: number, y: number) {
            if (mirrorView) {
                moveX = 0;
                moveY = 0;
                return;
            }
            moveX = x;
            moveY = y;
            dirty = true;
        },
        setStage(n: number) {
            stage = clamp(n, 0, 6);
            dirty = true;
        },
        setInk(words: string[]) {
            ink.set(words);
            dirty = true;
        },
        setMirrorView(on: boolean) {
            if (mirrorView === on) return;
            mirrorView = on;
            dirty = true;
            // the glass is a way of standing, not something to lean into: whatever she was
            // looking at up close is dropped, and the camera is free to move to the glass
            inspectTarget = null;
            const mp = room.mirror.plane;
            const mn = norm(room.mirror.normal);
            blendFrom = { eye: eyePos, yaw, pitch };
            if (on) {
                // the eye sits at the glass itself, looking back the way she came
                // far enough off the wall that the glass and its frame are behind her, not
                // in front of the near plane
                const eye: Vec3 = [mp[0] + mn[0] * 0.62, EYE_H, mp[2] + mn[2] * 0.62];
                blendTo = { eye, yaw: Math.atan2(mn[0], -mn[2]), pitch: -0.02 };
            } else {
                blendTo = { eye: walking.eye, yaw: walking.yaw, pitch: walking.pitch };
            }
            blend = 0;
        },
        setMirrorGap(on: boolean) {
            if (mirrorGap === on) return;
            mirrorGap = on;
            dirty = true;
        },
        setDim(on: boolean) {
            if (dimmed === on) return;
            dimmed = on;
            dirty = true;
        },
        pulseLight() {
            lampPulse = 1;
            dirty = true;
        },
        setWatching(on: boolean) {
            if (watching === on) return;
            watching = on;
            dirty = true;
        },
        inspect(id: string) {
            openInspect(id);
        },
        leave: leaveInspect,
        fps: () => fps,
        eye: () => eyePos,
        project(id: string) {
            const hot = room.hots.filter((h) => h.id === id)[0];
            const q = ink.quads().filter((i) => i.id === id)[0];
            const c = hot ? hot.center : q ? q.center : null;
            if (!c) return null;
            const view = lookAt(eyePos, add(eyePos, forward(yaw, pitch)), [0, 1, 0]);
            const m = mul(mirrorView ? perspective(FOV_MIRROR, aspect, 0.05, 40) : proj, view);
            const x = m[0] * c[0] + m[4] * c[1] + m[8] * c[2] + m[12];
            const y = m[1] * c[0] + m[5] * c[1] + m[9] * c[2] + m[13];
            const w = m[3] * c[0] + m[7] * c[1] + m[11] * c[2] + m[15];
            if (w <= 0) return null;
            const rect = canvas.getBoundingClientRect();
            // the picture is flipped in the glass, so a thing's place on screen is flipped too
            const fx = mirrorView ? 1 - (x / w + 1) / 2 : (x / w + 1) / 2;
            return {
                x: rect.left + fx * rect.width,
                y: rect.top + ((1 - y / w) / 2) * rect.height,
            };
        },
        dispose() {
            if (dead) return;
            dead = true;
            cancelAnimationFrame(raf);
            raf = 0;
            window.removeEventListener('resize', onResize);
            ro?.disconnect();
            canvas.removeEventListener('pointerdown', onDown);
            canvas.removeEventListener('pointermove', onMove);
            canvas.removeEventListener('pointerup', onUp);
            canvas.removeEventListener('pointercancel', onUp);
            // the room screen is mounted again every time the player comes back to it, and
            // a browser only keeps a handful of live contexts. Everything this engine made
            // is given back here, and the context is dropped rather than left to the GC.
            for (const m of staticMeshes) killMesh(gl, m.mesh);
            for (const m of propMeshes) killMesh(gl, m.mesh);
            killMesh(gl, mirrorMesh);
            killMesh(gl, shadowMesh);
            ink.dispose();
            for (const t of texCache.values()) gl.deleteTexture(t);
            texCache.clear();
            gl.deleteTexture(reflTex);
            gl.deleteFramebuffer(reflFbo);
            gl.deleteRenderbuffer(depthBuf);
            gl.deleteProgram(lit);
            gl.deleteProgram(flat);
            gl.deleteProgram(mirrorProg);
            // Only hand the context back if the canvas itself is leaving the document. A
            // canvas that is still connected can be mounted again, and a lost context on it
            // stays lost, so losing it here would break the room the next time it opens.
            if (!canvas.isConnected) gl.getExtension('WEBGL_lose_context')?.loseContext();
            const holder = canvas as unknown as Record<string, unknown>;
            if (holder['__engine'] === self) delete holder['__engine'];
        },
    };
    return self;
}
