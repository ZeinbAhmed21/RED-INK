import type { Need, QuestionItem, Suspect, SuspectNote, TimelineItem } from '../types';
import type { SpotId } from './data';

export type { Need, QuestionItem, Suspect, SuspectNote, TimelineItem };

export const EVIDENCE_GROUPS: { label: string; spots: SpotId[] }[] = [
    { label: 'المحل', spots: ['door', 'window', 'clock', 'bench', 'drawer', 'stool', 'radio', 'receipt', 'register', 'stair'] },
    { label: 'الجثة', spots: ['body', 'wrist'] },
];

/** Every line here gives the time the way its own source gave it, and the time it really was
 *  once the shop's clock has been measured against a clock that is not the shop's. Nothing on
 *  this list is corrected for her: she has to have the receipt and the shop clock in hand. */
export const TIMELINE: TimelineItem[] = [
    {
        at: '٩:٠٠',
        fixed: '٩:٠٠',
        fixedNeeds: [{ spot: 'clock' }, { spot: 'receipt' }],
        text: 'أمينة بتسمع صوت صابر تحت، وباب المحل بيتفتح على الشارع.',
        needs: { said: ['amina', 'last'] },
    },
    {
        at: '٩:٢٤',
        fixed: '٩:٢٤',
        fixedNeeds: [{ spot: 'clock' }, { spot: 'receipt' }],
        text: 'عبده بيدخل المحل. الإيصال مطبوع على ٩:٢٤، والوقت ده مش مكتوب بإيد حد.',
        needs: { spot: 'receipt' },
    },
    {
        at: '٩:٤٤',
        fixed: '٩:٢٤',
        fixedNeeds: [{ spot: 'clock' }, { spot: 'receipt' }],
        text: 'ساعة المحل، في نفس اللحظة اللي عبده كان واقف فيها، كانت على ٩:٤٤.',
        needs: { said: ['abdo', 'clock'] },
    },
    {
        at: '١٠:٠٥',
        fixed: '١٠:٠٥',
        fixedNeeds: [{ spot: 'clock' }, { spot: 'receipt' }],
        text: 'ساعة إيد صابر بتقف على ١٠:٠٥، وهي الساعة الوحيدة في المحل اللي مش على ١١:٢٠.',
        needs: { spot: 'wrist' },
    },
    {
        at: '١٠:٤٠',
        fixed: '١٠:٢٠',
        fixedNeeds: [{ spot: 'clock' }, { spot: 'receipt' }],
        text: 'منير بيقول إنه مشي وساعة المحل على ١٠:٤٠، وإن صابر كان لسه بيتكلم مع حد.',
        needs: { said: ['monir', 'night'] },
    },
    {
        at: '١٠:٣٠',
        fixed: '١٠:١٠',
        fixedNeeds: [{ spot: 'clock' }, { spot: 'receipt' }],
        text: 'عبده بيعدي تاني على الشارع، وبيشوف المحل مقفول ونوره واطي، وراجل واقف قدامه.',
        needs: { said: ['abdo', 'again'] },
    },
    {
        at: '١١:٢٠',
        fixed: '١١:٠٠',
        fixedNeeds: [{ spot: 'clock' }, { spot: 'receipt' }],
        text: 'ساعة المحل، لما الباب اتكسر. البواب اللي كسر الباب بص على الساعة وقال إن الوقت ده.',
        needs: { spot: 'clock' },
    },
];

export const QUESTIONS: QuestionItem[] = [
    { text: 'مين اللي في المحل ده بيظبط الوقت؟', needs: { spot: 'clock' } },
    { text: 'ليه ساعة المحل جواها مفك، مش في الدرج مع العدة؟', needs: { spot: 'clock' } },
    { text: 'إيه الوقت الحقيقي في اللحظة اللي عبده كان واقف فيها؟', needs: { said: ['abdo', 'clock'] } },
    { text: 'الساعة الوحيدة اللي مش على ١١:٢٠، ليه؟', needs: { spot: 'wrist' } },
    { text: 'مين قال إن صابر كان عايش بعد ١٠:٠٥؟', needs: { said: ['monir', 'alive'] } },
    { text: 'الصوت اللي منير سمعه في الأوضة اللي ورا، لمين؟', needs: { said: ['monir', 'who'] } },
    { text: 'إيه اللي اتكتب في سقف الدرج، والحبر لسه طري؟', needs: { spot: 'drawer' } },
    { text: 'ليه الراجل اللي عبده شافه واقف قدام المحل، مش دخل؟', needs: { said: ['abdo', 'again'] } },
];

