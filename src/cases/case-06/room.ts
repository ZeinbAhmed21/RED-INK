import { addBox, addCylinder, addQuad, addSphere, emptyGeom } from '../../engine/gl';
import type { Room } from '../../engine/room';

const woodTile = 0.5;
const plasterTile = 1.4;

/** The washing room of a small mosque at the edge of the cemetery: the room she washes the dead
 *  in, with its slab and its shelves, and the courtyard behind it with the gate, the bier and the
 *  two graves at the far end. */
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
    const grime = emptyGeom();
    const cement = emptyGeom();

    const W = 2.1; // half width of the room and the courtyard
    const N = -1.8; // the room's north wall, the side of the mosque
    const M = 2.2; // the wall between the room and the courtyard
    const F = 5.6; // the courtyard's far wall, where the graves are
    const H = 3.0; // the room's height
    const CH = 2.5; // the courtyard wall's height

    // ---- the shell ----
    addBox(floor, [-W, -0.06, N], [W, 0, F], 1.1); // the floor runs out into the courtyard
    addBox(plaster, [-W, H, N], [W, H + 0.1, M], plasterTile); // the room's ceiling
    addBox(plaster, [-W - 0.12, 0, N], [-W, H, M], plasterTile); // the room's west wall
    addBox(plaster, [W, 0, N], [W + 0.12, H, M], plasterTile); // the room's east wall
    // the courtyard's own walls, lower, and open to the sky
    addBox(plaster, [-W - 0.12, 0, M], [-W, CH, F], plasterTile); // west
    addBox(plaster, [-W, 0, F], [W, CH, F + 0.12], plasterTile); // the far wall, behind the graves

    // ---- the north wall: the small barred window, high up ----
    const winX0 = -1.7;
    const winX1 = -0.7;
    const winY0 = 1.95;
    const winY1 = 2.55;
    addBox(plaster, [-W - 0.12, 0, N - 0.12], [winX0, H, N], plasterTile);
    addBox(plaster, [winX1, 0, N - 0.12], [W + 0.12, H, N], plasterTile);
    addBox(plaster, [winX0, 0, N - 0.12], [winX1, winY0, N], plasterTile);
    addBox(plaster, [winX0, winY1, N - 0.12], [winX1, H, N], plasterTile);
    addBox(night, [winX0, winY0, N + 0.005], [winX1, winY1, N + 0.02], 1.4); // the dark behind it
    addBox(wood, [winX0 - 0.06, winY0 - 0.06, N - 0.02], [winX0, winY1 + 0.06, N + 0.08], 0.4);
    addBox(wood, [winX1, winY0 - 0.06, N - 0.02], [winX1 + 0.06, winY1 + 0.06, N + 0.08], 0.4);
    addBox(wood, [winX0, winY1, N - 0.02], [winX1, winY1 + 0.06, N + 0.08], 0.4);
    addBox(wood, [winX0, winY0 - 0.06, N - 0.02], [winX1, winY0, N + 0.08], 0.4);
    for (let i = 0; i < 4; i++) {
        const x = winX0 + ((winX1 - winX0) * (i + 0.5)) / 4;
        addBox(metal, [x - 0.012, winY0, N + 0.05], [x + 0.012, winY1, N + 0.08], 0.3);
    }

    // the small mirror on the north wall, where he looked at himself before every washing
    const mirrorGeom = emptyGeom();
    addQuad(
        mirrorGeom,
        [[-0.25, -0.33, 0], [0.25, -0.33, 0], [0.25, 0.33, 0], [-0.25, 0.33, 0]],
        [0, 0, 1],
        [[0, 0], [1, 0], [1, 1], [0, 1]],
    );
    addBox(wood, [1.06, 1.18, N + 0.005], [1.64, 1.24, N + 0.06], 0.3);
    addBox(wood, [1.06, 1.86, N + 0.005], [1.64, 1.92, N + 0.06], 0.3);
    addBox(wood, [1.06, 1.18, N + 0.005], [1.12, 1.92, N + 0.06], 0.3);
    addBox(wood, [1.58, 1.18, N + 0.005], [1.64, 1.92, N + 0.06], 0.3);

    // ---- the wall between the room and the courtyard, with its door ----
    const dX0 = -0.7;
    const dX1 = 0.7;
    addBox(plaster, [-W, 0, M], [dX0, H, M + 0.12], plasterTile);
    addBox(plaster, [dX1, 0, M], [W, H, M + 0.12], plasterTile);
    addBox(plaster, [dX0, 2.1, M], [dX1, H, M + 0.12], plasterTile);
    addBox(wood, [dX0 - 0.06, 0, M - 0.02], [dX0, 2.1, M + 0.14], 0.4);
    addBox(wood, [dX1, 0, M - 0.02], [dX1 + 0.06, 2.1, M + 0.14], 0.4);
    // the leaf, standing open into the room, with its bolt drawn back
    addBox(wood, [dX0, 0.02, M - 0.92], [dX0 + 0.06, 2.06, M - 0.06], 0.55);
    addBox(metal, [dX0 + 0.06, 1.02, M - 0.4], [dX0 + 0.1, 1.08, M - 0.12], 0.12); // the bolt
    addBox(grime, [dX0, 0, M - 0.02], [dX1, 0.02, M + 0.06], 0.3); // the worn threshold
    addBox(grime, [-0.3, 0.02, M - 0.34], [0.4, 0.035, M + 0.02], 0.4); // the sand dragged in

    // ---- the tiled band along the room's walls ----
    addBox(tile, [-W, 0, N], [W, 1.15, N + 0.03], 0.4);
    addBox(tile, [-W, 0, N], [-W + 0.03, 1.15, M], 0.4);
    addBox(tile, [W - 0.03, 0, N], [W, 1.15, M], 0.4);
    addBox(tile, [-W, 0, M - 0.03], [dX0, 1.15, M], 0.4);
    addBox(tile, [dX1, 0, M - 0.03], [W, 1.15, M], 0.4);

    // ---- the washing slab, in the middle of the room ----
    addBox(cement, [-0.35, 0, -0.75], [0.55, 0.72, 1.05], 0.6); // its body
    addBox(tile, [-0.4, 0.72, -0.8], [0.6, 0.78, 1.1], 0.4); // the top
    addBox(tile, [-0.4, 0.78, -0.8], [0.6, 0.9, -0.7], 0.3); // the raised head
    addBox(tile, [-0.4, 0.78, -0.8], [-0.34, 0.86, 1.1], 0.3); // its long edges
    addBox(tile, [0.54, 0.78, -0.8], [0.6, 0.86, 1.1], 0.3);
    addBox(tile, [-0.4, 0.78, 1.04], [0.6, 0.84, 1.1], 0.3); // the foot
    addBox(metal, [0.02, 0.775, 0.94], [0.18, 0.79, 1.02], 0.1); // the drain
    // the tap at the head, the spout over the slab, and the hose on the floor
    addCylinder(metal, 0.1, -0.88, 0.78, 1.24, 0.03, 10, 0.2);
    addBox(metal, [0.04, 1.16, -0.9], [0.16, 1.24, -0.66], 0.2);
    addBox(brass, [0.0, 1.24, -0.92], [0.2, 1.3, -0.86], 0.15);
    addBox(metal, [0.14, 0, -0.96], [0.2, 0.05, -0.2], 0.3); // the hose, coiled on the floor
    addBox(metal, [0.2, 0, -0.26], [0.62, 0.05, -0.2], 0.3);
    addBox(metal, [0.56, 0, -0.5], [0.62, 0.05, -0.2], 0.3);

    // ---- the shelf of shrouds, on the west wall, standing a little off it ----
    for (const y of [0.52, 1.02, 1.52]) {
        addBox(wood, [-W + 0.12, y, -1.3], [-W + 0.45, y + 0.05, 0.5], 0.35);
    }
    addBox(wood, [-W + 0.12, 0, -1.3], [-W + 0.17, 1.9, -1.25], 0.3);
    addBox(wood, [-W + 0.12, 0, 0.45], [-W + 0.17, 1.9, 0.5], 0.3);
    // the folded shrouds, in their three pieces, and the two places that are empty now
    for (const [z, y] of [
        [-1.05, 1.07],
        [-0.75, 1.07],
        [-0.2, 1.07],
        [-1.05, 1.57],
    ] as number[][]) {
        addBox(fabric, [-W + 0.16, y, z - 0.13], [-W + 0.42, y + 0.16, z + 0.13], 0.25);
    }
    addBox(fabric, [-W + 0.16, 1.57, 0.05], [-W + 0.42, 1.73, 0.3], 0.25);
    // the tin of cords on the top plank, and the one shroud that fell behind the shelf
    addBox(metal, [-W + 0.16, 1.57, -0.42], [-W + 0.42, 1.66, -0.14], 0.2);
    addBox(fabric, [-W + 0.01, 0.01, -0.95], [-W + 0.12, 0.09, -0.4], 0.25);

    // ---- the table with the washing book, on the east side ----
    addBox(wood, [1.3, 0.74, -1.35], [1.95, 0.79, -0.75], 0.4);
    for (const [lx, lz] of [[1.34, -1.31], [1.9, -1.31], [1.34, -0.79], [1.9, -0.79]] as number[][]) {
        addBox(wood, [lx, 0, lz], [lx + 0.05, 0.74, lz + 0.05], 0.25);
    }
    addBox(paper, [1.5, 0.79, -1.26], [1.86, 0.83, -0.94], 0.3); // the book
    addBox(brass, [1.62, 0.83, -0.9], [1.74, 0.84, -0.88], 0.1); // the pen in its spine

    // ---- the bench inside the room, with the clothes he took off ----
    addBox(wood, [1.55, 0.42, -0.1], [W, 0.47, 0.9], 0.4);
    addBox(wood, [1.55, 0, -0.1], [1.6, 0.42, 0.9], 0.3);
    addBox(wood, [W - 0.05, 0, -0.1], [W, 0.42, 0.9], 0.3);
    addBox(fabric, [1.62, 0.47, 0.15], [1.98, 0.56, 0.72], 0.35); // the folded galabeya

    // ---- the coat on its nail, by the door ----
    addBox(fabric, [1.08, 0.86, M - 0.14], [1.46, 1.78, M - 0.02], 0.45);
    addBox(metal, [1.24, 1.76, M - 0.1], [1.3, 1.8, M - 0.04], 0.1);

    // ---- his sandals, the bucket and the mop, by the door ----
    addBox(grime, [-0.42, 0, 1.84], [-0.26, 0.06, 1.98], 0.2);
    addBox(grime, [-0.2, 0, 1.86], [-0.04, 0.06, 2.0], 0.2);
    addCylinder(metal, -1.15, 1.88, 0, 0.34, 0.16, 12, 0.2);
    addCylinder(wood, -0.95, 1.86, 0, 1.15, 0.02, 8, 0.2);
    addBox(fabric, [-1.04, 0, 1.78], [-0.86, 0.14, 1.94], 0.25);

    // ---- the courtyard: the bench, the notices, the gate ----
    addBox(grime, [-W, 0.0, M], [W, 0.015, F], 1.6); // the sand of the courtyard
    addBox(wood, [-W, 0.42, 2.5], [-W + 0.45, 0.47, 3.6], 0.4); // the bench they sit on
    addBox(wood, [-W, 0, 2.5], [-W + 0.05, 0.42, 3.6], 0.3);
    addBox(wood, [-W + 0.4, 0, 2.5], [-W + 0.45, 0.42, 3.6], 0.3);
    // the two funeral notices, one pasted over the other
    addBox(paper, [W - 0.03, 1.2, 3.58], [W - 0.02, 1.8, 4.22], 0.4);
    addBox(paper, [W - 0.045, 1.26, 3.66], [W - 0.035, 1.74, 4.14], 0.4);
    // the gate in the east wall, and the chain across it
    addBox(plaster, [W, 0, M], [W + 0.12, CH, 4.9], plasterTile);
    addBox(plaster, [W, 0, 5.5], [W + 0.12, CH, F], plasterTile);
    addBox(plaster, [W, 2.2, 4.9], [W + 0.12, CH, 5.5], plasterTile);
    addBox(metal, [W - 0.08, 0, 4.88], [W, 2.2, 4.94], 0.4); // the gate post
    addBox(metal, [W - 0.08, 0, 5.46], [W, 2.2, 5.52], 0.4);
    addBox(metal, [W - 0.06, 1.0, 4.94], [W - 0.02, 1.08, 5.46], 0.2); // the chain
    addBox(metal, [W - 0.08, 0.98, 5.16], [W - 0.01, 1.1, 5.24], 0.12); // its lock

    // ---- the two graves at the far end ----
    const kerb = (x0: number, x1: number) => {
        addBox(cement, [x0, 0, 4.4], [x1, 0.16, 4.5], 0.4);
        addBox(cement, [x0, 0, 5.4], [x1, 0.16, 5.5], 0.4);
        addBox(cement, [x0, 0, 4.4], [x0 + 0.1, 0.16, 5.5], 0.4);
        addBox(cement, [x1 - 0.1, 0, 4.4], [x1, 0.16, 5.5], 0.4);
        addBox(grime, [x0 + 0.1, 0.02, 4.5], [x1 - 0.1, 0.14, 5.4], 0.5);
    };
    kerb(-1.9, -1.0); // 41, his mother's, and the one they opened tonight
    kerb(-0.2, 0.7); // the one beside it, closed for years
    // 41's headstone, the name on it twenty-eight years old, and the niche sealed with wet mud
    addBox(paper, [-1.6, 0.16, 5.38], [-1.3, 0.62, 5.44], 0.3);
    addBox(tile, [-1.75, 0.14, 5.16], [-1.15, 0.22, 5.36], 0.25); // the fresh seal over the niche
    addBox(paper, [0.0, 0.16, 5.38], [0.3, 0.58, 5.44], 0.3); // the other grave's plate

    // ---- the bier, standing on its side by the gate ----
    const bier = emptyGeom();
    addBox(bier, [-0.4, 0, -0.12], [0.4, 0.08, 0.12], 0.4); // the board the body lies on
    addBox(bier, [-0.4, 0.08, -0.1], [-0.34, 0.3, 0.1], 0.3); // its rails
    addBox(bier, [0.34, 0.08, -0.1], [0.4, 0.3, 0.1], 0.3);
    addBox(bier, [-0.4, 0.24, -0.1], [0.4, 0.3, 0.1], 0.3);
    const wheel = emptyGeom();
    addCylinder(wheel, 0, 0, -0.05, 0.05, 0.14, 12, 0.2);
    // the spade, leaning on the wall between the two graves
    addCylinder(wood, -1.45, 4.15, 0, 1.35, 0.028, 8, 0.2);
    addBox(metal, [-1.56, 0, 4.06], [-1.34, 0.24, 4.24], 0.2);

    // ---- the man on the floor, by the slab ----
    const bodyGeom = emptyGeom();
    addBox(bodyGeom, [-0.22, 0, -0.6], [0.22, 0.2, 0.6], 0.5);
    const headGeom = emptyGeom();
    addSphere(headGeom, [0, 0, 0], 0.14, 12);
    const armGeom = emptyGeom();
    addBox(armGeom, [-0.18, 0, -0.1], [0.18, 0.07, 0.1], 0.3);

    return {
        parts: [
            { geom: plaster, tex: 'plaster', tint: [1.16, 1.15, 1.11] },
            { geom: floor, tex: 'floor', tint: [1.06, 1.04, 0.99] },
            { geom: tile, tex: 'plaster', tint: [1.3, 1.32, 1.3], shine: 0.22 },
            { geom: cement, tex: 'grime', tint: [1.02, 1.0, 0.96] },
            { geom: wood, tex: 'wood', tint: [1.08, 1.04, 0.97], shine: 0.12 },
            { geom: brass, tex: 'brass', tint: [1, 1, 1], shine: 0.8 },
            { geom: fabric, tex: 'fabric', tint: [1.1, 1.09, 1.06] },
            { geom: metal, tex: 'metal', tint: [1, 1, 1], shine: 0.45 },
            { geom: paper, tex: 'paper', tint: [1.14, 1.13, 1.09] },
            { geom: night, tex: 'night', tint: [1, 1, 1] },
            { geom: grime, tex: 'grime', tint: [1.08, 1.03, 0.95] },
        ],
        props: [
            // the man on the floor, laid out with his hands on his chest
            { part: { geom: bodyGeom, tex: 'fabric', tint: [0.32, 0.31, 0.3] }, at: [1.15, 0.02, 1.35] },
            { part: { geom: headGeom, tex: 'plaster', tint: [0.58, 0.49, 0.42] }, at: [1.15, 0.22, 0.8] },
            { part: { geom: armGeom, tex: 'fabric', tint: [0.36, 0.35, 0.34] }, at: [1.15, 0.21, 1.25] },
            // the bier, where it was left, and the stain on its board
            { part: { geom: bier, tex: 'wood', tint: [0.92, 0.86, 0.76], shine: 0.1 }, at: [1.35, 0.06, 4.6] },
            { part: { geom: wheel, tex: 'metal', tint: [0.3, 0.29, 0.28] }, at: [1.02, 0.14, 4.6] },
            { part: { geom: wheel, tex: 'metal', tint: [0.3, 0.29, 0.28] }, at: [1.68, 0.14, 4.6] },
            { part: { geom: (() => { const g = emptyGeom(); addBox(g, [-0.3, 0, -0.09], [0.12, 0.006, 0.09], 0.2); return g; })(), tex: 'grime', tint: [0.34, 0.3, 0.27] }, at: [1.3, 0.142, 4.6] },
            { part: { geom: (() => { const g = emptyGeom(); addBox(g, [-0.05, 0, -0.03], [0.05, 0.01, 0.03], 0.1); return g; })(), tex: 'fabric', tint: [1.3, 1.28, 1.24] }, at: [1.62, 0.13, 4.72] },
            // the bulb over the grave: dark until the washing room has given up what it kept
            {
                part: { geom: (() => { const g = emptyGeom(); addSphere(g, [0, 0, 0], 0.08, 12); return g; })(), tex: 'brass', tint: [2.0, 1.8, 1.4], shine: 0.1 },
                at: [-1.45, 2.25, 4.95],
                shownFrom: 6,
            },
        ],
        hots: [
            { id: 'door', center: [0, 1.05, M - 0.2], half: [0.7, 1.05, 0.25], eye: [0.2, 1.45, 1.1], look: [0, 1.05, M - 0.2] },
            { id: 'slab', center: [0.1, 0.8, 0.15], half: [0.5, 0.14, 0.9], eye: [0.1, 1.5, 1.5], look: [0.1, 0.8, 0.15] },
            { id: 'tap', center: [0.1, 1.0, -0.95], half: [0.14, 0.28, 0.1], eye: [0.1, 1.45, -0.1], look: [0.1, 1.0, -0.88] },
            { id: 'shelf', center: [-W + 0.22, 1.1, -0.4], half: [0.25, 0.65, 0.9], eye: [-1.15, 1.45, -0.4], look: [-W + 0.22, 1.1, -0.4] },
            { id: 'book', center: [1.62, 0.82, -1.1], half: [0.3, 0.1, 0.3], eye: [1.1, 1.45, -0.45], look: [1.62, 0.82, -1.1] },
            { id: 'body', center: [1.15, 0.12, 1.35], half: [0.28, 0.2, 0.65], eye: [0.4, 1.35, 1.45], look: [1.15, 0.1, 1.35] },
            { id: 'mirror', center: [1.35, 1.55, N + 0.03], half: [0.28, 0.36, 0.05], eye: [1.3, 1.55, -0.55], look: [1.35, 1.55, N + 0.03] },
            { id: 'courtyard', center: [0, 0.05, 3.3], half: [1.5, 0.06, 0.5], eye: [0, 1.45, 2.55], look: [0, 0.05, 3.3] },
            { id: 'grave', center: [-1.45, 0.22, 4.95], half: [0.5, 0.28, 0.6], eye: [-1.2, 1.45, 3.9], look: [-1.45, 0.15, 4.95] },
            { id: 'bier', center: [1.35, 0.7, 4.6], half: [0.45, 0.6, 0.3], eye: [0.6, 1.45, 4.2], look: [1.35, 0.7, 4.6] },
            { id: 'spade', center: [-1.45, 0.75, 4.15], half: [0.16, 0.75, 0.12], eye: [-1.2, 1.45, 3.5], look: [-1.45, 0.75, 4.15] },
            { id: 'notice', center: [W - 0.03, 1.5, 3.9], half: [0.05, 0.35, 0.35], eye: [1.25, 1.45, 3.9], look: [W - 0.03, 1.5, 3.9] },
            // the two that are not part of the twelve
            { id: 'coat', center: [1.27, 1.32, M - 0.08], half: [0.2, 0.45, 0.08], eye: [1.2, 1.4, 1.6], look: [1.27, 1.32, M - 0.08] },
            { id: 'clothes', center: [1.8, 0.5, 0.44], half: [0.3, 0.1, 0.4], eye: [1.15, 1.45, 0.4], look: [1.8, 0.5, 0.44] },
        ],
        // the room and the courtyard are two spaces behind one wall, so a tap must not read
        // through it, and the graves must not be tapped from the bench
        blockers: [
            { center: [0, H / 2, N - 0.06], half: [W + 0.12, H / 2, 0.06] }, // the mosque side
            { center: [-1.4, H / 2, M + 0.06], half: [0.7, H / 2, 0.06] }, // the wall, west of the door
            { center: [1.4, H / 2, M + 0.06], half: [0.7, H / 2, 0.06] }, // the wall, east of the door
            { center: [-W - 0.06, H / 2, 0.2], half: [0.06, H / 2, 2.0] }, // the room's west wall
            { center: [W + 0.06, H / 2, 0.2], half: [0.06, H / 2, 2.0] }, // the room's east wall
            { center: [-W - 0.06, CH / 2, 3.9], half: [0.06, CH / 2, 1.7] }, // the courtyard's west wall
            { center: [W + 0.06, CH / 2, 3.9], half: [0.06, CH / 2, 1.7] }, // the courtyard's east wall
            { center: [0, CH / 2, F + 0.06], half: [W + 0.12, CH / 2, 0.06] }, // the far wall
        ],
        // slot 0 is the little mirror; the rest are the red ink, at the height of a short woman's hand
        solids: [{ min: [dX0, 0.02, M - 0.92], max: [dX0 + 0.06, 2.06, M - 0.06] }], // the leaf standing open
        decals: [
            { pos: [1.35, 1.55, N + 0.035], rotY: 0, w: 0.44, h: 0.56 },
            { pos: [-W + 0.035, 1.78, -0.4], rotY: Math.PI / 2, w: 0.7, h: 0.2 },
            { pos: [-1.5, 1.35, M - 0.035], rotY: Math.PI, w: 0.7, h: 0.2 },
            { pos: [W - 0.035, 1.35, 0.4], rotY: -Math.PI / 2, w: 0.7, h: 0.2 },
            { pos: [-0.1, 1.65, N + 0.035], rotY: 0, w: 0.7, h: 0.2 },
            { pos: [1.0, 1.5, F - 0.035], rotY: Math.PI, w: 0.7, h: 0.2 },
            // the seventh: one slot for the name and one for each word
            { pos: [-W + 0.035, 1.35, 1.2], rotY: Math.PI / 2, w: 0.7, h: 0.2 },
        ],
        mirror: { geom: mirrorGeom, plane: [1.35, 1.55, N + 0.02], normal: [0, 0, 1], glass: [1.15, 0.45] },
        walk: {
            bounds: { x0: -1.85, z0: -1.55, x1: 1.85, z1: 5.3 },
            obstacles: [
                { x0: -0.4, z0: -0.8, x1: 0.6, z1: 1.1 }, // the slab
                { x0: -W, z0: -1.3, x1: -W + 0.45, z1: 0.5 }, // the shelf
                { x0: 1.3, z0: -1.35, x1: 1.95, z1: -0.75 }, // the book table
                { x0: 1.55, z0: -0.1, x1: W, z1: 0.9 }, // the bench inside
                { x0: -1.36, z0: 1.68, x1: -0.82, z1: 2.02, clear: 0.05 }, // the bucket and the mop
                { x0: 0.85, z0: 0.6, x1: 1.45, z1: 2.05, clear: 0.1 }, // the man on the floor
                { x0: -W, z0: M - 0.06, x1: dX0, z1: M + 0.14 }, // the wall, west of the door
                { x0: dX1, z0: M - 0.06, x1: W, z1: M + 0.14 }, // the wall, east of the door
                { x0: -W, z0: 2.5, x1: -W + 0.45, z1: 3.6 }, // the bench outside
                { x0: -1.95, z0: 4.35, x1: -0.95, z1: 5.55, clear: 0.1 }, // the grave they opened
                { x0: -0.25, z0: 4.35, x1: 0.75, z1: 5.55, clear: 0.1 }, // the grave beside it
                { x0: 0.95, z0: 4.35, x1: 1.8, z1: 4.85, clear: 0.1 }, // the bier
            ],
        },
        // she comes in through the courtyard door and faces down the room
        spawn: { at: [0, 1.75], yaw: 0, pitch: -0.05 },
        contacts: [
            { pos: [0.1, 0, 0.15], w: 1.2, d: 2.0 }, // the slab
            { pos: [-W + 0.28, 0, -0.4], w: 0.5, d: 1.9 }, // the shelf
            { pos: [1.62, 0, -1.05], w: 0.75, d: 0.7 }, // the book table
            { pos: [1.82, 0, 0.4], w: 0.6, d: 1.1 }, // the bench inside
            { pos: [1.15, 0, 1.35], w: 0.7, d: 1.5 }, // the man
            { pos: [-1.45, 0, 4.95], w: 1.0, d: 1.2 }, // 41
            { pos: [0.25, 0, 4.95], w: 1.0, d: 1.2 }, // the grave beside it
            { pos: [1.35, 0, 4.6], w: 1.0, d: 0.7 }, // the bier
        ],
        lamp: { pos: [0.1, 2.85, 0.1], dir: [0.06, -1, 0.1] },
        // the bulb over the grave: off until the washing room has given up what it kept
        safelight: { pos: [-1.45, 2.2, 4.95], color: [1.1, 1.0, 0.82], range: 7.5 },
        // and the same light lying in the doorway, so the room knows the courtyard has changed
        spill: { pos: [0, 0.45, M - 0.45], color: [1.05, 0.95, 0.78], range: 2.6 },
        fill: { pos: [0.1, 1.7, 1.1], color: [1.0, 0.9, 0.72], range: 4.8 },
    };
}
