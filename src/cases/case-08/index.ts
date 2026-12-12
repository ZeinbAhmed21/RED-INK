// Case 8: the blind witness. Its flat, its voices, and the one account that has never been
// wrong because it was never made of looking.

import { BEFORE_ACCUSE, EVIDENCE, EXTRA, PEOPLE, RED_LINES, SOUNDS, SPOTS, VICTIM, WITNESSES, WORDS } from './data';
import { EVIDENCE_GROUPS, QUESTIONS, SUSPECTS, TIMELINE, WHISPERS } from './journal';
import { Brief } from './brief';
import { Ending } from './ending';
import { buildRoom } from './room';
import { whisperFor } from '../whispers';
import type { Case } from '../types';

export const caseEight: Case = {
    id: 8,
    title: 'الشاهدة العمياء',
    caseLabel: 'القضية الثامنة',
    placeName: 'شقة الشاهدة',
    tone: 'flat',
    roomWord: 'الشقة',
    enterLabel: 'ادخلي الشقة',
    returnLabel: 'ارجعي للشقة',
    setPiece: { needs: [{ spot: 'chair' }, { spot: 'body' }, { spot: 'notebook' }], answers: 5 },
    stageOf: (s) => (s.gap ? 6 : Math.min(4, s.wrongs + Math.max(0, s.visits - 2))),
    roomLabel: 'شقة في الدور التاني في عمارة قديمة، ثلاثي الأبعاد',
    whisperFor: (found: number) => whisperFor(WHISPERS, found),
    whoLabel: 'اللي عندهم كلام',
    whoHint: 'تلاتة عندهم كلام. اسأليهم، وقارني اللي بيقولوه.',
    ask: 'مين اللي قتل حمدي أبو زيد، وإيه الحاجة الواحدة اللي تثبت إنه هو؟',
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
        sounds: SOUNDS,
    },
    journal: {
        timeline: TIMELINE,
        questions: QUESTIONS,
        suspects: SUSPECTS,
        evidenceGroups: EVIDENCE_GROUPS,
        whispers: WHISPERS,
    },
};
