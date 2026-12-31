// How dates and waiting times are written.
import { daysWaiting } from './marks.js';

export const longDate = (book) => new Date(book.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
export const clockTime = (book) => new Date(book.at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
export function waitingFor(book) {
  const days = daysWaiting(book);
  return days < 1 ? 'less than a day' : days === 1 ? '1 day' : days + ' days';
}
