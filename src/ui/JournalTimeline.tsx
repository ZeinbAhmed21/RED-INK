import React from '../vendor/react';
import { Group } from './kit';
import { needMet } from './state';
import type { View } from './state';
import type { TimelineItem } from '../cases/types';

type Props = {
    timeline: TimelineItem[];
    save: View;
};

/** The case's hours, as far as she has proved them. */
export function JournalTimeline({ timeline, save }: Props) {
    return (
        <Group label="من اللي لقيته" heading="الخط الزمني">
            {timeline.filter((t) => needMet(t.needs, save)).length ? (
                <div className="ri-time">
                    {timeline.filter((t) => needMet(t.needs, save)).map((t) => {
                        // the time a source gave, and beside it the time it really
                        // was, which only appears once the case's own proof is in
                        const proved = t.corrected && (!t.correctedNeeds || t.correctedNeeds.every((n) => needMet(n, save)));
                        const correction = proved && t.corrected !== t.at ? t.corrected : null;
                        return (
                            <div key={t.text} className={'ri-time-row' + (correction ? ' two' : '')}>
                                <span className="ri-time-at">{t.at}</span>
                                {correction ? <span className="ri-time-fix">{correction}</span> : null}
                                <span className="ri-time-text">{t.text}</span>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <p className="ri-hint">الخط الزمني بيتكوّن من اللي بتلاقيه. لسه فاضي.</p>
            )}
            {timeline.some((t) => t.corrected && needMet(t.needs, save)) &&
            !timeline.filter((t) => t.corrected && t.correctedNeeds && t.correctedNeeds.every((n) => needMet(n, save)))
                .length ? (
                <p className="ri-hint">
                    الوقت اللي في الأول هو اللي كل واحد قاله. الوقت اللي كان بجد لسه مش باين.
                </p>
            ) : null}
        </Group>
    );
}
