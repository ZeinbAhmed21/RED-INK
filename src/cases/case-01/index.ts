// Case 1: the locked flat. Its room, its papers and its people, in one folder.

import { BEFORE_ACCUSE, EVIDENCE, PEOPLE, RED_LINES, SPOTS, VICTIM, WITNESSES, WORDS } from './data';
import { EVIDENCE_GROUPS, QUESTIONS, SUSPECTS, TIMELINE, WHISPERS } from './journal';
import { Brief } from './brief';
import { Ending } from './ending';
import { buildRoom } from './room';
import { whisperFor } from '../whispers';
import type { Case } from '../types';

export const caseOne: Case = {
    id: 1,
    title: 'الشقة المقفولة',
    caseLabel: 'القضية الأولى',
    placeName: 'الشقة',
    tone: 'flat',
    roomWord: 'الأوضة',
    enterLabel: 'ادخلي الشقة',
    returnLabel: 'ارجعي للأوضة',
    setPiece: { needs: [{ spot: 'door' }, { spot: 'lock' }, { spot: 'body' }], answers: 8 },
    stageOf: (s) => Math.min(6, s.wrongs + Math.max(0, s.visits - 2)),
    roomLabel: 'أوضة فتحي عبد العال، ثلاثي الأبعاد',
    whisperFor: (found: number) => whisperFor(WHISPERS, found),
    whoLabel: 'في العمارة',
    whoHint: 'تلاتة في العمارة. اسأليهم، وقارني اللي بيقولوه.',
    ask: 'مين قفل باب الشقة من بره وقتل ' + VICTIM + '؟',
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
