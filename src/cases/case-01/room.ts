import { addBox, addCylinder, addQuad, addSphere, emptyGeom } from '../../engine/gl';
import { castModel, ezzatModel } from './witnessModel';
import type { Room } from '../../engine/room';
import type { Vec3 } from '../../engine/math';
import { LOOK } from '../../ui/look';
import type { LookId } from '../../ui/look';

/** The same room under three different lights. Only the light changes: the place, the people
 *  and the camera stay where they are. */
function lightFor(look: LookId): Pick<Room, 'lamp' | 'fill' | 'key' | 'amb' | 'win'> {
    if (look === '2') {
        // cold and clinical: one flat, hard, colourless light, and nothing to hide in
        return {
            lamp: { pos: [-0.3, 2.0, 0.4] as Vec3, dir: [0, -1, 0] as Vec3 },
            fill: { pos: [-0.2, 1.6, 0.6] as Vec3, color: [1.0, 1.12, 1.25] as Vec3, range: 6 },
            key: {
                pos: [0.86, 1.9, 0.62] as Vec3,
                dir: [0.55, -0.45, -0.95] as Vec3,
                color: [1.35, 1.42, 1.5] as Vec3,
                range: 6,
                cone: 0,
            },
            amb: 0.74,
            win: 1.1,
        };
    }
    if (look === '3') {
        // the street through the bars: almost no ambient, and the window does all of it
        return {
            lamp: { pos: [-0.3, 2.0, 0.4] as Vec3, dir: [0, -1, 0] as Vec3 },
            fill: { pos: [-0.5, 1.3, 0.95] as Vec3, color: [0.22, 0.2, 0.17] as Vec3, range: 1.1 },
            key: {
                pos: [0.86, 1.9, 0.62] as Vec3,
                dir: [0.55, -0.45, -0.95] as Vec3,
                color: [0.34, 0.4, 0.55] as Vec3,
                range: 2.2,
                cone: 0.5,
            },
            amb: 0.05,
            win: 0.6,
        };
    }
    // dark and close: one warm source, and everything else falls off into the room
    return {
        lamp: { pos: [-0.34, 1.74, 0.02] as Vec3, dir: [0, -1, 0] as Vec3 },
        fill: { pos: [-0.5, 1.3, 0.95] as Vec3, color: [1.1, 0.72, 0.42] as Vec3, range: 4.6 },
        key: {
            pos: [0.86, 1.9, 0.62] as Vec3,
            dir: [0.55, -0.45, -0.95] as Vec3,
            color: [3.0, 2.1, 1.15] as Vec3,
            range: 3.2,
            cone: 0.4,
        },
        amb: 0.36,
        win: 0.7,
    };
}

/** How bright the window's shape lands, per direction. */
function patchTint(look: LookId): Vec3 {
    if (look === '2') return [0.26, 0.3, 0.34];
    if (look === '3') return [0.5, 0.8, 1.35];
    return [0.62, 0.44, 0.24];
}

const woodTile = 0.55;
const plasterTile = 1.4;

