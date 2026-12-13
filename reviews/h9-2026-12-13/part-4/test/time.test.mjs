// The times in words (web/time.js) against INTERFACE.md's Words, no browser: each step of timeAgo at
// its two edges, days by the calendar, the year only where it is another, each region's order and clock.
// Usage: node kit/web/test/time.test.mjs. Exit status 1 when any check fails.

import { timeFormat, timeAgo, dateLabel, clockLabel, exactTimeLabel } from '../time.js';

let failures = 0;
const ok = (good, what) => { console.log((good ? 'ok    ' : 'FAIL  ') + what); if (!good) failures++; };
const at = (...local) => new Date(...local).getTime();
const same = (got, want, what) => ok(got.join(' | ') === want.join(' | '), `${what} (${got.join(' | ')})`);

const min = 60_000, h = 60 * min, now = at(2026, 10, 18, 14, 25);   // a Wednesday in November
const de = timeFormat('de-DE'), us = timeFormat('en-US'), gb = timeFormat('en-GB');
const ago = ms => de.timeAgo(now - ms, now);

same([ago(0), ago(min - 1), ago(-5 * min)], ['just now', 'just now', 'just now'], 'ago: under a minute just now, a time ahead of the clock too');
same([ago(min), ago(h - 1)], ['1 min ago', '59 min ago'], 'ago: minutes under an hour');
same([ago(h), ago(24 * h - 1)], ['1 h ago', '23 h ago'], 'ago: hours under a day, yesterday evening\'s too');
same([ago(24 * h), de.timeAgo(at(2026, 10, 17, 0, 0), now)], ['yesterday', 'yesterday'], 'ago: yesterday from 24 hours to that date\'s start');
same([de.timeAgo(at(2026, 10, 16, 23, 59), now), de.timeAgo(at(2026, 10, 12, 0, 0), now)], ['2 days ago', '6 days ago'], 'ago: days by the calendar, not by 24 hours');
same([de.timeAgo(at(2026, 10, 11, 23, 59), now), de.timeAgo(at(2025, 10, 18), now)], ['11 Nov', '18 Nov 2025'], 'ago: from 7 days on the date');
same([de.dateLabel(at(2026, 0, 1), now), de.dateLabel(at(2025, 11, 31, 23, 59), now)], ['1 Jan', '31 Dec 2025'], 'date: the year only where it is another');
same([de.dateLabel(now, now), gb.dateLabel(now, now), us.dateLabel(now, now)], ['18 Nov', '18 Nov', 'Nov 18'], 'date: English words in the region\'s order');
same([de.clockLabel(now), gb.clockLabel(now), us.clockLabel(now).replace(/\s/g, ' ')], ['14:25', '14:25', '02:25 PM'], 'clock: the region\'s');
same([de.clockLabel(at(2026, 10, 18, 0, 5))], ['00:05'], 'clock: midnight 00, not 24');
same([de.exactTimeLabel(now), us.exactTimeLabel(now).replace(/\s/g, ' ')], ['18 Nov 2026, 14:25', 'Nov 18, 2026, 02:25 PM'], 'exact: the date with its year, and the clock');
const own = timeFormat(), real = Date.now();
same([timeAgo(real - 3 * h), dateLabel(now), clockLabel(now), exactTimeLabel(now)], ['3 h ago', own.dateLabel(now), own.clockLabel(now), own.exactTimeLabel(now)], 'on their own: the system\'s region, now by default');

console.log(failures ? `\n${failures} failed` : '\nall passed');
process.exit(failures ? 1 : 0);
