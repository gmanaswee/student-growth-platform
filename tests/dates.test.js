import test from 'node:test';import assert from 'node:assert';import {daysUntil,ratio,today} from '../src/utils/dates.js';
test('calendar days',()=>{assert.equal(daysUntil('2027-01-01','2026-12-31'),1);assert.equal(daysUntil('2026-03-30','2026-03-28'),2);assert.equal(today(new Date(2026,0,5,23,59)),'2026-01-05')});
test('cancelled excluded',()=>assert.deepEqual(ratio([{status:'done'},{status:'open'},{status:'cancelled'}]),{done:1,total:2}));
