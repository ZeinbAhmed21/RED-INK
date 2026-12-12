// What a case file has to provide. The engine knows nothing about any case:
// it renders a room and shows text. Everything a case is made of lives in its own
// folder, so adding case 2 to 8 means adding a folder and one line in the registry.
//
// Nothing in this file may name case one: these are the shapes every case shares,
// and a case's own spot ids are its own strings, not a union of case one's ids.

import type React from '../vendor/react';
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

/** One line of the case's timeline. `at` is what its own source said; `corrected` is what that
 *  line really says once the case's proof is in hand, and `correctedNeeds` is that proof. A
 *  case with nothing to correct leaves both out.
 *
 *  `corrected` replaces whatever the line's source got wrong, so it is a time where the line
 *  is a time and a name where the line is about a person: one meaning, one field. It used to
 *  be called `fixed`, which read as a flag in one case and as a clock in another. */
export type TimelineItem = { at: string; text: string; needs: Need; corrected?: string; correctedNeeds?: Need[] };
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
    /** things that only exist inside the case's own mechanic, such as what the glass shows.
     *  They are tappable and have their own note, and they are not part of the count. */
    extraSpots?: Spot[];
    witnesses: Witness[];
    people: { id: string; text: string; rebut: string; right?: boolean }[];
    evidence: { id: string; text: string; rebut: string; right?: boolean }[];
    redLines: { x: number; y: number; text: string; rot: number }[];
    /** What a thing sounds like, for a case whose room is read by ear rather than by eye. A
     *  case that leaves this out is a case that is looked at, and its room says nothing when
     *  she listens. */
    sounds?: Record<string, string>;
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
    /** how the case names itself in its own bar, in its own words */
    caseLabel: string;
    /** what the detective is asked to answer when she sits down to accuse */
    ask: string;
    /** this case's own words for the place she works in, so no screen has to name it */
    placeName: string;
    /** the room's own sound under the street: 'studio' is a sealed room with no window */
    tone?: string;
    /** the hot that stands for the glass in this room, when the room does not call it 'mirror' */
    mirrorSpot?: string;
    roomWord: string;
    enterLabel: string;
    returnLabel: string;
    whoLabel: string;
    whoHint: string;
    /** what the room is called to a screen reader */
    roomLabel: string;
    /** the line the room says over her shoulder, for how much of it she has looked at */
    whisperFor: (found: number) => string;
    /** the one moment the room changes: what she must have looked at, and how many answers she
     *  must have heard, for it to happen the next time she walks in */
    setPiece: { needs: Need[]; answers: number };
    /** how far the room has moved along its own changes, from this case's progress */
    stageOf: (save: { wrongs: number; visits: number; gap: boolean }) => number;
    /** the file as she reads it before going in, and the last page once it is closed */
    brief: () => React.ReactNode;
    ending: (props: { closed: boolean }) => React.ReactNode;
    buildRoom: () => Room;
    data: CaseData;
    journal: CaseJournal;
};
