// The sixth case's case book: the timeline, the questions it still has, the names against it,
// how the evidence groups, and the lines the washing room says over her shoulder.

import type { QuestionItem, Suspect, TimelineItem } from '../types';

/** The order she can put the night in. Each line waits for something she has found or heard;
 *  the one line that only becomes true once the room has given up what it kept carries the
 *  proof that corrects it. */
export const TIMELINE: TimelineItem[] = [
    {
        at: '١٠:٠٠',
        text: 'عربية وقفت على باب الجامع، وحد نزل جسم ودخّله المغسلة.',
        needs: { said: ['jaber', 'night'] },
    },
    {
        at: '١٠:٣٠',
        text: 'منصور كان بيغسل الجسم اللي جاله، والبلاطة كانت لسه مبلولة.',
        needs: { spot: 'slab' },
    },
    {
        at: '١١:٣٠',
        text: 'منصور اتخنق في المغسلة، والحبل اتشال من علبة الأكفان في نفس اللحظة.',
        needs: { spot: 'shelf' },
    },
    {
        at: '١:٣٠',
        text: 'حمادة حفر القبر ٤١ في نص الليل، بأمر من سليم.',
        needs: { said: ['hamada', 'dug'] },
    },
    {
        at: 'قبل الفجر',
        text: 'سليم نزل النعش بنفسه من العربية، ومارضاش حد يساعده.',
        needs: { said: ['hamada', 'night'] },
    },
    {
        at: 'الفجر',
        text: 'سليم بيقول إن منصور مات الفجر، واتغسل، واتدفن بعد الصلاة.',
        needs: { said: ['jaber', 'funerals'] },
        corrected: 'قبل الفجر بـ٦ ساعات',
        correctedNeeds: [{ spot: 'body' }, { spot: 'shelf' }],
    },
    {
        at: '٥:٣٠',
        text: 'الجنازة الأولى، والقبر ٤١ اتقفل، واللي صلى عليه أربعة رجاله.',
        needs: { said: ['jaber', 'funerals'] },
    },
    {
        at: '٨:٠٠',
        text: 'سليم كلم نفيسة وقال لها إن أخوها مات الفجر واتدفن.',
        needs: { said: ['nefisa', 'told'] },
    },
    {
        at: 'الظهر',
        text: 'الجنازة التانية، والناس صلّت على نعش سليم شاله بإيده وقال إنه خفيف.',
        needs: { said: ['nefisa', 'second'] },
    },
    {
        at: 'بعد الظهر',
        text: 'فتحوا اللحد، واللي جواه راجل ناقص صباعه، مش منصور.',
        needs: { said: ['nefisa', 'grave'] },
    },
    {
        at: 'بعد الظهر',
        text: 'جابر فتح باب المغسلة، ومنصور جوه على الأرض، والبوليس اتنده.',
        needs: { said: ['jaber', 'found'] },
    },
];

/** The questions the case still has not answered. Each one opens on something she has heard. */
export const QUESTIONS: QuestionItem[] = [
    { text: 'إيه اللي كان بيعمله منصور في المغسلة الساعة عشرة بالليل؟', needs: { said: ['jaber', 'night'] } },
    { text: 'الجسم اللي جه من الترعة، مين جابه، وفين سطره في الدفتر؟', needs: { spot: 'book' } },
    { text: 'ليه الورقة اللي قبل الآخر مقطوعة من الدفتر؟', needs: { spot: 'book' } },
    { text: 'الحبل الناقص من علبة الأكفان، فين؟', needs: { spot: 'shelf' } },
    { text: 'اللي غسل منصور وغيّر له هدومه، غسله امتى؟', needs: { spot: 'body' } },
    { text: 'ليه الجنازة اتعملت مرتين في يوم واحد؟', needs: { said: ['jaber', 'notice'] } },
    { text: 'إيه اللي في القبر ٤١ غير منصور؟', needs: { spot: 'grave' } },
    { text: 'الخط اللي في الإعلانات، خط مين؟', needs: { said: ['jaber', 'notice'] } },
    { text: 'منصور كان عايز يقول إيه لأخته؟', needs: { said: ['nefisa', 'fear'] } },
];

