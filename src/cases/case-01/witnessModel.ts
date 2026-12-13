import type { Prop } from '../../engine/room';
import type { Vec3 } from '../../engine/math';
import cast from './cast.json';
import { registerModelTexture } from '../../engine/modelTextures';

type Baked = { pos: number[]; nrm: number[]; uv: number[]; idx: number[]; tex: string };

const built = new Map<string, Prop['part']>();

/** One of the cast, drawn from the baked character of that name. */
function partFor(id: string): Prop['part'] {
    const hit = built.get(id);
    if (hit) return hit;
    const c = (cast as Record<string, Baked>)[id];
    const key = 'cast:' + id;
    registerModelTexture(key, c.tex);
    const part: Prop['part'] = {
        geom: { pos: c.pos, nrm: c.nrm, uv: c.uv, idx: c.idx },
        tex: key as never,
        // the picture already carries its own light, so it is not lit twice
        tint: [0.86, 0.86, 0.86],
    };
    built.set(id, part);
    return part;
}

/** Anyone in this case's cast, standing where they are told to stand. */
export function castModel(id: string, at: Vec3, yaw: number, watch = true): Prop[] {
    // once the flat has changed, whoever can move turns to keep her in view
    return [{ part: partFor(id), at, yaw, faceCamera: watch, alive: true }];
}

/** The neighbour, in the doorway of his own flat. */
export function ezzatModel(at: Vec3, yaw: number): Prop[] {
    // he is leaning in his own doorframe and stays leaning in it, whatever the flat does
    return castModel('ezzat', at, yaw, false);
}
