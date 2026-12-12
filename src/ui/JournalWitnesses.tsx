import { ar } from './num';
import React from '../vendor/react';
import { Group } from './kit';
import type { Witness } from '../cases/types';

type Props = {
    witnesses: Witness[];
    /** what she has already heard from each of them */
    asked: Record<string, string[]>;
};

/** Everyone she has met in the case, and what each of them has answered so far. */
export function JournalWitnesses({ witnesses, asked }: Props) {
    return (
        <Group label={`${ar(witnesses.length)} شاهد`} heading="الشهود">
            <div className="ri-list">
                {witnesses.map((w) => {
                    const said = asked[w.id] || [];
                    return (
                        <div key={w.id} className="ri-ev">
                            <div className="ri-ev-head ri-ev-static">
                                <span className="ri-ev-name">{w.name}</span>
                                <span className="ri-ev-mark">
                                    {said.length ? `${ar(said.length)} من ${ar(w.questions.length)}` : ''}
                                </span>
                            </div>
                            {said.length ? (
                                <div className="ri-ev-body">
                                    {said.map((qid) => {
                                        const q = w.questions.filter((x) => x.id === qid)[0];
                                        if (!q) return null;
                                        return (
                                            <p key={qid} className="ri-body">
                                                <bdi>{q.answer}</bdi>
                                            </p>
                                        );
                                    })}
                                </div>
                            ) : (
                                <p className="ri-hint ri-ev-body">لسه ما كلمتيهوش.</p>
                            )}
                        </div>
                    );
                })}
            </div>
        </Group>
    );
}
