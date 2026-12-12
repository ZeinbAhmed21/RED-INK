import { ar } from './num';
import { useState } from '../vendor/react';
import { CASES, getCase, reachable } from '../cases';
import { storageAvailable } from '../save';
import { doneFn, spotsSeen, useGame } from './state';

/** The case the front page offers to carry on with. */
export type TitleCard = {
    n: number;
    title: string;
    /** the place, and how much of it she has already been through */
    body: string;
    /** where the button takes her */
    go: string;
    button: string;
    /** she has not started this one yet */
    fresh: boolean;
    closed: boolean;
};

/** What the front page needs to know about the save: which door she is standing at, how many
 *  doors are open, and whether the page may keep what she does. */
export function useTitle() {
    const { cases, cleared } = useGame();
    const [canSave] = useState(() => storageAvailable());
    const isDone = doneFn(cases, cleared);
    const doorCount = CASES.filter((c) => c.open && reachable(c.n, isDone)).length;

    const closed = isDone;
    const nextDoor = CASES.filter((c) => c.open && reachable(c.n, closed) && !closed(c.n))[0] || null;
    // the case she was in last, read from how much of it she has done rather than from a date,
    // and only among the cases still standing: a closed case scored highest before this, so
    // the front page kept offering the one she had just finished instead of the next door
    let lastN = 0;
    let lastScore = -1;
    CASES.filter((c) => c.open && !closed(c.n) && reachable(c.n, closed)).forEach((c) => {
        const cs = cases[c.n];
        const score = cs ? cs.visits + cs.seen.length * 2 : -1;
        if (score > lastScore) {
            lastScore = score;
            lastN = c.n;
        }
    });
    const canResume = lastN > 0 && lastScore > 0;
    const cardN = canResume ? lastN : nextDoor ? nextDoor.n : 1;
    const cardMeta = CASES.filter((c) => c.n === cardN)[0];
    const cardSave = cases[cardN];
    const cardData = getCase(cardN);
    const cardSeen = cardSave && cardData ? spotsSeen(cardData, cardSave.seen) : 0;
    const cardSpots = cardData ? cardData.data.spots.length : 0;
    const cardAsked =
        cardData && cardSave ? cardData.data.witnesses.filter((w) => (cardSave.asked[w.id] || []).length >= w.questions.length).length : 0;
    const cardWits = cardData ? cardData.data.witnesses.length : 0;
    const cardPlace = cardData ? cardData.placeName : 'ملف لسه بيتكتب';
    const cardBody =
        cardPlace + ' · ' + ar(cardSeen) + ' من ' + ar(cardSpots) + ' مكان · ' + ar(cardAsked) + ' من ' + ar(cardWits) + ' شاهد';
    const cardClosed = Boolean(cardSave && cardSave.closed);
    const cardBegan = Boolean(cardSave && (cardSave.seen.length > 0 || cardSave.visits > 0));

    const card: TitleCard = {
        n: cardMeta.n,
        title: cardMeta.title,
        body: cardBody,
        go: cardClosed ? '/case/' + cardN + '/closed' : cardBegan ? '/case/' + cardN + '/room' : '/case/' + cardN,
        button: cardClosed ? 'شوفي ملف القضية' : cardBegan ? 'كملي من حيث وقفتي' : 'ابدأي القضية',
        fresh: !cardClosed && !cardBegan,
        closed: cardClosed,
    };

    return { canSave, doorCount, card };
}
