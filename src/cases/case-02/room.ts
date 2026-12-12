import { addBox, addCylinder, addQuad, addSphere, emptyGeom } from '../../engine/gl';
import type { Room } from '../../engine/room';

const woodTile = 0.5;
const plasterTile = 1.4;

/** A watchmaker's shop: one long room off the street, a counter by the door, the bench along
 *  the west wall, and the back room behind a partition where the man was found. */
export function buildRoom(): Room {
    const plaster = emptyGeom();
    const floor = emptyGeom();
    const wood = emptyGeom();
    const brass = emptyGeom();
    const fabric = emptyGeom();
    const metal = emptyGeom();
    const paper = emptyGeom();
    const night = emptyGeom();

    const W = 2.4; // half width x
    const D = 3.2; // half depth z
    const H = 2.9;

    // ---- shell ----
    addBox(floor, [-W, -0.06, -D], [W, 0, D], 1.15);
    addBox(plaster, [-W, H, -D], [W, H + 0.1, D], plasterTile);
    addBox(plaster, [-W - 0.12, 0, -D], [-W, H, D], plasterTile); // west
    addBox(plaster, [W, 0, -D], [W + 0.12, H, D], plasterTile); // east
    addBox(plaster, [-W, 0, D], [W, H, D + 0.12], plasterTile); // south, the back room's end

    // ---- the street wall (north, z = -D): a door and a display window ----
    const doorX0 = -2.05;
    const doorX1 = -1.15;
    const winX0 = 0.1;
    const winX1 = 1.9;
    const winY0 = 0.95;
    const winY1 = 2.05;
    addBox(plaster, [-W - 0.12, 0, -D - 0.12], [doorX0, H, -D], plasterTile);
    addBox(plaster, [doorX1, 0, -D - 0.12], [winX0, H, -D], plasterTile);
    addBox(plaster, [winX1, 0, -D - 0.12], [W + 0.12, H, -D], plasterTile);
    addBox(plaster, [doorX0, 2.1, -D - 0.12], [doorX1, H, -D], plasterTile);
    addBox(plaster, [winX0, winY1, -D - 0.12], [winX1, H, -D], plasterTile);
    addBox(plaster, [winX0, 0, -D - 0.12], [winX1, winY0, -D], plasterTile);

    // the shop door: shut, barred from the inside
    addBox(wood, [doorX0 - 0.06, 0, -D], [doorX0, 2.14, -D + 0.07], woodTile);
    addBox(wood, [doorX1, 0, -D], [doorX1 + 0.06, 2.14, -D + 0.07], woodTile);
    addBox(wood, [doorX0 - 0.06, 2.06, -D], [doorX1 + 0.06, 2.14, -D + 0.07], woodTile);
    addBox(wood, [doorX0, 0.01, -D + 0.005], [doorX1, 2.05, -D + 0.055], 0.58);
    addBox(wood, [doorX0 + 0.12, 1.2, -D + 0.05], [doorX1 - 0.12, 1.82, -D + 0.062], 0.28);
    addBox(wood, [doorX0 + 0.12, 0.28, -D + 0.05], [doorX1 - 0.12, 1.06, -D + 0.062], 0.28);
    addBox(brass, [doorX1 - 0.14, 1.0, -D + 0.05], [doorX1 - 0.06, 1.16, -D + 0.1], 0.12);
    // the bar across it, in its keepers
    addBox(metal, [doorX0 + 0.04, 1.3, -D + 0.07], [doorX1 - 0.04, 1.38, -D + 0.1], 0.15);
    addBox(metal, [doorX0 + 0.02, 1.24, -D + 0.06], [doorX0 + 0.1, 1.44, -D + 0.11], 0.15);
    addBox(metal, [doorX1 - 0.1, 1.24, -D + 0.06], [doorX1 - 0.02, 1.44, -D + 0.11], 0.15);

    // the display window
    addBox(night, [winX0, winY0, -D + 0.005], [winX1, winY1, -D + 0.02], 1.4);
    addBox(wood, [winX0 - 0.08, winY0 - 0.08, -D], [winX0, winY1 + 0.08, -D + 0.08], 0.4);
    addBox(wood, [winX1, winY0 - 0.08, -D], [winX1 + 0.08, winY1 + 0.08, -D + 0.08], 0.4);
    addBox(wood, [winX0, winY1, -D], [winX1, winY1 + 0.08, -D + 0.08], 0.4);
    addBox(wood, [winX0, winY0 - 0.08, -D], [winX1, winY0, -D + 0.08], 0.4);
    addBox(wood, [winX0 - 0.1, winY0 - 0.16, -D], [winX1 + 0.1, winY0 - 0.06, -D + 0.34], 0.5); // sill
    // the row of clocks in the window, all on the same time
    for (let i = 0; i < 4; i++) {
        const cx = winX0 + 0.32 + i * 0.42;
        addBox(brass, [cx - 0.11, winY0 + 0.1, -D + 0.08], [cx + 0.11, winY0 + 0.34, -D + 0.15], 0.2);
        addBox(paper, [cx - 0.09, winY0 + 0.12, -D + 0.15], [cx + 0.09, winY0 + 0.32, -D + 0.155], 0.3);
        addBox(metal, [cx - 0.01, winY0 + 0.2, -D + 0.155], [cx + 0.01, winY0 + 0.3, -D + 0.16], 0.1);
        addBox(metal, [cx - 0.01, winY0 + 0.21, -D + 0.155], [cx + 0.07, winY0 + 0.23, -D + 0.16], 0.1);
    }

    // the shop's sign over the window, painted board and all
    addBox(wood, [winX0 - 0.1, 2.12, -D + 0.02], [winX1 + 0.1, 2.58, -D + 0.09], 0.35);
    addBox(paper, [winX0 + 0.02, 2.2, -D + 0.09], [winX1 - 0.02, 2.5, -D + 0.095], 0.4);

    // shelves of stock on the front of the west wall, and the boxes that came in with it
    for (const y of [1.15, 1.62]) {
        addBox(wood, [-W, y, -2.55], [-W + 0.42, y + 0.05, -1.55], 0.35);
        addBox(wood, [-W, y - 0.28, -2.5], [-W + 0.04, y, -2.45], 0.3);
        addBox(wood, [-W, y - 0.28, -1.65], [-W + 0.04, y, -1.6], 0.3);
        for (let i = 0; i < 4; i++) {
            const z = -2.44 + i * 0.24;
            addBox(brass, [-W + 0.08, y + 0.05, z], [-W + 0.34, y + 0.27, z + 0.16], 0.2);
            addBox(paper, [-W + 0.1, y + 0.08, z + 0.16], [-W + 0.32, y + 0.24, z + 0.165], 0.3);
        }
    }
    addBox(fabric, [-1.95, 0, -3.0], [-1.35, 0.42, -2.55], 0.4);
    addBox(fabric, [-1.9, 0.42, -2.98], [-1.42, 0.74, -2.6], 0.4);
    addBox(paper, [-1.93, 0.74, -2.96], [-1.39, 0.76, -2.62], 0.35);

    // ---- the partition between the shop and the back room, with its opening ----
    const partZ = 1.0;
    addBox(plaster, [-W, 0, partZ], [-0.7, H, partZ + 0.12], plasterTile);
    addBox(plaster, [0.3, 0, partZ], [W, H, partZ + 0.12], plasterTile);
    addBox(plaster, [-0.7, 2.15, partZ], [0.3, H, partZ + 0.12], plasterTile);
    addBox(wood, [-0.7, 0, partZ - 0.02], [-0.64, 2.15, partZ + 0.14], 0.4);
    addBox(wood, [0.24, 0, partZ - 0.02], [0.3, 2.15, partZ + 0.14], 0.4);

    // ---- the bench, along the west wall ----
    addBox(wood, [-W, 0.86, -1.3], [-W + 0.8, 0.94, 0.5], woodTile); // top
    addBox(wood, [-W + 0.02, 0.1, -1.3], [-W + 0.08, 0.86, 0.5], 0.35); // back board
    addBox(wood, [-W + 0.08, 0.1, -1.3], [-W + 0.8, 0.86, -1.24], 0.35);
    addBox(wood, [-W + 0.08, 0.1, 0.44], [-W + 0.8, 0.86, 0.5], 0.35);
    addBox(metal, [-W + 0.76, 0.44, -0.76], [-W + 0.8, 0.72, -0.24], 0.25); // the drawer's mouth
    // on the bench: the lens on its stand, screwdrivers, an open watch, a tin of springs
    addBox(metal, [-W + 0.3, 0.94, -0.66], [-W + 0.34, 1.34, -0.62], 0.2);
    addCylinder(brass, -W + 0.32, -0.64, 1.34, 1.4, 0.13, 14, 0.2);
    addBox(metal, [-W + 0.24, 0.94, -0.3], [-W + 0.28, 0.98, -0.02], 0.12);
    addBox(metal, [-W + 0.3, 0.94, -0.3], [-W + 0.34, 0.98, -0.02], 0.12);
    addBox(metal, [-W + 0.36, 0.94, -0.3], [-W + 0.4, 0.98, -0.02], 0.12);
    addCylinder(brass, -W + 0.42, 0.14, 0.94, 0.98, 0.11, 14, 0.2); // the open watch
    addBox(metal, [-W + 0.3, 0.94, 0.26], [-W + 0.5, 0.99, 0.42], 0.15); // the tin
    addBox(paper, [-W + 0.34, 0.99, 0.28], [-W + 0.46, 1.0, 0.4], 0.3);

    // the stool, pushed back from the bench
    addCylinder(wood, -1.15, -0.4, 0.42, 0.5, 0.19, 14, 0.3);
    for (const [lx, lz] of [[-1.29, -0.54], [-1.01, -0.54], [-1.29, -0.26], [-1.01, -0.26]] as number[][]) {
        addBox(wood, [lx, 0, lz], [lx + 0.05, 0.42, lz + 0.05], 0.25);
    }
    // the tin of springs, knocked over beside it
    addCylinder(metal, -0.98, -0.62, 0.0, 0.09, 0.07, 10, 0.15);

    // the radio, on its shelf above the bench
    addBox(wood, [-W, 1.45, -0.95], [-W + 0.36, 1.5, -0.25], 0.35);
    addBox(wood, [-W, 1.12, -0.5], [-W + 0.3, 1.45, -0.44], 0.3);
    addBox(wood, [-W + 0.05, 1.5, -0.88], [-W + 0.3, 1.74, -0.36], 0.22);
    addBox(paper, [-W + 0.29, 1.56, -0.8], [-W + 0.31, 1.68, -0.44], 0.3); // the dial
    addBox(metal, [-W + 0.3, 1.52, -0.5], [-W + 0.33, 1.58, -0.44], 0.15); // the knob
    addBox(metal, [-W + 0.06, 1.5, -0.9], [-W + 0.08, 1.52, -0.34], 0.12); // the tape on the back

    // ---- the counter, along the east wall by the door ----
    addBox(wood, [W - 0.55, 0, -1.7], [W, 0.98, -0.3], woodTile);
    addBox(wood, [W - 0.62, 0.98, -1.76], [W, 1.04, -0.24], 0.45);
    addBox(wood, [W - 0.58, 0.1, -1.7], [W - 0.56, 0.92, -0.3], 0.3);
    addBox(brass, [W - 0.6, 0.6, -1.66], [W - 0.56, 0.66, -1.6], 0.1);
    // on the counter: the receipt, and the shop's book
    addBox(paper, [W - 0.34, 1.04, -1.32], [W - 0.06, 1.045, -1.06], 0.3);
    addBox(wood, [W - 0.44, 1.04, -0.86], [W - 0.06, 1.09, -0.58], 0.3);
    addBox(paper, [W - 0.42, 1.09, -0.84], [W - 0.08, 1.095, -0.6], 0.3);

    // ---- the customer mirror on the east wall ----
    addBox(wood, [W - 0.06, 1.06, 0.28], [W - 0.02, 2.1, 0.94], 0.4);
    addBox(metal, [W - 0.07, 1.12, 0.34], [W - 0.06, 2.04, 0.88], 0.2);

    // ---- the back room: the stair door, and the man on the floor ----
    const stairZ0 = 1.9;
    const stairZ1 = 2.7;
    addBox(wood, [W - 0.06, 0, stairZ0 - 0.06], [W, 2.14, stairZ0], 0.4);
    addBox(wood, [W - 0.06, 0, stairZ1], [W, 2.14, stairZ1 + 0.06], 0.4);
    addBox(wood, [W - 0.06, 2.06, stairZ0 - 0.06], [W, 2.14, stairZ1 + 0.06], 0.4);
    addBox(wood, [W - 0.05, 0.01, stairZ0], [W - 0.01, 2.05, stairZ1], 0.5);
    addBox(brass, [W - 0.06, 1.0, stairZ0 + 0.1], [W - 0.01, 1.16, stairZ0 + 0.18], 0.12);

    // the watchmaker, face down between the bench and the stair door. Local origin is the floor
    // under his chest; he lies along z, head towards the partition.
    const bodyGeom = emptyGeom();
    addBox(bodyGeom, [-0.19, 0.05, -0.3], [0.19, 0.33, 0.3], 0.3); // chest
    addBox(bodyGeom, [-0.17, 0.05, 0.28], [0.17, 0.31, 0.54], 0.3); // hips
    addBox(bodyGeom, [-0.26, 0.08, -0.36], [0.26, 0.31, -0.24], 0.3); // shoulder line
    addBox(bodyGeom, [-0.15, 0.03, 0.52], [-0.02, 0.24, 1.12], 0.28); // left leg
    addBox(bodyGeom, [0.02, 0.03, 0.52], [0.15, 0.22, 1.06], 0.28); // right leg
    addBox(bodyGeom, [-0.16, 0.0, 1.1], [-0.01, 0.08, 1.26], 0.2); // left shoe
    addBox(bodyGeom, [0.01, 0.0, 1.04], [0.16, 0.08, 1.2], 0.2); // right shoe
    addBox(bodyGeom, [-0.56, 0.03, -0.34], [-0.24, 0.19, -0.12], 0.26); // left arm, thrown out
    addBox(bodyGeom, [0.2, 0.03, -0.58], [0.36, 0.18, -0.3], 0.26); // right arm, forward
    addBox(bodyGeom, [-0.1, 0.1, -0.44], [0.1, 0.26, -0.34], 0.22); // neck

    const headGeom = emptyGeom();
    addSphere(headGeom, [0.0, 0.17, -0.52], 0.13, 12, 8); // head, turned to one side
    addBox(headGeom, [-0.12, 0.2, -0.62], [0.12, 0.3, -0.44], 0.2); // hair
    const handGeom = emptyGeom();
    addBox(handGeom, [-0.62, 0.02, -0.36], [-0.5, 0.1, -0.2], 0.2); // left hand
    addBox(handGeom, [0.3, 0.02, -0.66], [0.42, 0.1, -0.5], 0.2); // right hand

    // his own watch, on the wrist of the arm thrown out: the only clock not on the shop's time
    const watchGeom = emptyGeom();
    addBox(watchGeom, [-0.03, -0.012, -0.03], [0.03, 0.012, 0.03], 0.1);
    addBox(watchGeom, [-0.022, 0.012, -0.022], [0.022, 0.016, 0.022], 0.3);
    addBox(watchGeom, [-0.004, 0.016, -0.016], [0.004, 0.02, 0.004], 0.1);

    // the drawer, pulled out once she has been through the bench
    const drawerGeom = emptyGeom();
    addBox(drawerGeom, [-0.12, -0.13, -0.24], [0.12, 0.13, 0.24], 0.4);
    addBox(drawerGeom, [-0.05, -0.03, 0.24], [0.05, 0.05, 0.3], 0.2);

    // the wall clock: hung on the partition, and it comes down when the shop has had enough
    const clockGeom = emptyGeom();
    addBox(clockGeom, [-0.28, -0.28, -0.05], [0.28, 0.28, 0.05], 0.3); // the case
    addBox(clockGeom, [-0.25, -0.25, -0.058], [0.25, 0.25, -0.05], 0.3); // the face
    addBox(clockGeom, [-0.015, -0.015, -0.062], [0.015, 0.015, -0.058], 0.1); // the boss
    addBox(clockGeom, [-0.012, 0.0, -0.062], [0.012, 0.2, -0.058], 0.1); // the long hand, near the top
    addBox(clockGeom, [-0.012, 0.0, -0.062], [-0.15, 0.012, -0.058], 0.1); // the short hand, to the left
    for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const cx = Math.sin(a) * 0.21;
        const cy = Math.cos(a) * 0.21;
        addBox(clockGeom, [cx - 0.008, cy - 0.008, -0.061], [cx + 0.008, cy + 0.008, -0.058], 0.1);
    }

    const mirrorGeom = emptyGeom();
    addQuad(
        mirrorGeom,
        [[-0.3, -0.47, 0], [0.3, -0.47, 0], [0.3, 0.47, 0], [-0.3, 0.47, 0]],
        [-1, 0, 0],
        [[0, 0], [1, 0], [1, 1], [0, 1]],
    );

    return {
        parts: [
            { geom: plaster, tex: 'plaster', tint: [1.16, 1.14, 1.1] },
            { geom: floor, tex: 'floor', tint: [1.1, 1.08, 1.04] },
            { geom: wood, tex: 'wood', tint: [1.08, 1.06, 1.02], shine: 0.12 },
            { geom: brass, tex: 'brass', tint: [1, 1, 1], shine: 0.8 },
            { geom: fabric, tex: 'fabric', tint: [1, 1, 1] },
            { geom: metal, tex: 'metal', tint: [1, 1, 1], shine: 0.4 },
            { geom: paper, tex: 'paper', tint: [1, 1, 1] },
            { geom: night, tex: 'night', tint: [1, 1, 1] },
        ],
        props: [
            // the man on the floor
            {
                part: { geom: bodyGeom, tex: 'plaster', tint: [0.18, 0.17, 0.16] },
                at: [0.55, 0, 1.9],
                hideInMirror: true,
            },
            { part: { geom: headGeom, tex: 'plaster', tint: [0.6, 0.48, 0.4] }, at: [0.55, 0, 1.9], hideInMirror: true },
            { part: { geom: handGeom, tex: 'plaster', tint: [0.6, 0.48, 0.4] }, at: [0.55, 0, 1.9], hideInMirror: true },
            { part: { geom: watchGeom, tex: 'brass', tint: [1, 1, 1], shine: 0.9 }, at: [0.0, 0.11, 1.66], hideInMirror: true },
            // the drawer, out of the bench once the shop has been gone over
            {
                part: { geom: drawerGeom, tex: 'wood', tint: [1, 1, 1] },
                at: [-1.56, 0.585, -0.5],
                from: 3,
                to: [-1.4, 0.585, -0.5],
            },
            // the clock on the partition, down on the floor when the shop has had enough
            {
                part: { geom: clockGeom, tex: 'brass', tint: [1.35, 1.28, 1.05], shine: 0.7 },
                at: [0.95, 1.92, 0.9],
                from: 5,
                to: [0.9, 0.05, 0.62],
            },
        ],
        hots: [
            { id: 'door', center: [-1.6, 1.1, -D + 0.05], half: [0.5, 1.06, 0.08], eye: [-1.6, 1.4, -2.15], look: [-1.6, 1.1, -D + 0.05] },
            { id: 'window', center: [1.0, 1.45, -D + 0.06], half: [0.92, 0.6, 0.1], eye: [1.0, 1.5, -1.75], look: [1.0, 1.4, -D + 0.06] },
            { id: 'clock', center: [0.95, 1.92, 0.92], half: [0.3, 0.3, 0.1], eye: [0.95, 1.8, 0.1], look: [0.95, 1.92, 0.92] },
            { id: 'bench', center: [-2.0, 0.95, -0.4], half: [0.42, 0.14, 0.92], eye: [-0.75, 1.5, -0.4], look: [-2.0, 0.95, -0.4] },
            { id: 'drawer', center: [-1.58, 0.58, -0.5], half: [0.12, 0.16, 0.28], eye: [-0.6, 1.2, -0.5], look: [-1.58, 0.58, -0.5] },
            { id: 'stool', center: [-1.15, 0.46, -0.4], half: [0.22, 0.3, 0.22], eye: [-0.55, 1.25, -0.15], look: [-1.15, 0.46, -0.4] },
            { id: 'radio', center: [-2.18, 1.6, -0.62], half: [0.24, 0.16, 0.3], eye: [-1.1, 1.7, -0.62], look: [-2.18, 1.6, -0.62] },
            { id: 'receipt', center: [2.1, 1.05, -1.19], half: [0.2, 0.06, 0.16], eye: [1.3, 1.6, -1.19], look: [2.1, 1.05, -1.19] },
            { id: 'register', center: [2.15, 1.07, -0.72], half: [0.22, 0.07, 0.18], eye: [1.35, 1.6, -0.72], look: [2.15, 1.07, -0.72] },
            { id: 'stair', center: [W - 0.03, 1.1, 2.3], half: [0.09, 1.06, 0.44], eye: [1.15, 1.4, 2.3], look: [W - 0.03, 1.1, 2.3] },
            { id: 'body', center: [0.55, 0.22, 2.2], half: [0.46, 0.34, 0.72], eye: [0.0, 1.35, 0.9], look: [0.55, 0.2, 2.1] },
            { id: 'wrist', center: [-0.01, 0.11, 1.66], half: [0.16, 0.12, 0.16], eye: [-0.2, 0.9, 1.3], look: [-0.01, 0.11, 1.66] },
        ],
        // the shop is two rooms behind one partition, so a tap must not read through a wall
        blockers: [
            { center: [0, H / 2, -D - 0.06], half: [W + 0.12, H / 2, 0.06] }, // the street wall
            { center: [0, H / 2, D + 0.06], half: [W + 0.12, H / 2, 0.06] }, // the back wall
            { center: [-W - 0.06, H / 2, 0], half: [0.06, H / 2, D] }, // the west wall
            { center: [W + 0.06, H / 2, 0], half: [0.06, H / 2, D] }, // the east wall
            { center: [-W / 2 - 0.35, H / 2, partZ + 0.06], half: [W / 2 - 0.35, H / 2, 0.06] },
            { center: [W / 2 + 0.15, H / 2, partZ + 0.06], half: [W / 2 - 0.15, H / 2, 0.06] },
        ],
        // slot 0 is the mirror; 1 to 6 are the short words, at the height of a short woman's hand
        solids: [{ min: [W - 0.075, 1.58 - 0.25, 0.61 - 0.4], max: [W - 0.045, 1.58 + 0.25, 0.61 + 0.4] }], // the mirror's plate
        decals: [
            { pos: [W - 0.13, 1.58, 0.61], rotY: -Math.PI / 2, w: 0.5, h: 0.125 },
            { pos: [-1.5, 0.62, partZ - 0.035], rotY: Math.PI, w: 0.56, h: 0.14 },
            { pos: [-W + 0.035, 0.6, 1.7], rotY: Math.PI / 2, w: 0.56, h: 0.14 },
            { pos: [W - 0.035, 0.62, -2.2], rotY: -Math.PI / 2, w: 0.56, h: 0.14 },
            { pos: [-0.3, 0.6, -D + 0.035], rotY: 0, w: 0.56, h: 0.14 },
            { pos: [0.9, 0.6, D - 0.035], rotY: Math.PI, w: 0.56, h: 0.14 },
            { pos: [-W + 0.035, 0.58, -2.4], rotY: Math.PI / 2, w: 0.56, h: 0.14 },
        ],
        mirror: { geom: mirrorGeom, plane: [W - 0.07, 1.58, 0.61], normal: [-1, 0, 0] },
        walk: {
            bounds: { x0: -1.95, z0: -2.85, x1: 1.95, z1: 2.85 },
            obstacles: [
                { x0: -W, z0: -1.35, x1: -1.55, z1: 0.55 }, // the bench
                { x0: 1.78, z0: -1.8, x1: W, z1: -0.2 }, // the counter
                { x0: -W, z0: 0.94, x1: -0.7, z1: 1.12 }, // the partition, west side
                { x0: 0.3, z0: 0.94, x1: W, z1: 1.12 }, // the partition, east side
                { x0: 0.1, z0: 1.6, x1: 1.0, z1: 2.6, clear: 0.1 }, // the man on the floor
            ],
        },
        // she comes in off the street and faces down the shop
        spawn: { at: [-1.15, -2.72], yaw: Math.PI, pitch: -0.04 },
        contacts: [
            { pos: [-2.0, 0, -0.4], w: 1.0, d: 1.9 },
            { pos: [2.1, 0, -1.0], w: 0.8, d: 1.7 },
            { pos: [-1.15, 0, -0.4], w: 0.5, d: 0.5 },
            { pos: [0.55, 0, 2.2], w: 1.0, d: 1.2 },
        ],
        lamp: { pos: [0.1, 2.62, -0.4], dir: [0, -1, 0] },
        fill: { pos: [0.6, 1.1, 1.9], color: [0.95, 0.68, 0.42], range: 3.6 },
    };
}
