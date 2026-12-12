// Case 6: the funeral that was held twice, and the man who washed the dead for thirty years.
// Its room, its papers and its people.

import { BEFORE_ACCUSE, EVIDENCE, EXTRA, PEOPLE, RED_LINES, SPOTS, VICTIM, WITNESSES, WORDS } from './data';
import { EVIDENCE_GROUPS, QUESTIONS, SUSPECTS, TIMELINE, WHISPERS } from './journal';
import { Brief } from './brief';
import { Ending } from './ending';
import { buildRoom } from './room';
import { whisperFor } from '../whispers';
import type { Case } from '../types';

export const caseSix: Case = {
    id: 6,
    title: 'الجنازة اللي اتعملت مرتين',
    caseLabel: 'القضية السادسة',
    placeName: 'المغسلة',
    tone: 'washroom',
    roomWord: 'المغسلة',
    enterLabel: 'ادخلي المغسلة',
    returnLabel: 'ارجعي للمغسلة',
    setPiece: { needs: [{ spot: 'body' }, { spot: 'shelf' }, { spot: 'book' }], answers: 5 },
    stageOf: (s) => (s.gap ? 6 : Math.min(4, s.wrongs + Math.max(0, s.visits - 2))),
    roomLabel: 'مغسلة جامع سيدي الغريب، ثلاثي الأبعاد',
    whisperFor: (found: number) => whisperFor(WHISPERS, found),
    whoLabel: 'اللي عندهم كلام',
    whoHint: 'تلاتة عندهم كلام. اسأليهم، وقارني اللي بيقولوه.',
    ask: 'مين اللي قتل منصور الشيمي، وإيه الحاجة الواحدة اللي تثبت إنه هو؟',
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
