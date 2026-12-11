// Case 4: the flat where a shower ran while the building had no water. Its room, its papers and
// its people.

import { BEFORE_ACCUSE, EVIDENCE, EXTRA, PEOPLE, RED_LINES, SPOTS, VICTIM, WITNESSES, WORDS } from './data';
import { EVIDENCE_GROUPS, QUESTIONS, SUSPECTS, TIMELINE, WHISPERS } from './journal';
import { Brief } from './brief';
import { Ending } from './ending';
import { buildRoom } from './room';
import { whisperFor } from '../whispers';
import type { Case } from '../types';

export const caseFour: Case = {
    id: 4,
    title: 'الدش اللي اشتغل في ساعة مفيش مياه',
    caseLabel: 'القضية الرابعة',
    placeName: 'الشقة',
    tone: 'flat',
    roomWord: 'الشقة',
    enterLabel: 'ادخلي الشقة',
    returnLabel: 'ارجعي للشقة',
    setPiece: { needs: [{ spot: 'drain' }, { spot: 'recorder' }, { spot: 'body' }], answers: 4 },
    stageOf: (s) => (s.gap ? 6 : Math.min(4, s.wrongs + Math.max(0, s.visits - 2))),
    roomLabel: 'شقة سعاد حلمي، ثلاثي الأبعاد',
    whisperFor: (found: number) => whisperFor(WHISPERS, found),
    whoLabel: 'اللي عندهم كلام',
    whoHint: 'تلاتة عندهم كلام. اسأليهم، وقارني اللي بيقولوه.',
    ask: 'إيه اللي عمل الصوت اللي سمعه الجيران، ومين كان في الشقة؟',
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
