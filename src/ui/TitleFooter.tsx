import React from '../vendor/react';
import { Link } from './router';
import { Closing } from './kit';
import { play } from '../audio';

type Props = {
    /** the page may keep what she does, so the note at the bottom says so */
    canSave: boolean;
};

/** The two ways off the front page, and the line about whether the game remembers her. */
export function TitleFooter({ canSave }: Props) {
    return (
        <>
            <div className="ri-front-links">
                <Link to="/cases" onClick={() => play('click')}>
                    كل القضايا
                </Link>
                <Link to="/settings" onClick={() => play('click')}>
                    الإعدادات
                </Link>
            </div>
            <Closing>
                {canSave
                    ? 'اللعبة بتشتغل من غير نت، وبتفتح على طول. اللي بتعمليه بيتحفظ على الجهاز ده، ويرجع زي ما هو لو قفلتي الصفحة وفتحتيها تاني.'
                    : 'اللعبة بتشتغل من غير نت، وبتفتح على طول. اللي بتعمليه بيفضل زي ما هو طول ما الصفحة دي مفتوحة، ولو عملتي تحديث بيرجع من الأول.'}
            </Closing>
        </>
    );
}
