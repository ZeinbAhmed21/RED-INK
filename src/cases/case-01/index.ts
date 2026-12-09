// Case 1: the locked flat. Its room, its papers and its people, in one folder.

import { BEFORE_ACCUSE, EVIDENCE, PEOPLE, RED_LINES, SPOTS, VICTIM, WITNESSES, WORDS } from './data';
import { EVIDENCE_GROUPS, QUESTIONS, SUSPECTS, TIMELINE, WHISPERS } from './journal';
import { buildRoom } from './room';
import type { Case } from '../types';

export const caseOne: Case = {
    id: 1,
    title: 'الشقة المقفولة',
    buildRoom,
    data: {
        victim: VICTIM,
        words: WORDS,
        beforeAccuse: BEFORE_ACCUSE,
        spots: SPOTS,
        witnesses: WITNESSES,
        people: PEOPLE,
        evidence: EVIDENCE,
        redLines: RED_LINES,
    },
    journal: {
        timeline: TIMELINE,
        questions: QUESTIONS,
        suspects: SUSPECTS,
        evidenceGroups: EVIDENCE_GROUPS,
        whispers: WHISPERS,
    },
};

