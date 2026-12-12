// Convert a Scitizia GLB into the game's own vertex arrays, baked at one pose.
import fs from 'node:fs';
import path from 'node:path';

function parseGLB(buf) {
    const len = buf.readUInt32LE(8);
    let off = 12;
    let json = null;
    let bin = null;
    while (off < len) {
        const clen = buf.readUInt32LE(off);
        const ctype = buf.readUInt32LE(off + 4);
        const data = buf.subarray(off + 8, off + 8 + clen);
        if (ctype === 0x4e4f534a) json = JSON.parse(data.toString('utf8'));
        else if (ctype === 0x004e4942) bin = data;
        off += 8 + clen + ((4 - (clen % 4)) % 4);
    }
    return { json, bin };
}

const COMP = { 5120: [Int8Array, 1], 5121: [Uint8Array, 1], 5122: [Int16Array, 2], 5123: [Uint16Array, 2], 5125: [Uint32Array, 4], 5126: [Float32Array, 4] };
const NUM = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };

function accessor(gltf, bin, i) {
    const a = gltf.accessors[i];
    const bv = gltf.bufferViews[a.bufferView];
    const [Ctor, size] = COMP[a.componentType];
    const n = NUM[a.type];
    const start = (bv.byteOffset || 0) + (a.byteOffset || 0);
    const out = new Ctor(a.count * n);
    const stride = bv.byteStride || size * n;
    for (let k = 0; k < a.count; k++) {
        for (let c = 0; c < n; c++) {
            const p = start + k * stride + c * size;
            out[k * n + c] = Ctor === Float32Array ? bin.readFloatLE(p) : bin.readUInt16LE ? new Ctor(bin.buffer, bin.byteOffset + p, 1)[0] : 0;
        }
    }
    return out;
}

const I4 = () => new Float64Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
function mul(a, b) {
    const o = new Float64Array(16);
    for (let c = 0; c < 4; c++)
        for (let r = 0; r < 4; r++) {
            let s = 0;
            for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
            o[c * 4 + r] = s;
        }
    return o;
}
function fromTRS(t, q, s) {
    const [x, y, z, w] = q;
    const x2 = x + x, y2 = y + y, z2 = z + z;
    const xx = x * x2, xy = x * y2, xz = x * z2, yy = y * y2, yz = y * z2, zz = z * z2;
    const wx = w * x2, wy = w * y2, wz = w * z2;
    const m = new Float64Array(16);
    m[0] = (1 - (yy + zz)) * s[0];
    m[1] = (xy + wz) * s[0];
    m[2] = (xz - wy) * s[0];
    m[3] = 0;
    m[4] = (xy - wz) * s[1];
    m[5] = (1 - (xx + zz)) * s[1];
    m[6] = (yz + wx) * s[1];
    m[7] = 0;
    m[8] = (xz + wy) * s[2];
    m[9] = (yz - wx) * s[2];
    m[10] = (1 - (xx + yy)) * s[2];
    m[11] = 0;
    m[12] = t[0];
    m[13] = t[1];
    m[14] = t[2];
    m[15] = 1;
    return m;
}

// Bake every character named in the manifest into one module of plain vertex arrays.
// Usage: node tools/bake-models.mjs <cast folder> <out file>
function main() {
    const dir = process.argv[2];
    const outFile = process.argv[3];
    const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'cast.json'), 'utf8'));
    const out = {};
    for (const entry of manifest) {
        const baked = bake(path.join(dir, entry.file), entry.clip || 'parado');
        out[entry.id] = { ...baked, role: entry.role || '' };
        console.log(entry.id, baked.pos.length / 3, 'verts', baked.idx.length / 3, 'tris');
    }
    fs.writeFileSync(outFile, JSON.stringify(out));
}

