import { useState } from '../vendor/react';
import { CASES, getCase, reachable } from '../cases';
import { storageAvailable } from '../save';
import { useGame } from './state';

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
    const { cases } = useGame();
    const [canSave] = useState(() => storageAvailable());
    const doorCount = CASES.filter((c) => c.open && reachable(c.n, (m) => Boolean(cases[m] && cases[m].closed))).length;

    // the case she was in last, read from how much of it she has done rather than from a date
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
    const cardAsked =
        cardData && cardSave ? cardData.data.witnesses.filter((w) => (cardSave.asked[w.id] || []).length >= 3).length : 0;
    const cardWits = cardData ? cardData.data.witnesses.length : 0;
    const cardPlace = cardData ? cardData.placeName : 'ملف لسه بيتكتب';
    const cardBody =
        cardPlace + ' · ' + cardSeen + ' من ' + cardSpots + ' مكان · ' + cardAsked + ' من ' + cardWits + ' شاهد';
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
