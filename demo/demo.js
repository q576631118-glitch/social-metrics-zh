'use strict';
const $ = selector => document.querySelector(selector);
let report;
function clearReport() {
  report = null;
  $('#results').hidden = true;
  $('#status').textContent = '数据或模板已更改，请重新计算';
}
function run() {
  clearReport();
  try {
    const input = $('#input').value;
    if (input.length > 500000) throw Error('演示限 50 万字符');
    report = SocialMetrics.analyze(input, {
      platform: $('#platform').value, format: $('#format').value.toLowerCase()
    });
  } catch (error) {
    $('#status').textContent = '请检查输入格式：' + error.message;
    return;
  }
  const {rows, issues, skipped} = report;
  $('#status').textContent = '保留 ' + rows.length + ' 条 · 跳过 ' + skipped + ' 条 · 提示 ' + issues.length + ' 项';
  $('tbody').replaceChildren();
  for (const row of rows.slice(0,100)) {
    const tr = $('tbody').insertRow();
    const pct = n => n == null ? '—' : n.toFixed(2) + '%';
    for (const value of [row.record,row.id,row.views?.toLocaleString('zh-CN'),
      pct(row.engagementRate),pct(row.saveRate),pct(row.conversionRate),pct(row.completion)]) {
      tr.insertCell().textContent = value ?? '—';
    }
  }
  const labels = {missing:'缺失，已保留', zero:'为零，不计算衍生比例', invalid:'格式错误，已跳过',
    duplicate:'重复 ID，已跳过', empty:'无可识别指标，已跳过', ambiguous:'列名冲突，已跳过'};
  $('ul').replaceChildren();
  $('details').hidden = !issues.length;
  for (const issue of issues.slice(0,100)) {
    const li = document.createElement('li');
    li.textContent = '第 ' + issue.record + ' 条 · ' + issue.field + ' · ' + labels[issue.code];
    $('ul').append(li);
  }
  if (rows.length > 100 || issues.length > 100) $('#status').textContent += ' · 各预览前 100 条';
  $('#results').hidden = false;
}
function sample() {
  const headers = {
    douyin:'作品ID,播放量,点赞量,评论量,分享量,收藏量',
    xhs:'笔记ID,观看量,点赞,评论,分享,收藏',
    channels:'视频ID,播放量,点赞量,评论量,转发量,收藏量'
  };
  const csv = headers[$('#platform').value] + ',转化数,完播率\nA01,1.2万,450,60,30,180,24,４５％\nA02,"3,200",120,0,20,--,8,38%\nA03,0,0,0,0,0,0,--\nA01,1.2万,450,60,30,180,24,45%\nA04,未知,30,2,3,1,0,22%';
  $('#input').value = $('#format').value === 'CSV' ? csv : JSON.stringify(SocialMetrics.parseCSV(csv),null,2);
  run();
}
$('#run').onclick = run;
$('#sample').onclick = sample;
$('#input').oninput = $('#format').onchange = $('#platform').onchange = clearReport;
$('#save').onclick = () => {
  const a = document.createElement('a');
  a.download = 'metrics.json';
  a.href = URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href),1000);
};
sample();
