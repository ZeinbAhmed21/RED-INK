import { ar } from './num';
import React from '../vendor/react';
import { Group } from './kit';
import { play } from '../audio';
import type { Case, CaseJournal } from '../cases/types';

type Props = {
    /** the case the book belongs to */
    caseFile: Case;
    groups: CaseJournal['evidenceGroups'];
    /** what she has looked at so far */
    seen: string[];
    /** how many times she has opened each spot */
    looks: Record<string, number>;
    /** who she has heard out */
    asked: Record<string, string[]>;
    /** which piece is unfolded, if any */
    open: string | null;
    roomWord: string;
    onToggle: (id: string) => void;
};

const spotById = (c: Case, id: string) => c.data.spots.filter((s) => s.id === id)[0];

/** The same rule the room uses: a note's second reading, once its own condition is met. */
function secondReading(
    spot: { id: string; noteAfter?: string; afterWitness?: string },
    looks: Record<string, number>,
    asked: Record<string, string[]>,
): string | null {
    if (!spot.noteAfter) return null;
    const heard = spot.afterWitness ? (asked[spot.afterWitness] || []).length > 0 : false;
    const again = (looks[spot.id] || 0) >= 1;
    return heard || again ? spot.noteAfter : null;
}

/** What she has found in the room, folded into the groups the case gives it. */
export function JournalEvidence({ caseFile, groups, seen, looks, asked, open, onToggle, roomWord }: Props) {
    const found = caseFile.data.spots.filter((s) => seen.indexOf(s.id) >= 0);
    return (
        <Group label={`${ar(found.length)} من ${ar(caseFile.data.spots.length)} حاجة`} heading="الأدلة">
            {groups.map((g) => {
                const items = g.spots.filter((id) => seen.indexOf(id) >= 0);
                if (!items.length) return null;
                return (
                    <div key={g.label} className="ri-group">
                        <div className="ri-group-label">{g.label}</div>
                        <div className="ri-list">
                            {items.map((id) => {
                                const spot = spotById(caseFile, id);
                                if (!spot) return null;
                                const isOpen = open === id;
                                return (
                                    <div key={id} className="ri-ev">
                                        <button
                                            type="button"
                                            className="ri-ev-head"
                                            aria-expanded={isOpen}
                                            onClick={() => {
                                                onToggle(id);
                                                play('click');
                                            }}
                                        >
                                            <span className="ri-ev-name">{spot.label}</span>
                                            <span className="ri-ev-mark">{isOpen ? '−' : '+'}</span>
                                        </button>
                                        {isOpen ? <p className="ri-body ri-ev-body">{spot.note}</p> : null}
                                        {isOpen && secondReading(spot, looks, asked) ? (
                                            <p className="ri-body ri-ev-body">{secondReading(spot, looks, asked)}</p>
                                        ) : null}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                );
            })}
            {!found.length ? (
                <p className="ri-hint">{'لسه ما بصيتيش على حاجة. ارجعي لـ' + roomWord + ' ودوسي على الحاجات.'}</p>
            ) : null}
        </Group>
    );
}
