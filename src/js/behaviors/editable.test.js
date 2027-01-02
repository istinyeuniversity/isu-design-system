import { expect, it } from 'vitest';
import { compareDecimal, orderRows } from './editable.js';

it('compares decimal strings without rounding or dropping significant zeros', () => {
  expect(compareDecimal('-001,020', '-1.02')).toBe(0);
  expect(compareDecimal('9007199254740993.01', '9007199254740993.02')).toBeLessThan(0);
  expect(compareDecimal('-0', '0.000')).toBe(0);
  expect(compareDecimal('4.001','4.01')).toBeLessThan(0);
});

it('orders Turkish words, dates, decimal prices, missing values and custom keys', () => {
  const sorted = (values, sortType, dir = 'asc', sortFn) =>
    orderRows(values.map(v => ({ v })), { key: 'v', sortType, sortFn }, dir).map(r => r.v);
  expect(sorted(['İzmir','Çan','Işık','Ceviz'],'text')).toEqual(['Ceviz','Çan','Işık','İzmir']);
  expect(sorted(['2', null, '10', ''], 'number','desc')).toEqual(['10','2',null,'']);
  expect(sorted(['2026-12-31','2027-01-01'],'date','desc')[0]).toBe('2027-01-01');
  expect(sorted(['a','bbb'],'text','asc',(a,b) => b.v.length-a.v.length)[0]).toBe('bbb');
});
