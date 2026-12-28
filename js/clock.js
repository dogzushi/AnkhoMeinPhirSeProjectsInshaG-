// Morning or night, by the laptop's own clock.
// This file loads first so the page opens in the right mode straight away.
const Clock = {
  MORNING: 6,   // light from 6 am
  EVENING: 18,  // dark from 6 pm

  isNight() {
    const hour = new Date().getHours();
    return hour < Clock.MORNING || hour >= Clock.EVENING;
  },

  // A day runs from 6 am to 6 am, so 1 am still belongs to the night before.
  today() {
    return new Date(Date.now() - Clock.MORNING * 60 * 60 * 1000).toDateString();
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
window.Clock = Clock;
document.documentElement.classList.toggle('night', Clock.isNight());
