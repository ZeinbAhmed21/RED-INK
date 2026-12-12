import React from '../vendor/react';
import { Group } from './kit';
import { needMet } from './state';
import { ar } from './num';
import type { View } from './state';
import type { Suspect } from '../cases/types';

type Props = {
    suspects: Suspect[];
    save: View;
};

/** The names the case has given her, and the notes each one has earned. */
export function JournalSuspects({ suspects, save }: Props) {
    return (
        <Group label={`${ar(suspects.length)} أسماء`} heading="المشتبه فيهم">
            <div className="ri-list">
                {suspects.map((s) => {
                    const notes = s.notes.filter((n) => needMet(n.needs, save));
                    return (
                        <div key={s.id} className="ri-ev">
                            <div className="ri-ev-head ri-ev-static">
                                <span className="ri-ev-name">{s.name}</span>
                                {notes.length ? <span className="ri-ev-mark">{ar(notes.length)}</span> : null}
                            </div>
                            <p className="ri-hint ri-ev-body">{s.role}</p>
                            {notes.length ? (
                                <ul className="ri-notes">
                                    {notes.map((n) => (
                                        <li key={n.text}>{n.text}</li>
                                    ))}
                                </ul>
                            ) : null}
                        </div>
                    );
                })}
            </div>
        </Group>
    );
}
