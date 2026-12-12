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
};

/** The way into the accusation: always here, at the bottom of the book, and it says what is
 *  still missing rather than just refusing. */
export function JournalConclusion({ missing, missingNames, closed, peoplePath, accusePath, closedPath }: Props) {
    return (
        <Group label="الاستنتاج" heading="الاستنتاج">
            {missing.length ? (
                <>
                    <p className="ri-body">
                        لسه الاستنتاج مقفول. محتاجة تسمعي {missingNames} لآخر سؤال.
                    </p>
                    <div className="ri-actions">
                        <Link className="file-button" data-variant="secondary" to={peoplePath} onClick={() => play('click')}>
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