function bake(file, clipName) {
    const { json, bin } = parseGLB(fs.readFileSync(file));
    const g = json;

    // one pose: the first frame of the clip, or the rest pose if there is no such clip
    const anim = (g.animations || []).find((a) => a.name === clipName);
    const pose = new Map(); // node -> {t,q,s}
    if (anim) {
        for (const ch of anim.channels) {
            const s = anim.samplers[ch.sampler];
            const acc = accessor(g, bin, s.output);
            const n = NUM[g.accessors[s.output].type];
            const v = Array.from(acc.slice(0, n));
            const cur = pose.get(ch.target.node) || {};
            if (ch.target.path === 'translation') cur.t = v;
            if (ch.target.path === 'rotation') cur.q = v;
            if (ch.target.path === 'scale') cur.s = v;
            pose.set(ch.target.node, cur);
        }
    }

    const world = new Array(g.nodes.length).fill(null);
    function compute(i, parent) {
        const node = g.nodes[i];
        const p = pose.get(i) || {};
        const t = p.t || node.translation || [0, 0, 0];
        const q = p.q || node.rotation || [0, 0, 0, 1];
        const s = p.s || node.scale || [1, 1, 1];
        const local = fromTRS(t, q, s);
        world[i] = parent ? mul(parent, local) : local;
        for (const c of node.children || []) compute(c, world[i]);
    }
    const scene = g.scenes[g.scene || 0];
    for (const root of scene.nodes) compute(root, null);

    const skin = g.skins[0];
    const ibm = accessor(g, bin, skin.inverseBindMatrices);
    const jointMat = skin.joints.map((nodeIndex, j) => {
        const inv = new Float64Array(16);
        for (let k = 0; k < 16; k++) inv[k] = ibm[j * 16 + k];
        return mul(world[nodeIndex], inv);
    });

    const mesh = g.meshes[0];
    const prim = mesh.primitives[0];
    const pos = accessor(g, bin, prim.attributes.POSITION);
    const nrm = prim.attributes.NORMAL !== undefined ? accessor(g, bin, prim.attributes.NORMAL) : null;
    const uv = prim.attributes.TEXCOORD_0 !== undefined ? accessor(g, bin, prim.attributes.TEXCOORD_0) : null;
    const idx = accessor(g, bin, prim.indices);
    const joints = accessor(g, bin, prim.attributes.JOINTS_0);
    const weights = accessor(g, bin, prim.attributes.WEIGHTS_0);

    const vcount = pos.length / 3;
    const P = new Float32Array(vcount * 3);
    const N = new Float32Array(vcount * 3);
    for (let v = 0; v < vcount; v++) {
        let x = 0, y = 0, z = 0;
        let nx = 0, ny = 0, nz = 0;
        for (let k = 0; k < 4; k++) {
            const w = weights[v * 4 + k];
            if (!w) continue;
            const m = jointMat[joints[v * 4 + k]];
            const px = pos[v * 3], py = pos[v * 3 + 1], pz = pos[v * 3 + 2];
            x += w * (m[0] * px + m[4] * py + m[8] * pz + m[12]);
            y += w * (m[1] * px + m[5] * py + m[9] * pz + m[13]);
            z += w * (m[2] * px + m[6] * py + m[10] * pz + m[14]);
            if (nrm) {
                const qx = nrm[v * 3], qy = nrm[v * 3 + 1], qz = nrm[v * 3 + 2];
                nx += w * (m[0] * qx + m[4] * qy + m[8] * qz);
                ny += w * (m[1] * qx + m[5] * qy + m[9] * qz);
                nz += w * (m[2] * qx + m[6] * qy + m[10] * qz);
            }
        }
        P[v * 3] = x;
        P[v * 3 + 1] = y;
        P[v * 3 + 2] = z;
        const nl = Math.hypot(nx, ny, nz) || 1;
        N[v * 3] = nx / nl;
        N[v * 3 + 1] = ny / nl;
        N[v * 3 + 2] = nz / nl;
    }

    // the base colour texture, straight out of the binary chunk
    let texData = null;
    const mat = g.materials[prim.material];
    const ti = mat.pbrMetallicRoughness.baseColorTexture.index;
    const img = g.images[g.textures[ti].source];
    const bv = g.bufferViews[img.bufferView];
    const bytes = bin.subarray(bv.byteOffset || 0, (bv.byteOffset || 0) + bv.byteLength);
    texData = 'data:image/png;base64,' + Buffer.from(bytes).toString('base64');

    return {
        pos: Array.from(P).map((n) => Math.round(n * 1000) / 1000),
        nrm: Array.from(N).map((n) => Math.round(n * 100) / 100),
        uv: uv ? insetUVs(uv, idx, bytes.readUInt32BE(16), bytes.readUInt32BE(20), 1.5) : [],
        idx: Array.from(idx),
        tex: texData,
    };
}

// A seam corner sits exactly on the edge of its own patch of the picture, and the patch
// painted next to it is a different cloth. Move every corner a texel and a half towards the
// middle of its own triangles, so a seam cannot pick up whatever was painted next door.
// A small triangle keeps its detail: the move never passes a quarter of the way in.
function insetUVs(uv, idx, W, H, texels) {
    const n = uv.length / 2;
    const su = new Float64Array(n), sv = new Float64Array(n), cnt = new Uint16Array(n);
    for (let t = 0; t < idx.length; t += 3) {
        const a = idx[t], b = idx[t + 1], c = idx[t + 2];
        const cu = (uv[a * 2] + uv[b * 2] + uv[c * 2]) / 3;
        const cv = (uv[a * 2 + 1] + uv[b * 2 + 1] + uv[c * 2 + 1]) / 3;
        for (const v of [a, b, c]) { su[v] += cu; sv[v] += cv; cnt[v]++; }
    }
    const out = [];
    for (let v = 0; v < n; v++) {
        let u = uv[v * 2], w = uv[v * 2 + 1];
        if (cnt[v]) {
            const du = (su[v] / cnt[v] - u) * W, dv = (sv[v] / cnt[v] - w) * H; // texels
            const d = Math.hypot(du, dv);
            if (d > 1e-6) {
                const step = Math.min(texels, d * 0.25);
                u += (du / d) * step / W;
                w += (dv / d) * step / H;
            }
        }
        // a thousandth of the picture height is half a texel: too coarse to keep a seam still
        out.push(Math.round(u * 10000) / 10000, Math.round(w * 10000) / 10000);
    }
    return out;
}

main();
