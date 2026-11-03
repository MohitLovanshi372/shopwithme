/* Pure day-by-day price-history transformations (IST). No synthetic price records. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.ShopPriceHistory = api;
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';
  const TZ = 'Asia/Kolkata';
  const formatter = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
  function dayKey(value) {
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return null;
    const parts = Object.fromEntries(formatter.formatToParts(date).filter(p => p.type !== 'literal').map(p => [p.type, p.value]));
    return parts.year + '-' + parts.month + '-' + parts.day;
  }
  function shiftDay(key, delta) {
    const date = new Date(key + 'T00:00:00Z');
    date.setUTCDate(date.getUTCDate() + delta);
    return date.toISOString().slice(0, 10);
  }
  function buildPriceTimeline(history, now = new Date(), windowDays = 30) {
    const today = dayKey(now);
    if (!today) return { points: [], changes: [] };
    const period = [7, 30, 90].includes(Number(windowDays)) ? Number(windowDays) : 30;
    const firstDay = shiftDay(today, 1 - period);
    const currentTime = new Date(now).getTime();
    const events = (Array.isArray(history) ? history : [])
      .map(e => ({ date: new Date(e.changedAt), price: Number(e.price), previousPrice: e.previousPrice === null || e.previousPrice === undefined ? null : Number(e.previousPrice) }))
      .filter(e => Number.isFinite(e.date.getTime()) && e.date.getTime() <= currentTime && Number.isFinite(e.price) && e.price > 0)
      .sort((a, b) => a.date.getTime() - b.date.getTime());
    if (!events.length) return { points: [], changes: [] };

    const changes = events.filter(e =>
      dayKey(e.date) >= firstDay &&
      e.previousPrice !== null && Number.isFinite(e.previousPrice) && e.previousPrice > 0 && e.price !== e.previousPrice
    ).map(e => ({
      day: dayKey(e.date),
      changedAt: e.date.toISOString(),
      oldPrice: e.previousPrice,
      newPrice: e.price,
      difference: e.price - e.previousPrice,
      direction: e.price > e.previousPrice ? 'up' : 'down'
    })).reverse();

    // Only fill days AFTER the first recorded event. We never invent prices for earlier dates.
    const firstRecordedDay = dayKey(events[0].date);
    const begin = firstRecordedDay > firstDay ? firstRecordedDay : firstDay;
    const points = [];
    let cursor = 0;
    let knownPrice = null;
    for (let day = firstRecordedDay; day < begin; day = shiftDay(day, 1)) {
      while (cursor < events.length && dayKey(events[cursor].date) <= day) {
        knownPrice = events[cursor++].price;
      }
    }
    for (let day = begin; day <= today; day = shiftDay(day, 1)) {
      while (cursor < events.length && dayKey(events[cursor].date) <= day) {
        knownPrice = events[cursor++].price;
      }
      if (knownPrice !== null) points.push({ day, price: knownPrice });
    }
    return { points, changes };
  }
  return { dayKey, buildPriceTimeline };
});
