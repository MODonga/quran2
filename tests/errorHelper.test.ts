import test from 'node:test';
import assert from 'node:assert/strict';

import {
    getErrorMessage,
    getErrorStatus,
    getValidationError,
} from '../src/lib/errorHelper.ts';

test('reads the API message first', () => {
    const error = { response: { status: 422, data: { message: 'بيانات غير صحيحة' } } };
    assert.equal(getErrorMessage(error, 'fallback'), 'بيانات غير صحيحة');
    assert.equal(getErrorStatus(error), 422);
});

test('falls back to nested error.message', () => {
    const error = { response: { status: 500, data: { error: { message: 'خادم غير متاح' } } } };
    assert.equal(getErrorMessage(error, 'fallback'), 'خادم غير متاح');
});

test('joins an errors array', () => {
    const error = { response: { status: 422, data: { errors: [{ message: 'الاسم مطلوب' }, { message: 'البريد مطلوب' }] } } };
    assert.equal(getErrorMessage(error, 'fallback'), 'الاسم مطلوب؛ البريد مطلوب');
});

test('shows the status when the body carries no message', () => {
    const error = { response: { status: 503, data: {} } };
    assert.equal(getErrorMessage(error, 'fallback'), 'خطأ 503');
});

test('uses the fallback for unknown shapes', () => {
    assert.equal(getErrorMessage(null, 'fallback'), 'fallback');
    assert.equal(getErrorMessage('boom', 'fallback'), 'fallback');
    assert.equal(getErrorMessage({ response: 'nope' }, 'fallback'), 'fallback');
    assert.equal(getErrorMessage(new Error('network'), 'fallback'), 'fallback');
    assert.equal(getErrorMessage(undefined), 'حدث خطأ غير متوقع');
});

test('reads one field validation message', () => {
    const error = { response: { status: 422, data: { errors: { target_ayah_id: ['الآية غير صالحة'] } } } };
    assert.equal(getValidationError(error, 'target_ayah_id'), 'الآية غير صالحة');
    assert.equal(getValidationError(error, 'missing_field'), undefined);
    assert.equal(getValidationError(null, 'target_ayah_id'), undefined);
});
