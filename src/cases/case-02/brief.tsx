// The second case's briefing: what the file says before she walks in.

import React from '../../vendor/react';
import { Facts } from '../../ui/kit';
import { VICTIM } from './data';

export function Brief() {
    return (
        <>
            <Facts
                items={[
                    { label: 'المكان', value: 'محل تصليح ساعات في حيّ العتبة، على الشارع' },
                    { label: 'الوقت', value: 'ليلة ١٤ ديسمبر، والجثة اتلقت الصبح لما البواب كسر الباب' },
                    { label: 'الضحية', value: VICTIM + '، ٥٨ سنة، صاحب المحل' },
                    { label: 'الحاجة الغريبة', value: 'كل ساعة في المحل واقفة على ١١:٢٠، وساعته هو واقفة على ١٠:٠٥' },
                ]}
            />
            <p className="ri-lead">
                الصبي اللي بيشتغل معاه قال إنه مشي وساعة المحل على ١٠:٤٠، وإن صابر كان لسه بيتكلم مع حد في الأوضة
                اللي ورا. عبده، ولد التوصيل، قال إنه كان في المحل الساعة ٩:٢٤، وإن ساعة المحل كانت ساعتها ٩:٤٤.
            </p>
            <p className="ri-body">
                إنتي محققة في قسم الجرف. لفي المحل بإيدك، دوسي على أي حاجة، واتكلمي مع اللي عنده كلام. لما تخلصي،
                هتقعدي وتفكري.
            </p>
        </>
    );
}
