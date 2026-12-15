const test = require('node:test');
const a = require('node:assert/strict');
const {parseCSV,analyze,parseMetric} = require('..');

test('CSV BOM, CRLF, commas, escaped quotes, multiline, final empty value',()=>{
  a.deepEqual(parseCSV('\uFEFFid,views,x\r\n"a""b\nc","1,200",\r\n'),[{id:'a"b\nc',views:'1,200',x:''}]);
});
test('reject broken structure rather than shift data',()=>{
  for(const s of ['','x,x','a,b\n1','a\n"b','a\n"b"x','a\nx"','a,'])
    a.throws(()=>parseCSV(s),SyntaxError);
});
test('synthetic fixture: keep 3, reject duplicate and invalid',()=>{
  const r=analyze(require('node:fs').readFileSync(require.resolve('../examples/douyin.csv'),'utf8'));
  a.equal(r.rows.length,3);
  a.equal(r.skipped,2);
  a.deepEqual(r.issues.map(i=>i.code),['zero','duplicate','invalid']);
  a.equal(r.rows[0].engagementRate,6);
  a.equal(r.rows[0].saveRate,1.5);
  a.equal(r.rows[0].conversionRate,0.2);
  a.equal(r.rows[1].engagementRate,null);
  a.equal(r.rows[1].comments,0);
  a.equal(r.rows[2].conversionRate,null);
});
test('custom JSON mapping and long string IDs',()=>{
  const r=analyze('[{"笔记ID":"9007199254740999","阅读":"２万","收藏":0}]',
    {format:'json',platform:'xhs',columns:{views:'阅读'}});
  a.equal(r.rows[0].id,'9007199254740999');
  a.equal(r.rows[0].saveRate,0);
});
test('channels and missing views',()=>{
  const r=analyze([{视频ID:'a',转发量:4}],{platform:'channels'});
  a.equal(r.rows[0].shares,4);
  a.equal(r.rows[0].engagementRate,null);
  a.equal(r.issues[0].field,'views');
});
test('reject invalid rows before dedup and retain anonymous records',()=>{
  const r=analyze([null,{}, {id:'x',views:-1},{id:'x',views:3},{views:3},{views:3},{id:1e20,views:2}]);
  a.deepEqual(r.rows.map(x=>x.record),[4,5,6]);
  a.equal(r.skipped,4);
});
test('ambiguous aliases and invalid configuration',()=>{
  a.equal(analyze([{views:3,播放量:2}]).issues[0].code,'ambiguous');
  for(const config of [{columns:{views:'likes'}},{platform:'test'},{format:'xls'},{columns:{x:'test'}}])
    a.throws(()=>analyze([],config));
  a.throws(()=>analyze('{}',{format:'json'}));
});
test('safe boundaries and invalid rate precision',()=>{
  a.equal(parseMetric('9007199254740991'),Number.MAX_SAFE_INTEGER);
  a.throws(()=>parseMetric('100.00000000000001%','rate'));
  a.throws(()=>parseMetric('1','other'));
});
test('multiple interactions per view can exceed 100%',()=>{
  a.equal(analyze([{views:1,likes:1,saves:1,shares:1,comments:0}]).rows[0].engagementRate,300);
});
