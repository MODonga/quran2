/** Narrowing helpers for the axios-shaped errors the API layer throws. */

export interface ApiErrorBody {
    message?: string;
    errors?: Record<string, string[] | undefined> | Array<{ message?: string }>;
    error?: { message?: string };
}

export interface ApiErrorDetails {
    status?: number;
    data?: ApiErrorBody;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
}

/** Read `error.response.status` and `error.response.data` without trusting the shape. */
export function getApiErrorDetails(error: unknown): ApiErrorDetails | undefined {
    if (!isRecord(error)) return undefined;
    const response = error.response;
    if (!isRecord(response)) return undefined;

    return {
        status: typeof response.status === 'number' ? response.status : undefined,
        data: isRecord(response.data) ? (response.data as ApiErrorBody) : undefined,
    };
}

/** HTTP status of a failed request, when the error carries one. */
export function getErrorStatus(error: unknown): number | undefined {
    return getApiErrorDetails(error)?.status;
}

/** Best user-facing message the API gave us, else the caller's fallback. */
export function getErrorMessage(error: unknown, fallback = 'حدث خطأ غير متوقع'): string {
    const data = getApiErrorDetails(error)?.data;
    if (!data) return fallback;

    if (typeof data.message === 'string' && data.message.trim()) return data.message;
    if (data.error && typeof data.error.message === 'string' && data.error.message.trim()) {
        return data.error.message;
    }
    if (Array.isArray(data.errors) && data.errors.length > 0) {
        const messages = data.errors
            .map((item) => (typeof item === 'string' ? item : item?.message))
            .filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
        if (messages.length > 0) return messages.join('؛ ');
    }

    const status = getErrorStatus(error);
    return status ? `خطأ ${status}` : fallback;
}

/** First validation message recorded for one Laravel field, e.g. `errors.target_ayah_id[0]`. */
export function getValidationError(error: unknown, field: string): string | undefined {
    const errors = getApiErrorDetails(error)?.data?.errors;
    if (!errors || Array.isArray(errors)) return undefined;
    const messages = errors[field];
    if (Array.isArray(messages) && messages.length > 0 && typeof messages[0] === 'string') {
        return messages[0];
    }
    return undefined;
}
