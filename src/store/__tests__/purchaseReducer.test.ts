import { reduce, type EntState } from '../purchaseReducer';

const empty: EntState = { owned: [], pending: [], status: {} };
const pack = 'click.flyme.scribbit.pack.space';

test('a purchase grants the product and clears pending', () => {
  let s = reduce(empty, { type: 'start', id: pack });
  expect(s.status[pack]).toBe('purchasing');
  s = reduce(s, { type: 'pending', id: pack });
  expect(s.pending).toEqual([pack]);
  s = reduce(s, { type: 'purchased', id: pack });
  expect(s.owned).toEqual([pack]);
  expect(s.pending).toEqual([]);
  expect(s.status[pack]).toBe('done');
});

test('Ask to Buy stays pending through a cancel and unlocks on approval sync', () => {
  let s = reduce(empty, { type: 'pending', id: pack });
  s = reduce(s, { type: 'cancelled', id: pack });
  expect(s.status[pack]).toBe('pending');
  s = reduce(s, { type: 'sync', ids: [pack] });
  expect(s.owned).toEqual([pack]);
  expect(s.pending).toEqual([]);
});

test('a failed purchase grants nothing', () => {
  const s = reduce(empty, { type: 'failed', id: pack });
  expect(s.owned).toEqual([]);
  expect(s.status[pack]).toBe('failed');
});

test('sync removes refunded or revoked products', () => {
  let s = reduce(empty, { type: 'purchased', id: pack });
  s = reduce(s, { type: 'purchased', id: 'click.flyme.scribbit.everything' });
  s = reduce(s, { type: 'sync', ids: ['click.flyme.scribbit.everything'] });
  expect(s.owned).toEqual(['click.flyme.scribbit.everything']);
});

test('repeat events never duplicate ownership', () => {
  let s = reduce(empty, { type: 'purchased', id: pack });
  s = reduce(s, { type: 'purchased', id: pack });
  s = reduce(s, { type: 'sync', ids: [pack, pack] });
  expect(s.owned).toEqual([pack]);
});
