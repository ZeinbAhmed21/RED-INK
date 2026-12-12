import { addBox, addQuad, addCylinder, emptyGeom } from '../../engine/gl';
import type { Room } from '../../engine/room';

const woodTile = 0.5;
const plasterTile = 1.4;

/** A rented room over a courtyard: one door, one window, a beam across the ceiling, a bed, a
 *  table, and a chair on the floor that does not belong to the room. The room is the case: the
 *  heights in it are the evidence. */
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

    const W = 2.0; // half width, west to east
    const N = -1.8; // the wall with the window and the door
    const S = 1.8; // the wall behind the table
    const H = 2.9; // the room's height

    // ---- the shell ----
    addBox(floor, [-W, -0.06, N], [W, 0, S], 1.1);
    addBox(plaster, [-W, H, N], [W, H + 0.1, S], plasterTile);
    addBox(plaster, [-W - 0.12, 0, N], [-W, H, S], plasterTile); // west wall
    addBox(plaster, [W, 0, N], [W + 0.12, H, S], plasterTile); // east wall
    addBox(plaster, [-W - 0.12, 0, S], [W + 0.12, H, S + 0.12], plasterTile); // south wall

    // ---- the north wall: the window west, the door east ----
    const winX0 = -1.65;
    const winX1 = -0.55;
    const winY0 = 0.95;
    const winY1 = 1.95;
    const doorX0 = 0.75;
    const doorX1 = 1.7;
    const doorY1 = 2.15;
    addBox(plaster, [-W - 0.12, 0, N - 0.12], [winX0, H, N], plasterTile);
    addBox(plaster, [winX1, 0, N - 0.12], [doorX0, H, N], plasterTile);
    addBox(plaster, [doorX1, 0, N - 0.12], [W + 0.12, H, N], plasterTile);
    addBox(plaster, [winX0, 0, N - 0.12], [winX1, winY0, N], plasterTile);
    addBox(plaster, [winX0, winY1, N - 0.12], [winX1, H, N], plasterTile);
    addBox(plaster, [doorX0, doorY1, N - 0.12], [doorX1, H, N], plasterTile);
    addBox(night, [winX0, winY0, N + 0.005], [winX1, winY1, N + 0.02], 1.3); // the courtyard at night
    addBox(wood, [winX0 - 0.05, winY0 - 0.05, N - 0.02], [winX0, winY1 + 0.05, N + 0.07], 0.4);
    addBox(wood, [winX1, winY0 - 0.05, N - 0.02], [winX1 + 0.05, winY1 + 0.05, N + 0.07], 0.4);
    addBox(wood, [winX0, winY1, N - 0.02], [winX1, winY1 + 0.05, N + 0.07], 0.4);
    addBox(wood, [winX0, winY0 - 0.05, N - 0.02], [winX1, winY0, N + 0.07], 0.4);
    // the door leaf, open into the room on its hinges
    addBox(wood, [doorX1 - 0.04, 0, N + 0.02], [doorX1, doorY1, N + 0.9], woodTile);
    addBox(metal, [doorX1 - 0.1, 1.0, N + 0.06], [doorX1 - 0.04, 1.08, N + 0.14], 0.5); // the lock plate

    // ---- the beam across the ceiling, and the rope from it ----
    addBox(wood, [-W, 2.62, 0.12], [W, 2.76, 0.3], woodTile);
    addBox(fabric, [-0.03, 1.25, 0.19], [0.03, 2.62, 0.25], 0.2); // the rope, hanging
    addBox(fabric, [-0.03, 1.19, 0.19], [0.03, 1.25, 0.34], 0.2); // its cut end, turned

    // ---- the bed against the west wall ----
    addBox(metal, [-W + 0.06, 0.02, -0.9], [-W + 1.0, 0.42, 0.6], 0.4);
    addBox(fabric, [-W + 0.08, 0.42, -0.88], [-W + 0.96, 0.54, 0.58], 0.2);
    addBox(fabric, [-W + 0.12, 0.54, -0.84], [-W + 0.52, 0.66, -0.4], 0.2); // the pillow
    addBox(fabric, [-W + 0.2, 0.02, -0.6], [-W + 0.7, 0.06, -0.2], 0.2); // the pillow on the floor

    // ---- the table and its chair's place, which is empty ----
    addBox(wood, [0.55, 0.72, 1.05], [1.45, 0.78, 1.62], 0.35);
    for (const [cx, cz] of [
        [0.58, 1.08],
        [1.38, 1.08],
        [0.58, 1.55],
        [1.38, 1.55],
    ]) {
        addBox(wood, [cx, 0, cz], [cx + 0.05, 0.72, cz + 0.05], 0.3);
    }
    addBox(paper, [0.72, 0.78, 1.2], [0.95, 0.79, 1.45], 0.1); // the papers
    addBox(metal, [1.05, 0.78, 1.15], [1.16, 0.9, 1.26], 0.5); // the glass of tea

    // ---- the chair that is on the floor, on its side ----
    addBox(wood, [0.42, 0.05, 0.75], [1.0, 0.11, 1.1], 0.3); // the seat, lying
    addBox(wood, [0.42, 0.05, 1.1], [1.0, 0.11, 1.16], 0.3); // the back, flat on the floor
    for (const [cx, cz] of [
        [0.44, 0.78],
        [0.94, 0.78],
        [0.44, 1.05],
        [0.94, 1.05],
    ]) {
        addBox(wood, [cx, 0.11, cz], [cx + 0.05, 0.5, cz + 0.05], 0.3);
    }

    // ---- the basin in the corner, and the lamp's flex ----
    addBox(metal, [-W + 0.08, 0, S - 0.42], [-W + 0.5, 0.28, S - 0.05], 0.4);
    addBox(metal, [-W + 0.12, 0.24, S - 0.38], [-W + 0.46, 0.3, S - 0.09], 0.5); // the water in it
    addBox(fabric, [-W + 0.55, 0.02, S - 0.36], [-W + 0.78, 0.06, S - 0.14], 0.2); // the folded towel

    const mirrorGeom = emptyGeom();
    addQuad(
        mirrorGeom,
        [[-0.22, -0.3, 0], [0.22, -0.3, 0], [0.22, 0.3, 0], [-0.22, 0.3, 0]],
        [0, 0, 1],
        [[0, 0], [1, 0], [1, 1], [0, 1]],
    );

    return {
        parts: [
            { geom: plaster, tex: 'plaster', tint: [0.95, 0.93, 0.9] },
            { geom: floor, tex: 'floor', tint: [0.9, 0.85, 0.8] },
            { geom: wood, tex: 'wood', tint: [0.95, 0.9, 0.85] },
            { geom: brass, tex: 'brass', tint: [1, 1, 1], shine: 0.7 },
            { geom: fabric, tex: 'fabric', tint: [0.95, 0.9, 0.9] },
            { geom: metal, tex: 'metal', tint: [1, 1, 1], shine: 0.5 },
            { geom: paper, tex: 'paper', tint: [1, 1, 1] },
            { geom: night, tex: 'night', tint: [1, 1, 1] },
            { geom: grime, tex: 'grime', tint: [1, 1, 1] },
        ],
        props: [],
        hots: [
            { id: 'door', center: [1.22, 1.05, N + 0.5], half: [0.5, 1.05, 0.5], eye: [1.1, 1.5, -0.3], look: [1.22, 1.05, N + 0.2] },
            { id: 'window', center: [-1.1, 1.45, N + 0.03], half: [0.58, 0.52, 0.06], eye: [-1.1, 1.5, -0.7], look: [-1.1, 1.45, N + 0.03] },
            { id: 'beam', center: [0, 2.69, 0.21], half: [1.0, 0.09, 0.12], eye: [0, 1.5, 0.9], look: [0, 2.6, 0.2] },
            { id: 'rope', center: [0, 1.7, 0.22], half: [0.08, 0.9, 0.1], eye: [0, 1.5, 0.95], look: [0, 1.7, 0.22] },
            { id: 'chair', center: [0.71, 0.2, 0.95], half: [0.34, 0.2, 0.24], eye: [0.7, 1.5, 1.6], look: [0.71, 0.2, 0.95] },
            { id: 'dents', center: [0, 0.01, 0.35], half: [0.34, 0.03, 0.3], eye: [0, 1.5, 1.0], look: [0, 0.0, 0.35] },
            { id: 'bed', center: [-W + 0.5, 0.3, -0.15], half: [0.5, 0.3, 0.8], eye: [-0.6, 1.5, -0.1], look: [-W + 0.5, 0.3, -0.15] },
            { id: 'table', center: [1.0, 0.75, 1.35], half: [0.46, 0.1, 0.3], eye: [1.0, 1.5, 0.6], look: [1.0, 0.78, 1.35] },
            { id: 'papers', center: [0.83, 0.79, 1.32], half: [0.14, 0.02, 0.14], eye: [0.85, 1.5, 0.7], look: [0.83, 0.79, 1.32] },
            { id: 'lamp', center: [0, 2.2, 0], half: [0.14, 0.18, 0.14], eye: [0, 1.55, 1.0], look: [0, 2.15, 0] },
            { id: 'basin', center: [-W + 0.3, 0.2, S - 0.24], half: [0.26, 0.22, 0.24], eye: [-1.0, 1.5, 1.2], look: [-W + 0.3, 0.2, S - 0.24] },
            { id: 'body', center: [0.05, 0.12, 0.75], half: [0.3, 0.18, 0.62], eye: [0.1, 1.5, 1.55], look: [0.05, 0.12, 0.75] },
            // the two that are not part of the twelve
            { id: 'receipts', center: [0.62, 1.5, N + 0.03], half: [0.12, 0.16, 0.05], eye: [0.62, 1.5, -0.7], look: [0.62, 1.5, N + 0.03] },
            { id: 'coat', center: [0.3, 1.4, N + 0.06], half: [0.16, 0.4, 0.1], eye: [0.3, 1.45, -0.7], look: [0.3, 1.4, N + 0.06] },
        ],
        // the room is one space, but a tap must not reach through the open leaf or the walls
        blockers: [
            { center: [0, H / 2, N - 0.06], half: [W + 0.12, H / 2, 0.06] }, // the north wall
            { center: [-W - 0.06, H / 2, 0], half: [0.06, H / 2, 1.9] }, // the west wall
            { center: [W + 0.06, H / 2, 0], half: [0.06, H / 2, 1.9] }, // the east wall
            { center: [0, H / 2, S + 0.06], half: [W + 0.12, H / 2, 0.06] }, // the south wall
            { center: [doorX1 - 0.02, doorY1 / 2, N + 0.45], half: [0.05, doorY1 / 2, 0.45] }, // the open leaf
        ],
        solids: [
            { min: [doorX1 - 0.04, 0.01, N + 0.02], max: [doorX1, doorY1, N + 0.9] }, // the leaf, standing open
            { min: [0.55, 0.72, 1.05], max: [1.45, 0.78, 1.62] }, // the table top
        ],
        decals: [
            { pos: [0.9, 1.6, S - 0.035], rotY: Math.PI, w: 0.62, h: 0.18 }, // the name, on the south wall
            { pos: [-W + 0.035, 1.5, 0.9], rotY: Math.PI / 2, w: 0.62, h: 0.18 },
            { pos: [W - 0.035, 1.5, -0.9], rotY: -Math.PI / 2, w: 0.62, h: 0.18 },
            { pos: [-1.5, 1.6, S - 0.035], rotY: Math.PI, w: 0.62, h: 0.18 },
            { pos: [-W + 0.035, 0.85, -1.3], rotY: Math.PI / 2, w: 0.62, h: 0.18 },
            { pos: [W - 0.035, 0.9, 1.0], rotY: -Math.PI / 2, w: 0.62, h: 0.18 },
            { pos: [-0.4, 2.35, S - 0.035], rotY: Math.PI, w: 0.62, h: 0.18 },
        ],
        mirror: { geom: mirrorGeom, plane: [W - 0.05, 1.45, -1.2], normal: [-1, 0, 0], glass: [0.2, 0.4] },
        contacts: [
            { pos: [-W + 0.5, 0, -0.15], w: 1.0, d: 1.6 }, // the bed
            { pos: [1.0, 0, 1.35], w: 1.0, d: 0.7 }, // the table
            { pos: [0.7, 0, 0.95], w: 0.7, d: 0.5 }, // the chair on the floor
            { pos: [0.05, 0, 0.75], w: 0.7, d: 1.3 }, // the man
            { pos: [-W + 0.3, 0, S - 0.24], w: 0.5, d: 0.5 }, // the basin
        ],
        walk: {
            bounds: { x0: -W + 0.2, z0: N + 0.2, x1: W - 0.2, z1: S - 0.15 },
            obstacles: [
                { x0: -W, z0: -0.95, x1: -W + 1.05, z1: 0.65, clear: 0.1 }, // the bed
                { x0: 0.5, z0: 1.0, x1: 1.5, z1: 1.65, clear: 0.1 }, // the table
                { x0: 0.38, z0: 0.7, x1: 1.05, z1: 1.18, clear: 0.2 }, // the chair on the floor
                { x0: -0.3, z0: 0.1, x1: 0.4, z1: 1.4, clear: 0.15 }, // the man
                { x0: -W, z0: S - 0.5, x1: -W + 0.55, z1: S, clear: 0.1 }, // the basin
            ],
        },
        // she comes in at the door and stands facing the room, with the beam above her
        spawn: { at: [1.15, -1.15], yaw: Math.PI * 0.82, pitch: -0.02 },
        lamp: { pos: [0, 2.15, 0], dir: [0, -1, 0] },
        fill: { pos: [0, 1.6, 0.6], color: [1.0, 0.95, 0.88], range: 3.8 },
    };
}
