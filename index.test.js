const test = require('node:test');
const assert = require('node:assert/strict');
const { parseMetric, parseReview } = require('./index');

test('Chinese counters and full-width input', () => {
  for (const [input, expected] of [['1.2万',12000],['０．０１亿',1000000],['３，２００',3200],['0.0003万',3]]) {
    assert.equal(parseMetric(input), expected);
  }
});
test('missing values remain distinct from zero', () => {
  const row = parseReview({ views: '0', completion: '４５％', comments: '--' });
  assert.equal(row.views, 0);
  assert.equal(row.metricKnown.views, true);
  assert.equal(row.completion, 45);
  assert.equal(row.comments, null);
  assert.equal(row.metricKnown.shares, false);
});
test('invalid counters never become zero', () => {
  for (const value of ['abc','1,23',-1,'0.00001万','9007199254740993','4%',false]) {
    assert.throws(() => parseMetric(value));
  }
});
test('rates use percentage points', () => {
  assert.equal(parseMetric('100%', 'rate'), 100);
  for (const value of ['101%', '2万', '-3']) assert.throws(() => parseMetric(value, 'rate'));
});
