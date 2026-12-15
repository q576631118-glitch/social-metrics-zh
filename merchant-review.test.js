// Synthetic records only. One account, platform and observation period per batch.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { analyze } = require('./index');

const csv = `作品ID,播放量,咨询人数
A,１．２万,24
B,"3,000",0
C,5000,--
A,１．２万,24
D,"1,23",6
E,0,0`;

test('Merchant review: count reported zero, exclude missing outcomes and duplicate records', () => {
  const { rows, issues, skipped } = analyze(csv, {
    platform: 'douyin', columns: { conversion: '咨询人数' }
  });
  assert.equal(skipped, 2);
  assert.deepEqual(issues.map(i => [i.record, i.code]), [
    [4, 'duplicate'], [5, 'invalid'], [6, 'zero']
  ]);
  assert.deepEqual(rows.map(r => r.conversionRate), [0.2, 0, null, null]);

  // Business rule in this example, not a built-in cross-account aggregate.
  const comparable = rows.filter(r => r.views > 0 && r.conversion !== null);
  const total = key => comparable.reduce((sum, r) => sum + r[key], 0);
  const rate = 100 * total('conversion') / total('views');
  assert.equal(rate, 0.16);
  console.table(rows.map(({id, views, conversion, conversionRate}) =>
    ({id, views, inquiries: conversion, percent: conversionRate})));
  console.log('Inquiries / comparable views:', total('conversion'), '/', total('views'), '=', rate + '%');
});
