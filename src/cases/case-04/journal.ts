import type { Need, QuestionItem, Suspect, SuspectNote, TimelineItem } from '../types';
import type { SpotId } from './data';

export type { Need, QuestionItem, Suspect, SuspectNote, TimelineItem };

export const EVIDENCE_GROUPS: { label: string; spots: SpotId[] }[] = [
    { label: 'الصالة', spots: ['door', 'table', 'tapes', 'photo', 'phone', 'window'] },
    { label: 'الحمام', spots: ['bathdoor', 'shower', 'drain', 'bathmirror', 'recorder', 'body'] },
];

/** Every line here is a time one of them gave. The second column is not a correction: it names
 *  who stands behind the line, and it only appears once she has the flat's own proof in hand.
 *  A line with nobody behind it is a line that rests on one person's word. */
export const TIMELINE: TimelineItem[] = [
    {
        at: '٧:١٠',
        fixed: 'عداد التليفون',
        fixedNeeds: [{ spot: 'phone' }],
        text: 'آخر مكالمة من الشقة كانت للؤي في السعودية، ومفيش مكالمة بعدها.',
        needs: { spot: 'phone' },
    },
    {
        at: '٧:٤٧',
        fixed: 'رجب',
        fixedNeeds: [{ spot: 'door' }],
        text: 'هالة طلعت الشقة، والبواب شافها وهي طالعة.',
        needs: { said: ['ragab', 'who'] },
    },
    {
        at: '٨:٠٠',
        fixed: 'رجب والورقة',
        fixedNeeds: [{ spot: 'door' }, { spot: 'shower' }],
        text: 'مية العمارة اتقطعت لغسل الخزان، ومفتاح الماسورة الرئيسية مع البواب.',
        needs: { said: ['ragab', 'water'] },
    },
    {
        at: '٨:١٠',
        fixed: 'نوال',
        fixedNeeds: [{ spot: 'window' }],
        text: 'نوال سمعت حاجة تقيلة بتقع فوق، مرة واحدة، ومسمعتش مية وراها.',
        needs: { said: ['nawal', 'thud'] },
    },
    {
        at: '٩:٣٥',
        fixed: 'نوال',
        fixedNeeds: [{ spot: 'drain' }],
        text: 'صوت مية جارية في ماسورة الحمام، من غير صوت حنفية بتتفتح ولا بتتقفل.',
        needs: { said: ['nawal', 'when'] },
    },
    {
        at: '٩:٣٩',
        fixed: 'رجب وهالة',
        fixedNeeds: [{ spot: 'door' }],
        text: 'هالة نزلت، وباب الشقة اتقفل وراها، وقالت لنوال إن سعاد في الدش.',
        needs: { said: ['hala', 'left'] },
    },
    {
        at: '٩:٤٥',
        fixed: 'نوال',
        fixedNeeds: [{ spot: 'recorder' }],
        text: 'الصوت وقف، ونوال بصت على الساعة: عشر دقايق بالظبط من أوله لآخره.',
        needs: { said: ['nawal', 'when'] },
    },
    {
        at: '١٠:١٠',
        fixed: 'نوال ورجب',
        fixedNeeds: [{ spot: 'bathdoor' }],
        text: 'نوال طلعت، ودقت على الباب، وجابت رجب، وفتحوا الشقة.',
        needs: { said: ['nawal', 'call'] },
    },
];

export const QUESTIONS: QuestionItem[] = [
    { text: 'مية العمارة كانت مقطوعة امتى، ومين اللي قفلها؟', needs: { said: ['ragab', 'water'] } },
    { text: 'الحنفية اللي في الحوش كانت من ماسورة تانية؟', needs: { said: ['ragab', 'notice'] } },
    { text: 'الصوت اللي سمعته نوال، إيه اللي كان ناقص فيه؟', needs: { said: ['nawal', 'what'] } },
    { text: 'الوقعة اللي سمعتها نوال على تمانية وعشرة، وراها إيه؟', needs: { said: ['nawal', 'thud'] } },
    { text: 'سعاد كانت بتعمل صوت في البيت بالليل؟', needs: { said: ['nawal', 'usual'] } },
    { text: 'الكاسيتات دي كانت بتتسجل ليه؟', needs: { said: ['hala', 'tapes'] } },
    { text: 'المفتاح كان فين بالظبط لما فتحوا الشقة؟', needs: { spot: 'door' } },
    { text: 'الحمام كان مبلول ولا ناشف؟', needs: { spot: 'drain' } },
    { text: 'التوقيع على وصل المعاش، خط مين؟', needs: { spot: 'table' } },
];

