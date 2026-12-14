import type { Geom } from './gl';
import type { Vec3 } from './math';

export type TexKey =
    | 'plaster'
    | 'floor'
    | 'wood'
    | 'brass'
    | 'fabric'
    | 'metal'
    | 'paper'
    | 'night'
    | 'grime'
    | 'shadow'
    | 'ink'
    | 'news'
    | 'light'
    | 'reach';

export type Part = {
    geom: Geom;
    tex: TexKey;
    tint: Vec3;
    shine?: number;
    model?: Float32Array;
    /** light that is drawn rather than computed: it adds itself to the room instead of being
     *  lit by it, the way a window's shape lies across a floor */
    emissive?: boolean;
    /** the surface the light comes through rather than something that stands in its way: the
     *  street panel in a window opening is drawn, but it does not stop the window's own light */
    noShadow?: boolean;
};

export type Hot = {
    id: string;
    center: Vec3;
    half: Vec3;
    eye: Vec3;
    look: Vec3;
    /** only reachable while she is looking through the mirror: a thing behind the counter
     *  that no one standing in the room can read */
    onlyMirror?: boolean;
};

/** A surface a case can write on: a flat patch at a position and angle. */
export type DecalSlot = { pos: Vec3; rotY: number; w: number; h: number };

/** A part that is drawn at its own origin, and can move once the story reaches a step. */
export type Prop = {
    part: Part;
    at: Vec3;
    /** Fixed facing in world space, for figures that do not turn with the camera. */
    yaw?: number;
    from?: number;
    to?: Vec3;
    /** not drawn at all until the story reaches this step: a lamp that is off is not a lamp */
    shownFrom?: number;
    /** left out of the mirror's reflection, so the glass can show a room without it */
    hideInMirror?: boolean;
    /** turns on its own axis to keep facing the player, once the room starts watching back */
    faceCamera?: boolean;
    /** breathing, and shifting its weight, but only while she is not looking straight at it */
    alive?: boolean;
};

/** A rectangle on the floor, in the room's own metres. */
export type Footprint = { x0: number; z0: number; x1: number; z1: number };
export type Obstacle = Footprint & { clear?: number };

/** A solid piece that stops a tap: whatever sits behind one of these cannot be tapped through
 *  it. A room with more than one space in it needs them, or a tap reaches the far room. */
export type Blocker = { center: Vec3; half: Vec3 };

/** What the engine needs to draw a place. Nothing here names a case or a character. */
export type Room = {
    parts: Part[];
    props: Prop[];
    hots: Hot[];
    /** walls and other solid pieces: a tap never reaches past one of them */
    blockers?: Blocker[];
    /** the room's solid boxes, in its own metres: a door leaf, a metal plate, anything a word
     *  must not be painted inside. Nothing is drawn from this; the ink check reads it. */
    solids?: { min: Vec3; max: Vec3 }[];
    decals: DecalSlot[];
    /** geom, where the glass is, which way it faces, and optionally how it takes the light:
     *  [how much of the room it takes, how dark it goes at the edges]. Left out, it is the
     *  old bright glass. */
    mirror: { geom: Geom; plane: Vec3; normal: Vec3; glass?: [number, number] };
    contacts: { pos: Vec3; w: number; d: number }[];
    lamp: { pos: Vec3; dir: Vec3 };
    /** a warm light aimed at a person, for the room a witness stands in */
    key?: { pos: Vec3; dir: Vec3; color: Vec3; range: number; cone?: number };
    /** how much of the room's flat ambient to keep: 1 is the whole of it */
    amb?: number;
    /** how much of the window's light to keep: 1 is the whole of it */
    win?: number;
    /** a second light that is dark until the place changes: the safelight in the darkroom */
    safelight?: { pos: Vec3; color: Vec3; range: number };
    /** the same light seen from the other side of the door: it sits in the opening and lies on
     *  the floor at the threshold, so the room in front knows the room behind has changed */
    spill?: { pos: Vec3; color: Vec3; range: number };
    /** the floor the player may walk on, and the pieces of furniture they cannot walk through.
     *  `clear` is how close she may come to a piece: a thing lying on the floor is not a wall,
     *  and a room can be too narrow to walk if every piece keeps her a full body away */
    walk: { bounds: Footprint; obstacles: Obstacle[] };
    /** where the player stands when the room opens: [x, z], and which way they face */
    spawn: { at: [number, number]; yaw: number; pitch: number };
    fill: { pos: Vec3; color: Vec3; range: number };
};
