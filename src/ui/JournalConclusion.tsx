import React from '../vendor/react';
import { Group } from './kit';
import { Link } from './router';
import { play } from '../audio';
import type { Need } from '../cases/types';

type Props = {
    /** what she still has to hear before the accusation opens */
    missing: Need[];
    /** the names of the people she still has to hear out */
    missingNames: string;
    /** the case is already closed */
    closed: boolean;
    /** the way back to the people she still has to talk to */
    peoplePath: string;
    /** the deduction of the case this book belongs to */
    accusePath: string;
    /** and its ending, once it is closed */
    closedPath: string;
    /** the way back into the room, for what is still hanging on a wall */
    roomPath: string;
    /** what the case calls the room, for the line that sends her back into it */
    roomWord: string;
};

/** What the accusation is still waiting for, in the case's own words. One function, because the
 *  book and the accusation screen both have to say the same thing: it used to say "talk to the
 *  people" for a wall she had not looked at. */
export function waitFor(missing: Need[], missingNames: string, roomWord: string): string {
    const spots = missing.filter((n) => n.spot).length;
    const heard = missing.filter((n) => n.said).length;
    return spots && heard
        ? 'لسه محتاجة تبصي على حاجة في ' + roomWord + '، وتسمعي ' + missingNames + ' لآخر سؤال.'
        : spots
          ? 'لسه محتاجة تبصي على ' + (spots > 1 ? 'حاجات' : 'حاجة') + ' في ' + roomWord + '.'
          : 'لسه الاستنتاج مقفول. محتاجة تسمعي ' + missingNames + ' لآخر سؤال.';
}

/** Whether what is missing is a wall (true) or a person (false). */
export function waitInRoom(missing: Need[]): boolean {
    return missing.some((n) => n.spot);
}

/** The way into the accusation: always here, at the bottom of the book, and it says what is
 *  still missing rather than just refusing. */
export function JournalConclusion({ missing, missingNames, closed, peoplePath, accusePath, closedPath, roomPath, roomWord }: Props) {
    // what is still missing decides which door this sends her through: a spot is a wall she
    // has not looked at, a person is a question she has not asked, and both can be waiting
    const line = waitFor(missing, missingNames, roomWord);
    const inRoom = waitInRoom(missing);
    const door = inRoom ? roomPath : peoplePath;
    const doorLabel = inRoom ? 'ارجعي ' + roomWord : 'ارجعي للناس';
    return (
        <Group label="الاستنتاج" heading="الاستنتاج">
            {missing.length ? (
                <>
                    <p className="ri-body">{line}</p>
                    <div className="ri-actions">
                        <Link className="file-button" data-variant="secondary" to={door} onClick={() => play('click')}>
                            {doorLabel}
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
                            to={closed ? closedPath : accusePath}
                            onClick={() => play('click')}
                        >
                            {closed ? 'شوفي نهاية القضية' : 'افتحي الاستنتاج'}
                        </Link>
                    </div>
                </>
            )}
        </Group>
    );
}
