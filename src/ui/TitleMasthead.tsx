import React from '../vendor/react';

/** The name of the game, and the frame the photograph of the case sits in. */
export function TitleMasthead() {
    return (
        <>
            <header className="ri-masthead">
                <span className="ri-mark" aria-hidden="true">
                    <span className="ri-mark-frame">
                        <span className="ri-mark-photo" />
                    </span>
                </span>
                <span className="ri-masthead-text">
                    <span className="ri-wordmark">RED INK</span>
                    <span className="ri-wordmark-ar">الحبر الأحمر</span>
                </span>
            </header>
            <span className="ri-rule" aria-hidden="true" />
        </>
    );
}
