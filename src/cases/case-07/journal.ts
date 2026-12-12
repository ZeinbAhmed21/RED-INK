// Case 7: the missing chair. Its timeline, its questions, its suspects, and the words the ink
// writes about heights and what is missing from them.

import type { CaseJournal } from '../types';

export const TIMELINE: CaseJournal['timeline'] = [
    {
        at: '١٠:٣٠ م',
        text: 'شعبان قفل باب أوضته بالمفتاح من جوه، زي كل ليلة، والمفتاح ساب في القفل.',
        needs: { spot: 'door' },
    },
    {
        at: '١١:٠٠ م',
        text: 'نفيسة سمعت صوتين في أوضة شعبان: واحد بيتكلم واطي، وواحد بيقول «استنى».',
        needs: { said: ['nefisa', 'voice'] },
    },
    {
        at: '١١:٤٠ م',
        text: 'نفيسة سمعت صوت خشب بيخبط في البلاط مرة واحدة.',
        needs: { said: ['nefisa', 'chair'] },
        corrected: 'قبل الفجر بساعة، مش قبل النوم: نفيسة كانت لسه صاحية، والصوت جه بعد الصوتين بشوية.',
        correctedNeeds: [{ said: ['nefisa', 'night'] }],
    },
    {
        at: '٥:١٠ ص',
        text: 'نفيسة سمعت مفتاح بيتلف مرة واحدة، والباب بيتقفل، وبعدها حداشر خطوة نازلة على السلالم.',
        needs: { said: ['nefisa', 'night'] },
        corrected: 'اللي نزل السلالم نزل قبل الأدان، وده اللي خلّى عادل يلحق الأتوبيس الساعة ستة.',
        correctedNeeds: [{ said: ['adel', 'last'] }],
    },
    {
        at: '٨:٣٠ ص',
        text: 'حمودة خبط على شعبان بالشاي زي كل صبح، ومحدش رد، فطلع على السطوح وبص من الشباك.',
        needs: { said: ['hamdi', 'found'] },
    },
    {
        at: '٨:٤٠ ص',
        text: 'عادل كسر الباب بكتفه، والمفتاح كان في القفل من جوه زي ما هو.',
        needs: { said: ['adel', 'door'] },
    },
];

export const QUESTIONS: CaseJournal['questions'] = [
    { text: 'الكرسي اللي على الأرض، هو كرسي الأوضة؟', needs: { spot: 'chair' } },
    { text: 'الحفر في البلاط دي بتاعة إيه؟', needs: { spot: 'dents' } },
    { text: 'كرسي الطرابيزة راح فين؟', needs: { spot: 'table' } },
    { text: 'الورقة اللي على الطرابيزة، مين اللي كتبها؟', needs: { spot: 'papers' } },
    { text: 'الباب كان مقفول من جوه، واللي خرج منه خرج إمتى؟', needs: { spot: 'door' } },
    { text: 'الصوتين اللي نفيسة سمعتهم، واحد منهم كان مين؟', needs: { said: ['nefisa', 'voice'] } },
];

export const SUSPECTS: CaseJournal['suspects'] = [
    {
        id: 'adel',
        name: 'عادل الديب',
        role: 'ابن أخو شعبان',
        notes: [
            { text: 'بيقول إنه مشي البلد الساعة ستة الصبح، والناس شافته في المحطة.', needs: { said: ['adel', 'last'] } },
            { text: 'القلم اللي على الورقة هو القلم اللي جابه له من البلد.', needs: { said: ['adel', 'paper'] } },
            { text: 'حمودة سمع شعبان بيقول عليه «الولد ده عايز حاجة مني».', needs: { said: ['hamdi', 'nephew'] } },
            { text: 'الكرسي اللي في الأوضة مش بتاعها، وكرسي الطرابيزة مش موجود.', needs: { spot: 'dents' } },
        ],
    },
    {
        id: 'hamdi',
        name: 'حمودة الجمل',
        role: 'صاحب البيت',
        notes: [
            { text: 'معاه مفتاح الباب الكبير بس، ومش بياخد مفاتيح الأوض.', needs: { said: ['hamdi', 'key'] } },
            { text: 'هو اللي جايب كرسي الطرابيزة بنفسه من سنتين، ومش شايف الكرسي اللي في الأوضة قبل كده.', needs: { said: ['hamdi', 'room'] } },
        ],
    },
    {
        id: 'nefisa',
        name: 'نفيسة عبد الهادي',
        role: 'الجارة اللي قصاده',
        notes: [
            { text: 'سمعت صوتين قبل الفجر، وواحد فيهم قال «استنى».', needs: { said: ['nefisa', 'voice'] } },
            { text: 'عدّت الخطوات النازلة: حداشر خطوة من باب شعبان للدور الأرضي.', needs: { said: ['nefisa', 'night'] } },
        ],
    },
];

export const EVIDENCE_GROUPS: CaseJournal['evidenceGroups'] = [
    { label: 'الكرسي والبلاط', spots: ['chair', 'dents', 'table'] },
    { label: 'العارضة والحبل', spots: ['beam', 'rope', 'body'] },
    { label: 'الأوضة', spots: ['bed', 'papers', 'basin', 'lamp'] },
    { label: 'الباب والشباك', spots: ['door', 'window'] },
];

export const WHISPERS: string[] = [
    'في الأوضة كرسي، ومش الكرسي اللي المفروض يكون فيها.',
    'البلاط تحت الحبل فيه حفر أربع رجلين، والكرسي بعيد عنها.',
    'الحبل اتقطع من ناحية الأوضة.',
    'الباب كان مقفول من جوه، والمفتاح سايب في القفل.',
    'في صوتين كانوا في الأوضة، ومش واحد.',
    'الورقة لسه ريحة حبرها فيها.',
];
