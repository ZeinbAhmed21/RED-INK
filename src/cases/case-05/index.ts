// Case 5: the workshop where a man confessed to a killing the room says never happened that way.
// Its room, its papers and its people.

import { BEFORE_ACCUSE, EVIDENCE, EXTRA, PEOPLE, RED_LINES, SPOTS, VICTIM, WITNESSES, WORDS } from './data';
import { EVIDENCE_GROUPS, QUESTIONS, SUSPECTS, TIMELINE, WHISPERS } from './journal';
import { Brief } from './brief';
import { Ending } from './ending';
import { buildRoom } from './room';
import { whisperFor } from '../whispers';
import type { Case } from '../types';

export const caseFive: Case = {
    id: 5,
    title: 'الاعتراف اللي كان كدب',
    caseLabel: 'القضية الخامسة',
    placeName: 'الورشة',
    tone: 'workshop',
    roomWord: 'الورشة',
    enterLabel: 'ادخلي الورشة',
    returnLabel: 'ارجعي للورشة',
    setPiece: { needs: [{ spot: 'body' }, { spot: 'floor' }, { spot: 'window' }], answers: 4 },
    stageOf: (s) => (s.gap ? 6 : Math.min(4, s.wrongs + Math.max(0, s.visits - 2))),
    roomLabel: 'ورشة سيد وعبده، ثلاثي الأبعاد',
    whisperFor: (found: number) => whisperFor(WHISPERS, found),
    whoLabel: 'اللي عندهم كلام',
    whoHint: 'تلاتة عندهم كلام. اسأليهم، وقارني اللي بيقولوه.',
    ask: 'مين اللي قتل سيد القلعاوي، وإيه الحاجة الواحدة اللي تثبت إنه هو؟',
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