export const SUSPECTS: Suspect[] = [
    {
        id: 'hala',
        name: 'هالة',
        role: 'بنت أختها',
        notes: [
            { text: 'بتقول إنها طلعت عند خالتها سبعة وشوية، ونزلت تسعة وتلاتين.', needs: { said: ['hala', 'when'] } },
            { text: 'بتقول إنها سمعت المية وهي بتفتح الحمام، فسبتها ونزلت.', needs: { said: ['hala', 'when'] } },
            { text: 'بتقول إنها بتستلم المعاش وبتجيب كل قرش لخالتها.', needs: { said: ['hala', 'money'] } },
            { text: 'بتقول إن المسجل هي اللي جابته، والكاسيتات كانت بتتبعتها للؤي.', needs: { said: ['hala', 'tapes'] } },
            { text: 'بتقول إنها قفلت الباب وحطت المفتاح في الشق اللي تحت الباب.', needs: { said: ['hala', 'key'] } },
        ],
    },
    {
        id: 'nawal',
        name: 'نوال',
        role: 'الجارة اللي تحت',
        notes: [
            { text: 'سمعت الصوت من تسعة وخمسة وتلاتين لتسعة وخمسة وأربعين بالظبط.', needs: { said: ['nawal', 'when'] } },
            { text: 'بتقول إن الصوت كان مية جارية، بس من غير صوت حنفية بتتفتح ولا بتتقفل.', needs: { said: ['nawal', 'what'] } },
            { text: 'سمعت وقعة تقيلة على تمانية وعشرة، ومسمعتش مية وراها.', needs: { said: ['nawal', 'thud'] } },
            { text: 'شافت هالة نازلة على تسعة وخمسين، وقالت لها إن سعاد في الدش.', needs: { said: ['nawal', 'stairs'] } },
            { text: 'بتقول إن بيت سعاد كان بيسكت بعد المغرب، ومابيحطش راديو ولا تليفزيون.', needs: { said: ['nawal', 'usual'] } },
        ],
    },
    {
        id: 'ragab',
        name: 'رجب',
        role: 'بواب العمارة',
        notes: [
            { text: 'هالة طلعت سبعة وأربعين، ونزلت تسعة وخمسين.', needs: { said: ['ragab', 'who'] } },
            { text: 'المية كانت مقطوعة من تمانية لـ حداشر، ومفتاح الماسورة معاه.', needs: { said: ['ragab', 'water'] } },
            { text: 'الورقة كانت معلقة على باب العمارة، وكل الناس شافتها.', needs: { said: ['ragab', 'notice'] } },
            { text: 'سمع بابها بيتقفل على تسعة وتلاتين، ومسمعش مية.', needs: { said: ['ragab', 'sound'] } },
        ],
    },
    {
        id: 'louay',
        name: 'لؤي',
        role: 'ابنها اللي في السعودية',
        notes: [
            { text: 'جواباته في الدرج، وبيطلب فيها صوت البيت على كاسيت.', needs: { spot: 'photo' } },
            { text: 'آخر مكالمة بينهم كانت سبعة وعشرة بالليل، ومفيش مكالمة بعدها.', needs: { spot: 'phone' } },
            { text: 'رجب ماشافهوش في العمارة، ومحدش نزل من مطار.', needs: { said: ['ragab', 'who'] } },
        ],
    },
];

/** What the flat says over her shoulder. One line per thing she has looked at, never per visit:
 *  the flat does not change between visits, so nothing here may say that it did. */
export const WHISPERS = [
    'الشقة ساكتة.',
    'بصيتي على حاجة، وبقت في دماغك.',
    'بقيتي تعرفي عن الشقة حاجات مش مكتوبة في أي ورقة.',
    'كل حاجة بصيتي عليها بتقرّبك من اللي حصل فيها.',
    'فاضل حاجات قليلة، وبعدها مش هتقدري تقولي إنك ما سمعتيهاش.',
    'خلاص. مفيش حاجة تانية في الشقة.',
];

/** The line for how much of the flat she has actually looked at. */
export function whisperFor(found: number): string {
    const i = found === 0 ? 0 : found <= 2 ? 1 : found <= 5 ? 2 : found <= 8 ? 3 : found <= 11 ? 4 : 5;
    return WHISPERS[Math.min(i, WHISPERS.length - 1)];
}
