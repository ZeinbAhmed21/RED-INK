import { addBox, addCylinder, addQuad, addSphere, emptyGeom } from '../../engine/gl';
import type { Room } from '../../engine/room';

const woodTile = 0.5;
const plasterTile = 1.4;

/** A flat on the second floor of an old building: one room she lives in, and the bathroom behind
 *  a thin wall. No lift, one stair, and a window over the neighbour's ceiling. */
export function buildRoom(): Room {
    const plaster = emptyGeom();
    const floor = emptyGeom();
    const tile = emptyGeom();
    const wood = emptyGeom();
    const brass = emptyGeom();
    const fabric = emptyGeom();
    const metal = emptyGeom();
    const paper = emptyGeom();
    const night = emptyGeom();
    const glass = emptyGeom();

    const W = 2.4; // half width x
    const D = 3.0; // half depth z
    const H = 2.85;

    // ---- shell ----
    addBox(floor, [-W, -0.06, -D], [W, 0, D], 1.1);
    addBox(plaster, [-W, H, -D], [W, H + 0.1, D], plasterTile);
    addBox(plaster, [-W - 0.12, 0, -D], [-W, H, D], plasterTile); // west
    addBox(plaster, [W, 0, -D], [W + 0.12, H, D], plasterTile); // east
    addBox(plaster, [-W, 0, D], [W, H, D + 0.12], plasterTile); // the bathroom's far wall

    // ---- the stair wall (north, z = -D): the flat door, the notice beside it, the window ----
    const doorX0 = -1.95;
    const doorX1 = -1.05;
    const winX0 = -0.15;
    const winX1 = 1.65;
    const winY0 = 0.95;
    const winY1 = 2.1;
    addBox(plaster, [-W - 0.12, 0, -D - 0.12], [doorX0, H, -D], plasterTile);
    addBox(plaster, [doorX1, 0, -D - 0.12], [winX0, H, -D], plasterTile);
    addBox(plaster, [winX1, 0, -D - 0.12], [W + 0.12, H, -D], plasterTile);
    addBox(plaster, [doorX0, 2.1, -D - 0.12], [doorX1, H, -D], plasterTile);
    addBox(plaster, [winX0, winY1, -D - 0.12], [winX1, H, -D], plasterTile);
    addBox(plaster, [winX0, 0, -D - 0.12], [winX1, winY0, -D], plasterTile);

    // the flat door, standing open inwards, with its lock and its brass plate
    addBox(wood, [doorX1 - 0.02, 0, -D + 0.02], [doorX1 + 0.04, 2.12, -D + 0.1], woodTile);
    addBox(wood, [doorX1 + 0.04, 0.02, -D + 0.02], [doorX1 + 0.92, 2.06, -D + 0.08], 0.6);
    addBox(brass, [doorX1 + 0.08, 0.96, -D + 0.08], [doorX1 + 0.16, 1.1, -D + 0.13], 0.1);
    addBox(brass, [doorX1 + 0.6, 1.0, -D + 0.08], [doorX1 + 0.72, 1.08, -D + 0.12], 0.12);
    // the notice the whole building read, taped to the wall beside the door
    addBox(paper, [-W + 0.12, 1.16, -D + 0.005], [-W + 0.62, 1.62, -D + 0.02], 0.4);
    addBox(metal, [-W + 0.36, 1.6, -D + 0.02], [-W + 0.4, 1.66, -D + 0.03], 0.1);

    // the window over the street, and the curtain pulled half across it
    addBox(night, [winX0, winY0, -D + 0.005], [winX1, winY1, -D + 0.02], 1.4);
    addBox(wood, [winX0 - 0.08, winY0 - 0.08, -D], [winX0, winY1 + 0.08, -D + 0.08], 0.4);
    addBox(wood, [winX1, winY0 - 0.08, -D], [winX1 + 0.08, winY1 + 0.08, -D + 0.08], 0.4);
    addBox(wood, [winX0, winY1, -D], [winX1, winY1 + 0.08, -D + 0.08], 0.4);
    addBox(wood, [winX0, winY0 - 0.08, -D], [winX1, winY0, -D + 0.08], 0.4);
    addBox(wood, [winX0 - 0.1, winY0 - 0.18, -D], [winX1 + 0.1, winY0 - 0.06, -D + 0.3], 0.5); // the sill
    addBox(fabric, [winX0 - 0.1, winY1 + 0.08, -D + 0.08], [winX0 + 0.86, 0.2, -D + 0.14], 0.35);

    // ---- the wall between the room and the bathroom, with the bathroom door in it ----
    const partZ = 0.95;
    const bdX0 = 0.0;
    const bdX1 = 0.85;
    addBox(plaster, [-W, 0, partZ], [bdX0, H, partZ + 0.12], plasterTile);
    addBox(plaster, [bdX1, 0, partZ], [W, H, partZ + 0.12], plasterTile);
    addBox(plaster, [bdX0, 2.1, partZ], [bdX1, H, partZ + 0.12], plasterTile);
    addBox(wood, [bdX0 - 0.06, 0, partZ - 0.02], [bdX0, 2.1, partZ + 0.14], 0.4);
    addBox(wood, [bdX1, 0, partZ - 0.02], [bdX1 + 0.06, 2.1, partZ + 0.14], 0.4);
    addBox(wood, [bdX0, 2.04, partZ - 0.02], [bdX1, 2.1, partZ + 0.14], 0.4);
    // the door leaf, open into the bathroom, and the key plate on the room's side
    addBox(wood, [bdX0 + 0.02, 0.02, partZ + 0.14], [bdX0 + 0.06, 2.0, partZ + 0.92], 0.55);
    addBox(brass, [bdX0 - 0.02, 1.02, partZ - 0.03], [bdX0 + 0.04, 1.14, partZ + 0.02], 0.12);
    addBox(metal, [bdX0 - 0.01, 1.02, partZ - 0.06], [bdX0 + 0.03, 1.06, partZ - 0.03], 0.1);
    // the mat on the room's floor in front of it, dry
    addBox(fabric, [bdX0 - 0.1, 0.0, partZ - 0.5], [bdX1 + 0.1, 0.02, partZ - 0.06], 0.35);

    // ---- the room: the table with her papers, the shelf of tapes, the photograph, the telephone ----
    addBox(wood, [-0.45, 0.72, -1.55], [0.95, 0.78, -0.45], woodTile); // the top
    for (const [lx, lz] of [[-0.4, -1.5], [0.85, -1.5], [-0.4, -0.55], [0.85, -0.55]] as number[][]) {
        addBox(wood, [lx, 0, lz], [lx + 0.06, 0.72, lz + 0.06], 0.25);
    }
    addBox(paper, [-0.3, 0.78, -1.4], [-0.02, 0.785, -1.05], 0.32); // the pension slip
    addBox(paper, [0.1, 0.78, -1.35], [0.4, 0.785, -1.0], 0.32); // her own sheet of sums
    addBox(brass, [0.62, 0.78, -0.8], [0.7, 0.8, -0.72], 0.1); // the key
    addBox(metal, [0.3, 0.78, -0.68], [0.52, 0.8, -0.6], 0.1); // a pen
    // the shelf of tapes on the west wall
    addBox(wood, [-W, 1.2, -1.35], [-W + 0.42, 1.25, -0.55], 0.35);
    addBox(wood, [-W, 0.9, -1.3], [-W + 0.04, 1.2, -1.26], 0.3);
    addBox(wood, [-W, 0.9, -0.6], [-W + 0.04, 1.2, -0.56], 0.3);
    for (let i = 0; i < 5; i++) {
        addBox(metal, [-W + 0.06, 1.25, -1.28 + i * 0.14], [-W + 0.3, 1.32, -1.16 + i * 0.14], 0.12);
    }
    // the photograph of her son, and the envelopes under it
    addBox(wood, [1.12, 1.4, -D + 0.005], [1.5, 1.86, -D + 0.03], 0.35);
    addBox(paper, [1.16, 1.44, -D + 0.03], [1.46, 1.82, -D + 0.035], 0.4);
    addBox(paper, [1.2, 1.28, -D + 0.02], [1.44, 1.4, -D + 0.06], 0.32);
    // the telephone on its bracket, by the door
    addBox(wood, [W - 0.34, 1.2, -1.95], [W - 0.02, 1.24, -1.65], 0.3);
    addBox(metal, [W - 0.28, 1.24, -1.9], [W - 0.08, 1.34, -1.7], 0.12);
    addBox(metal, [W - 0.3, 1.34, -1.92], [W - 0.06, 1.4, -1.86], 0.12);

    // ---- the rest of the room: the bed she sleeps in, the wardrobe, the chair, the rug ----
    // the bed along the east wall, made, with the blanket folded at its foot
    addBox(wood, [1.45, 0, -0.95], [2.35, 0.32, 0.9], 0.6); // the frame
    addBox(fabric, [1.5, 0.32, -0.9], [2.3, 0.46, 0.85], 0.8); // the mattress
    addBox(fabric, [1.5, 0.46, -0.9], [2.3, 0.52, 0.2], 0.7); // the sheet turned back
    addBox(paper, [1.56, 0.46, -0.86], [2.02, 0.56, -0.5], 0.5); // the pillow
    addBox(fabric, [1.5, 0.46, 0.42], [2.3, 0.6, 0.85], 0.6); // the folded blanket
    addBox(wood, [1.45, 0.32, -0.95], [2.35, 0.72, -0.9], 0.4); // its head
    // the wardrobe on the west wall, and one door left a little open
    addBox(wood, [-W, 0, -0.4], [-1.9, 2.1, 0.7], 0.7);
    addBox(wood, [-1.92, 0.04, -0.36], [-1.88, 2.06, 0.14], 0.5);
    addBox(wood, [-1.99, 0.04, 0.2], [-1.95, 2.06, 0.66], 0.5);
    addBox(brass, [-1.94, 1.0, 0.12], [-1.9, 1.12, 0.17], 0.1);
    // the chair at the table, pushed in
    addBox(wood, [-1.05, 0.42, -1.15], [-0.7, 0.47, -0.8], 0.3); // the seat
    for (const [lx, lz] of [[-1.02, -1.12], [-0.73, -1.12], [-1.02, -0.83], [-0.73, -0.83]] as number[][]) {
        addBox(wood, [lx, 0, lz], [lx + 0.04, 0.42, lz + 0.04], 0.2);
    }
    addBox(wood, [-1.05, 0.47, -1.19], [-0.7, 0.95, -1.14], 0.3); // its back
    // the rug under the table
    addBox(fabric, [-1.5, 0, -2.1], [1.3, 0.012, -0.2], 1.2);
    // the other half of the curtain, hanging still, and a coat on its hook by the door
    addBox(fabric, [winX1 - 0.86, 0.2, -D + 0.08], [winX1 + 0.1, winY1 + 0.08, -D + 0.14], 0.35);
    addBox(fabric, [-1.0, 1.15, -D + 0.05], [-0.84, 1.7, -D + 0.16], 0.4);
    addBox(metal, [-0.94, 1.68, -D + 0.06], [-0.9, 1.74, -D + 0.1], 0.1);

    // ---- the bathroom: the shower in the corner, the basin and its mirror, the recorder ----
    addBox(tile, [-W, 0.0, 1.4], [-1.3, 0.02, D], 0.4); // the shower floor
    addBox(metal, [-W + 0.06, 1.9, 2.3], [-W + 0.2, 2.0, 2.5], 0.12); // the shower head's arm
    addCylinder(metal, -W + 0.28, 2.4, 1.86, 1.94, 0.09, 12, 0.2); // the rose
    addBox(metal, [-W + 0.24, 1.1, 2.36], [-W + 0.4, 1.2, 2.44], 0.12); // the tap
    addBox(fabric, [-W + 0.2, 0.0, 2.6], [-1.5, 1.4, 2.62], 0.3); // a hanging towel
    // the basin against the far wall, and the mirror over it
    addBox(tile, [-1.0, 0.74, D - 0.45], [-0.2, 0.82, D], 0.4);
    addBox(tile, [-0.98, 0.6, D - 0.43], [-0.22, 0.74, D - 0.02], 0.35);
    addBox(metal, [-0.68, 0.82, D - 0.28], [-0.52, 0.92, D - 0.16], 0.12); // the tap
    addBox(paper, [-0.96, 0.82, D - 0.42], [-0.8, 0.86, D - 0.3], 0.3); // the soap dish
    const mirrorGeom = emptyGeom();
    addQuad(
        mirrorGeom,
        [[-0.45, -0.4, 0], [0.45, -0.4, 0], [0.45, 0.4, 0], [-0.45, 0.4, 0]],
        [0, 0, -1],
        [[0, 0], [1, 0], [1, 1], [0, 1]],
    );
    // the shelf on the east wall with the cassette recorder on it, and its one speaker
    addBox(wood, [1.5, 1.02, 2.1], [W, 1.06, 2.7], 0.35);
    addBox(metal, [1.62, 1.06, 2.18], [2.06, 1.2, 2.56], 0.12); // the recorder's body
    addBox(metal, [1.66, 1.2, 2.22], [2.0, 1.23, 2.52], 0.1); // its lid and keys
    addBox(glass, [1.7, 1.23, 2.24], [1.94, 1.25, 2.36], 0.3); // the cassette window
    addBox(metal, [1.56, 1.06, 2.6], [1.72, 1.3, 2.66], 0.12); // the speaker
    // the drain in the middle of the bathroom floor, and the tiles around it
    addBox(metal, [0.35, 0.0, 2.1], [0.75, 0.02, 2.5], 0.1);

    // ---- the woman on the floor by the basin ----
    const bodyGeom = emptyGeom();
    addBox(bodyGeom, [-0.24, 0, -0.62], [0.24, 0.2, 0.62], 0.5);
    const headGeom = emptyGeom();
    addSphere(headGeom, [0, 0, 0], 0.14, 12);
    const handGeom = emptyGeom();
    addBox(handGeom, [-0.07, 0, -0.14], [0.07, 0.06, 0.14], 0.3);

    return {
        parts: [
            { geom: plaster, tex: 'plaster', tint: [1.26, 1.22, 1.16] },
            { geom: floor, tex: 'floor', tint: [1.18, 1.14, 1.06] },
            { geom: tile, tex: 'plaster', tint: [1.34, 1.34, 1.3], shine: 0.2 },
            { geom: wood, tex: 'wood', tint: [1.12, 1.08, 1.02], shine: 0.14 },
            { geom: brass, tex: 'brass', tint: [1, 1, 1], shine: 0.8 },
            { geom: fabric, tex: 'fabric', tint: [1.08, 1.06, 1.04] },
            { geom: metal, tex: 'metal', tint: [1, 1, 1], shine: 0.45 },
            { geom: paper, tex: 'paper', tint: [1.15, 1.14, 1.1] },
            { geom: night, tex: 'night', tint: [1, 1, 1] },
            { geom: glass, tex: 'metal', tint: [0.7, 0.72, 0.76], shine: 0.6 },
        ],
        props: [
            // the woman on the floor of the bathroom
            { part: { geom: bodyGeom, tex: 'plaster', tint: [0.2, 0.19, 0.18] }, at: [-0.5, 0.02, 2.35] },
            { part: { geom: headGeom, tex: 'plaster', tint: [0.6, 0.5, 0.43] }, at: [-0.5, 0.18, 1.85] },
            { part: { geom: handGeom, tex: 'plaster', tint: [0.6, 0.5, 0.43] }, at: [-0.72, 0.02, 1.95] },
            // the bulb over the basin, dark until the flat has given up what it was keeping
            {
                part: { geom: (() => { const g = emptyGeom(); addSphere(g, [0, 0, 0], 0.07, 12); return g; })(), tex: 'brass', tint: [2.1, 1.85, 1.3], shine: 0.1 },
                at: [0.2, 2.6, 2.0],
                shownFrom: 6,
            },
        ],
        hots: [
            { id: 'door', center: [doorX1 + 0.46, 1.1, -D + 0.06], half: [0.46, 1.05, 0.06], eye: [doorX1 + 0.3, 1.45, -D + 1.5], look: [doorX1 + 0.46, 1.1, -D + 0.06] },
            { id: 'notice', center: [-W + 0.37, 1.39, -D + 0.02], half: [0.25, 0.23, 0.03], eye: [-1.3, 1.45, -D + 1.2], look: [-W + 0.37, 1.39, -D + 0.02] },
            { id: 'table', center: [0.25, 0.79, -1.0], half: [0.7, 0.08, 0.55], eye: [0.2, 1.45, -0.15], look: [0.25, 0.79, -1.0] },
            { id: 'tapes', center: [-W + 0.2, 1.28, -0.95], half: [0.22, 0.08, 0.4], eye: [-1.2, 1.5, -0.95], look: [-W + 0.2, 1.28, -0.95] },
            { id: 'photo', center: [1.31, 1.63, -D + 0.04], half: [0.19, 0.23, 0.04], eye: [1.25, 1.5, -1.7], look: [1.31, 1.63, -D + 0.04] },
            { id: 'phone', center: [W - 0.18, 1.3, -1.8], half: [0.24, 0.15, 0.24], eye: [1.4, 1.45, -1.4], look: [W - 0.18, 1.3, -1.8] },
            { id: 'window', center: [0.75, 1.5, -D + 0.04], half: [0.9, 0.58, 0.04], eye: [0.7, 1.5, -1.8], look: [0.75, 1.5, -D + 0.04] },
            { id: 'bathdoor', center: [bdX1 / 2, 1.05, partZ + 0.06], half: [0.43, 1.05, 0.07], eye: [0.42, 1.4, -0.55], look: [bdX1 / 2, 1.05, partZ + 0.06] },
            { id: 'shower', center: [-1.87, 1.79, 2.4], half: [0.47, 0.71, 0.4], eye: [-0.9, 1.5, 1.7], look: [-1.87, 1.9, 2.4] },
            { id: 'drain', center: [0.55, 0.03, 2.3], half: [0.24, 0.05, 0.24], eye: [0.55, 1.4, 1.5], look: [0.55, 0.03, 2.3] },
            { id: 'sink', center: [-0.6, 0.8, D - 0.24], half: [0.4, 0.12, 0.24], eye: [-0.6, 1.4, 1.9], look: [-0.6, 0.8, D - 0.24] },
            { id: 'bathmirror', center: [-0.6, 1.55, D - 0.04], half: [0.46, 0.42, 0.05], eye: [-0.6, 1.5, 1.7], look: [-0.6, 1.55, D - 0.04] },
            { id: 'recorder', center: [1.84, 1.15, 2.37], half: [0.3, 0.16, 0.24], eye: [1.0, 1.4, 2.2], look: [1.84, 1.15, 2.37] },
            { id: 'body', center: [-0.5, 0.12, 2.35], half: [0.3, 0.2, 0.6], eye: [-0.5, 1.3, 1.4], look: [-0.5, 0.1, 2.35] },
        ],
        // the flat is two rooms behind one wall, so a tap must not read through it
        blockers: [
            { center: [0, H / 2, -D - 0.06], half: [W + 0.12, H / 2, 0.06] }, // the stair wall
            { center: [0, H / 2, D + 0.06], half: [W + 0.12, H / 2, 0.06] }, // the far wall
            { center: [-W - 0.06, H / 2, 0], half: [0.06, H / 2, D] }, // the west wall
            { center: [W + 0.06, H / 2, 0], half: [0.06, H / 2, D] }, // the east wall
            { center: [(-W + bdX0) / 2, H / 2, partZ + 0.06], half: [(bdX0 + W) / 2, H / 2, 0.06] },
            { center: [(bdX1 + W) / 2, H / 2, partZ + 0.06], half: [(W - bdX1) / 2, H / 2, 0.06] },
        ],
        // slot 0 is the bathroom mirror; the rest are the red ink, at the height of a short woman's hand
        solids: [{ min: [doorX1 + 0.04, 0.02, -D + 0.02], max: [doorX1 + 0.92, 2.06, -D + 0.08] }], // the open leaf
        decals: [
            { pos: [-0.6, 1.55, D - 0.03], rotY: Math.PI, w: 0.86, h: 0.76 },
            { pos: [-W + 0.035, 0.62, -1.0], rotY: Math.PI / 2, w: 0.56, h: 0.14 },
            { pos: [-W + 0.035, 0.6, -2.0], rotY: Math.PI / 2, w: 0.56, h: 0.14 },
            { pos: [W - 0.035, 0.62, -0.6], rotY: -Math.PI / 2, w: 0.56, h: 0.14 },
            { pos: [-1.5, 0.6, partZ - 0.035], rotY: Math.PI, w: 0.56, h: 0.14 },
            { pos: [-W + 0.035, 0.6, 2.2], rotY: Math.PI / 2, w: 0.56, h: 0.14 },
            { pos: [0.9, 0.6, D - 0.035], rotY: Math.PI, w: 0.56, h: 0.14 },
        ],
        mirror: { geom: mirrorGeom, plane: [-0.6, 1.55, D - 0.02], normal: [0, 0, -1], glass: [1.2, 0.42] },
        walk: {
            bounds: { x0: -2.0, z0: -2.7, x1: 2.0, z1: 2.7 },
            obstacles: [
                { x0: -0.45, z0: -1.55, x1: 0.95, z1: -0.45 }, // the table
                { x0: -W, z0: -1.35, x1: -W + 0.42, z1: -0.55 }, // the shelf
                { x0: -W, z0: partZ - 0.06, x1: bdX0, z1: partZ + 0.14 }, // the wall, west side
                { x0: bdX1, z0: partZ - 0.06, x1: W, z1: partZ + 0.14 }, // the wall, east side
                { x0: -W, z0: 2.3, x1: -1.4, z1: D }, // the shower corner
                { x0: -1.0, z0: D - 0.45, x1: -0.2, z1: D }, // the basin
                { x0: 1.5, z0: 2.1, x1: W, z1: 2.7 }, // the shelf and the recorder
                { x0: -0.85, z0: 1.9, x1: -0.15, z1: 2.8, clear: 0.1 }, // the woman on the floor
                { x0: 1.45, z0: -0.95, x1: 2.35, z1: 0.9 }, // the bed
                { x0: -W, z0: -0.4, x1: -1.9, z1: 0.7 }, // the wardrobe
                { x0: -1.05, z0: -1.19, x1: -0.7, z1: -0.8 }, // the chair
            ],
        },
        // she comes in off the stair and faces down the flat
        spawn: { at: [0.35, -2.5], yaw: Math.PI, pitch: -0.04 },
        contacts: [
            { pos: [0.25, 0, -1.0], w: 1.4, d: 1.2 }, // the table
            { pos: [-W + 0.2, 0, -0.95], w: 0.6, d: 0.9 }, // the shelf
            { pos: [-1.8, 0, 2.4], w: 0.8, d: 0.8 }, // the shower
            { pos: [-0.6, 0, D - 0.3], w: 0.9, d: 0.6 }, // the basin
            { pos: [1.84, 0, 2.37], w: 0.7, d: 0.6 }, // the recorder
            { pos: [-0.5, 0, 2.35], w: 1.0, d: 1.2 }, // the woman
            { pos: [1.9, 0, -0.05], w: 1.0, d: 1.9 }, // the bed
            { pos: [-2.15, 0, 0.15], w: 0.6, d: 1.2 }, // the wardrobe
            { pos: [-0.87, 0, -0.99], w: 0.45, d: 0.45 }, // the chair
        ],
        lamp: { pos: [0.2, 2.6, -0.9], dir: [0.16, -1, 0.28] },
        // the bulb over the basin: dark until the flat has given up what it was keeping
        safelight: { pos: [0.2, 2.58, 2.0], color: [1.15, 0.98, 0.72], range: 7.0 },
        // and the same light where it comes out of the bathroom door and lies on the boards
        spill: { pos: [0.42, 0.45, partZ - 0.4], color: [1.2, 1.02, 0.75], range: 2.0 },
        fill: { pos: [0.35, 1.75, -1.15], color: [1.06, 0.86, 0.62], range: 5.0 },
    };
}
