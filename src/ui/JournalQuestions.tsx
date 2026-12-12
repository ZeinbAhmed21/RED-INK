import React from '../vendor/react';
import { Group } from './kit';
import { needMet } from './state';
import type { View } from './state';
import type { QuestionItem } from '../cases/types';

type Props = {
    questions: QuestionItem[];
    save: View;
};

/** The questions the case has opened and not answered. */
export function JournalQuestions({ questions, save }: Props) {
    return (
        <Group label="لسه من غير جواب" heading="أسئلة مفتوحة">
            <ul className="ri-notes">
                {questions.filter((q) => needMet(q.needs, save)).map((q) => (
                    <li key={q.text}>{q.text}</li>
                ))}
            </ul>
            {!questions.filter((q) => needMet(q.needs, save)).length ? (
                <p className="ri-hint">لسه ما لقيتيش حاجة تفتح سؤال.</p>
            ) : null}
        </Group>
    );
}
