import React, { useEffect, useRef, useState } from '../vendor/react';
import { Callout, ChoiceRow, FileCard, FileFoot, Group } from './kit';
import { Link } from './router';
import type { Case, Need } from '../cases/types';
import { casePath, useCase, useCaseNumber, useCasePaths } from './case';
import { CASES, firstUnsolved, getCase, reachable } from '../cases';
import { doneFn, needMet, spotsSeen, useGame } from './state';
export { spotsSeen };
import type { View } from './state';
import { RoomView } from './RoomView';
import { play, startAmbient } from '../audio';
import { storageAvailable } from '../save';
import { useJournal } from './useJournal';
import { waitFor, waitInRoom } from './JournalConclusion';
import { ar } from './num';
import { JournalTabs } from './JournalTabs';
import { JournalEvidence } from './JournalEvidence';
import { JournalWitnesses } from './JournalWitnesses';
import { JournalSuspects } from './JournalSuspects';
import { JournalTimeline } from './JournalTimeline';
import { JournalQuestions } from './JournalQuestions';
import { JournalConclusion } from './JournalConclusion';
import { useTitle } from './useTitle';
import { TitleMasthead } from './TitleMasthead';
import { TitleIntro } from './TitleIntro';
import { TitleContinue } from './TitleContinue';
import { TitleProgress } from './TitleProgress';
import { TitleFooter } from './TitleFooter';

const witnessById = (c: Case, id: string) => c.data.witnesses.filter((w) => w.id === id)[0];

/** Whether the accusation may open, asked in one place: the case says what has to be heard
 *  first, and this asks it exactly that. The button and the gate can no longer disagree. */
export function readyToAccuse(c: Case, save: View): boolean {
    return c.data.beforeAccuse.every((n: Need) => needMet(n, save));
}

export function useReady() {
    const c = useCase();
    const { save } = useGame();
    // a witness is heard out when every one of her own questions has an answer: the number
    // is the witness's, and it is five or six, never a fixed three
    const done = c.data.witnesses.filter((w) => (save.asked[w.id] || []).length >= w.questions.length).length;
    return {
        done,
        ready: readyToAccuse(c, save),
    };
}

export function inkFor(c: Case, closed: boolean, wrongs: number): string[] {
    const words = c.data.words.slice(0, Math.min(wrongs, c.data.words.length));
    return closed ? [c.data.victim].concat(words) : [''].concat(words);
}

function Bar({ back, backLabel, title }: { back?: string; backLabel?: string; title: string }) {
    return (
        <div className="ri-bar-top">
            {back ? (
                <Link className="ri-back" to={back} onClick={() => play('click')}>
                    {backLabel || 'رجوع'}
                </Link>
            ) : (
                <span />
            )}
            <span className="ri-bar-title">{title}</span>
        </div>
    );
}

/** A case is a route, but not every route is a door that is open yet. */
export function CaseGate({ children }: { children?: React.ReactNode }) {
    const n = useCaseNumber();
    const { cases, cleared } = useGame();
    const meta = CASES.filter((c) => c.n === n)[0];
    const closedFn = doneFn(cases, cleared);
    if (!meta || !meta.open || !getCase(n) || !reachable(n, closedFn)) return <Locked n={n} />;
    return children as React.ReactElement;
}

function Locked({ n }: { n: number }) {
    const { cases, cleared } = useGame();
    const meta = CASES.filter((c) => c.n === n)[0];
    const prevN = firstUnsolved(n, doneFn(cases, cleared));
    const prevTitle = prevN ? (CASES.filter((c) => c.n === prevN)[0] || { title: '' }).title : '';
    return (
        <FileCard lang="ar" dir="rtl">
            <div className="ri-ar">
                <Bar back="/cases" backLabel="القضايا" title={meta ? meta.title : 'قضية'} />
                <Group label="مقفولة" heading>
                    <p className="ri-lead">القضية دي لسه مقفولة.</p>
                    {prevTitle ? (
                        <p className="ri-body">
                            بتتفتح لما تقفلي القضية اللي قبلها: {ar(prevN!)} - {prevTitle}.
                        </p>
                    ) : (
                        <p className="ri-body">بتتفتح لما تخلصي اللي قبلها.</p>
                    )}
                    <div className="ri-actions">
                        <Link className="file-button" data-variant="primary" to="/cases" onClick={() => play('click')}>
                            رجعيني للقضايا
                        </Link>
                    </div>
                </Group>
            </div>
        </FileCard>
    );
}