export const SUSPECTS: Suspect[] = [
    {
        id: 'monir',
        name: 'منير',
        role: 'الصبي اللي بيشتغل مع صابر في المحل',
        notes: [
            { text: 'بيقول إنه مشي وساعة المحل على ١٠:٤٠، وسمع صابر بيتكلم مع راجل في الأوضة اللي ورا.', needs: { said: ['monir', 'night'] } },
            { text: 'بيقول إن صابر رد عليه «خد بالك من نفسك» وهو ماشي.', needs: { said: ['monir', 'alive'] } },
            { text: 'بيقول إنه مشوفش الراجل اللي كان معاه، مع إن الباب اللي بين الأوضتين نص مفتوح.', needs: { said: ['monir', 'who'] } },
            { text: 'بيقول إنه بيطلّع من باب السلم، وإن صابر هو اللي بيربس باب الشارع.', needs: { said: ['monir', 'close'] } },
            { text: 'بيقول إنه مابيلمسش ساعات المحل، وإن المفك بتاع السرعة سايبه في الدرج.', needs: { said: ['monir', 'screw'] } },
            { text: 'عبده: كان واقف عند الطربيزة وساكت، وده مش حاله.', needs: { said: ['abdo', 'who'] } },
        ],
    },
    {
        id: 'amina',
        name: 'أمينة',
        role: 'مرات صابر — ساكنة فوق المحل',
        notes: [
            { text: 'صابر كان بيظبط ساعة المحل كل صبح من الراديو، وكان بيتعصب لو حد لمسها.', needs: { said: ['amina', 'habit'] } },
            { text: 'كان بيلبس ساعة إيده على طول، وبيقول إنها الساعة الوحيدة اللي بيثق فيها.', needs: { said: ['amina', 'watch'] } },
            { text: 'اتكلمت معاه حوالي التسعة، وقال إن فيه واحد جاي ياخد ساعة.', needs: { said: ['amina', 'last'] } },
            { text: 'صابر كان بيسألها أسئلة غريبة عن الورق القديم بتاع المحل.', needs: { said: ['amina', 'money'] } },
        ],
    },
    {
        id: 'abdo',
        name: 'عبده',
        role: 'ولد التوصيل بتاع شركة الشحن',
        notes: [
            { text: 'دخل المحل والإيصال مطبوع على ٩:٢٤.', needs: { said: ['abdo', 'when'] } },
            { text: 'شاف ساعة المحل على ٩:٤٤، وصابر قال له «دي بتجري، أنا هظبطها».', needs: { said: ['abdo', 'clock'] } },
            { text: 'سمع صوت حاجة معدنية بتقع جوّه وهو ماشي.', needs: { said: ['abdo', 'heard'] } },
            { text: 'عدى تاني حوالي العشرة والنص، والمحل كان مقفول، وراجل واقف قدامه.', needs: { said: ['abdo', 'again'] } },
        ],
    },
    {
        id: 'customer',
        name: 'الراجل اللي كان جوه',
        role: 'اللي منير قال إنه سمعه',
        notes: [
            { text: 'عبده مكانش شايف حد تاني في المحل غيره ومنير وصابر.', needs: { said: ['abdo', 'who'] } },
            { text: 'باب المحل على الشارع كان مقفول بالترباس، والأوضة اللي ورا ملهاش باب على الشارع.', needs: { spot: 'door' } },
            { text: 'منير نفسه قال إنه مشوفش الراجل ده، ولا شاف وشه.', needs: { said: ['monir', 'who'] } },
        ],
    },
];

/** What the shop says over her shoulder. One line per thing she has looked at, never per visit:
 *  the shop does not change between visits, so nothing here may say that it did. */
export const WHISPERS = [
    'المحل زي ما هو.',
    'بصيتي على حاجة، وبقت في دماغك.',
    'بقيتي تعرفي عن المحل ده حاجات مش مكتوبة في أي ورقة.',
    'كل حاجة بصيتي عليها بتقرّبك من اللي حصل فيه.',
    'فاضل حاجات قليلة، وبعدها مش هتقدري تقولي إنك ما شفتيهاش.',
    'خلاص. مفيش حاجة تانية في المحل.',
];

/** The line for how much of the shop she has actually looked at. */
export function whisperFor(found: number): string {
    const i = found === 0 ? 0 : found <= 2 ? 1 : found <= 5 ? 2 : found <= 8 ? 3 : found <= 11 ? 4 : 5;
    return WHISPERS[Math.min(i, WHISPERS.length - 1)];
}
