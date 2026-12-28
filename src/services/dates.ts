/**
 * Calendar dates as the person using the app sees them.
 *
 * `toISOString()` is UTC, so a session saved at 00:30 in India (UTC+5:30)
 * was dated the previous day in the report's file name and footer, and a
 * session saved at 20:00 in California was dated the next one. A report is
 * for the person who did the work, so its dates come from their own clock.
 */
export function localDay(timestamp: number): string {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) {
    // Fail loudly rather than writing a date the data does not support.
    throw new RangeError(`Invalid timestamp: ${timestamp}`);
  }
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
