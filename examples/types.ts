import {analyze, parseReview, parseMetric, Row} from '..';
const rows:Row[] = analyze([{阅读: '1万'}], {platform:'xhs', columns:{views:'阅读'}}).rows;
const known:boolean = parseReview({views:parseMetric('1万')}).metricKnown.views;
// @ts-expect-error unsupported platform
analyze([], {platform:'other'});
// @ts-expect-error missing metrics are nullable
const views:number = rows[0].views;
