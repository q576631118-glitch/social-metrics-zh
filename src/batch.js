(function () {
'use strict';
const browser = typeof module === 'undefined';
const { parseMetric, parseCSV } = browser ? globalThis.SocialMetrics
  : { ...require('./core'), ...require('./csv') };

const common = {
  id: '作品ID', views: '播放量', likes: '点赞量', comments: '评论量',
  shares: '分享量', saves: '收藏量', conversion: '转化数',
  threeSec: '3秒留存率', completion: '完播率'
};
const presets = {
  douyin: common,
  xhs: { ...common, id: '笔记ID', views: '观看量', likes: '点赞', comments: '评论', saves: '收藏', shares: '分享' },
  channels: { ...common, id: '视频ID', shares: '转发量' }
};

function rates(m) {
  const percent = n => !m.views || n == null ? null : n / m.views * 100;
  const actions = [m.likes, m.comments, m.shares, m.saves];
  return {
    engagementRate: percent(actions.includes(null) ? null : actions.reduce((a,b) => a+b, 0)),
    saveRate: percent(m.saves),
    conversionRate: percent(m.conversion)
  };
}

function analyze(input, { platform = 'douyin', columns = {}, format = 'csv' } = {}) {
  if (!Object.hasOwn(presets, platform)) throw new RangeError('Unknown platform');
  if (!['csv','json'].includes(format)) throw new RangeError('Unknown format');
  const data = typeof input !== 'string' ? input :
    format === 'json' ? JSON.parse(input) : parseCSV(input);
  if (!Array.isArray(data)) throw new TypeError('Expected an array');
  const map = { ...presets[platform], ...columns };
  const fields = Object.keys(common);
  const names = fields.map(key => map[key]);
  if (Object.keys(map).length !== fields.length || new Set(names).size !== fields.length ||
      names.some(name => typeof name !== 'string' || !name.trim() ||
        (fields.includes(name) && map[name] !== name))) throw new TypeError('Invalid column mapping');

  const rows = [], issues = [], seen = new Set();
  data.forEach((item, index) => {
    const record = index + 1;
    const report = (code, field) => issues.push({ record, code, field });
    if (!item || typeof item !== 'object' || Array.isArray(item)) return report('invalid','row');
    const metrics = {};
    let invalid = false, id = null;
    for (const key of fields) {
      const matches = [...new Set([key, map[key]])].filter(k => Object.hasOwn(item,k));
      if (matches.length > 1) {
        report('ambiguous', key);
        invalid = true;
        continue;
      }
      const value = matches.length ? item[matches[0]] : null;
      if (key === 'id') {
        if (value != null && typeof value !== 'string' && !Number.isSafeInteger(value)) {
          report('invalid', key);
          invalid = true;
        } else {
          id = String(value ?? '').trim();
          if (['', '--', '—'].includes(id)) id = null;
        }
        continue;
      }
      try {
        metrics[key] = parseMetric(value, ['completion','threeSec'].includes(key) ? 'rate' : 'count');
      } catch (err) {
        if (!(err instanceof RangeError || err instanceof TypeError)) throw err;
        report('invalid', key);
        invalid = true;
      }
    }
    if (invalid) return;
    if (Object.values(metrics).every(v => v === null)) return report('empty','row');
    if (id && seen.has(id)) return report('duplicate','id');
    if (id) seen.add(id);
    else report('missing','id');
    if (metrics.views === null) report('missing','views');
    if (metrics.views === 0) report('zero','views');
    rows.push({ record, id, ...metrics, ...rates(metrics) });
  });
  return { rows, issues, skipped: data.length - rows.length };
}
if (browser) globalThis.SocialMetrics.analyze = analyze;
else module.exports = { analyze, parseCSV };
})();
