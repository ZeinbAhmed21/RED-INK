// What a case file has to provide. The engine knows nothing about any case:
// it renders a room and shows text. Everything a case is made of lives in its own
// folder, so adding case 2 to 8 means adding a folder and one line in the registry.

import type { Room } from '../engine/room';
import type { Question, Spot, SpotId, Witness } from './case-01/data';
import type { QuestionItem, Suspect, TimelineItem } from './case-01/journal';

export type CaseId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type CaseMeta = { n: number; title: string; open: boolean };

export type CaseData = {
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
    evidenceGroups: { label: string; spots: SpotId[] }[];
    whispers: string[];
};

export type Case = {
    id: CaseId;
    title: string;
    buildRoom: () => Room;
    data: CaseData;
    journal: CaseJournal;
};

export type { Question, Spot, SpotId, Witness };

