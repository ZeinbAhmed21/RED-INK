import { ar } from './num';
import React from '../vendor/react';
import { CASES } from '../cases';

type Props = {
    /** how many cases are open to her now */
    doorCount: number;
};

/** Who she is, and what a case is, in the game's own words. */
export function TitleIntro({ doorCount }: Props) {
    return (
        <>
            <p className="ri-kicker">
                قسم تحقيق · مدينة الجرف · {ar(doorCount)} مفتوحة من {ar(CASES.length)}
            </p>
            <p className="ri-lead">
                إنتي النقيب مريم عبد الحكيم. كل قضية غرفة: بتلفي فيها، بتلمسي اللي فيها، وبتسمعي اللي واقفين
                فيها. الغرفة بتحكي اللي حصل، بس عمرها ما بتحكيه بالطريقة اللي متوقعة.
            </p>
        </>
    );
}
