# social-metrics-zh

Normalize Chinese social metrics locally. Keep a reported zero distinct from missing data.

[Live demo](https://q576631118-glitch.github.io/social-metrics-zh/demo/) · [npm](https://www.npmjs.com/package/social-metrics-zh) · [Report a format](https://github.com/q576631118-glitch/social-metrics-zh/issues/new)

[中文指南](README.zh-CN.md) · [Sample CSV](examples/douyin.csv) · [Contributing](CONTRIBUTING.md)

Install from npm with `npm install social-metrics-zh@0.2.0` and use
`const { analyze } = require('social-metrics-zh');`.
For the source examples below, clone the repository and run
`node examples/demo.js`. For the browser playground, run
`python3 -m http.server 8974 --bind 127.0.0.1` at the repository root and visit
http://127.0.0.1:8974/demo/ . The demo processes pasted data locally and previews
up to 100 rows and 100 issues. Downloaded JSON includes all results and IDs.

## Merchant review: which views belong in the denominator?

We integrated v0.2.0 into our local merchant operations app for review entry,
account summaries and import validation. We tested the workflow with an isolated
database and simulated imports, not live platform accounts. This is a first-party
integration, not a customer endorsement. The following figures are synthetic.

| Post | Views | Inquiries | Inquiries / views |
|---|---:|---:|---:|
| A | １．２万 → 12,000 | 24 | 0.20% |
| B | 3,000 | 0 | 0% |
| C | 5,000 | unknown | — |
| E | 0 | 0 | — |

For this example, include only positive views with known inquiries. B counts;
C and E do not. **24 / 15,000 = 0.16%**, not the unweighted average of 0.10%.
This is a ratio of reported events to views, not a unique visitor conversion rate.
The aggregation policy belongs to the example, not the parser.

Run [the six-record case](merchant-review.test.js) from a source checkout:
`node --test merchant-review.test.js`. It also checks that a duplicate A and
malformed count on D are skipped. Process each merchant, account, platform and
observation window separately. The library does not enforce account isolation.

Found another number format? [Open an issue](https://github.com/q576631118-glitch/social-metrics-zh/issues/new)
with a synthetic value, field, expected output and actual result. Do not upload account exports.

## Batch analysis

```js
const { analyze } = require('.');
const report = analyze('[{"笔记ID":"001","阅读":"2万","收藏":100}]',
  {format:'json', platform:'xhs', columns:{views:'阅读'}});
console.log(report.rows[0].saveRate); // 0.5 percentage points
```

Pass an array, CSV text (default), or JSON array text. Use one platform and
reporting period per batch. The douyin (default), xhs and channels presets are
[illustrative mappings](README.zh-CN.md), not verified vendor schemas.
Use canonical keys or override labels via columns. Never substitute impressions for views.
Use strings for long IDs. parseCSV accepts a header row and quoted commas, quotes
and newlines. Malformed CSV or JSON throws.

The result includes rows, issues and a skipped count. Records are numbered from
one excluding CSV headers and blank lines. Invalid, ambiguous and empty records
are skipped. First valid ID wins; missing IDs are flagged but not deduplicated.
Unknown columns are ignored. Engagement counts likes, comments, shares and saves;
save and conversion rates use saves and conversion respectively. Each is divided
by views and multiplied by 100. Missing operands or zero views yield null.
Multiple actions per view can produce rates above 100%. These are local definitions.

## Individual values

Normalize Chinese social media metrics before importing them into a reporting tool.
Zero dependencies. Run locally with Node.js 20 or later.

中文社媒指标解析工具。支持万、亿、千分位和全角数字，区分没有数据与真实的零。无需账号、联网或 API 密钥。

```js
const { parseMetric, parseReview } = require('./index');
parseMetric('1.2万'); // 12000
parseMetric('４５％', 'rate'); // 45
const row = parseReview({ views: '1.2万', comments: 0, shares: '--' });
// row.metricKnown.comments === true
// row.metricKnown.shares === false
```

Counts must be nonnegative safe integers after scaling. Rates use percentage points from 0 to 100.
Blank, null, undefined, — and -- return null. Invalid values throw. Rounded public counters retain only the precision displayed.

复盘字段包括播放量、3 秒留存率、完播率、收藏、评论、转发和转化。百分比以百分点表示。平台缩写可能经过取整，转换后无法还原精确后台数据。

Run `node --test` in this directory. To contribute a format, include a synthetic input, the expected result and a regression test. Do not submit account exports or personal data.

TypeScript declarations are included. Run `npm ci --ignore-scripts` and
`npm run typecheck` to check the typed example.
