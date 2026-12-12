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

/** The way into the accusation: always here, at the bottom of the book, and it says what is
 *  still missing rather than just refusing. */
export function JournalConclusion({ missing, missingNames, closed, peoplePath, accusePath, closedPath, roomPath, roomWord }: Props) {
    // what is still missing decides which door this sends her through: a spot is a wall she
    // has not looked at, a person is a question she has not asked, and both can be waiting
    const spots = missing.filter((n) => n.spot).length;
    const heard = missing.filter((n) => n.said).length;
    const waitFor =
        spots && heard
            ? 'لسه محتاجة تبصي على حاجة في ' + roomWord + '، وتسمعي ' + missingNames + ' لآخر سؤال.'
            : spots
            ? 'لسه محتاجة تبصي على ' + (spots > 1 ? 'حاجات' : 'حاجة') + ' في ' + roomWord + '.'
            : 'لسه الاستنتاج مقفول. محتاجة تسمعي ' + missingNames + ' لآخر سؤال.';
    const door = spots ? roomPath : peoplePath;
    const doorLabel = spots ? 'ارجعي ' + roomWord : 'ارجعي للناس';
    return (
        <Group label="الاستنتاج" heading="الاستنتاج">
            {missing.length ? (
                <>
                    <p className="ri-body">{waitFor}</p>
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
