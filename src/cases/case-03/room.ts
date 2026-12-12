import { addBox, addCylinder, addQuad, addSphere, emptyGeom } from '../../engine/gl';
import type { Room } from '../../engine/room';

const woodTile = 0.5;
const plasterTile = 1.4;

/** A photographer's studio: one front room off the street where people sit for their pictures,
 *  a big framed mirror on the wall behind the counter, and the darkroom behind that wall. */
export function buildRoom(): Room {
    const plaster = emptyGeom();
    const floor = emptyGeom();
    const wood = emptyGeom();
    const brass = emptyGeom();
    const fabric = emptyGeom();
    const metal = emptyGeom();
    const paper = emptyGeom();
    const night = emptyGeom();
    const glass = emptyGeom();

    const W = 2.6; // half width x
    const D = 3.4; // half depth z
    const H = 2.9;

    // ---- shell ----
    addBox(floor, [-W, -0.06, -D], [W, 0, D], 1.15);
    addBox(plaster, [-W, H, -D], [W, H + 0.1, D], plasterTile);
    addBox(plaster, [-W - 0.12, 0, -D], [-W, H, D], plasterTile); // west
    addBox(plaster, [W, 0, -D], [W + 0.12, H, D], plasterTile); // east
    addBox(plaster, [-W, 0, D], [W, H, D + 0.12], plasterTile); // the darkroom's far wall

    // ---- the street wall (north, z = -D): the door and the window of samples ----
    const doorX0 = -2.1;
    const doorX1 = -1.2;
    const winX0 = -0.2;
    const winX1 = 1.9;
    const winY0 = 0.95;
    const winY1 = 2.1;
    addBox(plaster, [-W - 0.12, 0, -D - 0.12], [doorX0, H, -D], plasterTile);
    addBox(plaster, [doorX1, 0, -D - 0.12], [winX0, H, -D], plasterTile);
    addBox(plaster, [winX1, 0, -D - 0.12], [W + 0.12, H, -D], plasterTile);
    addBox(plaster, [doorX0, 2.1, -D - 0.12], [doorX1, H, -D], plasterTile);
    addBox(plaster, [winX0, winY1, -D - 0.12], [winX1, H, -D], plasterTile);
    addBox(plaster, [winX0, 0, -D - 0.12], [winX1, winY0, -D], plasterTile);

    // the studio door, standing open into the room, with its bell above it
    addBox(wood, [doorX1 - 0.02, 0, -D + 0.02], [doorX1 + 0.04, 2.12, -D + 0.1], woodTile);
    addBox(wood, [doorX1 + 0.04, 0.02, -D + 0.02], [doorX1 + 0.86, 2.06, -D + 0.08], 0.6);
    addBox(brass, [doorX1 + 0.06, 0.98, -D + 0.08], [doorX1 + 0.14, 1.12, -D + 0.13], 0.1);
    addBox(brass, [doorX1 - 0.2, 2.16, -D + 0.02], [doorX1 - 0.06, 2.3, -D + 0.09], 0.12);
    addBox(metal, [doorX1 - 0.17, 2.02, -D + 0.03], [doorX1 - 0.09, 2.16, -D + 0.08], 0.15);

    // the window of samples: a row of portraits on card
    addBox(night, [winX0, winY0, -D + 0.005], [winX1, winY1, -D + 0.02], 1.4);
    addBox(wood, [winX0 - 0.08, winY0 - 0.08, -D], [winX0, winY1 + 0.08, -D + 0.08], 0.4);
    addBox(wood, [winX1, winY0 - 0.08, -D], [winX1 + 0.08, winY1 + 0.08, -D + 0.08], 0.4);
    addBox(wood, [winX0, winY1, -D], [winX1, winY1 + 0.08, -D + 0.08], 0.4);
    addBox(wood, [winX0, winY0 - 0.08, -D], [winX1, winY0, -D + 0.08], 0.4);
    addBox(wood, [winX0 - 0.1, winY0 - 0.18, -D], [winX1 + 0.1, winY0 - 0.06, -D + 0.36], 0.5); // the sill
    for (let i = 0; i < 4; i++) {
        const cx = winX0 + 0.32 + i * 0.46;
        addBox(wood, [cx - 0.14, winY0 + 0.14, -D + 0.09], [cx + 0.14, winY0 + 0.52, -D + 0.13], 0.35);
        addBox(paper, [cx - 0.12, winY0 + 0.16, -D + 0.13], [cx + 0.12, winY0 + 0.5, -D + 0.135], 0.35);
        addBox(metal, [cx - 0.04, winY0 + 0.3, -D + 0.135], [cx + 0.04, winY0 + 0.42, -D + 0.14], 0.08);
    }
    // the studio's sign over the window
    addBox(wood, [winX0 - 0.1, 2.16, -D + 0.02], [winX1 + 0.1, 2.58, -D + 0.09], 0.35);
    addBox(paper, [winX0 + 0.04, 2.24, -D + 0.09], [winX1 - 0.04, 2.5, -D + 0.095], 0.42);

    // ---- the wall between the front room and the darkroom, with its door ----
    const partZ = 1.0;
    const drX0 = -1.35;
    const drX1 = -0.45;
    addBox(plaster, [-W, 0, partZ], [drX0, H, partZ + 0.14], plasterTile);
    addBox(plaster, [drX1, 0, partZ], [W, H, partZ + 0.14], plasterTile);
    addBox(plaster, [drX0, 2.15, partZ], [drX1, H, partZ + 0.14], plasterTile);
    // the door frame, and the door standing open into the darkroom
    addBox(wood, [drX0 - 0.06, 0, partZ - 0.02], [drX0, 2.15, partZ + 0.16], 0.4);
    addBox(wood, [drX1, 0, partZ - 0.02], [drX1 + 0.06, 2.15, partZ + 0.16], 0.4);
    addBox(wood, [drX0, 2.09, partZ - 0.02], [drX1, 2.15, partZ + 0.16], 0.4);
    addBox(wood, [drX0 + 0.02, 0.02, partZ + 0.16], [drX0 + 0.06, 2.05, partZ + 1.0], 0.55);
    addBox(metal, [drX0 + 0.06, 1.0, partZ + 0.9], [drX0 + 0.12, 1.1, partZ + 0.98], 0.15);
    // the rubber strip under the door, lying on the floor where it was pulled off
    addBox(metal, [drX0, 0.0, partZ + 0.2], [drX1, 0.02, partZ + 0.26], 0.1);

    // ---- the mirror over the counter, on the front room's side of that wall ----
    const mx0 = 0.35;
    const mx1 = 1.75;
    const my0 = 0.95;
    const my1 = 2.35;
    // the frame is a border, not a panel: the glass has to sit in an opening
    addBox(wood, [mx0 - 0.09, my1, partZ - 0.1], [mx1 + 0.09, my1 + 0.09, partZ], 0.4); // top
    addBox(wood, [mx0 - 0.09, my0 - 0.09, partZ - 0.1], [mx1 + 0.09, my0, partZ], 0.4); // bottom
    addBox(wood, [mx0 - 0.09, my0, partZ - 0.1], [mx0, my1, partZ], 0.4); // left
    addBox(wood, [mx1, my0, partZ - 0.1], [mx1 + 0.09, my1, partZ], 0.4); // right
    const mirrorGeom = emptyGeom();
    addQuad(
        mirrorGeom,
        [[-0.7, -0.7, 0], [0.7, -0.7, 0], [0.7, 0.7, 0], [-0.7, 0.7, 0]],
        [0, 0, -1],
        [[0, 0], [1, 0], [1, 1], [0, 1]],
    );
    // the brass hook at the top corner of the frame, and the cloth on the shelf below
    addBox(brass, [mx0 - 0.02, my1 + 0.02, partZ - 0.16], [mx0 + 0.06, my1 + 0.12, partZ - 0.1], 0.1);

    // ---- the counter, along the east wall, and the chair she was sitting on ----
    addBox(wood, [W - 0.62, 0, -1.2], [W, 1.02, 0.35], woodTile);
    addBox(wood, [W - 0.7, 1.02, -1.26], [W, 1.08, 0.41], 0.45);
    addBox(wood, [W - 0.66, 0.1, -1.2], [W - 0.64, 0.96, 0.35], 0.3);
    addBox(brass, [W - 0.68, 0.62, -0.9], [W - 0.64, 0.68, -0.82], 0.1);
    // on the counter: the appointment book, her envelope of prints, a pen
    addBox(wood, [W - 0.5, 1.08, -0.9], [W - 0.12, 1.14, -0.6], 0.3);
    addBox(paper, [W - 0.48, 1.14, -0.88], [W - 0.14, 1.145, -0.62], 0.32);
    addBox(paper, [W - 0.46, 1.08, -0.3], [W - 0.16, 1.13, -0.04], 0.34);
    addBox(metal, [W - 0.42, 1.13, -0.24], [W - 0.2, 1.16, -0.08], 0.1);
    // the card taped to the wall behind the counter: out of reach from the room, and its own
    // piece so the light can catch along it as she moves, which is how it is meant to be found
    const cardGeom = emptyGeom();
    addBox(cardGeom, [W - 0.05, 1.44, -1.12], [W - 0.03, 1.58, -0.96], 0.4);
    // the chair in front of the counter, pulled out, with a shawl over it
    addBox(wood, [-0.55, 0.44, -0.5], [-0.1, 0.5, -0.05], 0.35);
    addBox(wood, [-0.55, 0.5, -0.55], [-0.1, 1.0, -0.48], 0.35);
    for (const [lx, lz] of [[-0.5, -0.45], [-0.15, -0.45], [-0.5, -0.1], [-0.15, -0.1]] as number[][]) {
        addBox(wood, [lx, 0, lz], [lx + 0.05, 0.44, lz + 0.05], 0.25);
    }
    addBox(fabric, [-0.52, 0.5, -0.52], [-0.12, 0.62, -0.02], 0.4);
    addBox(fabric, [-0.5, 0.62, -0.55], [-0.14, 0.72, -0.42], 0.4);

    // ---- the camera on its stand, the backdrop roll behind the chair ----
    addBox(metal, [-1.0, 0, -1.9], [-0.95, 1.28, -1.85], 0.12);
    addBox(metal, [-1.24, 0, -1.9], [-1.19, 1.28, -1.85], 0.12);
    addBox(metal, [-1.24, 0, -1.66], [-1.19, 1.28, -1.61], 0.12);
    addBox(metal, [-1.26, 1.28, -1.92], [-0.93, 1.34, -1.59], 0.2);
    addBox(wood, [-1.22, 1.34, -1.9], [-0.98, 1.78, -1.62], 0.35); // the camera body
    addCylinder(metal, -1.1, -1.76, 1.5, 1.62, 0.1, 14, 0.25); // the lens
    addBox(fabric, [-1.26, 1.36, -1.68], [-0.94, 1.78, -1.64], 0.3); // the cloth over it
    addBox(wood, [0.35, 0, 0.75], [0.5, 2.6, 0.9], 0.35); // the backdrop's stand
    addBox(paper, [0.4, 0.02, 0.78], [0.46, 2.4, 0.88], 0.5); // the roll of paper
    addBox(paper, [0.46, 0.0, 0.4], [0.5, 2.3, 0.8], 0.5); // the sheet pulled across

    // ---- the shelf on the west wall: paper boxes, the torch, the stamp, the cloth ----
    for (const y of [1.25, 1.72]) {
        addBox(wood, [-W, y, -0.6], [-W + 0.44, y + 0.05, 0.5], 0.35);
        addBox(wood, [-W, y - 0.3, -0.55], [-W + 0.04, y, -0.5], 0.3);
        addBox(wood, [-W, y - 0.3, 0.4], [-W + 0.04, y, 0.45], 0.3);
    }
    for (let i = 0; i < 3; i++) {
        addBox(paper, [-W + 0.08, 1.3, -0.52 + i * 0.34], [-W + 0.36, 1.52, -0.34 + i * 0.34], 0.4);
    }
    addBox(metal, [-W + 0.1, 1.77, -0.4], [-W + 0.3, 1.85, -0.1], 0.15); // the torch
    addBox(wood, [-W + 0.12, 1.77, 0.1], [-W + 0.3, 1.9, 0.3], 0.3); // the stamp
    // the folded grey cloth, on the lower shelf
    const clothGeom = emptyGeom();
    addBox(clothGeom, [-0.17, 0, -0.13], [0.17, 0.13, 0.13], 0.4);
    addBox(clothGeom, [-0.15, 0.13, -0.11], [0.15, 0.2, 0.1], 0.4);

    // ---- the darkroom: the sink and the enlarger along its east side ----
    addBox(metal, [0.85, 0, 1.35], [W, 0.9, 2.35], 0.4); // the sink's body
    addBox(metal, [0.74, 0.9, 1.4], [W - 0.04, 0.96, 2.3], 0.25); // its rim
    addBox(metal, [0.95, 0.96, 1.5], [W - 0.1, 0.98, 2.2], 0.2); // the wet tray inside
    addBox(paper, [0.86, 0.96, 1.58], [W - 0.18, 0.985, 2.12], 0.3); // the print in it
    addBox(metal, [1.4, 0, 2.45], [1.5, 1.9, 2.55], 0.2); // the enlarger's column
    addBox(metal, [1.3, 1.55, 1.9], [1.6, 1.75, 2.5], 0.2); // its head
    addBox(metal, [1.28, 1.42, 2.0], [1.62, 1.56, 2.4], 0.15);
    addCylinder(brass, 1.45, 2.2, 1.3, 1.42, 0.09, 14, 0.2); // the lens under it
    addBox(wood, [0.9, 0.96, 1.32], [1.7, 1.0, 1.42], 0.3); // the shelf the trays sit on
    addBox(metal, [0.95, 1.0, 1.3], [1.35, 1.06, 1.5], 0.15); // the tray on the left of the sink
    // the red lamp: inside, on the far wall, behind the enlarger, facing the sink
    addBox(metal, [0.4, 1.9, D - 0.16], [0.6, 2.1, D - 0.02], 0.15);
    addBox(glass, [0.42, 1.92, D - 0.18], [0.58, 2.08, D - 0.14], 0.3);
    addBox(metal, [0.36, 1.7, D - 0.06], [0.64, 1.76, D - 0.02], 0.1);

    // ---- the man on the floor, between the sink and the door ----
    const bodyGeom = emptyGeom();
    addBox(bodyGeom, [-0.24, 0, -0.62], [0.24, 0.2, 0.62], 0.5);
    const headGeom = emptyGeom();
    addSphere(headGeom, [0, 0, 0], 0.14, 12);
    const handGeom = emptyGeom();
    addBox(handGeom, [-0.07, 0, -0.14], [0.07, 0.06, 0.14], 0.3);

    return {
        parts: [
            { geom: plaster, tex: 'plaster', tint: [1.3, 1.27, 1.2] },
            { geom: floor, tex: 'floor', tint: [1.22, 1.18, 1.1] },
            { geom: wood, tex: 'wood', tint: [1.14, 1.1, 1.04], shine: 0.14 },
            { geom: brass, tex: 'brass', tint: [1, 1, 1], shine: 0.8 },
            { geom: fabric, tex: 'fabric', tint: [1.1, 1.08, 1.06] },
            { geom: metal, tex: 'metal', tint: [1, 1, 1], shine: 0.45 },
            { geom: paper, tex: 'paper', tint: [1.15, 1.14, 1.1] },
            { geom: cardGeom, tex: 'paper', tint: [1.2, 1.19, 1.12], shine: 0.5 },
            { geom: night, tex: 'night', tint: [1, 1, 1] },
            { geom: glass, tex: 'brass', tint: [1.6, 0.5, 0.4], shine: 0.2 },
        ],
        props: [
            // the man on the floor of the darkroom
            { part: { geom: bodyGeom, tex: 'plaster', tint: [0.2, 0.19, 0.18] }, at: [-0.35, 0.02, 1.95], hideInMirror: true },
            { part: { geom: headGeom, tex: 'plaster', tint: [0.62, 0.5, 0.42] }, at: [-0.35, 0.18, 1.45], hideInMirror: true },
            { part: { geom: handGeom, tex: 'plaster', tint: [0.62, 0.5, 0.42] }, at: [-0.5, 0.02, 1.5], hideInMirror: true },
            // the cloth, on the shelf, until the room has been gone over
            // the red lamp, dark until the room has given up what it was keeping
            {
                part: { geom: (() => { const g = emptyGeom(); addSphere(g, [0, 0, 0], 0.09, 12); return g; })(), tex: 'brass', tint: [2.2, 0.45, 0.35], shine: 0.1 },
                at: [0.5, 2.0, D - 0.2],
                shownFrom: 6,
            },
            { part: { geom: clothGeom, tex: 'fabric', tint: [0.55, 0.55, 0.56] }, at: [-W + 0.28, 1.77, 0.0] },
        ],
        hots: [
            { id: 'door', center: [doorX1 + 0.44, 1.1, -D + 0.06], half: [0.46, 1.05, 0.06], eye: [doorX1 + 0.2, 1.4, -D + 1.4], look: [doorX1 + 0.44, 1.1, -D + 0.06] },
            { id: 'counter', center: [W - 0.35, 1.05, -0.6], half: [0.35, 0.1, 0.9], eye: [1.2, 1.5, -0.6], look: [W - 0.35, 1.05, -0.6] },
            { id: 'mirrorcard', center: [W - 0.06, 1.51, -1.04], half: [0.05, 0.08, 0.1], eye: [1.2, 1.5, -1.0], look: [W - 0.06, 1.51, -1.04], onlyMirror: true },
            { id: 'mirror', center: [1.05, 1.65, partZ - 0.04], half: [0.72, 0.72, 0.06], eye: [1.05, 1.55, -0.9], look: [1.05, 1.65, partZ - 0.04] },
            { id: 'hook', center: [mx0 + 0.02, my1 + 0.07, partZ - 0.13], half: [0.08, 0.09, 0.05], eye: [0.75, 1.9, -0.2], look: [mx0 + 0.02, my1 + 0.07, partZ - 0.13] },
            { id: 'cloth', center: [-W + 0.28, 1.86, 0.0], half: [0.18, 0.1, 0.14], eye: [-1.2, 1.8, 0.0], look: [-W + 0.28, 1.86, 0.0] },
            { id: 'shelf', center: [-W + 0.3, 1.4, -0.4], half: [0.24, 0.14, 0.5], eye: [-1.3, 1.5, -0.4], look: [-W + 0.3, 1.4, -0.4] },
            { id: 'camera', center: [-1.1, 1.55, -1.76], half: [0.2, 0.24, 0.16], eye: [-0.6, 1.6, -1.0], look: [-1.1, 1.55, -1.76] },
            { id: 'backdrop', center: [0.45, 1.2, 0.62], half: [0.1, 1.2, 0.3], eye: [-0.2, 1.5, -0.3], look: [0.45, 1.2, 0.62] },
            { id: 'darkdoor', center: [-0.9, 1.1, partZ + 0.08], half: [0.45, 1.05, 0.08], eye: [-0.9, 1.4, -0.5], look: [-0.9, 1.1, partZ + 0.08] },
            { id: 'safelight', center: [0.5, 2.0, D - 0.1], half: [0.14, 0.12, 0.08], eye: [0.4, 1.8, 1.5], look: [0.5, 2.0, D - 0.1] },
            { id: 'enlarger', center: [1.45, 1.5, 2.2], half: [0.2, 0.3, 0.4], eye: [0.7, 1.5, 1.6], look: [1.45, 1.5, 2.2] },
            { id: 'body', center: [-0.35, 0.12, 1.7], half: [0.3, 0.2, 0.6], eye: [-0.3, 1.3, 0.9], look: [-0.35, 0.1, 1.7] },
        ],
        // the studio is two rooms behind one wall, so a tap must not read through it
        blockers: [
            { center: [0, H / 2, -D - 0.06], half: [W + 0.12, H / 2, 0.06] }, // the street wall
            { center: [0, H / 2, D + 0.06], half: [W + 0.12, H / 2, 0.06] }, // the far wall
            { center: [-W - 0.06, H / 2, 0], half: [0.06, H / 2, D] }, // the west wall
            { center: [W + 0.06, H / 2, 0], half: [0.06, H / 2, D] }, // the east wall
            { center: [(-W + drX0) / 2, H / 2, partZ + 0.07], half: [(drX0 + W) / 2, H / 2, 0.07] },
            { center: [(drX1 + W) / 2, H / 2, partZ + 0.07], half: [(W - drX1) / 2, H / 2, 0.07] },
        ],
        // slot 0 is the mirror; the rest are the red ink, at the height of a short woman's hand
        solids: [
            { min: [doorX1 + 0.04, 0.02, -D + 0.02], max: [doorX1 + 0.86, 2.06, -D + 0.08] }, // the open leaf
            { min: [1.05 - 0.71, 1.65 - 0.21, partZ - 0.04], max: [1.05 + 0.71, 1.65 + 0.21, partZ - 0.02] }, // behind the glass
        ],
        decals: [
            { pos: [1.05, 1.65, partZ - 0.03], rotY: Math.PI, w: 1.34, h: 1.34 },
            { pos: [-1.8, 0.62, partZ - 0.035], rotY: Math.PI, w: 0.56, h: 0.14 },
            { pos: [-W + 0.035, 0.6, 1.9], rotY: Math.PI / 2, w: 0.56, h: 0.14 },
            { pos: [W - 0.035, 0.62, -2.4], rotY: -Math.PI / 2, w: 0.56, h: 0.14 },
            { pos: [-0.3, 0.6, -D + 0.035], rotY: 0, w: 0.56, h: 0.14 },
            { pos: [1.4, 0.6, D - 0.035], rotY: Math.PI, w: 0.56, h: 0.14 },
            { pos: [-W + 0.035, 0.58, -2.6], rotY: Math.PI / 2, w: 0.56, h: 0.14 },
        ],
        mirror: { geom: mirrorGeom, plane: [1.05, 1.65, partZ - 0.02], normal: [0, 0, -1], glass: [1.42, 0.42] },
        walk: {
            bounds: { x0: -2.2, z0: -3.1, x1: 2.2, z1: 3.1 },
            obstacles: [
                { x0: 1.9, z0: -1.3, x1: W, z1: 0.45 }, // the counter
                { x0: -W, z0: -0.65, x1: -2.1, z1: 0.55 }, // the shelf
                { x0: -1.3, z0: -2.0, x1: -0.85, z1: -1.55 }, // the camera stand
                { x0: 0.3, z0: 0.3, x1: 0.55, z1: 0.95 }, // the backdrop's stand
                { x0: -0.6, z0: -0.6, x1: -0.05, z1: -0.0 }, // the chair
                { x0: -W, z0: 0.93, x1: drX0, z1: 1.15 }, // the wall, west side
                { x0: drX1, z0: 0.93, x1: W, z1: 1.15 }, // the wall, east side
                { x0: 0.85, z0: 1.3, x1: W, z1: 2.4 }, // the sink
                { x0: 1.35, z0: 2.4, x1: 1.6, z1: 2.6 }, // the enlarger's column
                { x0: -0.75, z0: 1.3, x1: 0.05, z1: 2.7, clear: 0.1 }, // the man on the floor
            ],
        },
        // she comes in off the street and faces down the studio
        spawn: { at: [0.75, -2.8], yaw: Math.PI, pitch: -0.04 },
        contacts: [
            { pos: [W - 0.35, 0, -0.6], w: 0.9, d: 1.9 }, // the counter
            { pos: [-W + 0.3, 0, -0.2], w: 0.6, d: 1.6 }, // the shelf
            { pos: [-1.1, 0, -1.76], w: 0.7, d: 0.7 }, // the camera
            { pos: [1.45, 0, 2.2], w: 0.9, d: 1.2 }, // the enlarger and sink
            { pos: [-0.35, 0, 1.9], w: 1.0, d: 1.2 }, // the man
        ],
        lamp: { pos: [0.3, 2.66, -0.9], dir: [0, -1, 0] },
        // the safelight in the darkroom: off until the room has given up what it was keeping
        safelight: { pos: [0.5, 2.0, D - 0.22], color: [1.25, 0.24, 0.16], range: 8.0 },
        // and the same red light where it comes out of the doorway and lies on the boards
        spill: { pos: [-0.9, 0.45, partZ - 0.38], color: [1.35, 0.25, 0.16], range: 2.1 },
        fill: { pos: [-0.9, 1.3, 1.3], color: [1.0, 0.72, 0.45], range: 4.2 },
    };
}