export const SUSPECTS: Suspect[] = [
    {
        id: 'salim',
        name: 'سليم قنديل',
        role: 'صاحب مكتب الرحمة للجنازات',
        notes: [
            { text: 'جه الجامع تلات مرات في ليلة واحدة، وآخر مرة قبل الفجر بشوية.', needs: { said: ['jaber', 'night'] } },
            { text: 'معاه مفتاح الجامع، وهو اللي بيجيب الأجسام من الترعة.', needs: { said: ['jaber', 'keys'] } },
            { text: 'بيشيل قلم المكتب في جيبه ومبيسيبهوش على طربيزة.', needs: { said: ['jaber', 'pen'] } },
            { text: 'كتب إعلانين للجنازة في يوم واحد، بخطه، وواحد فوق التاني.', needs: { said: ['jaber', 'notice'] } },
            { text: 'طلب من حمادة يحفر القبر ٤١ بالليل، وقال له متكلمش حد.', needs: { said: ['hamada', 'dug'] } },
        ],
    },
    {
        id: 'hamada',
        name: 'حمادة الفقي',
        role: 'الترّاب اللي بيحفر القبور',
        notes: [
            { text: 'حفر القبر من واحدة ونص لـ تلاتة، وخد مية جنيه.', needs: { said: ['hamada', 'dug'] } },
            { text: 'شاف سليم بينزل النعش بنفسه، ومارضاش حد يساعده.', needs: { said: ['hamada', 'night'] } },
            { text: 'شاف الإيد خارجة من الكفن، والحبل مربوط عند الكوع مش عند الصدر.', needs: { said: ['hamada', 'hand'] } },
            { text: 'خد خمسين تاني الصبح، وقيل له قول إنك حفرت الصبح.', needs: { said: ['hamada', 'paid'] } },
        ],
    },
    {
        id: 'jaber',
        name: 'الشيخ جابر عوض',
        role: 'قيّم الجامع',
        notes: [
            { text: 'فتح باب المغسلة بعد ما فتحوا اللحد، ولقى منصور جوه على الأرض.', needs: { said: ['jaber', 'found'] } },
            { text: 'سمع الباب الحديد تلات مرات في الليلة.', needs: { said: ['jaber', 'night'] } },
            { text: 'سليم جه تلاتة الفجر وطلب منه يفتح، وقال له الحر مايستناش.', needs: { said: ['jaber', 'funerals'] } },
            { text: 'النعش بعد الظهر كان خفيف، وهو شايله بإيده.', needs: { said: ['nefisa', 'second'] } },
        ],
    },
    {
        id: 'nefisa',
        name: 'نفيسة الشيمي',
        role: 'أخت منصور',
        notes: [
            { text: 'عرفت تمانية الصبح، وجت من بلد تانية في ساعتين.', needs: { said: ['nefisa', 'told'] } },
            { text: 'شعر منصور كان مترسح على اليمين، وهو بيسرّح على الشمال دايمًا.', needs: { said: ['nefisa', 'hair'] } },
            { text: 'طلبت جنازة تانية عشان الناس تصلي عليه، وسليم لزق إعلان تاني على الباب.', needs: { said: ['nefisa', 'second'] } },
            { text: 'منصور قال لها آخر مرة: «لو حصل لي حاجة، بصي في معطفي».', needs: { said: ['nefisa', 'fear'] } },
        ],
    },
];

export const EVIDENCE_GROUPS = [
    { label: 'المغسلة', spots: ['door', 'slab', 'tap', 'shelf', 'book', 'body', 'mirror'] },
    { label: 'الحوش', spots: ['courtyard', 'notice', 'bier'] },
    { label: 'القبر', spots: ['grave', 'spade'] },
];

export const WHISPERS = [
    'المغسلة نضيفة، ومفيش فيها ريحة. اللي غسلها غسلها كويس.',
    'الأوضة دي بتتغسل كل يوم، والنهارده اتغسلت مرتين.',
    'حاجة واحدة في الأوضة دي مش في مكانها، والباقي كله متظبط.',
    'اللي غسل منصور عرف يغسله، بس ما عرفش يخبي إيده.',
    'القبر اللي في الآخر بيقول حاجة، واللوحة اللي عليه بتقول حاجة تانية.',
    'خلاص. المغسلة قالت كل حاجة، والباقي عليكِ.',
];
