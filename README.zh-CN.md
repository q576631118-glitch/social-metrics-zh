# social-metrics-zh

[在线体验](https://q576631118-glitch.github.io/social-metrics-zh/demo/)

[English](README.md) · [模拟表格](examples/douyin.csv) · [演示源码](demo/index.html)

用于清洗中文社媒报表的 JavaScript 库。只处理你提供的数据，无运行时依赖，不登录或采集平台。

npm 安装：`npm install social-metrics-zh@0.2.0`，使用 `const { analyze } = require('social-metrics-zh');`。下方示例在源码目录运行。

## 快速体验

在项目根目录运行 `python3 -m http.server 8974 --bind 127.0.0.1`，访问 http://127.0.0.1:8974/demo/ 。选择模板和格式后点击「载入模拟数据」，或粘贴自己的数据后点击「检查并计算」。演示在浏览器本地计算，最多输入 50 万字符，结果和提示各展示前 100 项；下载 JSON 包含全部结果及 ID，请妥善保管。

Node.js 20+：运行 `node examples/demo.js`，或在项目根目录使用：

```js
const {parseMetric, parseReview, analyze} = require('.');
parseMetric('１．２万'); // 12000
parseMetric('45%', 'rate'); // 45
parseReview({comments:0, shares:'--'}).metricKnown.shares; // false
const result = analyze([{笔记ID:'001', 阅读:'2万', 收藏:100}],
  {platform:'xhs', columns:{views:'阅读'}});
console.log(result.rows[0].saveRate); // 0.5，即 0.5%
```

## 数据约定

每批限同一平台、同一统计周期，一条内容一行。模板是示例，不代表官方导出规范。请核对原始报表：曝光量不能直接当播放量。支持下列英文键或对应中文列，`columns` 可覆盖中文列名。

|字段|抖音 douyin（默认）|小红书 xhs|视频号 channels|
|---|---|---|---|
|id|作品ID|笔记ID|视频ID|
|views|播放量|观看量|播放量|
|likes|点赞量|点赞|点赞量|
|comments|评论量|评论|评论量|
|shares|分享量|分享|转发量|
|saves|收藏量|收藏|收藏量|
|conversion|转化数|转化数|转化数|
|threeSec|3秒留存率|3秒留存率|3秒留存率|
|completion|完播率|完播率|完播率|

- `analyze` 接收对象数组、CSV 文本或 JSON 数组文本（指定 `format:'json'`）。`parseCSV` 单独解析带表头的逗号分隔文本，千分位用双引号包裹。表头重复、列数不符或 JSON 结构错误会抛出异常。
- 返回 `rows`、`issues`、跳过行数 `skipped`。record 从 1 开始，不含表头及 CSV 空行。重复 ID 仅保留首条有效记录。请将长 ID 写为字符串。无 ID 可保留但不去重。冲突列、非法指标、无可用指标的行跳过；未识别的列忽略。
- 空白、null、undefined、--、— 为缺失，不等于 0。计数须为非负安全整数。万、亿仅按展示值换算，不能恢复隐藏精度。输入百分比为 0–100 的百分点，0.45 表示 0.45%。
- 互动率 =（赞 + 评 + 分享 + 收藏）÷ 播放量 × 100，可超过 100。收藏率和转化率分别以收藏量和转化数为分子。缺少任一必要项或分母为零则返回 null。结果不等同于各平台官方指标。

开发验证：`npm ci --ignore-scripts`、`npm test`、`npm run typecheck`。贡献请见 [指南](CONTRIBUTING.md)。
