import React from '../vendor/react';
import { JOURNAL_TABS } from './useJournal';
import type { JournalTab } from './useJournal';

type Props = {
    current: JournalTab;
    onSelect: (tab: JournalTab) => void;
};

/** The row of pages at the top of the book. */
export function JournalTabs({ current, onSelect }: Props) {
    return (
        <div className="ri-tabs" role="tablist">
            {JOURNAL_TABS.map((t) => (
                <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={current === t.id}
                    className={current === t.id ? 'ri-tab is-on' : 'ri-tab'}
                    onClick={() => onSelect(t.id)}
                >
                    {t.label}
                </button>
            ))}
        </div>
    );
}
