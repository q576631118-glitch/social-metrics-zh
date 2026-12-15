# social-metrics-zh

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
