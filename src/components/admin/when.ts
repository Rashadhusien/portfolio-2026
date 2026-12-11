/** Dates in the dashboard, in Cairo time. */
export const when = (d: Date | number) =>
  new Date(d).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Cairo' });
