// What a case file has to provide. The engine knows nothing about any case:
// it renders a room and shows text. Everything a case is made of lives in its own
// folder, so adding case 2 to 8 means adding a folder and one line in the registry.
//
// Nothing in this file may name case one: these are the shapes every case shares,
// and a case's own spot ids are its own strings, not a union of case one's ids.

import type { Room } from '../engine/room';

export type CaseId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type CaseMeta = { n: number; title: string; open: boolean };

/** One thing in a room a player can look at, and where it sits on the room's wall plan. */
export type Spot = {
    id: string;
    label: string;
    note: string;
    noteAfter?: string;
    afterWitness?: string;
    x: number;
    y: number;
    w: number;
    h: number;
    dx: number;
    dy: number;
};

export type Question = { id: string; text: string; answer: string; needs?: string };

export type Witness = {
    id: string;
    name: string;
    role: string;
    intro: string;
    questions: Question[];
};

/** What a journal line waits for: a spot the player has looked at, or an answer they have heard. */
export type Need = { spot?: string; said?: [string, string] };

/** One line of the case's timeline. `at` is the time its own source gave; `fixed` is the time
 *  it really was, once the case's own proof is in hand, and `fixedNeeds` is that proof. A case
 *  with no proof to correct anything leaves both out. */
export type TimelineItem = { at: string; text: string; needs: Need; fixed?: string; fixedNeeds?: Need[] };
export type QuestionItem = { text: string; needs: Need };
export type SuspectNote = { text: string; needs: Need };
export type Suspect = { id: string; name: string; role: string; notes: SuspectNote[] };

export type CaseData = {
    /** the dead person's name, in the case's own words, for the shell to print */
    victim: string;
    /** the words the red ink spells out, one per mistake, in the case's own words */
    words: string[];
    /** what the player must have heard before an accusation is allowed to start */
    beforeAccuse: Need[];
    spots: Spot[];
    witnesses: Witness[];
    people: { id: string; text: string; rebut: string; right?: boolean }[];
    evidence: { id: string; text: string; rebut: string; right?: boolean }[];
    redLines: { x: number; y: number; text: string; rot: number }[];
};

export type CaseJournal = {
    timeline: TimelineItem[];
    questions: QuestionItem[];
    suspects: Suspect[];
    evidenceGroups: { label: string; spots: string[] }[];
    whispers: string[];
};

export type Case = {
    id: CaseId;
    title: string;
    buildRoom: () => Room;
    data: CaseData;
    journal: CaseJournal;
};
