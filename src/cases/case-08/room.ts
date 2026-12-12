import { addBox, addQuad, addCylinder, emptyGeom } from '../../engine/gl';
import type { Room } from '../../engine/room';

const woodTile = 0.5;
const plasterTile = 1.4;

/** The blind witness's flat: one room and a kitchen corner, her door on the west wall, the
 *  balcony on the south, and the courtyard below it where the caretaker's door is. The flat is
 *  kept dark; what a player can see of it is the least of what it says. */
export function buildRoom(): Room {
    const plaster = emptyGeom();
    const floor = emptyGeom();
    const wood = emptyGeom();
    const brass = emptyGeom();
    const fabric = emptyGeom();
    const metal = emptyGeom();
    const paper = emptyGeom();
    const night = emptyGeom();
    const grime = emptyGeom();

    const W = 2.2; // half width, east to west
    const N = -1.8; // the wall the flat door is in
    const S = 1.8; // the wall the balcony is in
    const H = 2.7; // the flat's height
    const C = 3.4; // the courtyard wall, past the balcony
    const CH = 2.2; // the courtyard's height

    // ---- the shell ----
    addBox(floor, [-W, -0.06, N], [W, 0, S], 1.1);
    addBox(plaster, [-W, H, N], [W, H + 0.1, S], plasterTile); // the ceiling
    addBox(plaster, [-W - 0.12, 0, N], [-W, H, S], plasterTile); // west wall, her door is in it
    addBox(plaster, [W, 0, N], [W + 0.12, H, S], plasterTile); // east wall, kitchen corner
    addBox(plaster, [-W - 0.12, 0, N - 0.12], [W + 0.12, H, N], plasterTile); // north wall, the flat door
    // the south wall is mostly the balcony opening
    const balX0 = 0.15;
    const balX1 = 1.65;
    addBox(plaster, [-W - 0.12, 0, S], [balX0, H, S + 0.12], plasterTile);
    addBox(plaster, [balX1, 0, S], [W + 0.12, H, S + 0.12], plasterTile);
    addBox(plaster, [balX0, 2.15, S], [balX1, H, S + 0.12], plasterTile);

    // ---- the flat door, shut, and the latch on it ----
    addBox(wood, [-0.5, 0, N - 0.06], [0.5, 2.1, N + 0.04], woodTile);
    addBox(metal, [-0.34, 0.98, N + 0.04], [-0.2, 1.12, N + 0.07], 0.2); // the latch, thrown
    addBox(brass, [0.26, 1.02, N + 0.04], [0.34, 1.1, N + 0.09], 0.6); // the keyhole plate

    // ---- her door, on the west wall ----
    addBox(wood, [-W - 0.04, 0, 0.55], [-W + 0.04, 2.1, 1.45], woodTile);
    addBox(fabric, [-W - 0.05, 2.1, 0.5], [-W + 0.06, 2.25, 1.5], 0.3); // the cloth over it

    // ---- the balcony: a rail, and the courtyard past it ----
    addBox(metal, [balX0, 0.95, S + 0.1], [balX1, 1.02, S + 0.16], 0.5);
    for (let i = 0; i < 8; i++) {
        const x = balX0 + 0.05 + i * 0.2;
        addBox(metal, [x, 0.02, S + 0.11], [x + 0.03, 0.95, S + 0.15], 0.4);
    }
    addBox(floor, [balX0, -0.06, S], [balX1, 0, S + 0.5], 1.0); // the balcony floor
    addBox(plaster, [balX0, 0, C], [balX1, CH, C + 0.12], plasterTile); // the courtyard's far wall
    addBox(night, [balX0 + 0.05, 0, S + 0.5], [balX1 - 0.05, 0.05, C], 1.2); // the courtyard floor, in the dark
    // the caretaker's door, under the balcony, with its own latch
    addBox(wood, [0.7, 0, C - 0.06], [1.3, 2.0, C + 0.02], woodTile);
    addBox(metal, [1.16, 0.95, C - 0.08], [1.26, 1.05, C - 0.04], 0.3);

    // ---- the room's furniture: the chair, the rug, the bed, the table, the kitchen corner ----
    // the chair, standing where it does not belong
    addBox(wood, [-0.05, 0.44, 0.16], [0.55, 0.5, 0.72], 0.3);
    addBox(wood, [-0.05, 0.5, 0.66], [0.55, 1.05, 0.72], 0.3);
    for (const [cx, cz] of [
        [0.0, 0.2],
        [0.5, 0.2],
        [0.0, 0.66],
        [0.5, 0.66],
    ]) {
        addBox(wood, [cx, 0, cz], [cx + 0.05, 0.44, cz + 0.05], 0.3);
    }
    // the rug, turned
    addBox(fabric, [-1.2, 0.002, 0.62], [0.4, 0.012, 1.5], 0.2);
    // the bed against the west wall
    addBox(wood, [-W + 0.08, 0, 0.7], [-W + 1.05, 0.42, 1.62], 0.4);
    addBox(fabric, [-W + 0.1, 0.42, 0.72], [-W + 1.0, 0.52, 1.6], 0.2);
    addBox(fabric, [-W + 0.14, 0.52, 0.78], [-W + 0.5, 0.62, 1.1], 0.2); // the pillow, squared
    // the table with the notebook on it
    addBox(wood, [-0.95, 0.7, -1.25], [-0.25, 0.76, -0.62], 0.35);
    for (const [cx, cz] of [
        [-0.92, -1.22],
        [-0.3, -1.22],
        [-0.92, -0.66],
        [-0.3, -0.66],
    ]) {
        addBox(wood, [cx, 0, cz], [cx + 0.05, 0.7, cz + 0.05], 0.3);
    }
    addBox(paper, [-0.72, 0.76, -1.08], [-0.48, 0.78, -0.8], 0.1); // the notebook, open
    // the kitchen corner: the tap and the sink
    addBox(metal, [W - 0.5, 0.78, -1.55], [W - 0.02, 0.84, -0.85], 0.5);
    addBox(metal, [W - 0.44, 0.84, -1.48], [W - 0.06, 0.92, -0.9], 0.4);
    addBox(metal, [W - 0.3, 0.92, -1.42], [W - 0.24, 1.18, -1.36], 0.7);
    addBox(brass, [W - 0.34, 1.18, -1.5], [W - 0.2, 1.24, -1.3], 0.8); // the tap head
    // the radio shelf
    addBox(wood, [W - 0.28, 1.05, 0.15], [W - 0.02, 1.1, 0.85], 0.4);
    addBox(wood, [W - 0.12, 1.1, 0.28], [W - 0.04, 1.38, 0.72], 0.3); // the radio

    // ---- the keys board, on the north wall beside the door ----
    addBox(wood, [-1.72, 1.12, N + 0.02], [-1.28, 1.58, N + 0.05], 0.35);
    addBox(brass, [-1.6, 1.2, N + 0.05], [-1.56, 1.32, N + 0.08], 0.7);
    addBox(brass, [-1.48, 1.2, N + 0.05], [-1.44, 1.32, N + 0.08], 0.7);

    // ---- the man on the floor, and the blood that went one way ----
    addBox(fabric, [0.6, 0.02, 0.1], [1.24, 0.22, 1.3], 0.2);
    addBox(grime, [1.0, 0.002, 0.9], [1.6, 0.01, 1.35], 0.1);

    const mirrorGeom = emptyGeom();
    addQuad(
        mirrorGeom,
        [[-0.26, -0.34, 0], [0.26, -0.34, 0], [0.26, 0.34, 0], [-0.26, 0.34, 0]],
        [0, 0, 1],
        [[0, 0], [1, 0], [1, 1], [0, 1]],
    );

    return {
        parts: [
            { geom: plaster, tex: 'plaster', tint: [0.92, 0.9, 0.86] },
            { geom: floor, tex: 'floor', tint: [0.9, 0.86, 0.8] },
            { geom: wood, tex: 'wood', tint: [0.95, 0.9, 0.85] },
            { geom: brass, tex: 'brass', tint: [1, 1, 1], shine: 0.7 },
            { geom: fabric, tex: 'fabric', tint: [0.95, 0.9, 0.9] },
            { geom: metal, tex: 'metal', tint: [1, 1, 1], shine: 0.5 },
            { geom: paper, tex: 'paper', tint: [1, 1, 1] },
            { geom: night, tex: 'night', tint: [1, 1, 1] },
            { geom: grime, tex: 'grime', tint: [1, 1, 1] },
        ],
        props: [
            // the radio's dial, which has not moved
            { part: { geom: mirrorGeom, tex: 'metal', tint: [0.3, 0.3, 0.32], shine: 0.8 }, at: [W - 0.06, 1.24, 0.5] },
        ],
        hots: [
            { id: 'door', center: [0, 1.05, N + 0.02], half: [0.52, 1.05, 0.08], eye: [0, 1.5, -0.7], look: [0, 1.05, N + 0.02] },
            { id: 'latch', center: [-0.27, 1.05, N + 0.05], half: [0.1, 0.1, 0.06], eye: [-0.3, 1.35, -0.95], look: [-0.27, 1.05, N + 0.05] },
            { id: 'keys', center: [-1.5, 1.35, N + 0.04], half: [0.24, 0.24, 0.06], eye: [-1.45, 1.5, -0.9], look: [-1.5, 1.35, N + 0.04] },
            { id: 'chair', center: [0.25, 0.5, 0.45], half: [0.32, 0.5, 0.32], eye: [0.25, 1.5, 1.45], look: [0.25, 0.45, 0.45] },
            { id: 'rug', center: [-0.4, 0.01, 1.05], half: [0.8, 0.03, 0.45], eye: [-0.4, 1.45, 0.05], look: [-0.4, 0.0, 1.05] },
            { id: 'tap', center: [W - 0.28, 1.1, -1.4], half: [0.16, 0.18, 0.14], eye: [1.35, 1.45, -1.0], look: [W - 0.28, 1.05, -1.4] },
            { id: 'radio', center: [W - 0.08, 1.24, 0.5], half: [0.12, 0.16, 0.24], eye: [1.35, 1.45, 0.5], look: [W - 0.08, 1.24, 0.5] },
            { id: 'bed', center: [-W + 0.55, 0.35, 1.15], half: [0.55, 0.3, 0.5], eye: [-0.5, 1.45, 1.15], look: [-W + 0.55, 0.4, 1.15] },
            { id: 'balcony', center: [0.9, 1.05, S + 0.13], half: [0.75, 1.0, 0.06], eye: [0.9, 1.45, 0.7], look: [0.9, 1.0, S + 0.13] },
            { id: 'courtyard', center: [1.0, 0.9, C - 0.06], half: [0.35, 1.0, 0.08], eye: [0.9, 1.45, 1.3], look: [1.0, 0.9, C - 0.06] },
            { id: 'notebook', center: [-0.6, 0.77, -0.94], half: [0.16, 0.03, 0.16], eye: [-0.6, 1.45, -0.35], look: [-0.6, 0.77, -0.94] },
            { id: 'body', center: [0.92, 0.14, 0.7], half: [0.34, 0.16, 0.62], eye: [0.9, 1.45, -0.35], look: [0.92, 0.14, 0.7] },
            // the two that are not part of the twelve
            { id: 'herdoor', center: [-W + 0.02, 1.05, 1.0], half: [0.06, 1.05, 0.46], eye: [-1.0, 1.45, 1.0], look: [-W + 0.02, 1.05, 1.0] },
            { id: 'lamp', center: [0, 2.35, 0], half: [0.14, 0.14, 0.14], eye: [0, 1.6, 1.1], look: [0, 2.3, 0] },
        ],
        // the flat and the courtyard are two spaces behind one wall: a tap must not read through
        blockers: [
            { center: [0, H / 2, N - 0.06], half: [W + 0.12, H / 2, 0.06] }, // the north wall
            { center: [-W - 0.06, H / 2, 0], half: [0.06, H / 2, 1.9] }, // the west wall
            { center: [W + 0.06, H / 2, 0], half: [0.06, H / 2, 1.9] }, // the east wall
            { center: [-1.2, H / 2, S + 0.06], half: [1.1, H / 2, 0.06] }, // the south wall, west of the balcony
            { center: [1.95, H / 2, S + 0.06], half: [0.4, H / 2, 0.06] }, // the south wall, east of it
            { center: [0.9, CH / 2, C + 0.06], half: [0.8, CH / 2, 0.06] }, // the courtyard's far wall
        ],
        solids: [{ min: [-0.5, 0.01, N - 0.06], max: [0.5, 2.1, N + 0.04] }], // the flat door, shut
        decals: [
            { pos: [1.9, 1.55, 0.5], rotY: -Math.PI / 2, w: 0.62, h: 0.18 }, // the name, over the radio
            { pos: [W - 0.035, 1.85, -0.9], rotY: -Math.PI / 2, w: 0.62, h: 0.18 },
            { pos: [-W + 0.035, 1.7, -0.6], rotY: Math.PI / 2, w: 0.62, h: 0.18 },
            { pos: [-1.1, 1.5, N + 0.035], rotY: 0, w: 0.62, h: 0.18 },
            { pos: [0.9, 1.55, S - 0.035], rotY: Math.PI, w: 0.62, h: 0.18 },
            { pos: [W - 0.035, 0.85, -0.2], rotY: -Math.PI / 2, w: 0.62, h: 0.18 },
            { pos: [-W + 0.035, 0.95, -1.2], rotY: Math.PI / 2, w: 0.62, h: 0.18 },
        ],
        mirror: { geom: mirrorGeom, plane: [W - 0.05, 1.24, 0.5], normal: [-1, 0, 0], glass: [0.2, 0.4] },
        contacts: [
            { pos: [0.25, 0, 0.45], w: 0.7, d: 0.7 }, // the chair
            { pos: [-W + 0.55, 0, 1.15], w: 1.1, d: 1.0 }, // the bed
            { pos: [-0.6, 0, -0.95], w: 0.8, d: 0.7 }, // the table
            { pos: [W - 0.25, 0, -1.2], w: 0.6, d: 0.8 }, // the sink
            { pos: [0.92, 0, 0.7], w: 0.7, d: 1.3 }, // the man
        ],
        walk: {
            bounds: { x0: -W + 0.2, z0: N + 0.2, x1: W - 0.2, z1: S - 0.15 },
            obstacles: [
                { x0: -0.05, z0: 0.16, x1: 0.6, z1: 0.77, clear: 0.1 }, // the chair
                { x0: -W, z0: 0.7, x1: -W + 1.1, z1: 1.65, clear: 0.1 }, // the bed
                { x0: -1.0, z0: -1.3, x1: -0.2, z1: -0.6, clear: 0.1 }, // the table
                { x0: W - 0.55, z0: -1.6, x1: W, z1: -0.8, clear: 0.1 }, // the sink
                { x0: 0.55, z0: 0.05, x1: 1.3, z1: 1.35, clear: 0.15 }, // the man on the floor
            ],
        },
        // she comes in at the flat door and stands in the dark, facing into the flat
        spawn: { at: [0, -1.3], yaw: Math.PI, pitch: -0.05 },
        lamp: { pos: [0, 2.55, 0], dir: [0, -1, 0] },
        // one weak bulb, and the courtyard's own light lying in the balcony opening
        spill: { pos: [0.9, 0.5, S + 0.25], color: [0.8, 0.78, 0.7], range: 2.2 },
        fill: { pos: [0, 1.6, 0.4], color: [1.0, 0.93, 0.82], range: 3.6 },
    };
}
