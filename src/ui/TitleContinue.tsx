import { ar } from './num';
import React from '../vendor/react';
import { Link } from './router';
import { play, startAmbient } from '../audio';
import type { TitleCard } from './useTitle';

type Props = {
    card: TitleCard;
};

/** The case the front page puts in her hand: the one she stopped in, or the next one to open. */
export function TitleContinue({ card }: Props) {
    return (
        <section className="ri-continue">
            <p className="ri-continue-label">
                {card.fresh ? 'القضية اللي تبدئي بيها' : card.closed ? 'آخر قضية قفلتيها' : 'القضية اللي وقفتي فيها'}
            </p>
            <p className="ri-continue-title">
                <span className="ri-continue-n">{ar(card.n)}</span>
                {card.title}
            </p>
            <p className="ri-continue-line">{card.body}</p>
            <Link
                className="ri-go"
                to={card.go}
                onClick={() => {
                    startAmbient();
                    play('click');
                }}
            >
                {card.button}
            </Link>
        </section>
    );
}