export function Title() {
    const front = useTitle();
    return (
        <FileCard lang="ar" dir="rtl">
            <div className="ri-front">
                <TitleMasthead />
                <TitleIntro doorCount={front.doorCount} />
                <TitleContinue card={front.card} />
                <TitleProgress />
                <TitleFooter canSave={front.canSave} />
            </div>
        </FileCard>
    );
}

export function Cases() {
    const { cases, cleared } = useGame();
    const cp = useCasePaths();
    return (
        <FileCard lang="ar" dir="rtl">
            <div className="ri-ar">
                <Bar back="/" title="القضايا" />
                <Group label="ثمانية قضايا" heading>
                    <p className="ri-hint">اللي جاهز مفتوح، والباقي بيتكتب.</p>
                    <div className="ri-list">
                        {CASES.map((c) => {
                            const cs = cases[c.n];
                            const meta = getCase(c.n);
                            const began = Boolean(cs && (cs.seen.length > 0 || cs.visits > 0));
                            const state = !began ? 'لسه ما بدأتيش' : cs && cs.closed ? 'اتقفلت' : 'شغالة';
                            const spots = meta ? meta.data.spots.length : 0;
                            const wit = meta ? meta.data.witnesses.length : 0;
                            const seen = cs && meta ? spotsSeen(meta, cs.seen) : 0;
                            const asked = meta && cs ? meta.data.witnesses.filter((w) => (cs.asked[w.id] || []).length >= w.questions.length).length : 0;
                            const closedFn = doneFn(cases, cleared);
                            const inReach = c.open && reachable(c.n, closedFn);
                            const prevN = firstUnsolved(c.n, closedFn);
                            const prevTitle = prevN ? (CASES.filter((x) => x.n === prevN)[0] || { title: '' }).title : '';
                            const rowClass = !c.open
                                ? 'ri-case is-locked'
                                : cs && cs.closed
                                  ? 'ri-case is-done'
                                  : !inReach
                                    ? 'ri-case is-locked'
                                    : began
                                      ? 'ri-case is-open-row'
                                      : 'ri-case';
                            return (
                                <div key={c.n} className={rowClass}>
                                    <span className="ri-case-n">{ar(c.n)}</span>
                                    <span className="ri-case-body">
                                        <span className="ri-case-title">{c.title}</span>
                                        <span className="ri-case-state">
                                            {!c.open ? 'لسه مقفولة · بتتكتب' : !inReach ? 'بتتفتح بعد القضية ' + prevN : state}
                                        </span>
                                        {inReach && meta ? (
                                            <span className="ri-case-meta">
                                                {ar(seen)} من {ar(spots)} مكان · {ar(asked)} من {ar(wit)} شاهد
                                            </span>
                                        ) : null}
                                        {c.open && !inReach && prevTitle ? <span className="ri-case-meta">{prevTitle}</span> : null}
                                    </span>
                                    {inReach ? (
                                        <Link
                                            className="ri-case-go"
                                            to={cs && cs.closed ? casePath(c.n, 'closed') : casePath(c.n)}
                                            onClick={() => play('click')}
                                        >
                                            افتحي
                                        </Link>
                                    ) : (
                                        <span className="ri-case-go is-off" aria-hidden="true">
                                            🔒
                                        </span>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </Group>
            </div>
        </FileCard>
    );
}

export function Briefing() {
    const { save, patch } = useGame();
    const c = useCase();
    const cp = useCasePaths();
    return (
        <FileCard lang="ar" dir="rtl">
            <div className="ri-ar">
                <Bar back="/cases" title={c.caseLabel} />
                <Group label="الملف" heading>
                    <c.brief />
                    <div className="ri-actions">
                        <Link
                            className="file-button"
                            data-variant="primary"
                            to={cp('room')}
                            onClick={() => {
                                startAmbient();
                                play('click');
                                // A visit is entering the flat from outside it, not coming back
                                // from her notes or from talking to someone.
                                patch({ visits: save.visits + 1 });
                            }}
                        >
                            {save.visits > 0 ? c.returnLabel : c.enterLabel}
                        </Link>
                        {save.seen.length > 0 ? (
                            <Link className="file-button" data-variant="secondary" to={cp('journal')} onClick={() => play('click')}>
                                دفتر القضية
                            </Link>
                        ) : null}
                    </div>
                </Group>
            </div>
        </FileCard>
    );
}

// The frame counter is a measurement, not something the player needs. It is off unless the
// page is opened with ?fps=1, and when it is off the engine is not even asked for numbers.
const showFps = typeof location === 'undefined' ? false : /[?&]fps=1(?:&|$)/.test(location.search);

export function RoomScreen() {
    const { save, patch, seenSpot, ready: storeReady } = useGame();
    const c = useCase();
    const cp = useCasePaths();
    const { spots: SPOTS, witnesses: WITNESSES } = c.data;
    const { done, ready } = useReady();
    const [fps, setFps] = useState(0);
    const bumped = useRef(false);

    // The place changes once, and only once, on the first time she walks in after the case's
    // own proof is in hand. It is checked as she arrives, so it never lands in the middle of
    // a note.
    const heard = Object.keys(save.asked).reduce((n, k) => n + (save.asked[k] || []).length, 0);
    const looked = c.setPiece.needs.every((n) => needMet(n, save));
    useEffect(() => {
        if (!storeReady || save.gap) return;
        if (!looked || heard < c.setPiece.answers) return;
        patch({ gap: true });
        play('gap');
        // the save and the case both arrive a beat after the screen does when she reloads or
        // comes in by link, so this looks again whenever the proof changes, not only on mount
    }, [storeReady, save.gap, looked, heard]);

    // The visit count is bumped where she walks in, on the case page and on the front page,
    // so looking at her notes and coming back never counts as a new visit.

    return (
        <FileCard lang="ar" dir="rtl">
            <div className="ri-ar">
                <Bar back={cp('')} title={c.title} />
                <RoomView
                    caseId={c.id}
                    stage={c.stageOf(save)}
                    ink={inkFor(c, save.closed, save.wrongs)}
                    visits={save.visits}
                    found={spotsSeen(c, save.seen)}
                    gap={save.gap}
                    flicker={needMet({ said: ['ezzat', 'night'] }, save) && needMet({ spot: 'phone' }, save)}
                    sound={save.sound}
                    onSeen={(id: string) => seenSpot(id)}
                    onAsk={(witnessId, questionId) => patch((prev) => {
                        const heard = prev.asked[witnessId] || [];
                        if (heard.includes(questionId)) return {};
                        return { asked: { ...prev.asked, [witnessId]: [...heard, questionId] } };
                    })}
                    asked={save.asked}
                    looks={save.looks || {}}
                    onLook={(id: string) =>
                        patch((prev) => {
                            const looks = { ...(prev.looks || {}) };
                            looks[id] = (looks[id] || 0) + 1;
                            return { looks };
                        })
                    }
                    entered={save.entered === true}
                    onEnter={() => patch({ entered: true })}
                    onFps={showFps ? setFps : undefined}
                />
                <div className="ri-bar">
                    <div className="ri-count">
                        <span>
                            بصيتي على {ar(spotsSeen(c, save.seen))} من {ar(SPOTS.length)}
                        </span>
                        <span>
                            كلمتي {ar(done)} من {ar(WITNESSES.length)}
                        </span>
                        {save.visits > 1 ? <span>زيارة رقم {ar(save.visits)} في {c.placeName}</span> : null}
                    </div>
                    <div className="ri-actions">
                        <Link className="file-button" data-variant="secondary" to={cp('journal')} onClick={() => play('click')}>
                            دفتر القضية
                        </Link>
                        <Link className="file-button" data-variant="secondary" to={cp('people')} onClick={() => play('click')}>
                            الناس
                        </Link>
                        {ready ? (
                            <Link className="file-button" data-variant="primary" to={cp('accuse')} onClick={() => play('click')}>
                                خلاص، هقعد أفكر
                            </Link>
                        ) : spotsSeen(c, save.seen) < SPOTS.length ? (
                            <span className="ri-progress-hint">لسه فيه حاجات في {c.roomWord} ما بصيتيش عليها.</span>
                        ) : (
                            <span className="ri-progress-hint">{c.roomWord} خلص. اللي فاضل الشهود، ودفتر القضية.</span>
                        )}
                    </div>
                </div>
                {showFps && fps ? <p className="ri-hint ri-fps">{`${Math.round(fps)} إطار في الثانية`}</p> : null}
            </div>
        </FileCard>
    );
}

export function People() {
    const { save, patch } = useGame();
    const c = useCase();
    const cp = useCasePaths();
    const { witnesses: WITNESSES } = c.data;
    return (
        <FileCard lang="ar" dir="rtl">
            <div className="ri-ar">
                <Bar back={cp('room')} title="الناس" />
                <Group label={c.whoLabel} heading>
                    <p className="ri-hint">{c.whoHint}</p>
                    <div className="ri-list">
                        {WITNESSES.map((w) => {
                            const n = (save.asked[w.id] || []).length;
                            return (
                                <Link
                                    key={w.id}
                                    className="ri-person"
                                    to={cp('talk')}
                                    onClick={() => {
                                        play('click');
                                        patch({ witness: w.id });
                                    }}
                                >
                                    <span className="ri-person-name">{w.name}</span>
                                    <span className="ri-person-role">{w.role}</span>
                                    <span className="ri-person-count">
                                        {n >= w.questions.length ? 'خلاص، سألتي كفاية' : `سألتي ${ar(n)} من ${ar(w.questions.length)}`}
                                    </span>
                                </Link>
                            );
                        })}
                    </div>
                </Group>
            </div>
        </FileCard>
    );
}

export function Talk() {
    const { save, patch } = useGame();
    const c = useCase();
    const cp = useCasePaths();
    const { witnesses: WITNESSES } = c.data;
    const witness = witnessById(c, save.witness || '') || WITNESSES[0];
    const asked = save.asked[witness.id] || [];
    const ask = (qid: string) => {
        if (asked.indexOf(qid) >= 0) return;
        play('ask');
        const next = { ...save.asked };
        next[witness.id] = asked.concat([qid]);
        patch({ asked: next });
    };
    return (
        <FileCard lang="ar" dir="rtl">
            <div className="ri-ar">
                <Bar back={cp('people')} title="كلام" />
                <Group label={witness.role} heading>
                    <p className="ri-said">{witness.intro}</p>
                    {asked.map((qid) => {
                        const q = witness.questions.filter((x) => x.id === qid)[0];
                        if (!q) return null;
                        return (
                            <div key={qid} className="ri-exchange">
                                <p className="ri-ask">{q.text}</p>
                                <p className="ri-said">{q.answer}</p>
                            </div>
                        );
                    })}
                    <div className="ri-qlist">
                        {witness.questions
                            .filter((q) => asked.indexOf(q.id) < 0)
                            .filter((q) => !q.needs || asked.indexOf(q.needs) >= 0)
                            .map((q) => (
                                <button key={q.id} type="button" className="ri-qbtn" onClick={() => ask(q.id)}>
                                    {q.text}
                                </button>
                            ))}
                    </div>
                    <div className="ri-actions">
                        <Link className="file-button" data-variant="secondary" to={cp('people')} onClick={() => play('click')}>
                            ارجعي للناس
                        </Link>
                        <Link className="file-button" data-variant="ghost" to={cp('room')} onClick={() => play('click')}>
                            {c.returnLabel}
                        </Link>
                    </div>
                </Group>
            </div>
        </FileCard>
    );
}

export function Journal() {
    const { save } = useGame();
    const c = useCase();
    const cp = useCasePaths();
    const book = useJournal(c, save);

    return (
        <FileCard lang="ar" dir="rtl">
            <div className="ri-ar">
                <Bar back={cp('room')} title="دفتر القضية" />
                <JournalTabs
                    current={book.tab}
                    onSelect={(tab) => {
                        book.select(tab);
                        play('click');
                    }}
                />

                {book.tab === 'evidence' ? (
                    <JournalEvidence
                        caseFile={c}
                        groups={c.journal.evidenceGroups}
                        seen={save.seen}
                        looks={save.looks || {}}
                        asked={save.asked}
                        open={book.open}
                        onToggle={book.toggle}
                        roomWord={c.roomWord}
                    />
                ) : null}

                {book.tab === 'witnesses' ? (
                    <JournalWitnesses witnesses={c.data.witnesses} asked={save.asked} />
                ) : null}

                {book.tab === 'suspects' ? <JournalSuspects suspects={c.journal.suspects} save={save} /> : null}

                {book.tab === 'timeline' ? <JournalTimeline timeline={c.journal.timeline} save={save} /> : null}

                {book.tab === 'questions' ? <JournalQuestions questions={c.journal.questions} save={save} /> : null}

                <JournalConclusion
                    missing={book.missing}
                    missingNames={book.missingNames}
                    closed={save.closed}
                    peoplePath={cp('people')}
                    accusePath={cp('accuse')}
                    closedPath={cp('closed')}
                    roomPath={cp('room')}
                    roomWord={c.roomWord}
                />
                <FileFoot label={c.caseLabel} n={c.id} victim={c.data.victim} />
            </div>
        </FileCard>
    );
}

export function Accuse() {
    const { save, patch } = useGame();
    const c = useCase();
    const cp = useCasePaths();
    const { witnesses: WITNESSES, beforeAccuse: BEFORE_ACCUSE, people: PEOPLE, evidence: EVIDENCE } = c.data;
    const [rebut, setRebut] = useState<string | null>(null);
    // the name she picked, written back on the file's form as soon as she picks it
    const accused = PEOPLE.filter((p) => p.right)[0]?.text || '';
    const leftNames =
        WITNESSES.filter((w) => w.questions.some((q) => !needMet({ said: [w.id, q.id] }, save)))
            .map((w) => w.name)
            .join(' و') || 'الناس';
    // what is still missing, said the way the book says it: a wall she has not looked at is not
    // a person she has not talked to
    const missing = BEFORE_ACCUSE.filter((n) => !needMet(n, save));
    const inRoom = waitInRoom(missing);

    if (save.closed) return <Closed />;

    // the flat does not close on a guess: the two things that place him have to be heard first
    if (missing.length) {
        return (
            <FileCard lang="ar" dir="rtl">
                <div className="ri-ar">
                    <Bar back={cp('room')} title="الاستنتاج" />
                    <Group label="الخطوة الأولى" heading>
                        <p className="ri-question">لسه مش وقته.</p>
                        <p className="ri-body">{waitFor(missing, leftNames, c.roomWord)}</p>
                        <div className="ri-actions">
                            <Link
                                className="file-button"
                                data-variant="secondary"
                                to={inRoom ? cp('room') : cp('people')}
                                onClick={() => play('click')}
                            >
                                {inRoom ? 'ارجعي ' + c.roomWord : 'ارجعي للناس'}
                            </Link>
                            <Link className="file-button" data-variant="secondary" to={cp('journal')} onClick={() => play('click')}>
                                دفتر القضية
                            </Link>
                        </div>
                    </Group>
                    <FileFoot label={c.caseLabel} n={c.id} form />
                </div>
            </FileCard>
        );
    }

    const wrong = (text: string) => {
        play('wrong');
        setRebut(text);
        patch((prev) => ({ wrongs: Math.min(prev.wrongs + 1, 6) }));
    };

    return (
        <FileCard lang="ar" dir="rtl">
            <div className="ri-ar">
                <Bar back={cp('room')} title="الاستنتاج" />
                <Group label={save.step === 1 ? 'الخطوة الأولى' : 'الخطوة التانية'} heading>
                    {save.step === 1 ? (
                        <div>
                            <p className="ri-question">{c.ask}</p>
                            <div className="ri-options">
                                {PEOPLE.map((p) => (
                                    <button
                                        key={p.id}
                                        type="button"
                                        className="ri-option"
                                        disabled={save.triedPeople.indexOf(p.id) >= 0}
                                        onClick={() => {
                                            if (p.right) {
                                                setRebut(null);
                                                patch({ step: 2 });
                                                play('click');
                                                return;
                                            }
                                            patch((prev) => ({ triedPeople: prev.triedPeople.concat([p.id]) }));
                                            wrong(p.rebut);
                                        }}
                                    >
                                        {p.text}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div>
                            <p className="ri-hint">{'الاسم اللي اخترتيه: ' + accused}</p>
                            <p className="ri-question">إيه الحاجة الواحدة اللي تثبت إنه هو؟</p>
                            <div className="ri-options">
                                {EVIDENCE.map((e) => (
                                    <button
                                        key={e.id}
                                        type="button"
                                        className="ri-option"
                                        disabled={save.triedEv.indexOf(e.id) >= 0}
                                        onClick={() => {
                                            if (e.right) {
                                                // the file keeps the charge she gave it, so the
                                                // closed page can carry her accusation written in
                                                patch({ closed: true, charge: e.text });
                                                // the case file is shut and stamped before the room
                                                // says anything about it
                                                play('stamp');
                                                window.setTimeout(() => play('close'), 260);
                                                return;
                                            }
                                            patch((prev) => ({ triedEv: prev.triedEv.concat([e.id]) }));
                                            wrong(e.rebut);
                                        }}
                                    >
                                        {e.text}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                    {rebut ? (
                        <Callout title="القضية مش هتقفل بالشكل ده" tone="note">
                            <p className="ri-body">{rebut}</p>
                        </Callout>
                    ) : null}
                    <div className="ri-actions">
                        <Link className="file-button" data-variant="secondary" to={cp('room')} onClick={() => play('click')}>
                            {c.returnLabel}
                        </Link>
                    </div>
                </Group>
                <FileFoot label={c.caseLabel} n={c.id} form suspect={save.step === 2 ? accused : ''} />
            </div>
        </FileCard>
    );
}

export function Closed() {
    const { save } = useGame();
    const c = useCase();
    const cp = useCasePaths();
    const accused = c.data.people.filter((p) => p.right)[0]?.text || '';
    // the last page belongs to a case that is actually closed. The address is only a name
    // in the tab's bar: typing it into a case still open used to print the whole answer.
    if (!save.closed) {
        return (
            <FileCard lang="ar" dir="rtl">
                <div className="ri-ar">
                    <Bar back={cp('')} title="القضية لسه مفتوحة" />
                    <Group label="لسه" heading="القضية دي لسه مفتوحة">
                        <p className="ri-body">آخر صفحة في القضية بتتفتح لما القضية تتقفل.</p>
                        <div className="ri-actions">
                            <Link className="file-button" data-variant="secondary" to={cp('')} onClick={() => play('click')}>
                                ارجعي للقضية
                            </Link>
                        </div>
                    </Group>
                </div>
            </FileCard>
        );
    }
    return (
        <FileCard lang="ar" dir="rtl">
            <div className="ri-ar">
                <Bar back={cp('')} title="القضية اتقفلت" />
                <div className="ri-stamp" aria-hidden="true">
                    اتقفلت
                </div>
                <c.ending closed={save.closed} />
                <FileFoot label={c.caseLabel} n={c.id} victim={c.data.victim} form suspect={accused} charge={save.charge || ''} />
            </div>
        </FileCard>
    );
}

export function Settings() {
    const { save, settings, reset, cases, cleared, saveHealth } = useGame();
    const closedOf = doneFn(cases, cleared);
    // the cases she may start again: the ones whose door is open to her, and that have
    // something in them to clear
    const restartable = CASES.filter((c) => {
        const cs = cases[c.n];
        return c.open && reachable(c.n, closedOf) && Boolean(cs && (cs.visits > 0 || cs.seen.length > 0 || cs.closed));
    });
    // a restart wipes the case, so it asks first
    const [askN, setAskN] = useState<number | null>(null);
    // asked once, of this browser: `ready` only says the save has been read, not that
    // the browser will keep one
    const [canSave] = useState(() => storageAvailable());
    return (
        <FileCard lang="ar" dir="rtl">
            <div className="ri-ar">
                <Bar back="/" title="الإعدادات" />
                <Group label="الصوت" heading>
                    <ChoiceRow
                        label="صوت اللعبة"
                        options={[
                            { value: 'on', label: 'شغال' },
                            { value: 'off', label: 'مقفول' },
                        ]}
                        value={save.sound ? 'on' : 'off'}
                        onChange={(v) => {
                            settings({ sound: v === 'on' });
                            if (v === 'on') startAmbient();
                        }}
                    />
                    <p className="ri-hint">الصوت كله متولّد جوه الصفحة: همس الأوضة، دوسة، صوت المفتاح والترباس.</p>
                </Group>
                <Group label="الكلام" heading>
                    <ChoiceRow
                        label="حجم الخط"
                        options={[
                            { value: 'sm', label: 'صغير' },
                            { value: 'md', label: 'عادي' },
                            { value: 'lg', label: 'كبير' },
                        ]}
                        value={save.text}
                        onChange={(v) => settings({ text: v as 'sm' | 'md' | 'lg' })}
                    />
                </Group>
                <Group label="الحفظ" heading>
                    <p className="ri-body">
                        {canSave
                            ? 'اللي بتعمليه بيتحفظ على الجهاز ده، ويرجع زي ما هو لو قفلتي الصفحة وفتحتيها تاني.'
                            : 'المتصفح ده مش بيسمح للعبة تحفظ على الجهاز. اللي بتعمليه بيفضل زي ما هو طول ما الصفحة دي مفتوحة، ولو عملتي تحديث بيرجع من الأول. الحفظ على الجهاز نفسه جاي في نسخة التليفون.'}
                    </p>
                    {saveHealth.failed ? (
                        <p className="ri-hint">
                            آخر مرة اللعبة حاولت تحفظ، الحفظ ما وصلش. اللي بتعمليه دلوقتي موجود في الصفحة دي بس، ولو
                            عملتي تحديث بيرجع من آخر حاجة اتكتبت.
                        </p>
                    ) : null}
                    {saveHealth.otherTab ? (
                        <p className="ri-hint">
                            اللعبة مفتوحة في تاب تاني في نفس المتصفح. المتصفح بيحفظ آخر حاجة اتكتبت، فالأحسن تقفلي التاب
                            التاني وتكملي من هنا.
                        </p>
                    ) : null}
                    {restartable.length > 0 ? <p className="ri-hint">البداية من الأول بتمسح اللي في القضية.</p> : null}
                    <div className="ri-actions">
                        {restartable.map((c) =>
                            askN === c.n ? (
                                <span key={c.n}>
                                    <button
                                        type="button"
                                        className="file-button"
                                        data-variant="primary"
                                        onClick={() => {
                                            reset(c.n);
                                            setAskN(null);
                                            play('click');
                                        }}
                                    >
                                        أيوه، ابدأي {ar(c.n)} من الأول
                                    </button>
                                    <button
                                        type="button"
                                        className="file-button"
                                        data-variant="secondary"
                                        onClick={() => setAskN(null)}
                                    >
                                        لا، سيبها
                                    </button>
                                </span>
                            ) : (
                                <button
                                    key={c.n}
                                    type="button"
                                    className="file-button"
                                    data-variant="secondary"
                                    onClick={() => setAskN(c.n)}
                                >
                                    ابدأي القضية {ar(c.n)} من الأول
                                </button>
                            ),
                        )}
                    </div>
                </Group>
                <Group label="الجهاز" heading>
                    <p className="ri-hint">
                        الرسم ثلاثي الأبعاد بيشتغل بالـ WebGL. اللعبة بتقلل دقة الرسم لو الجهاز تعب، عشان تفضل ماشية
                        بنفس السرعة.
                    </p>
                </Group>
            </div>
        </FileCard>
    );
}
