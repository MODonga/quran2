import test from 'node:test';
import assert from 'node:assert/strict';

import {
    QUIZ_PASS_THRESHOLD,
    formatCountdown,
    isCorrectOption,
    isQuizPassed,
    paginationWindow,
    percentage,
} from '../src/lib/quiz.ts';

test('percentage rounds and survives empty quizzes', () => {
    assert.equal(percentage(12, 15), 80);
    assert.equal(percentage(11, 15), 73);
    assert.equal(percentage(0, 0), 0);
    assert.equal(percentage(3, 0), 0);
    assert.equal(percentage(Number.NaN, 5), 0);
});

test('a quiz passes at the 80% threshold', () => {
    assert.equal(QUIZ_PASS_THRESHOLD, 80);
    assert.equal(isQuizPassed(12, 15), true);
    assert.equal(isQuizPassed(4, 5), true);
    assert.equal(isQuizPassed(11, 15), false);
    assert.equal(isQuizPassed(0, 0), false);
    assert.equal(isQuizPassed(5, 0), false);
});

test('countdown formats as mm:ss and clamps negatives', () => {
    assert.equal(formatCountdown(300), '5:00');
    assert.equal(formatCountdown(61), '1:01');
    assert.equal(formatCountdown(9), '0:09');
    assert.equal(formatCountdown(0), '0:00');
    assert.equal(formatCountdown(-5), '0:00');
    assert.equal(formatCountdown(Number.NaN), '0:00');
});

test('pagination window stays inside the page range', () => {
    assert.deepEqual(paginationWindow(1, 1), [1]);
    assert.deepEqual(paginationWindow(1, 3), [1, 2, 3]);
    assert.deepEqual(paginationWindow(1, 12), [1, 2, 3, 4, 5]);
    assert.deepEqual(paginationWindow(6, 12), [4, 5, 6, 7, 8]);
    assert.deepEqual(paginationWindow(12, 12), [8, 9, 10, 11, 12]);
    assert.deepEqual(paginationWindow(0, 12), [1, 2, 3, 4, 5]);
    assert.deepEqual(paginationWindow(1, 0), []);
});

test('marks the right option from either correct_option or correct_answer', () => {
    const question = {
        id: 1,
        type: 'mcq' as const,
        question: 'أكمل الآية',
        options: [
            { ayah_id: 5, text: 'إِيَّاكَ نَعْبُدُ' },
            { ayah_id: 6, text: 'بِسْمِ ٱللَّهِ' },
        ],
    };

    // The backend sends correct_answer as text and omits correct_option.
    assert.equal(isCorrectOption(question, 1, 'بِسْمِ ٱللَّهِ'), true);
    assert.equal(isCorrectOption(question, 0, 'بِسْمِ ٱللَّهِ'), false);
    assert.equal(isCorrectOption(question, 1, undefined), false);
    assert.equal(isCorrectOption(question, 9, 'بِسْمِ ٱللَّهِ'), false);

    // An explicit index wins when present.
    assert.equal(isCorrectOption({ ...question, correct_option: 0 }, 0, 'بِسْمِ ٱللَّهِ'), true);
    assert.equal(isCorrectOption({ ...question, correct_option: 0 }, 1, 'بِسْمِ ٱللَّهِ'), false);
});
