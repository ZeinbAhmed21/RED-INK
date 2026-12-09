import type { Need, QuestionItem, Suspect, SuspectNote, TimelineItem } from '../types';
import type { SpotId } from './data';

export type { Need, QuestionItem, Suspect, SuspectNote, TimelineItem };

export const EVIDENCE_GROUPS: { label: string; spots: SpotId[] }[] = [
    { label: 'الاستقبال', spots: ['door', 'counter', 'mirror', 'hook', 'cloth', 'shelf', 'camera', 'backdrop'] },
    { label: 'الأوضة اللي ورا', spots: ['darkdoor', 'safelight', 'enlarger', 'body'] },
];

/** Every line here is a time one of them gave. The second column is not a correction: it names
 *  who stands behind the line, and it only appears once she has the studio's own proof in hand.
 *  A line with nobody behind it is a line that rests on one person's word. */
export const TIMELINE: TimelineItem[] = [
    {
        at: '٧:٤٠',
        fixed: 'سلمى',
        fixedNeeds: [{ spot: 'counter' }],
        text: 'سلمى بتقول إنها دخلت وقعدت تستنى صورها.',
        needs: { said: ['salma', 'where'] },
    },
    {
        at: '٧:٥٠',
        fixed: 'خط كمال',
        fixedNeeds: [{ spot: 'shelf' }],
        text: 'غطا علبة الكيماويات مكتوب عليه «تحميض ٧:٥٠» بخط كمال نفسه.',
        needs: { spot: 'shelf' },
    },
    {
        at: '٨:٠٠',
        fixed: 'هاني وفتحي',
        fixedNeeds: [{ spot: 'door' }],
        text: 'هاني نزل يجيب كيماويات، والبواب شافه نازل.',
        needs: { said: ['hany', 'when'] },
    },
    {
        at: '٨:١٠',
        fixed: 'فتحي',
        fixedNeeds: [{ spot: 'door' }],
        text: 'فتحي سمع صوت حاجة تقيلة بتقع جوه الاستوديو، والجرس ما رنّش.',
        needs: { said: ['bawab', 'door'] },
    },
    {
        at: '٨:٢٥',
        fixed: 'سلمى وبس',
        fixedNeeds: [{ spot: 'mirror' }, { spot: 'cloth' }],
        text: 'سلمى بتقول إنها شافت الضربة في المراية، وإن النور الأحمر كان شغال، والطبق جنب إيده الشمال.',
        needs: { said: ['salma', 'what'] },
    },
    {
        at: '٨:٤٠',
        fixed: 'هاني وفتحي',
        fixedNeeds: [{ spot: 'door' }],
        text: 'هاني رجع، والجرس رن، ولقى باب الأوضة مفتوح والنور الأحمر شغال.',
        needs: { said: ['hany', 'found'] },
    },
    {
        at: '٩:٠٥',
        fixed: 'فتحي',
        fixedNeeds: [{ spot: 'door' }],
        text: 'حد اتصل بالبوليس، والناس اتلمت على البوابة.',
        needs: { said: ['bawab', 'salma'] },
    },
];

export const QUESTIONS: QuestionItem[] = [
    { text: 'المراية على أنهي حيطة، والأوضة اللي ورا فين منها؟', needs: { spot: 'mirror' } },
    { text: 'مين اللي بيغطي المراية، وليه؟', needs: { said: ['hany', 'cloth'] } },
    { text: 'القماشة اللي على الرف، ليه طيتها فيها كسر؟', needs: { spot: 'cloth' } },
    { text: 'الخيط اللي في الهوك، من إيه؟', needs: { spot: 'hook' } },
    { text: 'النور الأحمر بيبان من الاستقبال؟', needs: { said: ['hany', 'safelight'] } },
    { text: 'الطبق اللي وصفته سلمى، مكانه فين بالظبط؟', needs: { spot: 'enlarger' } },
    { text: 'الصور كانت جاهزة من امبارح، فقعدت تستنى ليه؟', needs: { said: ['salma', 'why'] } },
    { text: 'الجرس رن كام مرة بالليل، ومتى؟', needs: { said: ['bawab', 'door'] } },
];

