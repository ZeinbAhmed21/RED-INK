// Case 2: the shop whose clock runs ahead. Its room, its papers and its people, in one folder.

import { BEFORE_ACCUSE, EVIDENCE, PEOPLE, RED_LINES, SPOTS, VICTIM, WITNESSES, WORDS } from './data';
import { EVIDENCE_GROUPS, QUESTIONS, SUSPECTS, TIMELINE, WHISPERS } from './journal';
import { Brief } from './brief';
import { Ending } from './ending';
import { buildRoom } from './room';
import { whisperFor } from '../whispers';
import type { Case } from '../types';

export const caseTwo: Case = {
    id: 2,
    title: 'الساعة اللي بتسبق ٢٠ دقيقة',
    caseLabel: 'القضية التانية',
    placeName: 'المحل',
    tone: 'shop',
    roomWord: 'المحل',
    enterLabel: 'ادخلي المحل',
    returnLabel: 'ارجعي للمحل',
    setPiece: { needs: [{ spot: 'clock' }, { spot: 'receipt' }, { spot: 'wrist' }], answers: 4 },
    stageOf: (s) => (s.gap ? 6 : Math.min(4, s.wrongs + Math.max(0, s.visits - 2))),
    roomLabel: 'محل صابر شلبي، ثلاثي الأبعاد',
    whisperFor: (found: number) => whisperFor(WHISPERS, found),
    whoLabel: 'اللي عنده كلام',
    whoHint: 'تلاتة عندهم كلام. اسأليهم، وقارني اللي بيقولوه.',
    ask: 'مين كان في المحل وقت ما ' + VICTIM + ' مات؟',
    brief: Brief,
    ending: Ending,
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
