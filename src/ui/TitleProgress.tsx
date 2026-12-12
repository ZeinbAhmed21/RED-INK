import React from '../vendor/react';
import { CASES, reachable } from '../cases';
import { Link } from './router';
import { play } from '../audio';
import { doneFn, useGame } from './state';
import { ar } from './num';

/** Every case as one frame of the strip, and what the whole strip adds up to. */
export function TitleProgress() {
    const { cases, cleared } = useGame();
    // the same rule the doors use: closed now, or closed at least once
    const closed = doneFn(cases, cleared);
    // but a frame is about the save in front of her, not about the doors: a case she started
    // again is open again, and says so in the same breath as it is drawn
    const isClosed = (n: number) => Boolean(cases[n] && cases[n].closed);
    const doneCount = CASES.filter((c) => isClosed(c.n)).length;
    const openCount = CASES.filter((c) => c.open).length;
    return (
        <section className="ri-progress">
            <p className="ri-group-label">التحقيق</p>
            <div className="ri-sheet-strip">
                {CASES.map((c) => {
                    const cs = cases[c.n];
                    const inReach = c.open && reachable(c.n, closed);
                    const st = !c.open
                        ? 'is-locked'
                        : isClosed(c.n)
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
                            <span className="ri-frame-n">{ar(c.n)}</span>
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
                {ar(doneCount)} قضايا اتقفلت · {ar(openCount - doneCount)} لسه مفتوحة · {ar(CASES.length - openCount)} بيتكتبوا
            </p>
        </section>
    );
}
