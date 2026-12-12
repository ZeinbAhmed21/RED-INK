// The fifth case's case book: the timeline, the questions it still has, the names against it,
// how the evidence groups, and the lines the workshop says over her shoulder.

import type { QuestionItem, Suspect, TimelineItem } from '../types';

/** The order she can put the night in. Each line waits for something she has found or heard;
 *  the lines that only become true once the workshop has given up what it kept carry the proof
 *  that corrects them. */
export const TIMELINE: TimelineItem[] = [
    {
        at: '٨:٣٥',
        text: 'آخر طلب في الدفتر، مكتوب بخط سيد: دولاب زان، حيّ العتبة، الاستلام السبت.',
        needs: { spot: 'ledger' },
    },
    {
        at: '٨:٤٠',
        text: 'موتور عربية بيدور في الساحة، وصوت حديد الباب بيتقفل. أمينة سمعتهم من فوق الورشة.',
        needs: { said: ['amina', 'heard'] },
    },
    {
        at: '٨:٤٨',
        text: 'العربية خرجت من باب الساحة، والسلسلة خدشت الإكصدام.',
        needs: { spot: 'yard' },
    },
    {
        at: '٩:٠٠',
        text: 'عبده بيقول إن الخناقة كانت تسعة، وإنه ضرب سيد بالمفتاح قدام على وشه.',
        needs: { said: ['abdo', 'when'] },
        corrected: 'الضربة اللي في سيد كانت في قفاه من تحت، والمفتاح نضيف من جوه. مفيش خناقة بالساعة دي.',
        correctedNeeds: [{ spot: 'body' }, { spot: 'wrench' }],
    },
    {
        at: '٩:٠٠',
        text: 'عبده بيقول إن الدم نزل في فواصل بلاط المخزن، وإنه دهنه.',
        needs: { said: ['abdo', 'blood'] },
        corrected: 'البلاط تحت الدهان ناشف ومختوم من سنين، ومفيش حاجة نزلت في الفواصل.',
        correctedNeeds: [{ spot: 'floor' }],
    },
    {
        at: '٩:٠٠',
        text: 'عبده بيقول إنه فتح شباك المخزن عشان الهوا.',
        needs: { said: ['abdo', 'window'] },
        corrected: 'الشباك ملزوق بالدهان من شهور، والحلق متشقق من بره. محدش فتحه الليلة.',
        correctedNeeds: [{ spot: 'window' }],
    },
    {
        at: '٩:٤٠',
        text: 'هاني نزل لقى عمه قاعد على الأرض جنب سيد، وعمه قال له يطلع ينام.',
        needs: { said: ['hany', 'night'] },
    },
    {
        at: '٥:٠٠',
        text: 'عبده نزل واعترف في القسم، وقال لأمينة على السلم: «أنا اللي عملتها».',
        needs: { said: ['amina', 'abdo'] },
    },
];

/** The questions the case still has not answered. Each one opens on something she has heard. */
export const QUESTIONS: QuestionItem[] = [
    { text: 'لو مش خناقة، إيه اللي ضرب سيد في قفاه؟', needs: { spot: 'body' } },
    { text: 'ليه عبده دهن أرض المخزن لو مفيش دم؟', needs: { spot: 'floor' } },
    { text: 'مين اللي حرّك العربية من الساحة، والبواب مشافوش؟', needs: { said: ['amina', 'heard'] } },
    { text: 'الفانوس اللي ناقص من العربية، فين النص التاني؟', needs: { spot: 'truck' } },
    { text: 'ليه هاني بيرد على أسئلة محدش سألها؟', needs: { said: ['hany', 'money'] } },
    { text: 'إيه اللي في ورقة التأمين يخلي حد يعترف بقتل؟', needs: { said: ['amina', 'insurance'] } },
    { text: 'المفتاح اللي على الأرض، مين حطه هناك؟', needs: { spot: 'wrench' } },
    { text: 'لو الاعتراف كدب، إيه الحقيقة اللي عبده بيداريها؟', needs: { spot: 'lens' } },
];

export const SUSPECTS: Suspect[] = [
    {
        id: 'hany',
        name: 'هاني الشرقاوي',
        role: 'ابن أخو عبده، بيسوق عربية الورشة',
        notes: [
            { text: 'بيقول إنه كان نايم فوق، وبيرد على حاجات محدش سألها.', needs: { said: ['hany', 'night'] } },
            { text: 'بيركن العربية بنفسه دايمًا، ومفتاح السلسلة في درج المكتب.', needs: { said: ['hany', 'gate'] } },
            { text: 'بيقول إن مفيش خلاف على فلوس، وإن الورشة كانت ماشية.', needs: { said: ['hany', 'money'] } },
            { text: 'شرب مع العشا، والكاوتش اللي ورا فيه حتة مسطحة من الفرملة.', needs: { spot: 'truck' } },
        ],
    },
    {
        id: 'abdo',
        name: 'عبده الشرقاوي',
        role: 'شريك سيد، وهو اللي اعترف',
        notes: [
            { text: 'بيحكي الاعتراف بالترتيب، من غير ما حد يسأله، وبيسكت لما يخلص.', needs: { said: ['abdo', 'where'] } },
            { text: 'بيقول إن الضربة كانت قدام على الوش، والضربة اللي في سيد من ورا.', needs: { spot: 'body' } },
            { text: 'بيقول إنه فتح الشباك، والشباك مدهون مقفول من شهور.', needs: { spot: 'window' } },
            { text: 'بيقول إن العربية ما اتحركتش، وفي الساحة خطين عجل خارجين.', needs: { spot: 'yard' } },
            { text: 'عنده ورقة تأمين بتسقط لو الفاعل من العيلة.', needs: { said: ['amina', 'insurance'] } },
        ],
    },
    {
        id: 'amina',
        name: 'أمينة القلعاوي',
        role: 'مرات سيد، ساكنة فوق الورشة',
        notes: [
            { text: 'سمعت موتور وباب الساحة على تمانية وأربعين، والورشة كانت ساكتة.', needs: { said: ['amina', 'heard'] } },
            { text: 'بتقول إنها كانت هتسمع أي خناقة، لأنها ساكنة فوق الورشة بالظبط.', needs: { said: ['amina', 'voice'] } },
            { text: 'عبده قال لها على السلم: «أنا اللي عملتها»، وكان بيترعش.', needs: { said: ['amina', 'abdo'] } },
        ],
    },
];

export const EVIDENCE_GROUPS = [
    { label: 'الورشة', spots: ['door', 'bench', 'tools', 'desk', 'wrench', 'mirror'] },
    { label: 'المخزن', spots: ['floor', 'window', 'body'] },
    { label: 'الساحة', spots: ['yard', 'truck', 'lens'] },
];

export const WHISPERS = [
    'الورشة ساكتة، والنشارة على المنجرة مستوية.',
    'كل حاجة هنا متظبطة زيادة عن اللزوم، زي حد رتّبها قبل ما تيجي.',
    'الاعتراف بيحكي خناقة، والورشة بتحكي حاجة تانية.',
    'التراب اللي على ضهر سيد مش تراب المخزن. ده تراب الساحة.',
    'فيه حاجة ناقصة من العربية، وفيه حاجة زيادة في الساحة.',
    'خلص. الورشة قالت كل حاجة، والباقي عليكِ.',
];
