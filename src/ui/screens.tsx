import React, { useEffect, useRef, useState } from '../vendor/react';
import { Callout, ChoiceRow, Closing, Facts, FileCard, Group, Header } from './kit';
import { Link } from './router';
import type { Case } from '../cases/types';
import { casePath, useCase, useCaseNumber, useCasePaths } from './case';
import { CASES, firstUnsolved, getCase, reachable } from '../cases';
import { needMet, useGame } from './state';
import { RoomView } from './RoomView';
import { play, startAmbient } from '../audio';
import { storageAvailable } from '../save';

const spotById = (c: Case, id: string) => c.data.spots.filter((s) => s.id === id)[0];
const witnessById = (c: Case, id: string) => c.data.witnesses.filter((w) => w.id === id)[0];

export function useReady() {
    const c = useCase();
    const { save } = useGame();
    const done = c.data.witnesses.filter((w) => (save.asked[w.id] || []).length >= 3).length;
    return {
        done,
        ready: save.seen.length >= c.data.spots.length && done >= c.data.witnesses.length,
    };
}

export function placeFor(c: Case): string {
    return 'لل' + c.placeName.replace(/^ال/, '');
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
    const { cases } = useGame();
    const meta = CASES.filter((c) => c.n === n)[0];
    const closedFn = (m: number) => Boolean(cases[m] && cases[m].closed);
    if (!meta || !meta.open || !reachable(n, closedFn)) return <Locked n={n} />;
    return children as React.ReactElement;
}

