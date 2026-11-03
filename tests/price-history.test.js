const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { dayKey, buildPriceTimeline } = require('../price-history');

const now = new Date('2026-11-03T12:00:00.000Z');
const events = [
  { changedAt: '2026-10-30T10:00:00.000Z', previousPrice: null, price: 14999 },
  { changedAt: '2026-11-01T08:00:00.000Z', previousPrice: 14999, price: 15499 },
  { changedAt: '2026-11-02T09:00:00.000Z', previousPrice: 15499, price: 15299 },
  { changedAt: '2026-11-03T09:00:00.000Z', previousPrice: 15299, price: 15999 }
];

test('IST date key handles late-night UTC price updates', () => {
  assert.equal(dayKey('2026-11-02T20:30:00.000Z'), '2026-11-03');
  assert.equal(dayKey('2026-11-03T08:00:00.000Z'), '2026-11-03');
  assert.equal(dayKey('invalid'), null);
});

test('graph fills known unchanged days without inventing prices before first recorded event', () => {
  const { points, changes } = buildPriceTimeline(events, now, 30);
  assert.deepEqual(points.map(p => p.day), [
    '2026-10-30', '2026-10-31', '2026-11-01', '2026-11-02', '2026-11-03'
  ]);
  assert.deepEqual(points.map(p => p.price), [14999, 14999, 15499, 15299, 15999]);
  assert.equal(changes.length, 3);
  assert.deepEqual(changes.map(c => c.difference), [700, -200, 500]);
  assert.equal(changes[0].direction, 'up');
  assert.equal(changes[1].direction, 'down');
  assert.equal(changes[2].direction, 'up');
});

test('7-day and 90-day range filtering never backfills untracked history', () => {
  const { points } = buildPriceTimeline(events, now, 7);
  assert.equal(points[0].day, '2026-10-30');
  assert.equal(points.length, 5);
  const long = buildPriceTimeline(events, now, 90);
  assert.equal(long.points[0].day, '2026-10-30');
  const short = buildPriceTimeline(events, now, 7);
  assert.equal(short.points.length, 5);
});

test('older recorded values can carry into the requested range', () => {
  const past = [
    { changedAt: '2026-10-15T09:00:00Z', price: 100, previousPrice: null },
    { changedAt: '2026-11-01T09:00:00Z', price: 150, previousPrice: 100 }
  ];
  const { points, changes } = buildPriceTimeline(past, now, 7);
  assert.equal(points[0].day, '2026-10-28');
  assert.deepEqual(points.map(p => p.price), [100, 100, 100, 100, 150, 150, 150]);
  assert.equal(changes[0].difference, 50);
});

test('empty, future-only and invalid entries do not render fabricated graphs', () => {
  assert.deepEqual(buildPriceTimeline([], now, 30), { points: [], changes: [] });
  assert.deepEqual(buildPriceTimeline([{ changedAt: '2026-11-12T12:00Z', price: 100 }], now, 30), { points: [], changes: [] });
  assert.deepEqual(buildPriceTimeline([{ changedAt: 'nope', price: 200 }], now, 30), { points: [], changes: [] });
  assert.equal(buildPriceTimeline([{ changedAt: '2026-11-02T12:00Z', price: 299, previousPrice: 299 }], now, 7).changes.length, 0);
});

test('buyer product detail page has range selector, change log, and safe SVG renderer', () => {
  const read = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
  const html = read('index.html');
  const js = read('app.js');
  const server = read('server.js');
  assert.match(html, /src="price-history\.js"/);
  for (const id of ['priceHistoryHeading', 'priceHistoryRange', 'priceHistoryStatus', 'priceHistoryChart', 'priceHistoryChanges']) {
    assert.ok(html.includes('id="' + id + '"'), id);
  }
  assert.match(js, /function drawPriceHistoryGraph/);
  assert.match(js, /buildPriceTimeline\(state\.priceHistory/);
  assert.match(js, /createElementNS/);
  assert.match(server, /'price-history\.js'/);
});
