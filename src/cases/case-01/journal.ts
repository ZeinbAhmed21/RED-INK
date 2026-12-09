import type { Need, QuestionItem, Suspect, SuspectNote, TimelineItem } from '../types';
import type { SpotId } from './data';

export type { Need, QuestionItem, Suspect, SuspectNote, TimelineItem };

export const EVIDENCE_GROUPS: { label: string; spots: SpotId[] }[] = [
    { label: 'المدخل', spots: ['door', 'lock', 'window'] },
    { label: 'الأوضة', spots: ['desk', 'drawer', 'shelf', 'wardrobe', 'mirror', 'coat', 'photo', 'phone'] },
    { label: 'الجثة', spots: ['body'] },
];

export const TIMELINE: TimelineItem[] = [
    { at: '١٠:٠٠', text: 'المحل اللي تحت العمارة بيتقفل، وكريم بيطلع.', needs: { said: ['karim', 'night'] } },
    { at: '١٠:٣٠', text: 'عزت بيقول إنه نام.', needs: { said: ['ezzat', 'night'] } },
    { at: '١١:٣١', text: 'مكالمة داخلة لفتحي من تليفون عزت، دقيقتين وأربعتاشر ثانية.', needs: { spot: 'phone' } },
    { at: '١١:٤٠', text: 'عزت بيقول إنه سمع باب فتحي بيتقفل، وبيدي الدقيقة بالظبط.', needs: { said: ['ezzat', 'night'] } },
    { at: '١١:٤٥', text: 'أم صابر سمعت خطوات نازلة، خفيفة، نزلت لحد الدور الأول ووقفت وطلعت تاني.', needs: { said: ['omsaber', 'steps'] } },
    { at: 'بعد ١٢:٠٠', text: 'نور شقة ٦ كان شغال لحد بعد الساعة ١٢.', needs: { said: ['omsaber', 'light'] } },
    { at: 'الصبح', text: 'العساكر كسروا الباب، وعزت كان واقف على بابه بيشرب سيجارة.', needs: { said: ['omsaber', 'morning'] } },
];

export const QUESTIONS: QuestionItem[] = [
    { text: 'مين كان قاعد مع فتحي في الشقة؟', needs: { spot: 'desk' } },
    { text: 'ليه الترباس والسلسلة مفتوحين، وهو بيقفلهم كل ليلة؟', needs: { spot: 'door' } },
    { text: 'فين المفتاح الاحتياطي؟', needs: { spot: 'wardrobe' } },
    { text: 'إزاي الباب اتقفل من بره، ومين كان معاه مفتاح؟', needs: { spot: 'lock' } },
    { text: 'إيه اللي كان واقف على الرف واتاخد؟', needs: { spot: 'shelf' } },
    { text: 'مين اللي كان بيكتب اسم فتحي على ورق؟', needs: { said: ['karim', 'paper'] } },
    { text: 'ليه نور شقة ٦ شغال بعد ١٢، وهو بيقول إنه نايم من ١٠:٣٠؟', needs: { said: ['omsaber', 'light'] } },
    { text: 'عزت عرف حاجة عن الكوبايتين منين؟', needs: { said: ['ezzat', 'tea2'] } },
];

export const SUSPECTS: Suspect[] = [
    {
        id: 'ezzat',
        name: 'عزت عبد الرحمن',
        role: 'الجار — شقة ٦، قصاد شقة فتحي',
        notes: [
            { text: 'اتصل بفتحي الساعة ١١:٣١، والمكالمة دقيقتين وأربعتاشر ثانية.', needs: { spot: 'phone' } },
            { text: 'بيقول إنه كان نايم من ١٠:٣٠، وإنه سمع الباب بيتقفل الساعة ١١:٤٠ بالدقيقة.', needs: { said: ['ezzat', 'night'] } },
            { text: 'أم صابر: نور شقته كان شغال لحد بعد ١٢.', needs: { said: ['omsaber', 'light'] } },
            { text: 'أم صابر: شافته الصبح بيشرب سيجارة، والراجل ده مبطل سجاير من سنين.', needs: { said: ['omsaber', 'morning'] } },
            { text: 'كريم: شاف مفتاح شقة ٥ في درج المحل، معلق في حلقة مكتوب عليها «٥».', needs: { said: ['karim', 'key'] } },
            { text: 'كريم: قعد يومين يكتب اسم حد على ورق في المحل، وبعدين شال الورق.', needs: { said: ['karim', 'paper'] } },
        ],
    },
    {
        id: 'karim',
        name: 'كريم',
        role: 'عامل المحل اللي تحت العمارة',
        notes: [
            { text: 'قفل المحل الساعة ١٠ وطلع، وقعد يرتب لحد ١١.', needs: { said: ['karim', 'night'] } },
            { text: 'شاف المفتاح الاحتياطي في الدرج، في حلقة مكتوب عليها «٥».', needs: { said: ['karim', 'key'] } },
            { text: 'في المحل أقلام ماركر حمرا، والقلم الكبير بتاع عزت.', needs: { said: ['karim', 'pen'] } },
        ],
    },
    {
        id: 'omsaber',
        name: 'أم صابر',
        role: 'مرات البواب — الدور الأرضي',
        notes: [
            { text: 'من شباكها بتشوف السلم كله ونور الشقق.', needs: { said: ['omsaber', 'view'] } },
            { text: 'سمعت خطوات نازلة الساعة ١٢ إلا ربع، ووقفت وطلعت تاني.', needs: { said: ['omsaber', 'steps'] } },
            { text: 'عرفت إن الشمعتين النحاس هدية من بنت فتحي، وكان بيفخر بيهم.', needs: { said: ['omsaber', 'fathy'] } },
        ],
    },
    {
        id: 'outside',
        name: 'حد من بره العمارة',
        role: 'محدش في العمارة يعرفه',
        notes: [
            { text: 'الشبابيك كلها عليها شبك سليم، والشبك مكانش متني ولا مخدوش.', needs: { spot: 'window' } },
            { text: 'الباب اتقفل بمفتاح من بره، والترباس والسلسلة من جوه مكانوا مفتوحين.', needs: { spot: 'door' } },
            { text: 'الغريب مكانش هيعرف إن في مفتاح احتياطي، ولا كان هيعرف يوصله.', needs: { spot: 'wardrobe' } },
        ],
    },
];


/** what the room says on the way back in: it changes between visits */
/** What the room says over her shoulder. One line per thing she has looked at, never per
 *  visit: the flat does not change between visits, so nothing here may say that it did. */
export const WHISPERS = [
    'الأوضة زي ما هي.',
    'بصيتي على حاجة، وبقت في دماغك.',
    'بقيتي تعرفي عن الأوضة دي حاجات مش مكتوبة في أي ورقة.',
    'كل حاجة بصيتي عليها بتقرّبك من اللي حصل فيها.',
    'فاضل حاجات قليلة، وبعدها مش هتقدري تقولي إنك ما شفتيهاش.',
    'خلاص. مفيش حاجة تانية في الأوضة.',
];

/** The line for how much of the flat she has actually looked at. */
export function whisperFor(found: number): string {
    const i = found === 0 ? 0 : found <= 2 ? 1 : found <= 5 ? 2 : found <= 8 ? 3 : found <= 11 ? 4 : 5;
    return WHISPERS[Math.min(i, WHISPERS.length - 1)];
}
