// Times in words, as INTERFACE.md's Words has them (H9; Manhwara's time.ts): how long ago, a date, a
// clock time, and the exact time for a tooltip. In English, with the order of day and month and the
// clock (24 hours, or AM and PM) of the system's region. No page needed: it runs in Node too.
//
//   timeAgo(at)         just now · 5 min ago · 3 h ago · yesterday · 4 days ago, from 7 days on the date
//   dateLabel(at)       12 Nov, the year only where it is another: 12 Nov 2025
//   clockLabel(at)      14:25
//   exactTimeLabel(at)  12 Nov 2026, 14:25, for the data-tip of a time ago
//
// `at` is in milliseconds since 1970, as Date.now() gives it. The words are said once: a screen that
// stays open says them again as it draws.

/** The system's region with English words: de-DE gives en-DE, so 12 Nov and 14:25. */
function englishOf(locale) {
    const said = new Intl.Locale(locale), region = said.region ?? said.maximize().region;
    return region ? `en-${region}` : 'en';
}

/** Calendar days from `at` to `now`, by the local dates: 0 the same date, 1 yesterday's. */
function calendarDays(at, now) {
    const midnight = t => new Date(t).setHours(0, 0, 0, 0);
    return Math.round((midnight(now) - midnight(at)) / 86_400_000);   // rounded: a day of 23 or 25 hours
}

/** The four for a locale; the system's own where none is given. */
export function timeFormat(locale = new Intl.DateTimeFormat().resolvedOptions().locale) {
    const english = englishOf(locale);
    const { hourCycle } = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' }).resolvedOptions();
    const day = { month: 'short', day: 'numeric' }, time = { hour: '2-digit', minute: '2-digit', hourCycle };
    const form = options => new Intl.DateTimeFormat(english, options);
    const thisYear = form(day), otherYear = form({ ...day, year: 'numeric' }), clock = form(time), exact = form({ ...day, year: 'numeric', ...time });
    const dateLabel = (at, now = Date.now()) => (new Date(at).getFullYear() === new Date(now).getFullYear() ? thisYear : otherYear).format(at);
    return {
        dateLabel,
        clockLabel: at => clock.format(at),
        exactTimeLabel: at => exact.format(at),
        timeAgo(at, now = Date.now()) {
            const minutes = Math.floor((now - at) / 60_000);
            if (minutes < 1) return 'just now';   // a clock a little behind the one that wrote it, too
            if (minutes < 60) return `${minutes} min ago`;
            if (minutes < 1440) return `${Math.floor(minutes / 60)} h ago`;
            const days = calendarDays(at, now);
            if (days < 2) return 'yesterday';
            return days < 7 ? `${days} days ago` : dateLabel(at, now);
        },
    };
}

export const { timeAgo, dateLabel, clockLabel, exactTimeLabel } = timeFormat();
