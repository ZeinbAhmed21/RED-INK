// Case 3: the studio whose mirror could not show the room. Its room, its papers and its people.

import { BEFORE_ACCUSE, EVIDENCE, MIRROR_CARD, PEOPLE, RED_LINES, SPOTS, VICTIM, WITNESSES, WORDS } from './data';
import { EVIDENCE_GROUPS, QUESTIONS, SUSPECTS, TIMELINE, WHISPERS } from './journal';
import { Brief } from './brief';
import { Ending } from './ending';
import { buildRoom } from './room';
import { whisperFor } from '../whispers';
import type { Case } from '../types';

export const caseThree: Case = {
    id: 3,
    title: 'الشاهد اللي شاف الأوضة في المراية',
    caseLabel: 'القضية التالتة',
    placeName: 'الاستوديو',
    tone: 'studio',
    roomWord: 'الاستوديو',
    enterLabel: 'ادخلي الاستوديو',
    returnLabel: 'ارجعي للاستوديو',
    setPiece: { needs: [{ spot: 'mirror' }, { spot: 'cloth' }, { spot: 'safelight' }], answers: 4 },
    stageOf: (s) => (s.gap ? 6 : Math.min(4, s.wrongs + Math.max(0, s.visits - 2))),
    roomLabel: 'استوديو كمال شكري، ثلاثي الأبعاد',
    whisperFor: (found: number) => whisperFor(WHISPERS, found),
    whoLabel: 'اللي عنده كلام',
    whoHint: 'تلاتة عندهم كلام. اسأليهم، وقارني اللي بيقولوه.',
    ask: 'مين اللي شاف الأوضة اللي ورا، ومنين؟',
    brief: Brief,
    ending: Ending,
    buildRoom,
    data: {
        victim: VICTIM,
        words: WORDS,
        beforeAccuse: BEFORE_ACCUSE,
        spots: SPOTS,
        extraSpots: MIRROR_CARD,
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
