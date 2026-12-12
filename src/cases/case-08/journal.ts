// Case 8: the blind witness. Its timeline, its questions, its suspects, and what the ink says
// in the one vocabulary the flat has: sounds and orders.

import type { CaseJournal } from '../types';

export const TIMELINE: CaseJournal['timeline'] = [
    {
        at: '١٠:٤٠ م',
        text: 'حمدي قفل باب الشقة من جوه بالمفتاح، ولف المفتاح مرتين، وحطّه على اللوحة جنب الباب.',
        needs: { spot: 'door' },
    },
    {
        at: '١١:١٥ م',
        text: 'رجب وقف في الحوش وكلم أمينة من تحت البلكونة، وقال لها إن بكرة الخميس وهوه جاي بالطلبات.',
        needs: { said: ['ragab', 'thursday'] },
    },
    {
        at: '١٢:٠٥ ص',
        text: 'عباس سمع حاجة تقيلة بتقع فوقه، وبعدها صوت كرسي بيتزحزح على البلاط، وقفل التليفزيون ونم.',
        needs: { said: ['abbas', 'heard'] },
        corrected: 'قبل الفجر، مش قبل اتنين: عباس قفل التليفزيون بعد الصوت، مش قبله.',
        correctedNeeds: [{ said: ['abbas', 'hour'] }],
    },
    {
        at: '١٢:٣٠ ص',
        text: 'أمينة سمعت مفتاح في القفل، مرتين، والباب اتفتح، وحمدي قال حاجة.',
        needs: { said: ['amina', 'night'] },
    },
    {
        at: '١٢:٣٥ ص',
        text: 'خطوتين جوه الأوضة، وباب اتقفل، ومفتاح لف مرتين تاني.',
        needs: { said: ['amina', 'night'] },
        corrected: 'المفتاح لف مرتين من بره: اللي خرج قفل الشقة ورا نفسه، يعني كان معاه مفتاحها.',
        correctedNeeds: [{ spot: 'keys' }],
    },
    {
        at: 'الصبح',
        text: 'أمينة قعدت مكانها لحد ما الشمس طلعت، وبعدها ندهت على عباس من البلكونة.',
        needs: { said: ['amina', 'tap'] },
    },
];

export const QUESTIONS: CaseJournal['questions'] = [
    { text: 'الكرسي بيتحرك لوحده؟', needs: { spot: 'chair' } },
    { text: 'مين اللي بيقفل باب الشقة من بره؟', needs: { spot: 'keys' } },
    { text: 'أمينة بتعرف المشية دي منين؟', needs: { said: ['amina', 'steps'] } },
    { text: 'اللي مسح سلك البلكونة كان بيبص على إيه؟', needs: { spot: 'balcony' } },
    { text: 'الحنفية بتنقط كل قد إيه؟', needs: { spot: 'tap' } },
    { text: 'الدفتر ده مين اللي بيكتبه؟', needs: { spot: 'notebook' } },
];

export const SUSPECTS: CaseJournal['suspects'] = [
    {
        id: 'ragab',
        name: 'رجب عبد الغني',
        role: 'اللي بيخدم العمارة',
        notes: [
            { text: 'بيقول إنه نام بدري، وإن مفتاح الشقة مش معاه.', needs: { said: ['ragab', 'where'] } },
            { text: 'بيقول إنه بيجيب الطلبات يوم الخميس، وإنه بيقول لأمينة من ورا الباب.', needs: { said: ['ragab', 'voice'] } },
            { text: 'أمينة بتعرف مشية واحد بيمشي على كعبه الشمال، والمشية بتيجي من ناحية أوضته.', needs: { said: ['amina', 'steps'] } },
        ],
    },
    {
        id: 'abbas',
        name: 'عباس النجار',
        role: 'ساكن تحت',
        notes: [
            { text: 'سمع الكرسي بيتزحزح مرة واحدة، مش مرتين.', needs: { said: ['abbas', 'chair'] } },
            { text: 'صحح نفسه في الساعة، ومش متأكد من الوقت.', needs: { said: ['abbas', 'hour'] } },
        ],
    },
    {
        id: 'nephew',
        name: 'ابن أخو حمدي',
        role: 'زاره الأسبوع اللي فات',
        notes: [{ text: 'مشي البلد يوم الاتنين، والقعدة في المحطة بتوريه.', needs: { spot: 'notebook' } }],
    },
];

export const EVIDENCE_GROUPS: CaseJournal['evidenceGroups'] = [
    { label: 'الأوضة نفسها', spots: ['chair', 'rug', 'tap', 'latch'] },
    { label: 'اللي على الحيطة والرف', spots: ['keys', 'radio', 'notebook'] },
    { label: 'بره الأوضة', spots: ['balcony', 'courtyard', 'door'] },
    { label: 'حمدي', spots: ['body', 'bed'] },
];

export const WHISPERS: string[] = [
    'الحنفية بتنقط. نقطة، ونقطة، ونقطة.',
    'في الأوضة صوت تاني غير النقط. مش صوت، حسّ.',
    'الكرسي مش في حفره.',
    'حد بيعد الخطوات من ورا الباب.',
    'المفتاح مش على اللوحة.',
    'اللي بيسمع بيعرف. اللي بيشوف بيفتكر.',
];
