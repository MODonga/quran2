import type { QuizOption, QuizQuestion } from './session.api';

/** Quiz and session maths shared by the stores and the views. No React, so it stays unit-testable. */

export const QUIZ_PASS_THRESHOLD = 80;

/** Rounded success percentage, safe for 0 questions. */
export function percentage(score: number, total: number): number {
    if (!Number.isFinite(score) || !Number.isFinite(total) || total <= 0) return 0;
    return Math.round((score / total) * 100);
}

/** A quiz is passed at 80% or more of its questions. */
export function isQuizPassed(score: number, total: number): boolean {
    if (!Number.isFinite(score) || !Number.isFinite(total) || total <= 0) return false;
    return (score / total) * 100 >= QUIZ_PASS_THRESHOLD;
}

/** mm:ss for an OTP or audio countdown; negative and invalid values show as 0:00. */
export function formatCountdown(seconds: number): string {
    const safe = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0;
    const minutes = Math.floor(safe / 60);
    const rest = safe % 60;
    return `${minutes}:${rest.toString().padStart(2, '0')}`;
}

/** Page numbers to render in a paginator, clamped to the available pages. */
export function paginationWindow(page: number, totalPages: number, size = 5): number[] {
    if (!Number.isFinite(totalPages) || totalPages <= 0) return [];
    const width = Math.min(size, totalPages);
    const current = Math.min(Math.max(Math.floor(page), 1), totalPages);
    let start = current - Math.floor(width / 2);
    if (start < 1) start = 1;
    if (start + width - 1 > totalPages) start = totalPages - width + 1;
    return Array.from({ length: width }, (_, index) => start + index);
}

/** Text of an option in either the legacy string payload or the current object payload. */
export function optionText(option: string | QuizOption): string {
    return typeof option === 'string' ? option : option.text;
}

/** Ayah id carried by an option object; legacy string options have none. */
export function optionAyahId(option: string | QuizOption): number | undefined {
    return typeof option === 'string' ? undefined : option.ayah_id;
}

/** Payload for an ordering answer: ayah ids when available, otherwise option indexes. */
export function orderingAnswer(options: Array<string | QuizOption>, order: number[]): number[] {
    return order.map((index) => optionAyahId(options[index] ?? '') ?? index);
}

/**
 * Whether an option is the right answer. The API sends either `correct_option`
 * (index) or, more often, only `correct_answer` (text) on the submit response.
 */
export function isCorrectOption(question: QuizQuestion, index: number, correctAnswer?: string): boolean {
    if (typeof question.correct_option === 'number') return index === question.correct_option;
    const option = question.options?.[index];
    if (option === undefined || !correctAnswer) return false;
    return optionText(option).trim() === correctAnswer.trim();
}
