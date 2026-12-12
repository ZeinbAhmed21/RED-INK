import { useState } from '../vendor/react';
import type { Case, Need } from '../cases/types';
import { needMet } from './state';
import type { View } from './state';

export type JournalTab = 'evidence' | 'witnesses' | 'suspects' | 'timeline' | 'questions';

/** The pages of the book, in the order she reads them. */
export const JOURNAL_TABS: { id: JournalTab; label: string }[] = [
    { id: 'evidence', label: 'الأدلة' },
    { id: 'witnesses', label: 'الشهود' },
    { id: 'suspects', label: 'المشتبه فيهم' },
    { id: 'timeline', label: 'الخط الزمني' },
    { id: 'questions', label: 'أسئلة مفتوحة' },
];

/** Which page of the book is open, and what the book still says she is missing. */
export function useJournal(c: Case, save: View) {
    const [tab, setTab] = useState<JournalTab>('evidence');
    const [open, setOpen] = useState<string | null>(null);

    const missing = c.data.beforeAccuse.filter((n: Need) => !needMet(n, save));
    const missingNames =
        c.data.witnesses
            .filter(
                (w) => w.questions.some((q) => !needMet({ said: [w.id, q.id] as [string, string] }, save)),
            )
            .map((w) => w.name)
            .join(' و') || 'الناس';

    return {
        tab,
        open,
        missing,
        missingNames,
        select: (t: JournalTab) => {
            setTab(t);
            setOpen(null);
        },
        toggle: (id: string) => setOpen(open === id ? null : id),
    };
}