function Locked({ n }: { n: number }) {
    const { cases } = useGame();
    const meta = CASES.filter((c) => c.n === n)[0];
    const prevN = firstUnsolved(n, (m) => Boolean(cases[m] && cases[m].closed));
    const prevTitle = prevN ? (CASES.filter((c) => c.n === prevN)[0] || { title: '' }).title : '';
    return (
        <FileCard lang="ar" dir="rtl">
            <div className="ri-ar">
                <Bar back="/cases" backLabel="القضايا" title={meta ? meta.title : 'قضية'} />
                <Group label="مقفولة" heading>
                    <p className="ri-lead">القضية دي لسه مقفولة.</p>
                    {prevTitle ? (
                        <p className="ri-body">
                            بتتفتح لما تقفلي القضية اللي قبلها: {prevN} - {prevTitle}.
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
    const { save, cases } = useGame();
    const [canSave] = useState(() => storageAvailable());
    const doneCount = CASES.filter((c) => {
        const cs = cases[c.n];
        return Boolean(cs && cs.closed);
    }).length;
    const openCount = CASES.filter((c) => c.open).length;
    const doorCount = CASES.filter((c) => c.open && reachable(c.n, (m) => Boolean(cases[m] && cases[m].closed))).length;
    let lastN = 1;
    let lastScore = -1;
    CASES.forEach((c) => {
        const cs = cases[c.n];
        const score = cs ? cs.visits + cs.seen.length * 2 + (cs.closed ? 100 : 0) : -1;
        if (score > lastScore) {
            lastScore = score;
            lastN = c.n;
        }
    });
    const closed = (m: number) => Boolean(cases[m] && cases[m].closed);
    const nextDoor = CASES.filter((c) => c.open && reachable(c.n, closed) && !closed(c.n))[0] || null;
    const canResume = lastScore > 0 && reachable(lastN, closed);
    const cardN = canResume ? lastN : nextDoor ? nextDoor.n : lastN;
    const cardMeta = CASES.filter((c) => c.n === cardN)[0];
    const cardSave = cases[cardN];
    const cardData = getCase(cardN);
    const cardSeen = cardSave ? cardSave.seen.length : 0;
    const cardSpots = cardData ? cardData.data.spots.length : 0;
    const cardAsked = cardData && cardSave ? cardData.data.witnesses.filter((w) => (cardSave.asked[w.id] || []).length >= 3).length : 0;
    const cardWits = cardData ? cardData.data.witnesses.length : 0;
    const cardPlace = cardData ? cardData.placeName : 'ملف لسه بيتكتب';
    const cardBody = cardPlace + ' · ' + cardSeen + ' من ' + cardSpots + ' مكان · ' + cardAsked + ' من ' + cardWits + ' شاهد';
    const cardClosed = Boolean(cardSave && cardSave.closed);
    const cardBegan = Boolean(cardSave && (cardSave.seen.length > 0 || cardSave.visits > 0));
    const cardFresh = !cardClosed && !cardBegan;
    const cardGo = cardClosed ? '/case/' + cardN + '/closed' : cardBegan ? '/case/' + cardN + '/room' : '/case/' + cardN;
    const cardButton = cardClosed ? 'شوفي ملف القضية' : cardBegan ? 'كملي من حيث وقفتي' : 'ابدأي القضية';
    const lastCase = CASES.filter((c) => c.n === lastN)[0];
    const lastSave = cases[lastN];
    const lastMeta = getCase(lastN);
    const fresh = lastScore <= 0;
    const closedLast = Boolean(lastSave && lastSave.closed);
    const inRoom = Boolean(lastSave && (lastSave.seen.length > 0 || lastSave.visits > 0));
    const go = closedLast ? '/case/' + lastN + '/closed' : inRoom ? '/case/' + lastN + '/room' : '/case/' + lastN;
    const seenCount = lastSave ? lastSave.seen.length : 0;
    const spotCount = lastMeta ? lastMeta.data.spots.length : 0;
    const askedCount = lastMeta && lastSave ? lastMeta.data.witnesses.filter((w) => (lastSave.asked[w.id] || []).length >= 3).length : 0;
    const witCount = lastMeta ? lastMeta.data.witnesses.length : 0;
    return (
        <FileCard lang="ar" dir="rtl">
            <div className="ri-front">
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
                <p className="ri-kicker">
                    قسم تحقيق · مدينة الجرف · {doorCount} مفتوحة من {CASES.length}
                </p>
                <p className="ri-lead">
                    إنتي النقيب مريم عبد الحكيم. كل قضية غرفة: بتلفي فيها، بتلمسي اللي فيها، وبتسمعي اللي واقفين
                    فيها. الغرفة بتحكي اللي حصل، بس عمرها ما بتحكيه بالطريقة اللي متوقعة.
                </p>
                <section className="ri-continue">
                    <p className="ri-continue-label">
                        {cardFresh
                            ? 'القضية اللي تبدئي بيها'
                            : cardClosed
                              ? 'آخر قضية قفلتيها'
                              : 'القضية اللي وقفتي فيها'}
                    </p>
                    <p className="ri-continue-title">
                        <span className="ri-continue-n">{cardMeta.n}</span>
                        {cardMeta.title}
                    </p>
                    <p className="ri-continue-line">{cardBody}</p>
                    <Link
                        className="ri-go"
                        to={cardGo}
                        onClick={() => {
                            startAmbient();
                            play('click');
                        }}
                    >
                        {cardButton}
                    </Link>
                </section>
                <section className="ri-progress">
                    <p className="ri-group-label">التحقيق</p>
                    <div className="ri-sheet-strip">
                        {CASES.map((c) => {
                            const cs = cases[c.n];
                            const inReach = c.open && reachable(c.n, closed);
                            const st = !c.open
                                ? 'is-locked'
                                : cs && cs.closed
                                  ? 'is-done'
                                  : !inReach
                                    ? 'is-shut'
                                    : cs && (cs.seen.length > 0 || cs.visits > 0)
                                      ? 'is-open'
                                      : 'is-fresh';
                            const label = !c.open
                                ? 'بتتكتب'
                                : cs && cs.closed
                                  ? 'اتقفلت'
                                  : !inReach
                                    ? 'مقفولة'
                                    : cs && (cs.seen.length > 0 || cs.visits > 0)
                                      ? 'شغالة'
                                      : 'جديدة';
                            const inner = (
                                        <span className="ri-frame-in">
                                            <span className="ri-frame-n">{c.n}</span>
                                            <span className="ri-frame-photo" />
                                            <span className="ri-frame-st">{label}</span>
                                        </span>
                                    );
                            return inReach ? (
                                <Link
                                    key={c.n}
                                    className={'ri-frame ' + st}
                                    to={
                                        cs && cs.closed
                                            ? '/case/' + c.n + '/closed'
                                            : cs && cs.seen.length > 0
                                              ? '/case/' + c.n + '/room'
                                              : '/case/' + c.n
                                    }
                                    onClick={() => play('click')}
                                >
                                    {inner}
                                </Link>
                            ) : (
                                <span key={c.n} className={'ri-frame ' + st} aria-disabled="true">
                                    {inner}
                                </span>
                            );
                        })}
                    </div>
                    <p className="ri-hint">
                        {doneCount} قضايا اتقفلت · {openCount - doneCount} لسه مفتوحة · {CASES.length - openCount} بيتكتبوا
                    </p>
                </section>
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
            </div>
        </FileCard>
    );
}

export function Cases() {
    const { cases } = useGame();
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
                            const seen = cs ? cs.seen.length : 0;
                            const asked = meta && cs ? meta.data.witnesses.filter((w) => (cs.asked[w.id] || []).length >= 3).length : 0;
                            const closedFn = (m: number) => Boolean(cases[m] && cases[m].closed);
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
                                    <span className="ri-case-n">{c.n}</span>
                                    <span className="ri-case-body">
                                        <span className="ri-case-title">{c.title}</span>
                                        <span className="ri-case-state">
                                            {!c.open ? 'لسه مقفولة · بتتكتب' : !inReach ? 'بتتفتح بعد القضية ' + prevN : state}
                                        </span>
                                        {inReach && meta ? (
                                            <span className="ri-case-meta">
                                                {seen} من {spots} مكان · {asked} من {wit} شاهد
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
                    found={save.seen.length}
                    gap={save.gap}
                    sound={save.sound}
                    onSeen={(id: string) => seenSpot(id)}
                    entered={save.entered === true}
                    onEnter={() => patch({ entered: true })}
                    onFps={showFps ? setFps : undefined}
                />
                <div className="ri-bar">
                    <div className="ri-count">
                        <span>
                            بصيتي على {save.seen.length} من {SPOTS.length}
                        </span>
                        <span>
                            كلمتي {done} من {WITNESSES.length}
                        </span>
                        {save.visits > 1 ? <span>زيارة رقم {save.visits} {placeFor(c)}</span> : null}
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
                        ) : save.seen.length < SPOTS.length ? (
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
                                        {n >= w.questions.length ? 'خلاص، سألتي كفاية' : `سألتي ${n} من ${w.questions.length}`}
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
                            {'ارجعي ' + placeFor(c)}
                        </Link>
                    </div>
                </Group>
            </div>
        </FileCard>
    );
}

type Tab = 'evidence' | 'witnesses' | 'suspects' | 'timeline' | 'questions';

const TABS: { id: Tab; label: string }[] = [
    { id: 'evidence', label: 'الأدلة' },
    { id: 'witnesses', label: 'الشهود' },
    { id: 'suspects', label: 'المشتبه فيهم' },
    { id: 'timeline', label: 'الخط الزمني' },
    { id: 'questions', label: 'أسئلة مفتوحة' },
];

export function Journal() {
    const { save } = useGame();
    const c = useCase();
    const cp = useCasePaths();
    const { spots: SPOTS, witnesses: WITNESSES, beforeAccuse: BEFORE_ACCUSE } = c.data;
    const { evidenceGroups: EVIDENCE_GROUPS, questions: QUESTIONS, suspects: SUSPECTS, timeline: TIMELINE } = c.journal;
    const [tab, setTab] = useState<Tab>('evidence');
    const [open, setOpen] = useState<string | null>(null);

    const found = SPOTS.filter((s) => save.seen.indexOf(s.id) >= 0);
    const missing = BEFORE_ACCUSE.filter((n) => !needMet(n, save));
    const missingNames =
        WITNESSES.filter(
            (w) => w.questions.some((q) => !needMet({ said: [w.id, q.id] as [string, string] }, save)),
        )
            .map((w) => w.name)
            .join(' و') || 'الناس';

    return (
        <FileCard lang="ar" dir="rtl">
            <div className="ri-ar">
                <Bar back={cp('room')} title="دفتر القضية" />
                <div className="ri-tabs" role="tablist">
                    {TABS.map((t) => (
                        <button
                            key={t.id}
                            type="button"
                            role="tab"
                            aria-selected={tab === t.id}
                            className={tab === t.id ? 'ri-tab is-on' : 'ri-tab'}
                            onClick={() => {
                                setTab(t.id);
                                setOpen(null);
                                play('click');
                            }}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>

                {tab === 'evidence' ? (
                    <Group label={`${found.length} من ${SPOTS.length} حاجة`} heading="الأدلة">
                        {EVIDENCE_GROUPS.map((g) => {
                            const items = g.spots.filter((id) => save.seen.indexOf(id) >= 0);
                            if (!items.length) return null;
                            return (
                                <div key={g.label} className="ri-group">
                                    <div className="ri-group-label">{g.label}</div>
                                    <div className="ri-list">
                                        {items.map((id) => {
                                            const spot = spotById(c, id);
                                            if (!spot) return null;
                                            const isOpen = open === id;
                                            return (
                                                <div key={id} className="ri-ev">
                                                    <button
                                                        type="button"
                                                        className="ri-ev-head"
                                                        aria-expanded={isOpen}
                                                        onClick={() => {
                                                            setOpen(isOpen ? null : id);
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
                ) : null}

                {tab === 'witnesses' ? (
                    <Group label={`${WITNESSES.length} شاهد`} heading="الشهود">
                        <div className="ri-list">
                            {WITNESSES.map((w) => {
                                const asked = save.asked[w.id] || [];
                                return (
                                    <div key={w.id} className="ri-ev">
                                        <div className="ri-ev-head ri-ev-static">
                                            <span className="ri-ev-name">{w.name}</span>
                                            <span className="ri-ev-mark">
                                                {asked.length ? `${asked.length} من ${w.questions.length}` : ''}
                                            </span>
                                        </div>
                                        {asked.length ? (
                                            <div className="ri-ev-body">
                                                {asked.map((qid) => {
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
                ) : null}

                {tab === 'suspects' ? (
                    <Group label={`${SUSPECTS.length} أسماء`} heading="المشتبه فيهم">
                        <div className="ri-list">
                            {SUSPECTS.map((s) => {
                                const notes = s.notes.filter((n) => needMet(n.needs, save));
                                return (
                                    <div key={s.id} className="ri-ev">
                                        <div className="ri-ev-head ri-ev-static">
                                            <span className="ri-ev-name">{s.name}</span>
                                            <span className="ri-ev-mark">{notes.length}</span>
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
                ) : null}

                {tab === 'timeline' ? (
                    <Group label="من اللي لقيته" heading="الخط الزمني">
                        {TIMELINE.filter((t) => needMet(t.needs, save)).length ? (
                            <div className="ri-time">
                                {TIMELINE.filter((t) => needMet(t.needs, save)).map((t) => {
                                    // the time a source gave, and beside it the time it really
                                    // was, which only appears once the case's own proof is in
                                    const proved =
                                        t.fixed && (!t.fixedNeeds || t.fixedNeeds.every((n) => needMet(n, save)));
                                    const fixed = proved && t.fixed !== t.at ? t.fixed : null;
                                    return (
                                        <div key={t.text} className={'ri-time-row' + (fixed ? ' two' : '')}>
                                            <span className="ri-time-at">{t.at}</span>
                                            {fixed ? <span className="ri-time-fix">{fixed}</span> : null}
                                            <span className="ri-time-text">{t.text}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <p className="ri-hint">الخط الزمني بيتكوّن من اللي بتلاقيه. لسه فاضي.</p>
                        )}
                        {TIMELINE.some((t) => t.fixed && needMet(t.needs, save)) &&
                        !TIMELINE.filter((t) => t.fixed && t.fixedNeeds && t.fixedNeeds.every((n) => needMet(n, save)))
                            .length ? (
                            <p className="ri-hint">
                                الوقت اللي في الأول هو اللي كل واحد قاله. الوقت اللي كان بجد لسه مش باين.
                            </p>
                        ) : null}
                    </Group>
                ) : null}

                {tab === 'questions' ? (
                    <Group label="لسه من غير جواب" heading="أسئلة مفتوحة">
                        <ul className="ri-notes">
                            {QUESTIONS.filter((q) => needMet(q.needs, save)).map((q) => (
                                <li key={q.text}>{q.text}</li>
                            ))}
                        </ul>
                        {!QUESTIONS.filter((q) => needMet(q.needs, save)).length ? (
                            <p className="ri-hint">لسه ما لقيتيش حاجة تفتح سؤال.</p>
                        ) : null}
                    </Group>
                ) : null}

                {/* the way into the accusation: always here, at the bottom of the book, and it
                    says what is still missing rather than just refusing */}
                <Group label="الاستنتاج" heading="الاستنتاج">
                    {missing.length ? (
                        <>
                            <p className="ri-body">
                                لسه الاستنتاج مقفول. محتاجة تسمعي {missingNames} لآخر سؤال.
                            </p>
                            <div className="ri-actions">
                                <Link className="file-button" data-variant="secondary" to={cp('people')} onClick={() => play('click')}>
                                    ارجعي للناس
                                </Link>
                            </div>
                        </>
                    ) : (
                        <>
                            <p className="ri-body">كل اللي محتاجه اتقال. اقعدي وحددي مين، وإيه اللي يثبته.</p>
                            <div className="ri-actions">
                                <Link
                                    className="file-button"
                                    data-variant="primary"
                                    to={save.closed ? '/case/1/closed' : '/case/1/accuse'}
                                    onClick={() => play('click')}
                                >
                                    {save.closed ? 'شوفي نهاية القضية' : 'افتحي الاستنتاج'}
                                </Link>
                            </div>
                        </>
                    )}
                </Group>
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
    const leftNames =
        WITNESSES.filter((w) => w.questions.some((q) => !needMet({ said: [w.id, q.id] }, save)))
            .map((w) => w.name)
            .join(' و') || 'الناس';

    if (save.closed) return <Closed />;

    // the flat does not close on a guess: the two things that place him have to be heard first
    if (BEFORE_ACCUSE.filter((n) => !needMet(n, save)).length) {
        return (
            <FileCard lang="ar" dir="rtl">
                <div className="ri-ar">
                    <Bar back={cp('room')} title="الاستنتاج" />
                    <Group label="الخطوة الأولى" heading>
                        <p className="ri-question">لسه مش وقته.</p>
                        <p className="ri-body">
                            لسه محتاجة تسمعي {leftNames}. ارجعي، وكمّلي كلامك معاهم. وباب الاستنتاج في آخر دفتر القضية، وهيفتح لما تخلصي.
                        </p>
                        <div className="ri-actions">
                            <Link className="file-button" data-variant="secondary" to={cp('people')} onClick={() => play('click')}>
                                ارجعي للناس
                            </Link>
                            <Link className="file-button" data-variant="secondary" to={cp('journal')} onClick={() => play('click')}>
                                دفتر القضية
                            </Link>
                        </div>
                    </Group>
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
                            <p className="ri-hint">{'الاسم اللي اخترتيه: ' + (PEOPLE.find((p) => p.right)?.text.split('،')[0] ?? '') + '.'}</p>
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
                                                patch({ closed: true });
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
                            {'ارجعي ' + placeFor(c)}
                        </Link>
                    </div>
                </Group>
            </div>
        </FileCard>
    );
}

export function Closed() {
    const { save } = useGame();
    const c = useCase();
    const cp = useCasePaths();
    return (
        <FileCard lang="ar" dir="rtl">
            <div className="ri-ar">
                <Bar back={cp('')} title="القضية اتقفلت" />
                <div className="ri-stamp" aria-hidden="true">
                    اتقفلت
                </div>
                <c.ending closed={save.closed} />
            </div>
        </FileCard>
    );
}

export function Settings() {
    const { save, settings, reset } = useGame();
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
                    <div className="ri-actions">
                        <button
                            type="button"
                            className="file-button"
                            data-variant="secondary"
                            onClick={() => {
                                reset();
                                play('click');
                            }}
                        >
                            ابدأي القضية من الأول
                        </button>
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
