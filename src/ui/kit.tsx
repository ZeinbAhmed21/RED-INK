// The page parts the screens are built from. Plain markup and the project's own CSS,
// so the game carries its own interface instead of borrowing the host's.

import React from '../vendor/react';
import { play } from '../audio';
import { Link } from './router';

export function FileCard({ lang, dir, children }: { lang?: string; dir?: string; children?: React.ReactNode }) {
    return (
        <div className="ri-file" lang={lang} dir={dir}>
            {children}
        </div>
    );
}

/** What a case file carries at the bottom of its page: the ruled form where the accusation is
 *  written, and the stamp in the corner that says which file this is. */
export function FileFoot({
    label,
    n,
    victim,
    form,
    suspect,
    charge,
}: {
    label: string;
    n: number;
    victim?: string;
    form?: boolean;
    /** her own answers, written back on the file: the name she picked and the charge she chose */
    suspect?: string;
    charge?: string;
}) {
    const num = String(n).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
    return (
        <div className="ri-foot">
            {form ? (
                <div className="ri-form">
                    <div className="ri-form-row">
                        <span className="ri-form-label">المتهم</span>
                        <span className="ri-form-rule">{suspect ? <span className="ri-form-value">{suspect}</span> : null}</span>
                    </div>
                    <div className="ri-form-row">
                        <span className="ri-form-label">التهمة</span>
                        <span className="ri-form-rule">{charge ? <span className="ri-form-value">{charge}</span> : null}</span>
                    </div>
                </div>
            ) : null}
            {/* a case file is ruled paper: the form follows the page's own text, and the lines
                run on underneath it down to the stamp, so the space a short page leaves reads as
                paper waiting to be written on rather than as a gap */}
            <div className="ri-ruled" aria-hidden="true" />
            <div className="ri-stamp">
                <span className="ri-stamp-top">{label}</span>
                <span className="ri-stamp-num">{'ملف ' + num}</span>
                {victim ? <span className="ri-stamp-bot">{victim}</span> : null}
            </div>
        </div>
    );
}

export function Header({ title, fact, intro }: { title: string; fact?: string; intro?: string }) {
    return (
        <header className="ri-file-head">
            <h1 className="ri-file-title">{title}</h1>
            {fact ? <p className="ri-file-fact">{fact}</p> : null}
            {intro ? <p className="ri-lead">{intro}</p> : null}
        </header>
    );
}

export function Group({ label, heading, children }: { label?: string; heading?: boolean | string; children?: React.ReactNode }) {
    const isHeading = Boolean(heading);
    const text = typeof heading === 'string' ? heading : label;
    return (
        <section className="ri-group">
            {isHeading ? <h2 className="ri-group-label">{text}</h2> : <h3 className="ri-group-label">{text}</h3>}
            {children}
        </section>
    );
}

export function Facts({ items }: { items: { label: string; value: string }[] }) {
    return (
        <dl className="ri-facts">
            {items.map((it) => (
                <div className="ri-fact" key={it.label}>
                    <dt>{it.label}</dt>
                    <dd>{it.value}</dd>
                </div>
            ))}
        </dl>
    );
}

export function Callout({ title, tone, children }: { title?: string; tone?: string; children?: React.ReactNode }) {
    return (
        <aside className={'ri-callout ri-callout-' + (tone || 'note')}>
            {title ? <p className="ri-callout-title">{title}</p> : null}
            {children}
        </aside>
    );
}

export function Closing({ children }: { children?: React.ReactNode }) {
    return <p className="ri-closing">{children}</p>;
}

export function ChoiceRow({
    label,
    options,
    value,
    onChange,
}: {
    label: string;
    options: { value: string; label: string }[];
    value: string;
    onChange: (v: string) => void;
}) {
    return (
        <div className="ri-choice">
            <p className="ri-choice-label">{label}</p>
            <div className="ri-options">
                {options.map((o) => (
                    <button
                        key={o.value}
                        type="button"
                        className="ri-option"
                        data-on={o.value === value ? '1' : '0'}
                        aria-pressed={o.value === value}
                        onClick={() => onChange(o.value)}
                    >
                        {o.label}
                    </button>
                ))}
            </div>
        </div>
    );
}

/** The two ways out of a case's last page: back into the room it happened in, or back to the
 *  list of cases. Every case ends with the same pair, and only the words differ. */
export function EndingActions({ backTo, backLabel }: { backTo: string; backLabel: string }) {
    return (
        <div className="ri-actions">
            <Link className="file-button" data-variant="primary" to={backTo} onClick={() => play('click')}>
                {backLabel}
            </Link>
            <Link className="file-button" data-variant="secondary" to="/cases" onClick={() => play('click')}>
                القضايا
            </Link>
        </div>
    );
}
