// The first case's briefing: what the file says before she walks in. Its own words, in its own
// folder, so the shell does not have to know them.

import React from '../../vendor/react';
import { Facts } from '../../ui/kit';
import { VICTIM } from './data';

export function Brief() {
    return (
        <>
            <Facts
                items={[
                    { label: 'المكان', value: 'عمارة في حيّ العتبة، شقة في الدور التاني' },
                    { label: 'الوقت', value: 'ليلة ١٢ نوفمبر، الجثة اتلقت قبل نص الليل' },
                    { label: 'الضحية', value: VICTIM + '، ٦٣ سنة، عايش لوحده' },
                    { label: 'الحاجة الغريبة', value: 'الباب مقفول من جوه، والشبابيك كلها عليها شبك سليم' },
                ]}
            />
            <p className="ri-lead">
                الجار اللي قصاد الشقة قال للشرطة إنه سمع باب فتحي بيتقفل الساعة ١١:٤٠ بالليل. الباب كان مقفول من
                جوه، والشبابيك كلها عليها شبك.
            </p>
            <p className="ri-body">
                إنتي محققة في قسم الجرف. لفي الأوضة بإيدك، دوسي على أي حاجة، واتكلمي مع اللي في العمارة. لما تخلصي،
                هتقعدي وتفكري.
            </p>
        </>
    );
}
