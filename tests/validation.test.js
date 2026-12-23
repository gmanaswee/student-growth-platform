import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeFieldValue, validateRow, hasTimeOverlap } from '../src/utils/validation.js';

test('numeric form values are converted before saving', () => {
  assert.equal(normalizeFieldValue({ key: 'weekday', label: 'Day' }, '1'), 1);
  assert.equal(normalizeFieldValue({ type: 'number', label: 'Minutes' }, '45'), 45);
  assert.equal(normalizeFieldValue({ type: 'number', label: 'Minutes' }, ''), null);
});

test('timetable rejects invalid day and reversed times', () => {
  assert.throws(() => validateRow('timetable_slots', { weekday: 7, starts: '09:00', ends: '10:00' }), /valid day/);
  assert.throws(() => validateRow('timetable_slots', { weekday: 1, starts: '11:00', ends: '10:00' }), /later than/);
});

test('semester end date cannot precede start date', () => {
  assert.throws(() => validateRow('semesters', { start_date: '2027-02-01', end_date: '2027-01-31' }), /cannot be before/);
});

test('overlapping timetable slots are detected but adjacent slots are allowed', () => {
  const existing = [{ id: 'a', weekday: 1, starts: '09:00', ends: '10:00' }];
  assert.equal(hasTimeOverlap({ weekday: 1, starts: '09:30', ends: '10:30' }, existing), true);
  assert.equal(hasTimeOverlap({ weekday: 1, starts: '10:00', ends: '11:00' }, existing), false);
  assert.equal(hasTimeOverlap({ weekday: 1, starts: '10:00:00', ends: '11:00:00' }, existing), false);
  assert.equal(hasTimeOverlap({ weekday: 2, starts: '09:30', ends: '10:30' }, existing), false);
});
