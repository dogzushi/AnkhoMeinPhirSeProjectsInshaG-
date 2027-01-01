// How dates and waiting times are written.
import { Clock } from './clock.js';
import { daysWaiting } from './marks.js';

export const longDate = (book) => new Date(book.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
// For the days on the table. A day is a key like 2026-12-31.
const dayDate = (day) => new Date(day + 'T12:00:00');
export const dayName = (day) => dayDate(day).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
export const longDay = (day) => dayDate(day).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
export const daysBetween = (from, to) => Math.round((dayDate(to) - dayDate(from)) / (24 * 60 * 60 * 1000));
export const dayBefore = (day, days) => { const date = dayDate(day); date.setDate(date.getDate() - days); return Clock.dayKey(date); };
export const inDays = (days) => (days < 1 ? 'less than a day' : days === 1 ? '1 day' : days + ' days');

export const clockTime = (book) => new Date(book.at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
export function waitingFor(book) {
  const days = daysWaiting(book);
  return days < 1 ? 'less than a day' : days === 1 ? '1 day' : days + ' days';
}
