import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loginSchema, customerSchema } from '../joiSchemas.js';
import { validate } from '../validate.js';

const customer = {
    name: 'Asha Nair', username: 'asha01', email: ' Asha@Example.com ',
    gender: 'female', password: 'Str0ng@pass', phone: 9876543210,
};

test('login rejects an object in place of a username', () => {
    assert.ok(loginSchema.validate({ identifier: { $ne: null }, password: 'x' }).error);
});

test('login requires both fields', () => {
    assert.ok(loginSchema.validate({ identifier: 'asha01' }).error);
});

test('sign-up trims and lowercases the email', () => {
    const { error, value } = customerSchema.validate(customer);
    assert.equal(error, undefined);
    assert.equal(value.email, 'asha@example.com');
});

test('sign-up rejects a weak password and unknown fields', () => {
    assert.ok(customerSchema.validate({ ...customer, password: 'password' }).error);
    assert.ok(customerSchema.validate({ ...customer, isAdmin: true }).error);
});

test('validate answers 400 and does not continue', () => {
    let status, body, continued = false;
    const res = { status(code) { status = code; return this; }, json(data) { body = data; } };
    validate(loginSchema)({ body: {} }, res, () => { continued = true; });
    assert.equal(status, 400);
    assert.ok(body.message);
    assert.equal(continued, false);
});
