import React, { useEffect, useRef, useState } from '../vendor/react';
import { Callout, ChoiceRow, Closing, Facts, FileCard, Group, Header } from './kit';
import { Link } from './router';
import { BEFORE_ACCUSE, EVIDENCE, PEOPLE, SPOTS, VICTIM, WITNESSES, WORDS } from '../cases/case-01/data';
import type { SpotId } from '../cases/case-01/data';
import { EVIDENCE_GROUPS, QUESTIONS, SUSPECTS, TIMELINE } from '../cases/case-01/journal';
import { CASES } from '../cases';
import { needMet, useGame } from './state';
import { RoomView } from './RoomView';
import { play, startAmbient } from '../audio';
import { storageAvailable } from '../save';

const spotById = (id: string) => SPOTS.filter((s) => s.id === id)[0];
const witnessById = (id: string) => WITNESSES.filter((w) => w.id === id)[0];

export function useReady() {
    const { save } = useGame();
    const done = WITNESSES.filter((w) => (save.asked[w.id] || []).length >= 3).length;
    return {
        done,
        ready: save.seen.length >= SPOTS.length && done >= WITNESSES.length,
    };
}

export function inkFor(closed: boolean, wrongs: number): string[] {
    const words = WORDS.slice(0, Math.min(wrongs, WORDS.length));
    return closed ? [VICTIM].concat(words) : [''].concat(words);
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

export function Title() {
    const { save, patch } = useGame();
    const [canSave] = useState(() => storageAvailable());
    const started = save.seen.length > 0 || save.visits > 0 || save.closed;
    return (
        <FileCard lang="ar" dir="rtl">
            <Header
                title="RED INK"
                fact="الحبر الأحمر"
                intro="قضايا في مدينة الجرف. الغرفة بتحكي اللي حصل، بس عمرها ما بتحكيه بالطريقة اللي متوقعة."
            />
            <Group label="ابدأي" heading>
                <div className="ri-ar">
                    <p className="ri-lead">
                        إنتي النقيب مريم عبد الحكيم. ثمانية قضايا، وغرفة واحدة في كل قضية تقعدي فيها وتلفي وتلمسي
                        وتتكلمي، وبعدين تقعدي تفكري.
                    </p>
                    <p className="ri-body">
                        {canSave
                            ? 'اللعبة بتشتغل من غير نت، وبتفتح على طول. اللي بتعمليه بيتحفظ على الجهاز ده، ويرجع زي ما هو لو قفلتي الصفحة وفتحتيها تاني.'
                            : 'اللعبة بتشتغل من غير نت، وبتفتح على طول. اللي بتعمليه بيفضل زي ما هو طول ما الصفحة دي مفتوحة، ولو عملتي تحديث بيرجع من الأول. الحفظ على الجهاز نفسه جاي في نسخة التليفون.'}
                    </p>
                    <div className="ri-actions ri-actions-wide">
                        <Link className="file-button" data-variant="primary" to={save.closed ? '/case/1/closed' : started ? '/case/1/room' : '/case/1'} onClick={() => {
                                startAmbient();
                                play('click');
                                if (started && !save.closed) patch({ visits: save.visits + 1 });
                            }}>
                            {save.closed ? 'القضية اللي قفلتيها' : started ? 'كملي القضية الأولى' : 'ابدأي القضية الأولى'}
                        </Link>
                        <Link className="file-button" data-variant="secondary" to="/cases" onClick={() => play('click')}>
                            القضايا
                        </Link>
                        <Link className="file-button" data-variant="ghost" to="/settings" onClick={() => play('click')}>
                            الإعدادات
                        </Link>
                    </div>
                </div>
            </Group>
            <Closing>القضية الأولى كاملة. التانية لحد التمانية لسه بتتبني.</Closing>
        </FileCard>
    );
}

export function Cases() {
    const { save } = useGame();
    return (
        <FileCard lang="ar" dir="rtl">
            <div className="ri-ar">
                <Bar back="/" title="القضايا" />
                <Group label="ثمانية قضايا" heading>
                    <p className="ri-hint">قضية واحدة جاهزة، والباقي بيتكتب.</p>
                    <div className="ri-list">
                        {CASES.map((c) => (
                            <div key={c.n} className={c.open ? 'ri-case' : 'ri-case is-locked'}>
                                <span className="ri-case-n">{c.n}</span>
                                <span className="ri-case-body">
                                    <span className="ri-case-title">{c.title}</span>
                                    <span className="ri-case-state">
                                        {c.open ? (save.closed ? 'اتقفلت' : save.seen.length ? 'شغالة' : 'لسه ما بدأتيش') : 'بتتكتب'}
                                    </span>
                                </span>
                                {c.open ? (
                                    <Link className="ri-case-go" to={save.closed ? '/case/1/closed' : '/case/1'} onClick={() => play('click')}>
                                        افتحي
                                    </Link>
                                ) : (
                                    <span className="ri-case-go is-off">—</span>
                                )}
                            </div>
                        ))}
                    </div>
                </Group>
            </div>
        </FileCard>
    );
}

export function Briefing() {
    const { save, patch } = useGame();
    return (
        <FileCard lang="ar" dir="rtl">
            <div className="ri-ar">
                <Bar back="/cases" title="القضية الأولى" />
                <Group label="الملف" heading>
                    <Facts
                        items={[
                            { label: 'المكان', value: 'عمارة في حيّ العتبة، شقة في الدور التاني' },
                            { label: 'الوقت', value: 'ليلة ١٢ نوفمبر، الجثة اتلقت قبل نص الليل' },
                            { label: 'الضحية', value: VICTIM + '، ٦٣ سنة، عايش لوحده' },
                            { label: 'الحاجة الغريبة', value: 'الباب مقفول من جوه، والشبابيك كلها عليها شبك سليم' },
                        ]}
                    />
                    <p className="ri-lead">
                        الجار اللي قصاد الشقة قال للشرطة إنه سمع باب فتحي بيتقفل الساعة ١١:٤٠ بالليل. الباب كان
                        مقفول من جوه، والشبابيك كلها عليها شبك.
                    </p>
                    <p className="ri-body">
                        إنتي محققة في قسم الجرف. لفي الأوضة بإيدك، دوسي على أي حاجة، واتكلمي مع اللي في العمارة. لما
                        تخلصي، هتقعدي وتفكري.
                    </p>
                    <div className="ri-actions">
                        <Link
                            className="file-button"
                            data-variant="primary"
                            to="/case/1/room"
                            onClick={() => {
                                startAmbient();
                                play('click');
                                // A visit is entering the flat from outside it, not coming back
                                // from her notes or from talking to someone.
                                patch({ visits: save.visits + 1 });
                            }}
                        >
                            {save.visits > 0 ? 'ارجعي للأوضة' : 'ادخلي الشقة'}
                        </Link>
                        {save.seen.length > 0 ? (
                            <Link className="file-button" data-variant="secondary" to="/case/1/journal" onClick={() => play('click')}>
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
    const { done, ready } = useReady();
    const [fps, setFps] = useState(0);
    const bumped = useRef(false);

    // The flat changes once, and only once, on the first time she walks in after she has
    // looked at the door, its lock and the man, and has heard eight answers from the three
    // of them. It is checked as she arrives, so it never lands in the middle of a note.
    useEffect(() => {
        if (!storeReady || save.gap) return;
        const heard = Object.keys(save.asked).reduce((n, k) => n + (save.asked[k] || []).length, 0);
        const looked = ['door', 'lock', 'body'].every((id) => save.seen.indexOf(id) >= 0);
        if (!looked || heard < 8) return;
        patch({ gap: true });
        play('gap');
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // The visit count is bumped where she walks in, on the case page and on the front page,
    // so looking at her notes and coming back never counts as a new visit.

    return (
        <FileCard lang="ar" dir="rtl">
            <div className="ri-ar">
                <Bar back="/case/1" title="الشقة المقفولة" />
                <RoomView
                    stage={Math.min(6, save.wrongs + Math.max(0, save.visits - 2))}
                    ink={inkFor(save.closed, save.wrongs)}
                    visits={save.visits}
                    found={save.seen.length}
                    gap={save.gap}
                    sound={save.sound}
                    onSeen={(id: SpotId) => seenSpot(id)}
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
                        {save.visits > 1 ? <span>زيارة رقم {save.visits} للشقة</span> : null}
                    </div>
                    <div className="ri-actions">
                        <Link className="file-button" data-variant="secondary" to="/case/1/journal" onClick={() => play('click')}>
                            دفتر القضية
                        </Link>
                        <Link className="file-button" data-variant="secondary" to="/case/1/people" onClick={() => play('click')}>
                            الناس
                        </Link>
                        {ready ? (
                            <Link className="file-button" data-variant="primary" to="/case/1/accuse" onClick={() => play('click')}>
                                خلاص، هقعد أفكر
                            </Link>
                        ) : save.seen.length < SPOTS.length ? (
                            <span className="ri-progress-hint">لسه فيه حاجات في الأوضة ما بصيتيش عليها.</span>
                        ) : (
                            <span className="ri-progress-hint">الأوضة خلصت. اللي فاضل الشهود، ودفتر القضية.</span>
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
    return (
        <FileCard lang="ar" dir="rtl">
            <div className="ri-ar">
                <Bar back="/case/1/room" title="الناس" />
                <Group label="في العمارة" heading>
                    <p className="ri-hint">تلاتة في العمارة. اسأليهم، وقارني اللي بيقولوه.</p>
                    <div className="ri-list">
                        {WITNESSES.map((w) => {
                            const n = (save.asked[w.id] || []).length;
                            return (
                                <Link
                                    key={w.id}
                                    className="ri-person"
                                    to="/case/1/talk"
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
    const witness = witnessById(save.witness || '') || WITNESSES[0];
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
                <Bar back="/case/1/people" title="كلام" />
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
                        <Link className="file-button" data-variant="secondary" to="/case/1/people" onClick={() => play('click')}>
                            ارجعي للناس
                        </Link>
                        <Link className="file-button" data-variant="ghost" to="/case/1/room" onClick={() => play('click')}>
                            ارجعي للشقة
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
                <Bar back="/case/1/room" title="دفتر القضية" />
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
                                            const spot = spotById(id);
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
                                {TIMELINE.filter((t) => needMet(t.needs, save)).map((t) => (
                                    <div key={t.text} className="ri-time-row">
                                        <span className="ri-time-at">{t.at}</span>
                                        <span className="ri-time-text">{t.text}</span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="ri-hint">الخط الزمني بيتكوّن من اللي بتلاقيه. لسه فاضي.</p>
                        )}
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
                                <Link className="file-button" data-variant="secondary" to="/case/1/people" onClick={() => play('click')}>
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
                    <Bar back="/case/1/room" title="الاستنتاج" />
                    <Group label="الخطوة الأولى" heading>
                        <p className="ri-question">لسه مش وقته.</p>
                        <p className="ri-body">
                            لسه محتاجة تسمعي {leftNames}. ارجعي، وكمّلي كلامك معاهم. وباب الاستنتاج في آخر دفتر القضية، وهيفتح لما تخلصي.
                        </p>
                        <div className="ri-actions">
                            <Link className="file-button" data-variant="secondary" to="/case/1/people" onClick={() => play('click')}>
                                ارجعي للناس
                            </Link>
                            <Link className="file-button" data-variant="secondary" to="/case/1/journal" onClick={() => play('click')}>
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
                <Bar back="/case/1/room" title="الاستنتاج" />
                <Group label={save.step === 1 ? 'الخطوة الأولى' : 'الخطوة التانية'} heading>
                    {save.step === 1 ? (
                        <div>
                            <p className="ri-question">{'مين قفل باب الشقة من بره وقتل ' + VICTIM + '؟'}</p>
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
                            <p className="ri-hint">الاسم اللي اخترتيه: عزت عبد الرحمن.</p>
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
                                                play('close');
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
                        <Link className="file-button" data-variant="secondary" to="/case/1/room" onClick={() => play('click')}>
                            ارجعي للشقة
                        </Link>
                    </div>
                </Group>
            </div>
        </FileCard>
    );
}

export function Closed() {
    const { save } = useGame();
    return (
        <FileCard lang="ar" dir="rtl">
            <div className="ri-ar">
                <Bar back="/case/1" title="القضية اتقفلت" />
                <Group label="القضية اتقفلت" heading>
                    <p className="ri-lead">
                        عزت عبد الرحمن، اللي ساكن في شقة ٦ قصاد شقة فتحي، اعترف بعد ما الشرطة لقيت المفتاح الاحتياطي في درج
                        في محله. المفتاح معلق في حلقة مكتوب عليها «٥»، وفتح باب شقة ٥ من أول مرة.
                    </p>
                    <p className="ri-body">
                        اللي كسر القضية مكانش المفتاح. الوقت. الراجل حكى بنفسه: نام الساعة ١٠:٣٠، وصحي على صوت
                        باب فتحي بيتقفل، وبص في الساعة فلقاها ١١:٤٠، وقال إنه مقومش من السرير تاني. يعني هو بنفسه بيقول
                        إنه كان صاحي وقت الصوت، وعنده الدقيقة بالدقيقة. ومرات البواب بتقول إن نور شقته كان شغال لحد بعد
                        ١٢. اللي يعرف دقيقة الباب بالدقيقة هو اللي كان صاحي على الباب، مش نايم في أوضته.
                    </p>
                    <p className="ri-body">
                        والصوت اللي حكاه هو بنفسه: القفل، مرة واحدة، وبعد كده مفيش حس. اللي بيوصل من ورا الحيطة هو
                        الترباس، والترباس اللي من جوه مكانش مقفول. أما المفتاح في الكالون فبيلف من غير صوت يكاد يتسمع من
                        أوضة جنبه. يعني هو سمع القفل، وده معناه إنه كان واقف على الباب، مش نايم في أوضته.
                    </p>
                </Group>
                <Group label="الحاجة الناقصة" heading>
                    <p className="ri-lead">
                        الشقة دي مكانش فيها حاجة زيادة. ولا حاجة اتكسرت، ولا حاجة اتقلبت. الحاجة الوحيدة اللي كانت غلط،
                        إن حاجة ناقصة.
                    </p>
                    <p className="ri-body">
                        شمعدان من اتنين. والدايرة اللي سابها في التراب مش مقلوبة ولا مكسورة — اترفعت لفوق. وعلى حرف
                        الرف، في التراب، علامة كف إيد. يعني حد وقف هنا، في الحتة دي بالظبط، ومد إيده.
                    </p>
                    <p className="ri-question">الشقة مش بتقول إن حد دخل. الشقة بتقول إن حد وقف.</p>
                </Group>
                <Group label="الحبر الأحمر" heading>
                    <p className="ri-body">
                        كريم شافه يومين في المحل بيكتب اسم حد كتير على ورق، وبعدين شال الورق. الاسم اللي على المراية
                        شوفتيه بعينك، وكريم ماقالش إنه هو. إنتي اللي حطيتي الاتنين جنب بعض، ومش لاقية تفسير تاني:
                        راجل قعد يومين يكتب اسم واحد، والاسم ده على مراية راجل مات.
                    </p>
                    <p className="ri-question">
                        بس الحبر الأحمر مش توقيع قاتل. في المدينة دي، فيه حد بيكتب أسماء الناس بالشكل ده. وفي القضية
                        الجاية هتلاقي نفس الخط على حيطة تانية، والقاتل هيكون حد تاني خالص.
                    </p>
                    <p className="ri-body">ساعتها هتعرفي حاجة واحدة: اللي بيكتب الأسماء مش هو اللي بيقتل.</p>
                    <div className="ri-actions">
                        <Link className="file-button" data-variant="primary" to="/case/1/room" onClick={() => play('click')}>
                            ارجعي للأوضة وشوفي المراية
                        </Link>
                        <Link className="file-button" data-variant="secondary" to="/cases" onClick={() => play('click')}>
                            القضايا
                        </Link>
                    </div>
                </Group>
                <p className="ri-hint">{save.closed ? 'الملف اتقفل. تقدري ترجعي للشقة في أي وقت.' : ''}</p>
            </div>
        </FileCard>
    );
}

export function Settings() {
    const { save, patch, reset } = useGame();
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
                            patch({ sound: v === 'on' });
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
                        onChange={(v) => patch({ text: v as 'sm' | 'md' | 'lg' })}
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
