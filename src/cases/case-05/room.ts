import { addBox, addCylinder, addQuad, addSphere, emptyGeom } from '../../engine/gl';
import type { Room } from '../../engine/room';

const woodTile = 0.5;
const plasterTile = 1.4;

/** A carpentry workshop on the ground floor of a courtyard building: the workroom she walks
 *  into off the street, the store behind it where the finished work waits, and the yard behind
 *  that, where the pickup stands with its nose to the gate. */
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
    const glass = emptyGeom();
    const paint = emptyGeom();

    const W = 2.6; // half width of the workroom
    const D = 2.2; // the street wall
    const H = 3.0;
    const partZ = 0.8; // the wall between the workroom and the store
    const backZ = 2.8; // the store's far wall, with the painted window
    const yardX = 4.0; // the yard's far wall

    // ---- the shell ----
    addBox(floor, [-W, -0.06, -D], [yardX, 0, backZ], 1.1); // the floor runs on into the yard
    addBox(plaster, [-W, H, -D], [yardX, H + 0.1, backZ], plasterTile); // the ceiling
    addBox(plaster, [-W - 0.12, 0, -D], [-W, H, backZ], plasterTile); // west

    // ---- the street wall (north): the shop door, standing open on its chain ----
    const doorX0 = -1.9;
    const doorX1 = -1.0;
    addBox(plaster, [-W - 0.12, 0, -D - 0.12], [doorX0, H, -D], plasterTile);
    addBox(plaster, [doorX1, 0, -D - 0.12], [W + 0.12, H, -D], plasterTile);
    addBox(plaster, [doorX0, 2.25, -D - 0.12], [doorX1, H, -D], plasterTile);
    addBox(metal, [doorX0 - 0.06, 0, -D - 0.02], [doorX0, 2.25, -D + 0.1], 0.4);
    addBox(metal, [doorX1, 0, -D - 0.02], [doorX1 + 0.06, 2.25, -D + 0.1], 0.4);
    addBox(metal, [doorX1, 0.02, -D + 0.04], [doorX1 + 0.9, 2.2, -D + 0.1], 0.6); // the leaf, open inwards
    addBox(brass, [doorX1 + 0.1, 0.98, -D + 0.1], [doorX1 + 0.18, 1.12, -D + 0.16], 0.1);
    addBox(metal, [doorX1 + 0.62, 1.02, -D + 0.1], [doorX1 + 0.74, 1.1, -D + 0.14], 0.12); // the lock plate
    addBox(grime, [doorX0, 0, -D + 0.005], [doorX1, 0.02, -D + 0.4], 0.3); // the worn threshold

    // ---- the east side: the workroom's wall, and the yard door in the store ----
    addBox(plaster, [W, 0, -D], [W + 0.12, H, partZ], plasterTile); // the workroom's east wall
    addBox(plaster, [W, 0, partZ], [W + 0.12, H, 1.6], plasterTile);
    addBox(plaster, [W, 0, 2.4], [W + 0.12, H, backZ], plasterTile);
    addBox(plaster, [W, 2.2, 1.6], [W + 0.12, H, 2.4], plasterTile); // over the yard door
    addBox(metal, [W - 0.04, 0, 1.6], [W + 0.06, 2.2, 1.66], 0.4);
    addBox(metal, [W - 0.04, 0, 2.34], [W + 0.06, 2.2, 2.4], 0.4);

    // ---- the wall between the workroom and the store, with its doorway ----
    const dX0 = -0.85;
    const dX1 = 0.85;
    addBox(plaster, [-W, 0, partZ], [dX0, H, partZ + 0.12], plasterTile);
    addBox(plaster, [dX1, 0, partZ], [W, H, partZ + 0.12], plasterTile);
    addBox(plaster, [dX0, 2.1, partZ], [dX1, H, partZ + 0.12], plasterTile);
    addBox(wood, [dX0 - 0.05, 0, partZ - 0.02], [dX0, 2.1, partZ + 0.14], 0.4);
    addBox(wood, [dX1, 0, partZ - 0.02], [dX1 + 0.05, 2.1, partZ + 0.14], 0.4);

    // ---- the store's far wall, and the window painted shut ----
    const winX0 = -1.0;
    const winX1 = 1.0;
    const winY0 = 1.0;
    const winY1 = 2.0;
    addBox(plaster, [-W, 0, backZ], [winX0, H, backZ + 0.12], plasterTile);
    addBox(plaster, [winX1, 0, backZ], [W, H, backZ + 0.12], plasterTile);
    addBox(plaster, [winX0, winY1, backZ], [winX1, H, backZ + 0.12], plasterTile);
    addBox(plaster, [winX0, 0, backZ], [winX1, winY0, backZ + 0.12], plasterTile);
    addBox(night, [winX0, winY0, backZ + 0.005], [winX1, winY1, backZ + 0.02], 1.4); // the night behind it
    addBox(wood, [winX0, winY0, backZ - 0.02], [winX1, winY0 + 0.05, backZ + 0.06], 0.4);
    addBox(wood, [winX0, winY1 - 0.05, backZ - 0.02], [winX1, winY1, backZ + 0.06], 0.4);
    addBox(wood, [winX0, winY0, backZ - 0.02], [winX0 + 0.05, winY1, backZ + 0.06], 0.4);
    addBox(wood, [winX1 - 0.05, winY0, backZ - 0.02], [winX1, winY1, backZ + 0.06], 0.4);
    addBox(wood, [0.0, winY0, backZ - 0.02], [0.06, winY1, backZ + 0.06], 0.3); // the meeting stile
    addBox(paint, [winX0 - 0.04, winY0 - 0.04, backZ + 0.06], [winX1 + 0.04, winY0, backZ + 0.08], 0.6);
    addBox(paint, [winX0 - 0.04, winY1, backZ + 0.06], [winX1 + 0.04, winY1 + 0.04, backZ + 0.08], 0.6);

    // ---- the yard: its walls, the gate, and the chain on it ----
    addBox(plaster, [W, 0, partZ], [yardX + 0.12, 2.6, partZ + 0.12], plasterTile); // the yard's north wall
    addBox(plaster, [yardX, 0, partZ], [yardX + 0.12, 2.6, backZ], plasterTile); // its far wall
    addBox(metal, [yardX - 0.1, 0, 1.9], [yardX, 2.2, 2.0], 0.4); // the gate post
    addBox(metal, [yardX - 0.1, 0, 2.5], [yardX, 2.2, 2.6], 0.4); // the gate post
    addBox(metal, [yardX - 0.06, 1.0, 1.95], [yardX - 0.02, 1.08, 2.55], 0.2); // the chain, across the gate
    addBox(grime, [W, 0, partZ], [yardX, 0.01, backZ], 0.8); // gravel

    // ---- the workroom: the bench saw, the tool board, the desk, the store's shelves ----
    addBox(wood, [-0.9, 0, -1.1], [0.5, 0.85, -0.1], 0.55); // the bench
    addBox(metal, [-0.55, 0.85, -0.85], [0.1, 0.95, -0.35], 0.2); // the saw's table
    addBox(metal, [0.1, 0.85, -0.75], [0.34, 1.25, -0.45], 0.15); // its arm
    addCylinder(metal, -0.2, -0.6, 0.95, 1.0, 0.16, 14, 0.2); // the blade guard
    addBox(grime, [-0.9, 0.85, -1.1], [0.5, 0.87, -0.1], 0.4); // the sawdust on it
    addBox(wood, [-W, 1.0, -1.5], [-W + 0.06, 2.0, -0.2], 0.5); // the tool board
    for (let i = 0; i < 6; i++) {
        addBox(metal, [-W + 0.06, 1.1 + (i % 3) * 0.28, -1.4 + Math.floor(i / 3) * 0.7], [-W + 0.1, 1.2 + (i % 3) * 0.28, -1.3 + Math.floor(i / 3) * 0.7], 0.1);
    }
    addBox(metal, [-1.6, 0.02, -0.75], [-1.35, 0.08, -0.55], 0.15); // the wrench, on the floor
    addBox(wood, [1.5, 0, -1.6], [W, 0.82, -0.7], 0.6); // the desk
    addBox(paper, [1.6, 0.82, -1.5], [2.1, 0.84, -1.1], 0.3); // the day's papers
    addBox(metal, [2.2, 0.82, -1.0], [2.35, 0.95, -0.85], 0.12); // the cup
    addBox(wood, [1.4, 0.42, -0.3], [1.85, 0.46, 0.2], 0.3); // the stool
    for (const [lx, lz] of [[1.44, -0.26], [1.79, -0.26], [1.44, 0.14], [1.79, 0.14]] as number[][]) {
        addBox(wood, [lx, 0, lz], [lx + 0.04, 0.42, lz + 0.04], 0.2);
    }
    // the store: shelving along its west side, and the finished work on it
    addBox(wood, [-W, 0, 1.1], [-W + 0.5, 1.9, 2.6], 0.6);
    for (let i = 0; i < 3; i++) {
        addBox(wood, [-W + 0.06, 0.6 + i * 0.55, 1.2], [-W + 0.46, 0.65 + i * 0.55, 2.5], 0.4);
        addBox(paper, [-W + 0.1, 0.65 + i * 0.55, 1.3], [-W + 0.4, 0.95 + i * 0.55, 1.9], 0.3);
    }
    // the store's floor, painted over in the middle of it
    addBox(paint, [-0.9, 0.0, 1.4], [0.9, 0.012, 2.3], 0.9);

    // ---- the pickup, standing in the yard with its nose to the gate ----
    const truck = emptyGeom();
    addBox(truck, [-0.95, 0.35, -0.85], [0.95, 1.05, 0.85], 0.6); // the bed
    addBox(truck, [-0.9, 1.05, -0.8], [0.9, 1.15, 0.8], 0.5); // its sides
    addBox(truck, [-0.9, 0.2, 0.85], [0.9, 1.45, 1.75], 0.5); // the cab
    addBox(glass, [-0.8, 1.0, 1.7], [0.8, 1.4, 1.78], 0.4); // its back glass
    const wheel = emptyGeom();
    addCylinder(wheel, 0, 0, -0.12, 0.12, 0.34, 14, 0.2);
    // the broken lens, lying on the gravel by the gate
    addBox(glass, [-0.14, 0.01, -0.1], [0.14, 0.06, 0.1], 0.2);
    addBox(metal, [-0.16, 0.0, -0.12], [0.16, 0.02, 0.12], 0.2);

    // ---- the body, on the store floor, face down ----
    const bodyGeom = emptyGeom();
    addBox(bodyGeom, [-0.24, 0, -0.62], [0.24, 0.22, 0.62], 0.5);
    const headGeom = emptyGeom();
    addSphere(headGeom, [0, 0, 0], 0.14, 12);
    const armGeom = emptyGeom();
    addBox(armGeom, [-0.06, 0, -0.3], [0.06, 0.1, 0.3], 0.3);

    // the inspection mirror on its stand, by the bench: the one glass in the workshop
    const mirrorGeom = emptyGeom();
    addQuad(
        mirrorGeom,
        [[-0.24, -0.3, 0], [0.24, -0.3, 0], [0.24, 0.3, 0], [-0.24, 0.3, 0]],
        [0, 0, -1],
        [[0, 0], [1, 0], [1, 1], [0, 1]],
    );
    addBox(metal, [0.86, 0.85, -0.62], [0.94, 1.1, -0.5], 0.12); // its post
    addBox(metal, [0.7, 0.82, -0.72], [1.1, 0.86, -0.4], 0.15); // its foot

    return {
        parts: [
            { geom: plaster, tex: 'plaster', tint: [1.18, 1.16, 1.12] },
            { geom: floor, tex: 'floor', tint: [1.1, 1.08, 1.02] },
            { geom: wood, tex: 'wood', tint: [1.1, 1.05, 0.98], shine: 0.12 },
            { geom: brass, tex: 'brass', tint: [1, 1, 1], shine: 0.8 },
            { geom: fabric, tex: 'fabric', tint: [1.05, 1.03, 1.0] },
            { geom: metal, tex: 'metal', tint: [1, 1, 1], shine: 0.45 },
            { geom: paper, tex: 'paper', tint: [1.12, 1.1, 1.05] },
            { geom: night, tex: 'night', tint: [1, 1, 1] },
            { geom: grime, tex: 'grime', tint: [1.05, 1.02, 0.98] },
            { geom: glass, tex: 'metal', tint: [0.72, 0.75, 0.8], shine: 0.6 },
            { geom: paint, tex: 'plaster', tint: [1.34, 1.31, 1.24], shine: 0.1 },
        ],
        props: [
            // the pickup, standing where it was left
            { part: { geom: truck, tex: 'metal', tint: [0.62, 0.6, 0.56], shine: 0.3 }, at: [3.3, 0, 2.15] },
            { part: { geom: wheel, tex: 'metal', tint: [0.3, 0.29, 0.28] }, at: [2.55, 0.34, 1.45] },
            { part: { geom: wheel, tex: 'metal', tint: [0.3, 0.29, 0.28] }, at: [2.55, 0.34, 2.85] },
            { part: { geom: wheel, tex: 'metal', tint: [0.3, 0.29, 0.28] }, at: [3.95, 0.34, 1.45] },
            { part: { geom: wheel, tex: 'metal', tint: [0.3, 0.29, 0.28] }, at: [3.95, 0.34, 2.85] },
            // the broken lens on the gravel
            { part: { geom: glass, tex: 'metal', tint: [0.8, 0.82, 0.86], shine: 0.6 }, at: [1.84, 0.02, 2.28] },
            { part: { geom: metal, tex: 'metal', tint: [0.9, 0.3, 0.24] }, at: [1.84, 0.005, 2.28] },
            // سيد on the floor of the store
            { part: { geom: bodyGeom, tex: 'plaster', tint: [0.24, 0.23, 0.22] }, at: [-0.05, 0.02, 2.05] },
            { part: { geom: headGeom, tex: 'plaster', tint: [0.6, 0.5, 0.43] }, at: [-0.05, 0.24, 1.48] },
            { part: { geom: armGeom, tex: 'plaster', tint: [0.6, 0.5, 0.43] }, at: [-0.35, 0.02, 1.7] },
            // the yard light over the gate, dark until the workshop has given up what it kept
            {
                part: { geom: (() => { const g = emptyGeom(); addSphere(g, [0, 0, 0], 0.08, 12); return g; })(), tex: 'brass', tint: [2.0, 1.85, 1.45], shine: 0.1 },
                at: [3.4, 2.45, 2.2],
                shownFrom: 6,
            },
        ],
        hots: [
            { id: 'door', center: [-1.45, 1.1, -D + 0.06], half: [0.45, 1.1, 0.06], eye: [-1.4, 1.45, -1.1], look: [-1.45, 1.1, -D + 0.06] },
            { id: 'bench', center: [-0.2, 0.9, -0.6], half: [0.7, 0.12, 0.5], eye: [-0.2, 1.5, 0.35], look: [-0.2, 0.9, -0.6] },
            { id: 'tools', center: [-W + 0.08, 1.5, -0.85], half: [0.1, 0.6, 0.65], eye: [-1.5, 1.5, -0.85], look: [-W + 0.08, 1.5, -0.85] },
            { id: 'desk', center: [2.05, 0.9, -1.15], half: [0.55, 0.3, 0.5], eye: [1.15, 1.45, -1.05], look: [2.05, 0.9, -1.15] },
            { id: 'wrench', center: [-1.47, 0.06, -0.65], half: [0.18, 0.06, 0.16], eye: [-1.45, 1.3, 0.05], look: [-1.47, 0.06, -0.65] },
            { id: 'floor', center: [0, 0.02, 1.85], half: [0.85, 0.04, 0.45], eye: [0.2, 1.45, 1.05], look: [0.1, 0.02, 1.95] },
            { id: 'window', center: [0, 1.5, backZ + 0.02], half: [1.0, 0.5, 0.05], eye: [1.85, 1.5, 1.35], look: [0, 1.5, backZ + 0.02] },
            { id: 'body', center: [-0.05, 0.14, 2.05], half: [0.3, 0.16, 0.6], eye: [0.2, 1.35, 1.05], look: [-0.05, 0.1, 2.05] },
            { id: 'mirror', center: [0.9, 1.0, -0.56], half: [0.26, 0.32, 0.06], eye: [0.9, 1.45, 0.2], look: [0.9, 1.0, -0.56] },
            { id: 'yard', center: [3.92, 1.25, 2.21], half: [0.08, 0.75, 0.34], eye: [2.75, 1.45, 2.0], look: [3.3, 1.2, 2.2] },
            { id: 'truck', center: [3.3, 0.9, 2.15], half: [0.95, 0.5, 0.85], eye: [2.75, 1.45, 2.0], look: [3.3, 0.9, 2.15] },
            { id: 'lens', center: [1.84, 0.04, 2.28], half: [0.16, 0.06, 0.14], eye: [1.1, 1.42, 1.72], look: [1.84, 0.04, 2.28] },
            // the two that are not part of the twelve
            // the two papers lie on the same desk and their boxes used to sit inside each other,
            // so a tap could not tell them apart: one at the near corner, one at the far corner
            { id: 'ledger', center: [1.72, 0.86, -1.35], half: [0.2, 0.05, 0.15], eye: [1.15, 1.4, -1.25], look: [1.72, 0.86, -1.35] },
            { id: 'insurance', center: [2.36, 0.84, -0.95], half: [0.17, 0.05, 0.13], eye: [1.2, 1.4, -0.85], look: [2.36, 0.84, -0.95] },
        ],
        blockers: [
            { center: [-W, 1.5, 0], half: [0.12, 1.5, backZ] }, // the west wall
            { center: [0, 1.5, partZ], half: [W, 1.5, 0.06] }, // the store wall
            { center: [0, 1.5, backZ], half: [W, 1.5, 0.06] }, // the store's far wall
            { center: [W, 1.5, -0.7], half: [0.06, 1.5, 1.5] }, // the workroom's east wall
        ],
        solids: [{ min: [doorX1, 0.02, -D + 0.04], max: [doorX1 + 0.9, 2.2, -D + 0.1] }], // the leaf standing open
        decals: [
            { pos: [-W + 0.07, 1.35, -1.85], rotY: Math.PI / 2, w: 0.9, h: 0.34 },
            { pos: [0.6, 1.3, partZ - 0.07], rotY: Math.PI, w: 0.9, h: 0.34 },
            { pos: [W - 0.07, 1.35, 0.1], rotY: -Math.PI / 2, w: 0.9, h: 0.34 },
            // the rest of the workroom's walls, so every word the case writes has somewhere
            // to be written: one slot for the name and one for each word
            { pos: [-W + 0.07, 1.3, -0.6], rotY: Math.PI / 2, w: 0.9, h: 0.34 },
            { pos: [1.6, 1.3, -D + 0.07], rotY: 0, w: 0.9, h: 0.34 },
            { pos: [-2.2, 1.55, -D + 0.07], rotY: 0, w: 0.9, h: 0.34 },
            { pos: [1.0, 1.3, backZ - 0.07], rotY: Math.PI, w: 0.9, h: 0.34 },
        ],
        mirror: { geom: mirrorGeom, plane: [0.9, 1.0, -0.58], normal: [0, 0, -1], glass: [1.1, 0.4] },
        walk: {
            bounds: { x0: -2.4, z0: -2.0, x1: 3.8, z1: 2.6 },
            obstacles: [
                { x0: -0.9, z0: -1.1, x1: 0.5, z1: -0.1 }, // the bench
                { x0: 1.5, z0: -1.6, x1: W, z1: -0.7 }, // the desk
                { x0: 1.4, z0: -0.3, x1: 1.85, z1: 0.2 }, // the stool
                { x0: -W, z0: 1.1, x1: -2.35, z1: 2.6 }, // the store shelves
                { x0: -W, z0: partZ - 0.06, x1: dX0, z1: partZ + 0.14 }, // the store wall, west side
                { x0: dX1, z0: partZ - 0.06, x1: W, z1: partZ + 0.14 }, // the store wall, east side
                { x0: -0.55, z0: 1.3, x1: 0.45, z1: 2.6, clear: 0.1 }, // سيد on the floor
                { x0: W, z0: -D, x1: yardX, z1: partZ }, // the workroom's east wall, outside it
                { x0: W, z0: partZ, x1: yardX, z1: 1.6 }, // the yard's north side
                { x0: 2.95, z0: 1.2, x1: yardX, z1: 2.9, clear: 0.1 }, // the pickup in the yard
            ],
        },
        // she comes in off the street and faces down the workshop
        spawn: { at: [-1.45, -1.85], yaw: Math.PI, pitch: -0.04 },
        contacts: [
            { pos: [-0.2, 0, -0.6], w: 1.5, d: 1.1 }, // the bench
            { pos: [2.05, 0, -1.15], w: 1.2, d: 1.0 }, // the desk
            { pos: [3.3, 0, 2.15], w: 2.0, d: 1.9 }, // the pickup
            { pos: [-0.05, 0, 2.05], w: 0.8, d: 1.4 }, // سيد
            { pos: [-W + 0.25, 0, 1.85], w: 0.7, d: 1.5 }, // the shelves
        ],
        lamp: { pos: [-0.2, 2.85, -0.6], dir: [0.1, -1, 0.12] },
        // the yard light over the gate: off until the workshop has given up what it kept
        safelight: { pos: [3.4, 2.4, 2.2], color: [1.15, 1.05, 0.85], range: 7.5 },
        // and the same light lying in the yard door, so the store knows it is on
        spill: { pos: [W - 0.3, 0.5, 2.0], color: [1.1, 1.0, 0.8], range: 2.4 },
        fill: { pos: [0.2, 1.7, -0.4], color: [1.02, 0.88, 0.68], range: 5.2 },
    };
}
