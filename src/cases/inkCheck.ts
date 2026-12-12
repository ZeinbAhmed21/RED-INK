// A dev-time check over every case's red ink. It asks four things: whether a room offers a slot
// for the name and for each word, whether two slots sit on top of each other, which way each
// slot faces, and whether a slot is painted inside something solid. The last one reads the
// room's own `solids`: a room that declares none is a room where a buried word cannot be seen
// by this check, and cases 7 and 8 should declare theirs as they are written. The ink words are painted into the slots a
// room declares, so a room whose slots do not cover its words leaves words unreadable, and
// a slot that faces into its own wall is a word nobody can ever see. Both are cheap to
// measure and impossible to see in a screenshot when the case is still fresh.

import { CASES, getCase } from './index';

export type InkProblem = {
    caseN: number;
    kind: 'count' | 'facing' | 'buried';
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
        // A room has no box to measure against, and furniture is a footprint with no height,
        // so the only thing this can honestly measure is which way a slot faces. A word that
        // faces into the room faces the place she stands; a word that faces its own wall turns
        // away from it. This works in every room, including the ones with no blockers.
        // A word painted inside something solid can never be seen. The room says what is solid
        // (a door leaf, a metal plate); a word on a wall sits on the wall's face, outside it.
        const INSET = 0.01;
        (room.solids || []).forEach((solid) => {
            room.decals.forEach((s, i) => {
                const buried =
                    s.pos[0] > solid.min[0] + INSET &&
                    s.pos[0] < solid.max[0] - INSET &&
                    s.pos[1] > solid.min[1] + INSET &&
                    s.pos[1] < solid.max[1] - INSET &&
                    s.pos[2] > solid.min[2] + INSET &&
                    s.pos[2] < solid.max[2] - INSET;
                if (buried) {
                    out.push({
                        caseN: meta.n,
                        kind: 'buried',
                        detail: 'slot ' + i + ' at [' + s.pos.join(', ') + '] is inside a solid piece, so it can never be seen',
                    });
                }
            });
        });
        const inside = room.spawn.at;
        room.decals.forEach((s, i) => {
            const n = slotNormal(s.rotY);
            const toRoom = [inside[0] - s.pos[0], 0, inside[1] - s.pos[2]];
            const reach = Math.hypot(toRoom[0], toRoom[2]) || 1;
            const dot = (n[0] * toRoom[0] + n[2] * toRoom[2]) / reach;
            if (dot <= 0.05) {
                out.push({
                    caseN: meta.n,
                    kind: 'facing',
                    detail:
                        'slot ' + i + ' at [' + s.pos.join(', ') + '] turns to [' + n.map((v) => v.toFixed(2)).join(', ') + '], away from where she stands',
                });
            }
            room.decals.forEach((o, j) => {
                if (j <= i) return;
                const apart =
                    Math.abs(s.pos[0] - o.pos[0]) > (s.w + o.w) / 2 ||
                    Math.abs(s.pos[1] - o.pos[1]) > (s.h + o.h) / 2 ||
                    Math.abs(s.pos[2] - o.pos[2]) > 0.2;
                if (!apart) {
                    out.push({
                        caseN: meta.n,
                        kind: 'count',
                        detail: 'slots ' + i + ' and ' + j + ' sit on top of each other, so one word can never be read',
                    });
                }
            });
        });
    }
    return out;
}
