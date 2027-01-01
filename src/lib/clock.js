// What time it is, by the visitor's own clock.
// The same two hours are also in index.html, so the page opens in the right light straight away.
//
// Only for testing: add ?time=17.5 to the address to see the room at half past five.
const pretend = parseFloat(new URLSearchParams(location.search).get('time'));

export const Clock = {
  MORNING: 6,   // light from 6 am
  EVENING: 18,  // dark from 6 pm

  // The hour with its minutes: 17.5 is half past five.
  hour() {
    if (pretend >= 0 && pretend < 24) return pretend;
    const now = new Date();
    return now.getHours() + now.getMinutes() / 60;
  },
  isNight() {
    const hour = Clock.hour();
    return hour < Clock.MORNING || hour >= Clock.EVENING;
  },

  // A day runs from 6 am to 6 am, so 1 am still belongs to the night before.
  today() {
    return new Date(Date.now() - Clock.MORNING * 60 * 60 * 1000).toDateString();
  },

  // The same day as a short key, like 2026-12-31. Entries are kept under it.
  dayKey(time = Date.now()) {
    const day = new Date(time - Clock.MORNING * 60 * 60 * 1000), two = (n) => String(n).padStart(2, '0');
    return `${day.getFullYear()}-${two(day.getMonth() + 1)}-${two(day.getDate())}`;
  },

  // The greeting shows once each morning and once each night.
  wasGreeted(night) {
    try { return localStorage.getItem(Clock.key(night)) === Clock.today(); } catch (e) { return false; }
  },
  rememberGreeting(night) {
    try { localStorage.setItem(Clock.key(night), Clock.today()); } catch (e) { /* it will just show again */ }
  },
  key(night) { return 'next-projects-greeted-' + (night ? 'night' : 'morning'); }
};
