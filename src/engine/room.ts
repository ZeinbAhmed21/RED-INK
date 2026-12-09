import type { Geom } from './gl';
import type { Vec3 } from './math';

export type TexKey = 'plaster' | 'floor' | 'wood' | 'brass' | 'fabric' | 'metal' | 'paper' | 'night' | 'grime' | 'shadow' | 'ink';

export type Part = {
    geom: Geom;
    tex: TexKey;
    tint: Vec3;
    shine?: number;
    model?: Float32Array;
};

export type Hot = {
    id: string;
    center: Vec3;
    half: Vec3;
    eye: Vec3;
    look: Vec3;
};

/** A surface a case can write on: a flat patch at a position and angle. */
export type DecalSlot = { pos: Vec3; rotY: number; w: number; h: number };

/** A part that is drawn at its own origin, and can move once the story reaches a step. */
export type Prop = {
    part: Part;
    at: Vec3;
    from?: number;
    to?: Vec3;
};

/** What the engine needs to draw a place. Nothing here names a case or a character. */
export type Room = {
    parts: Part[];
    props: Prop[];
    hots: Hot[];
    decals: DecalSlot[];
    mirror: { geom: Geom; plane: Vec3; normal: Vec3 };
    contacts: { pos: Vec3; w: number; d: number }[];
    lamp: { pos: Vec3; dir: Vec3 };
    fill: { pos: Vec3; color: Vec3; range: number };
};
