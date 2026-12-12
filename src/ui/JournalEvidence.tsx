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
    /** which piece is unfolded, if any */
    open: string | null;
    onToggle: (id: string) => void;
};

const spotById = (c: Case, id: string) => c.data.spots.filter((s) => s.id === id)[0];

/** What she has found in the room, folded into the groups the case gives it. */
export function JournalEvidence({ caseFile, groups, seen, open, onToggle }: Props) {
    const found = caseFile.data.spots.filter((s) => seen.indexOf(s.id) >= 0);
    return (
        <Group label={`${found.length} من ${caseFile.data.spots.length} حاجة`} heading="الأدلة">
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
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                );
            })}
            {!found.length ? <p className="ri-hint">لسه ما بصيتيش على حاجة. ارجعي للأوضة ودوسي على الحاجات.</p> : null}
        </Group>
    );
}
