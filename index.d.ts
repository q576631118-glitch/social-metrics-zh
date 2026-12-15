export type Metric = number | string | null | undefined;
export type ReviewKey = 'views'|'threeSec'|'completion'|'comments'|'saves'|'shares'|'conversion';
export type Field = ReviewKey|'likes'|'id';
export type Platform = 'douyin'|'xhs'|'channels';
export interface Options {
  platform?: Platform;
  format?: 'csv'|'json';
  columns?: Partial<Record<Field,string>>;
}
export type Row = Record<ReviewKey|'likes'|'engagementRate'|'saveRate'|'conversionRate',number|null>
  & {record:number; id:string|null};
export interface Issue {
  record:number;
  code:'invalid'|'missing'|'zero'|'duplicate'|'empty'|'ambiguous';
  field: Field|'row';
}
export function parseMetric(value:Metric, kind?:'count'|'rate'):number|null;
export function parseReview(input: Partial<Record<ReviewKey,Metric>>):Record<ReviewKey,number|null>
  & {metricKnown:Record<ReviewKey,boolean>};
export function parseCSV(text:string):Record<string,string>[];
export function analyze(input:string|readonly unknown[], options?:Options):{
  rows:Row[]; issues:Issue[]; skipped:number
};
