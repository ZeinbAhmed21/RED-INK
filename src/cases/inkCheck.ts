// A dev-time check over every case's red ink. The ink words are painted into the slots a
// room declares, so a room whose slots do not cover its words leaves words unreadable, and
// a slot that faces into its own wall is a word nobody can ever see. Both are cheap to
// measure and impossible to see in a screenshot when the case is still fresh.

import { CASES, getCase } from './index';

export type InkProblem = {
    caseN: number;
    kind: 'count' | 'facing' | 'obstacle';
    detail: string;
};

/** The way a slot's face points: planeGeom lays the quad in XY facing +z, and a slot turns
 *  it about the vertical axis by rotY. */
export function slotNormal(rotY: number): [number, number, number] {
    return [Math.sin(rotY), 0, Math.cos(rotY)];
}

export function checkInk(): InkProblem[] {
    const out: InkProblem[] = [];
    for (const meta of CASES) {
        const c = getCase(meta.n);
        if (!c) continue;
        let room;
        try {
            room = c.buildRoom();
        } catch (e) {
            out.push({ caseN: meta.n, kind: 'count', detail: 'the room could not be built' });
            continue;
        }
        // slot 0 is the name: it is what the ink writes when the case is closed, and the
        // words follow it, one slot each
        const need = 1 + c.data.words.length;
        if (room.decals.length < need) {
            out.push({
                caseN: meta.n,
                kind: 'count',
                detail: 'needs ' + need + ' slots for the name and ' + c.data.words.length + ' words, has ' + room.decals.length,
            });
        }
        // A room has no box to measure against: its walls are blockers, and a slot's face is
        // wrong when the point just in front of it lands inside one of them. That is what
        // "the word is painted facing into its own wall" means, and it is the only version of
        // the test the rooms can actually answer.
        const blockers = room.blockers || [];
        room.decals.forEach((s, i) => {
            const n = slotNormal(s.rotY);
            const p = [s.pos[0] + n[0] * 0.12, s.pos[1], s.pos[2] + n[2] * 0.12];
            const intoWall = blockers.some(
                (b) =>
                    p[0] > b.center[0] - b.half[0] &&
                    p[0] < b.center[0] + b.half[0] &&
                    p[1] > b.center[1] - b.half[1] &&
                    p[1] < b.center[1] + b.half[1] &&
                    p[2] > b.center[2] - b.half[2] &&
                    p[2] < b.center[2] + b.half[2],
            );
            if (intoWall) {
                out.push({
                    caseN: meta.n,
                    kind: 'facing',
                    detail:
                        'slot ' + i + ' at [' + s.pos.join(', ') + '] turns its face to [' + n.map((v) => v.toFixed(2)).join(', ') + '] and the wall is right in front of it',
                });
            }
            // furniture is a footprint on the floor with no height, so only a word low
            // enough to be behind it can be hidden by it
            const blocked =
                s.pos[1] < 1.3 &&
                room.walk.obstacles.some((o) => p[0] > o.x0 && p[0] < o.x1 && p[2] > o.z0 && p[2] < o.z1 && !o.clear);
            if (blocked) {
                out.push({
                    caseN: meta.n,
                    kind: 'obstacle',
                    detail: 'slot ' + i + ' faces something she cannot walk through',
                });
            }
        });
    }
    return out;
}
