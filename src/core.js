(function () {
'use strict';

// Return percentage points for rates and whole units for counters.
function parseMetric(value, kind = 'count') {
  if (!['count', 'rate'].includes(kind)) throw new TypeError('Unknown metric kind');
  if (value == null) return null;
  if (!['number', 'string'].includes(typeof value)) throw new TypeError('Expected number or string');
  const raw = String(value).trim().replace(/[０-９，％．]/g, c => String.fromCharCode(c.charCodeAt(0) - 65248));
  if (['', '--', '—'].includes(raw)) return null;
  const parts = /^(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?\s*([万亿%]?)$/.exec(raw);
  if (!parts) throw new RangeError('Invalid metric');
  const [, whole, fraction = '', unit] = parts;
  const digits = whole.replaceAll(',', '');
  if (kind === 'rate') {
    if (unit && unit !== '%') throw new RangeError('Invalid rate unit');
    const rate = Number(digits + '.' + fraction);
    if (rate > 100 || (rate === 100 && /[1-9]/.test(fraction))) throw new RangeError('Rate exceeds 100%');
    return rate;
  }
  if (unit === '%') throw new RangeError('Unexpected percent');
  const places = unit === '万' ? 4 : unit === '亿' ? 8 : 0;
  if (/[1-9]/.test(fraction.slice(places))) throw new RangeError('Fractional count');
  const count = Number(digits + fraction.slice(0, places).padEnd(places, '0'));
  if (!Number.isSafeInteger(count)) throw new RangeError('Unsafe count');
  return count;
}

function parseReview(input) {
  const keys = ['views', 'threeSec', 'completion', 'saves', 'comments', 'shares', 'conversion'];
  const review = { metricKnown: {} };
  for (const key of keys) {
    review[key] = parseMetric(input[key], ['threeSec', 'completion'].includes(key) ? 'rate' : 'count');
    review.metricKnown[key] = review[key] !== null;
  }
  return review;
}

const api = { parseMetric, parseReview };
if (typeof module !== 'undefined') module.exports = api;
else globalThis.SocialMetrics = api;
})();
