const { analyze } = require('..');
const fs = require('node:fs');
const csv = fs.readFileSync(require.resolve('./douyin.csv'), 'utf8');
const {rows,issues} = analyze(csv);
console.table(rows);
console.table(issues);
