// Case 7: the missing chair. Its room, its voices, and the chair that does not belong to it.

import { BEFORE_ACCUSE, EVIDENCE, EXTRA, PEOPLE, RED_LINES, SPOTS, VICTIM, WITNESSES, WORDS } from './data';
import { EVIDENCE_GROUPS, QUESTIONS, SUSPECTS, TIMELINE, WHISPERS } from './journal';
import { Brief } from './brief';
import { Ending } from './ending';
import { buildRoom } from './room';
import { whisperFor } from '../whispers';
import type { Case } from '../types';

export const caseSeven: Case = {
    id: 7,
    title: 'الكرسي الناقص',
    caseLabel: 'القضية السابعة',
    placeName: 'أوضة شعبان',
    tone: 'flat',
    roomWord: 'الأوضة',
    enterLabel: 'ادخلي الأوضة',
    returnLabel: 'ارجعي للأوضة',
    setPiece: { needs: [{ spot: 'chair' }, { spot: 'dents' }, { spot: 'body' }], answers: 5 },
    stageOf: (s) => (s.gap ? 6 : Math.min(4, s.wrongs + Math.max(0, s.visits - 2))),
    roomLabel: 'أوضة بالايجار فوق حوش، ثلاثي الأبعاد',
    whisperFor: (found: number) => whisperFor(WHISPERS, found),
    whoLabel: 'اللي عندهم كلام',
    whoHint: 'تلاتة عندهم كلام. اسأليهم، وقارني اللي بيقولوه.',
    ask: 'مين اللي قتل شعبان الديب، وإيه الحاجة الواحدة اللي تثبت إنه هو؟',
    brief: Brief,
    ending: Ending,
    buildRoom,
    data: {
        victim: VICTIM,
        words: WORDS,
        beforeAccuse: BEFORE_ACCUSE,
        spots: SPOTS,
        extraSpots: EXTRA,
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