export function buildRoom(): Room {
    const plaster = emptyGeom();
    const floor = emptyGeom();
    const wood = emptyGeom();
    const brass = emptyGeom();
    const fabric = emptyGeom();
    const metal = emptyGeom();
    const paper = emptyGeom();
    const night = emptyGeom();
    const newsGeom = emptyGeom();
    const lightGeom = emptyGeom();
    const glowGeom = emptyGeom();

    const W = 2.2; // half width x
    const D = 2.4; // half depth z
    const H = 2.6;

    // shell
    addBox(plaster, [-W - 0.12, 0, -D - 0.12], [W + 0.12, H, -D], plasterTile);
    addBox(plaster, [-W - 0.12, 0, D], [W + 0.12, H, D + 0.12], plasterTile);
    addBox(plaster, [-W - 0.12, 0, -D], [-W, H, D], plasterTile);
    addBox(plaster, [-W, H, -D], [W, H + 0.1, D], plasterTile);
    addBox(floor, [-W, -0.06, -D], [W, 0, D], 1.1);

    // skirting
    addBox(wood, [-W, 0, -D], [W, 0.11, -D + 0.03], woodTile);
    addBox(wood, [-W, 0, D - 0.03], [W, 0.11, D], woodTile);
    addBox(wood, [-W, 0, -D], [-W + 0.03, 0.11, D], woodTile);
    addBox(wood, [W - 0.03, 0, -D], [W, 0.11, D], woodTile);

    // ---- door wall (north, z = -D) ----
    const doorX0 = -1.95;
    const doorX1 = -1.0;
    addBox(wood, [doorX0 - 0.07, 0, -D], [doorX0, 2.16, -D + 0.07], woodTile); // jamb
    addBox(wood, [doorX1, 0, -D], [doorX1 + 0.07, 2.16, -D + 0.07], woodTile);
    addBox(wood, [doorX0 - 0.07, 2.08, -D], [doorX1 + 0.07, 2.16, -D + 0.07], woodTile);
    addBox(wood, [doorX0, 0.01, -D + 0.005], [doorX1, 2.07, -D + 0.055], 0.62); // the leaf
    // panels
    addBox(wood, [doorX0 + 0.13, 1.25, -D + 0.05], [doorX1 - 0.13, 1.9, -D + 0.062], 0.3);
    addBox(wood, [doorX0 + 0.13, 0.3, -D + 0.05], [doorX1 - 0.13, 1.1, -D + 0.062], 0.3);
    // lock, handle side at doorX1
    addBox(brass, [doorX1 - 0.14, 1.0, -D + 0.05], [doorX1 - 0.06, 1.16, -D + 0.1], 0.12);
    addBox(brass, [doorX1 - 0.1, 0.99, -D + 0.1], [doorX1 - 0.08, 1.02, -D + 0.17], 0.1);

    // coat rack + coat
    addBox(wood, [-0.66, 0, -D + 0.05], [-0.58, 1.95, -D + 0.13], 0.4);
    addBox(wood, [-0.78, 1.86, -D + 0.06], [-0.46, 1.94, -D + 0.12], 0.4);
    addBox(fabric, [-0.84, 0.92, -D + 0.02], [-0.4, 1.84, -D + 0.3], 0.5);

    // photo frame
    addBox(wood, [0.16, 1.48, -D + 0.01], [0.62, 1.84, -D + 0.05], 0.3);
    addBox(paper, [0.2, 1.52, -D + 0.05], [0.58, 1.8, -D + 0.056], 0.42);

    // ---- east wall (x = W): window + wardrobe ----
    const winZ0 = -1.7;
    const winZ1 = -0.7;
    const winY0 = 0.95;
    const winY1 = 2.05;
    // the wall is built around the opening, not across it: the street light has to reach the
    // floor through the frame, so the wall itself must not stand in the light's way
    addBox(plaster, [W, 0, -D], [W + 0.12, winY0, D], plasterTile);
    addBox(plaster, [W, winY1, -D], [W + 0.12, H, D], plasterTile);
    addBox(plaster, [W, winY0, -D], [W + 0.12, winY1, winZ0], plasterTile);
    addBox(plaster, [W, winY0, winZ1], [W + 0.12, winY1, D], plasterTile);
    addBox(night, [W - 0.02, winY0, winZ0], [W - 0.005, winY1, winZ1], 1.4);
    addBox(wood, [W - 0.09, winY0 - 0.08, winZ0 - 0.08], [W, winY1 + 0.08, winZ0], 0.4);
    addBox(wood, [W - 0.09, winY0 - 0.08, winZ1], [W, winY1 + 0.08, winZ1 + 0.08], 0.4);
    addBox(wood, [W - 0.09, winY1, winZ0], [W, winY1 + 0.08, winZ1], 0.4);
    addBox(wood, [W - 0.09, winY0 - 0.09, winZ0], [W, winY0, winZ1], 0.4);
    addBox(wood, [W - 0.12, winY0 - 0.14, winZ0 - 0.12], [W, winY0 - 0.08, winZ1 + 0.12], 0.5); // sill
    for (let i = 0; i < 5; i++) {
        const z = winZ0 + ((winZ1 - winZ0) * (i + 0.5)) / 5;
        addBox(metal, [W - 0.06, winY0, z - 0.012], [W - 0.03, winY1, z + 0.012], 0.3);
    }
    addBox(metal, [W - 0.06, winY0 + 0.5, winZ0], [W - 0.03, winY0 + 0.53, winZ1], 0.3);

    addBox(wood, [W - 0.46, 0, 0.5], [W - 0.02, 2.05, 1.78], woodTile); // wardrobe
    addBox(metal, [W - 0.5, 1.0, 0.98], [W - 0.46, 1.06, 1.06], 0.2);
    addBox(metal, [W - 0.5, 1.0, 1.2], [W - 0.46, 1.06, 1.28], 0.2);

    // ---- south wall (z = D): shelf, dresser, mirror ----
    addBox(wood, [-1.72, 1.4, D - 0.2], [-0.68, 1.47, D - 0.01], 0.4); // shelf plank
    addBox(wood, [-1.68, 1.12, D - 0.05], [-1.62, 1.4, D - 0.01], 0.3);
    addBox(wood, [-0.78, 1.12, D - 0.05], [-0.72, 1.4, D - 0.01], 0.3);
    // candlestick (the one that is left)
    addCylinder(brass, -0.95, D - 0.1, 1.47, 1.52, 0.055, 12, 0.2);
    addCylinder(brass, -0.95, D - 0.1, 1.52, 1.68, 0.018, 8, 0.2);
    addCylinder(brass, -0.95, D - 0.1, 1.68, 1.73, 0.03, 8, 0.2);
    addCylinder(metal, -1.45, D - 0.11, 1.47, 1.56, 0.085, 10, 0.2); // tin box
    addBox(metal, [-1.54, 1.56, D - 0.2], [-1.36, 1.58, D - 0.02], 0.2);

    // dresser
    addBox(wood, [-0.2, 0, D - 0.42], [0.92, 0.86, D - 0.02], woodTile);
    addBox(wood, [-0.14, 0.06, D - 0.44], [0.2, 0.44, D - 0.4], 0.35);
    addBox(wood, [0.28, 0.06, D - 0.44], [0.86, 0.44, D - 0.4], 0.35);
    addBox(brass, [0.14, 0.24, D - 0.47], [0.26, 0.28, D - 0.44], 0.1);
    addBox(brass, [0.44, 0.24, D - 0.47], [0.56, 0.28, D - 0.44], 0.1);

    // ---- centre: desk, chair, body ----
    addBox(wood, [-1.02, 0.74, 0.24], [0.42, 0.8, 0.96], woodTile); // top
    addBox(wood, [-1.0, 0.6, 0.28], [0.4, 0.74, 0.9], 0.4);
    for (const [lx, lz] of [[-0.98, 0.28], [0.36, 0.28], [-0.98, 0.9], [0.36, 0.9]] as number[][]) {
        addBox(wood, [lx, 0, lz], [lx + 0.06, 0.62, lz + 0.06], 0.3);
    }
    // the open hole the drawer slides out of
    addBox(metal, [-0.02, 0.46, 0.24], [0.34, 0.7, 0.27], 0.3);

    // two cups
    addCylinder(metal, -0.62, 0.52, 0.8, 0.88, 0.035, 10, 0.15);
    addCylinder(metal, -0.2, 0.44, 0.8, 0.88, 0.035, 10, 0.15);
    // telephone
    addBox(metal, [0.06, 0.8, 0.46], [0.34, 0.86, 0.66], 0.2);
    addBox(metal, [0.08, 0.86, 0.48], [0.32, 0.89, 0.56], 0.15);

    // chair (frame only; the body is drawn separately)
    addBox(wood, [-0.62, 0.42, -0.34], [-0.02, 0.48, 0.26], 0.4);
    addBox(wood, [-0.62, 0.48, -0.38], [-0.02, 1.02, -0.3], 0.4);
    for (const [lx, lz] of [[-0.6, -0.32], [-0.06, -0.32], [-0.6, 0.2], [-0.06, 0.2]] as number[][]) {
        addBox(wood, [lx, 0, lz], [lx + 0.05, 0.44, lz + 0.05], 0.3);
    }

    // pendant lamp
    addBox(metal, [-0.33, 2.2, 0.37], [-0.27, H, 0.43], 0.2);
    addCylinder(metal, -0.3, 0.4, 2.06, 2.2, 0.2, 14, 0.3);
    addCylinder(brass, -0.3, 0.4, 2.04, 2.07, 0.09, 10, 0.2);

    // ---- what the room says about the man who lives in it ----
    // the shoes he stepped out of
    addBox(fabric, [0.3, 0, -0.98], [0.52, 0.085, -0.7], 0.3);
    addBox(fabric, [0.54, 0, -0.96], [0.76, 0.085, -0.68], 0.3);
    // a socket, low on the wall between the window and the wardrobe
    addBox(metal, [W - 0.02, 0.98, -0.55], [W - 0.004, 1.09, -0.43], 0.2);
    // the paper he was reading, folded on the floor where he put it down
    addBox(newsGeom, [0.86, 0.004, -1.06], [1.32, 0.016, -0.78], 0.46);
    // the shape the barred window throws, lying across the floor at an angle: built around its
    // own middle, its long side running the way the light travels and its narrow side the
    // window's width, so the five bars come out as five stripes lying along the floor
    addBox(lightGeom, [-0.5, 0, -0.86], [0.5, 0.008, 0.86], 1);
    // and the window itself, seen from inside a dark room: a barred panel of street light
    addBox(glowGeom, [-0.01, -0.55, -0.5], [0.01, 0.55, 0.5], 1);


    // ---- what else a flat keeps: the things that make a room lived in ----
    // curtains on a rod, drawn half across the glass
    addBox(brass, [W - 0.19, 2.18, winZ0 - 0.34], [W - 0.14, 2.21, winZ1 + 0.34], 0.2);
    addBox(fabric, [W - 0.2, 0.92, winZ0 - 0.3], [W - 0.11, 2.18, winZ0 - 0.02], 0.55);
    addBox(fabric, [W - 0.2, 0.92, winZ1 + 0.02], [W - 0.11, 2.18, winZ1 + 0.3], 0.55);
    // the mat in the middle of the floor, worn thin where feet cross it
    addBox(fabric, [-1.15, 0.002, -0.78], [0.45, 0.012, 0.34], 0.85);
    // paint worn off the doorframe where hands go, and off the edge of the door
    addBox(paper, [doorX1, 0.94, -D + 0.02], [doorX1 + 0.014, 1.36, -D + 0.065], 0.4);
    addBox(paper, [doorX0 + 0.01, 0.88, -D + 0.06], [doorX0 + 0.03, 1.3, -D + 0.07], 0.4);
    addBox(paper, [doorX1 - 0.2, 1.02, -D + 0.056], [doorX1 - 0.02, 1.14, -D + 0.06], 0.3);
    // a clock on the wall by the door, stopped at the hour the flat went quiet
    addBox(paper, [0.92, 1.84, -D + 0.012], [1.2, 2.12, -D + 0.028], 0.3);
    addBox(brass, [0.9, 1.82, -D + 0.008], [1.22, 1.86, -D + 0.032], 0.1);
    addBox(brass, [0.9, 2.1, -D + 0.008], [1.22, 2.14, -D + 0.032], 0.1);
    addBox(brass, [0.9, 1.82, -D + 0.008], [0.94, 2.14, -D + 0.032], 0.1);
    addBox(brass, [1.18, 1.82, -D + 0.008], [1.22, 2.14, -D + 0.032], 0.1);
    addBox(brass, [1.055, 1.9, -D + 0.03], [1.07, 2.0, -D + 0.036], 0.1);
    addBox(brass, [1.02, 1.97, -D + 0.03], [1.07, 1.995, -D + 0.036], 0.1);
    // the papers he was going through, on the desk and one dropped on the floor
    addBox(paper, [-0.72, 0.8, 0.28], [-0.36, 0.816, 0.62], 0.4);
    addBox(paper, [-0.66, 0.816, 0.32], [-0.3, 0.83, 0.58], 0.35);
    addBox(paper, [0.08, 0.002, -1.16], [0.44, 0.013, -0.9], 0.45);
    // a kettle and a glass on the dresser
    addCylinder(metal, 0.52, D - 0.22, 0.86, 1.06, 0.085, 12, 0.2);
    addBox(metal, [0.6, 0.92, D - 0.26], [0.7, 0.96, D - 0.22], 0.15);
    addCylinder(metal, 0.24, D - 0.2, 0.86, 0.96, 0.032, 10, 0.15);
    // the stool she pulls up to the dresser
    addBox(wood, [-1.55, 0.42, 1.35], [-1.15, 0.47, 1.75], 0.4);
    for (const [lx, lz] of [[-1.53, 1.37], [-1.19, 1.37], [-1.53, 1.71], [-1.19, 1.71]] as number[][]) {
        addBox(wood, [lx, 0, lz], [lx + 0.05, 0.44, lz + 0.05], 0.3);
    }

    // ---- the body, in its own local space: origin on the floor under the chair ----
    const bodyGeom = emptyGeom();
    // a man who died sitting at his desk: hips on the chair, chest folded forward over the
    // desk edge, head hanging, one arm down, one arm on the desk, legs under the desk.
    // Local origin is the floor under the chair. Everything is in metres.
    addBox(bodyGeom, [-0.17, 0.44, -0.16], [0.17, 0.6, 0.16], 0.3); // hips on the seat, sat back
    addBox(bodyGeom, [-0.15, 0.58, -0.2], [0.15, 0.78, 0.06], 0.3); // lower back against the chair
    addBox(bodyGeom, [-0.16, 0.74, -0.18], [0.16, 0.94, 0.12], 0.3); // chest
    addBox(bodyGeom, [-0.22, 0.9, -0.16], [0.22, 1.0, 0.1], 0.3); // shoulder line, wider than the chest
    addSphere(bodyGeom, [-0.26, 0.99, 0.0], 0.075, 8, 6); // left shoulder, riding higher
    addSphere(bodyGeom, [0.25, 0.89, 0.0], 0.07, 8, 6); // right shoulder, dropped
    addBox(bodyGeom, [-0.06, 0.96, -0.1], [0.06, 1.08, 0.02], 0.2); // neck
    addBox(bodyGeom, [-0.32, 0.62, -0.1], [-0.2, 0.92, 0.08], 0.25); // left upper arm
    addBox(bodyGeom, [-0.3, 0.44, 0.0], [-0.19, 0.64, 0.24], 0.25); // left forearm, down to the thigh
    addBox(bodyGeom, [-0.29, 0.42, 0.2], [-0.19, 0.52, 0.36], 0.2); // left hand on the thigh
    addBox(bodyGeom, [0.34, 0.42, -0.2], [0.46, 0.9, 0.0], 0.25); // right arm, hanging clear of the chair
    addBox(bodyGeom, [0.34, 0.26, -0.22], [0.45, 0.42, -0.04], 0.2); // right hand, in the gap
    addBox(bodyGeom, [-0.18, 0.4, 0.1], [-0.02, 0.54, 0.5], 0.3); // left thigh
    addBox(bodyGeom, [0.02, 0.4, 0.1], [0.18, 0.54, 0.5], 0.3); // right thigh
    addBox(bodyGeom, [-0.18, 0.06, 0.44], [-0.02, 0.42, 0.56], 0.3); // left shin
    addBox(bodyGeom, [0.02, 0.06, 0.44], [0.18, 0.42, 0.56], 0.3); // right shin
    addBox(bodyGeom, [-0.18, 0.0, 0.54], [-0.01, 0.08, 0.7], 0.2); // left shoe
    addBox(bodyGeom, [0.01, 0.0, 0.54], [0.18, 0.08, 0.7], 0.2); // right shoe

    // the head and hands are their own part, so they can carry skin rather than coat
    const headGeom = emptyGeom();
    addSphere(headGeom, [0.03, 1.15, -0.02], 0.14, 12, 8); // head, lolled back
    addBox(headGeom, [-0.09, 1.2, -0.14], [0.15, 1.28, 0.04], 0.2); // crown and hair
    addBox(headGeom, [-0.04, 1.05, 0.06], [0.11, 1.17, 0.15], 0.2); // face, tipped down and turned

    // ---- the drawer, pulled out later in the case ----
    const drawerGeom = emptyGeom();
    addBox(drawerGeom, [-0.17, -0.11, -0.2], [0.17, 0.11, 0.2], 0.4);
    addBox(drawerGeom, [-0.06, -0.03, 0.19], [0.06, 0.05, 0.24], 0.2);
    addBox(drawerGeom, [-0.04, 0.0, 0.24], [0.04, 0.03, 0.28], 0.1);

    // ---- the mirror on the far wall: a real reflection, drawn by the engine ----
    const mirrorGeom = emptyGeom();
    addQuad(
        mirrorGeom,
        [[-0.34, -0.46, 0], [0.34, -0.46, 0], [0.34, 0.46, 0], [-0.34, 0.46, 0]],
        [0, 0, 1],
        [[0, 0], [1, 0], [1, 1], [0, 1]],
    );

    return {
        parts: [
            { geom: plaster, tex: 'plaster', tint: [1, 1, 1] },
            { geom: floor, tex: 'floor', tint: [1, 1, 1] },
            { geom: wood, tex: 'wood', tint: [1, 1, 1], shine: 0.12 },
            { geom: brass, tex: 'brass', tint: [1, 1, 1], shine: 0.85 },
            { geom: fabric, tex: 'fabric', tint: [1, 1, 1] },
            { geom: metal, tex: 'metal', tint: [1, 1, 1], shine: 0.4 },
            { geom: paper, tex: 'paper', tint: [1, 1, 1] },
            { geom: night, tex: 'night', tint: [1, 1, 1], noShadow: true },
        ],
        props: [
            ...ezzatModel([1.42, 0, -0.35], Math.PI + 0.25),
            // the doorman's wife, just inside the door, and the boy from the shop by the window:
            // the three people this case turns on, standing in the room it happened in
            ...castModel('omsaber', [1.02, 0, 1.86], Math.PI + 0.42),
            ...castModel('karim', [1.34, 0, -1.42], Math.PI - 0.18),
            { part: { geom: newsGeom, tex: 'news', tint: [1.05, 1.02, 0.95] }, at: [0, 0, 0] },
            // the window's light where it lands: the street through five bars, laid on the floor
            // at the angle the light comes in at
            {
                part: { geom: lightGeom, tex: 'light', tint: patchTint(LOOK), emissive: true },
                at: [-0.12, 0.006, -0.82],
                yaw: -1.41,
            },
            ...(LOOK === '3'
                ? [
                      {
                          part: { geom: glowGeom, tex: 'light', tint: [0.85, 1.0, 1.25] as Vec3, emissive: true },
                          at: [W - 0.04, 1.5, -1.2],
                      },
                  ]
                : []),
            // the man at the desk: shifts a little lower once the player has seen him properly
            {
                part: { geom: bodyGeom, tex: 'plaster', tint: [0.42, 0.39, 0.35] },
                at: [-0.32, 0, -0.06],
                from: 2,
                to: [-0.32, -0.0024, -0.06],
                hideInMirror: true,
            },
            // the head, in skin
            {
                part: { geom: headGeom, tex: 'plaster', tint: [0.62, 0.5, 0.42] },
                at: [-0.32, 0, -0.06],
                hideInMirror: true,
                faceCamera: true,
            },
            // the drawer, pulled out later in the case
            {
                part: { geom: drawerGeom, tex: 'wood', tint: [1, 1, 1] },
                at: [0.16, 0.58, 0.235],
                from: 3,
                to: [0.16, 0.58, -0.025],
            },
        ],
        hots: [
            { id: 'witness:ezzat', center: [1.42, 1.10, -0.35], half: [0.28, 0.61, 0.15], eye: [1.0, 1.57, -1.28], look: [1.42, 1.23, -0.35] },
            { id: 'door', center: [-1.47, 1.1, -D + 0.05], half: [0.5, 1.05, 0.08], eye: [-1.47, 1.42, -1.25], look: [-1.47, 1.12, -D + 0.05] },
            { id: 'lock', center: [-1.1, 1.08, -D + 0.08], half: [0.1, 0.12, 0.08], eye: [-1.12, 1.18, -1.62], look: [-1.1, 1.08, -D + 0.08] },
            { id: 'coat', center: [-0.62, 1.38, -D + 0.16], half: [0.24, 0.48, 0.18], eye: [-0.62, 1.44, -1.32], look: [-0.62, 1.34, -D + 0.16] },
            { id: 'photo', center: [0.39, 1.66, -D + 0.04], half: [0.24, 0.19, 0.06], eye: [0.39, 1.66, -1.5], look: [0.39, 1.66, -D + 0.04] },
            { id: 'body', center: [-0.32, 0.76, -0.12], half: [0.3, 0.46, 0.26], eye: [-1.9, 1.3, 0.1], look: [-0.34, 1.0, -0.04] },
            { id: 'desk', center: [-0.3, 0.82, 0.6], half: [0.78, 0.18, 0.44], eye: [-0.3, 1.42, 1.62], look: [-0.3, 0.84, 0.6] },
            { id: 'drawer', center: [0.16, 0.57, 0.25], half: [0.24, 0.15, 0.12], eye: [0.16, 1.06, -0.62], look: [0.16, 0.58, 0.24] },
            { id: 'phone', center: [0.2, 0.95, 0.56], half: [0.16, 0.09, 0.12], eye: [0.2, 1.28, 1.24], look: [0.2, 0.95, 0.56] },
            { id: 'shelf', center: [-1.2, 1.52, D - 0.12], half: [0.58, 0.22, 0.2], eye: [-1.2, 1.58, 1.32], look: [-1.2, 1.5, D - 0.12] },
            { id: 'wardrobe', center: [W - 0.24, 1.1, 1.14], half: [0.26, 1.06, 0.66], eye: [1.02, 1.4, 1.14], look: [W - 0.24, 1.16, 1.14] },
            { id: 'mirror', center: [0.45, 1.52, D - 0.04], half: [0.34, 0.46, 0.08], eye: [0.45, 1.56, 1.24], look: [0.45, 1.5, D - 0.04] },
            { id: 'window', center: [W - 0.04, 1.5, -1.2], half: [0.1, 0.58, 0.52], eye: [1.12, 1.52, -1.2], look: [W - 0.04, 1.5, -1.2] },
        ],
        // slot 0 is the mirror: the one name. Slots 1 to 6 are the short words, written low,
        // at the height of a short woman's hand.
        solids: [{ min: [doorX0, 0.01, -D + 0.005], max: [doorX1, 2.07, -D + 0.055] }], // the leaf standing shut
        decals: [
            { pos: [0.45, 1.52, D - 0.075], rotY: Math.PI, w: 0.5, h: 0.125 },
            { pos: [-W + 0.035, 0.62, 0.55], rotY: Math.PI / 2, w: 0.56, h: 0.14 },
            { pos: [0.42, 0.6, -D + 0.035], rotY: 0, w: 0.56, h: 0.14 },
            { pos: [-1.6, 0.64, D - 0.035], rotY: Math.PI, w: 0.56, h: 0.14 },
            { pos: [W - 0.035, 0.62, -0.3], rotY: -Math.PI / 2, w: 0.56, h: 0.14 },
            { pos: [1.42, 0.6, D - 0.035], rotY: Math.PI, w: 0.56, h: 0.14 },
            { pos: [-0.55, 0.58, -D + 0.035], rotY: 0, w: 0.56, h: 0.14 },
        ],
        mirror: { geom: mirrorGeom, plane: [0.45, 1.52, D - 0.07], normal: [0, 0, -1] },
        // where the player may walk: the floor of this flat, minus the furniture in it
        walk: {
            bounds: { x0: -1.6, z0: -1.8, x1: 1.6, z1: 1.8 },
            obstacles: [
                { x0: 1.23, x1: 1.61, z0: -0.49, z1: -0.20, clear: 0.08 }, // witness
                // the desk keeps her a stride back, not against it: the drawer face and the
                // desk edge have to stay inside the frame when she walks up and taps
                { x0: -1.08, z0: -0.85, x1: 0.48, z1: 1.02 }, // desk
                { x0: -0.68, z0: -0.44, x1: 0.04, z1: 0.32 }, // chair
                { x0: 1.7, z0: 0.44, x1: 2.2, z1: 1.84 }, // wardrobe
                { x0: -0.26, z0: 1.96, x1: 0.98, z1: 2.4 }, // dresser
                { x0: -1.78, z0: 2.18, x1: -0.62, z1: 2.4 }, // shelf
                { x0: -1.58, z0: 1.32, x1: -1.12, z1: 1.78 }, // stool
            ],
        },
        // the player comes in at the door and faces into the room
        spawn: { at: [-1.18, -1.88], yaw: Math.PI - 0.52, pitch: -0.12 },
        contacts: [
            { pos: [-0.3, 0, 0.6], w: 1.9, d: 1.1 },
            { pos: [-0.32, 0, -0.06], w: 0.9, d: 0.9 },
            { pos: [W - 0.24, 0, 1.14], w: 1.0, d: 1.5 },
            { pos: [0.36, 0, D - 0.24], w: 1.4, d: 0.7 },
            { pos: [-1.2, 0, D - 0.12], w: 1.2, d: 0.5 },
            // and the ones the three of them cast, standing where they stand
            { pos: [1.42, 0, -0.35], w: 0.8, d: 1.1 },
            { pos: [1.02, 0, 1.86], w: 0.8, d: 1.0 },
            { pos: [1.34, 0, -1.42], w: 0.8, d: 1.0 },
        ],
        // the light is the direction: one warm source, or one flat clinical light, or the
        // street through the bars and almost nothing else
        ...lightFor(LOOK),
    };
}