export const SUSPECTS: Suspect[] = [
    {
        id: 'salma',
        name: 'سلمى فؤاد',
        role: 'العميلة اللي كانت مستنية صورها',
        notes: [
            { text: 'بتقول إنها كانت قاعدة على الكرسي اللي جنب الكاونتر، وضهرها للحيطة.', needs: { said: ['salma', 'where'] } },
            { text: 'بتقول إنها شافت الضربة في المراية، والنور الأحمر شغال، والطبق جنب إيده الشمال.', needs: { said: ['salma', 'what'] } },
            { text: 'بتقول إنها مشفتش وش الراجل، وشافت ضهره وبس.', needs: { said: ['salma', 'man'] } },
            { text: 'الصور بتاعتها كانت جاهزة من امبارح، وهي قعدت تستنى.', needs: { said: ['salma', 'why'] } },
            { text: 'بتقول إن الصوت هو اللي خلاها تبص في المراية.', needs: { said: ['salma', 'heard'] } },
        ],
    },
    {
        id: 'hany',
        name: 'هاني',
        role: 'مساعد الاستوديو',
        notes: [
            { text: 'القماشة الرمادي بتتعلق على إطار المراية قبل أي تحميض، وكمال كان بيعملها بنفسه.', needs: { said: ['hany', 'cloth'] } },
            { text: 'النور الأحمر جوه، على الحيطة التانية ورا الجهاز، ومابيوصلش للاستقبال.', needs: { said: ['hany', 'safelight'] } },
            { text: 'المفاتيح عنده وعند كمال، والبواب معاه مفتاح العمارة بس.', needs: { said: ['hany', 'keys'] } },
            { text: 'نزل تمانية ورجع تمانية وأربعين.', needs: { said: ['hany', 'when'] } },
            { text: 'لقى باب الأوضة مفتوح، والنور الأحمر شغال، والمراية مغطاة.', needs: { said: ['hany', 'found'] } },
        ],
    },
    {
        id: 'bawab',
        name: 'فتحي',
        role: 'بواب العمارة',
        notes: [
            { text: 'الست دخلت سبعة وأربعين، والولد نزل تمانية ورجع تمانية وأربعين.', needs: { said: ['bawab', 'who'] } },
            { text: 'الجرس رن تمانية وأربعين، وقبل كده سمع صوت حاجة تقيلة على تمانية وعشرة.', needs: { said: ['bawab', 'door'] } },
            { text: 'مشفتش نور أحمر في شباك الاستوديو ولا مرة.', needs: { said: ['bawab', 'light'] } },
            { text: 'كانت في عربية واقفة قصاد العمارة من سبعة، ومحدش نزل منها.', needs: { said: ['bawab', 'car'] } },
        ],
    },
    {
        id: 'chair',
        name: 'الراجل اللي في الكرسي',
        role: 'اللي الكاميرا مصوبة عليه',
        notes: [
            { text: 'الكرسي كرسي تصوير، والكاميرا مصوبة عليه، والورق اللي وراه فيه أثر جزمة واحدة صغيرة.', needs: { spot: 'camera' } },
            { text: 'أثر الجزمة على الورق رايح ناحية باب الأوضة، ومحدش قال إنه شاف راجل قاعد عليه.', needs: { spot: 'backdrop' } },
            { text: 'فتحي كان قاعد على البوابة من المغرب، ومشفتش راجل داخل غير الولد.', needs: { said: ['bawab', 'who'] } },
        ],
    },
];

/** What the studio says over her shoulder. One line per thing she has looked at, never per visit:
 *  the studio does not change between visits, so nothing here may say that it did. */
export const WHISPERS = [
    'الاستوديو زي ما هو.',
    'بصيتي على حاجة، وبقت في دماغك.',
    'بقيتي تعرفي عن الاستوديو حاجات مش مكتوبة في أي ورقة.',
    'كل حاجة بصيتي عليها بتقرّبك من اللي حصل فيه.',
    'فاضل حاجات قليلة، وبعدها مش هتقدري تقولي إنك ما شفتيهاش.',
    'خلاص. مفيش حاجة تانية في الاستوديو.',
];

/** The line for how much of the studio she has actually looked at. */
export function whisperFor(found: number): string {
    const i = found === 0 ? 0 : found <= 2 ? 1 : found <= 5 ? 2 : found <= 8 ? 3 : found <= 11 ? 4 : 5;
    return WHISPERS[Math.min(i, WHISPERS.length - 1)];
}
