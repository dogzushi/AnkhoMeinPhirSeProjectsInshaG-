// The small line icons on the buttons.
const Line = ({ size = 24, width = 2, children }) => (
  <svg aria-hidden="true" width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round">{children}</svg>
);

export const ListIcon = () => <Line><path d="M4 6h.01M4 12h.01M4 18h.01M9 6h11M9 12h11M9 18h11" /></Line>;
export const ShelfIcon = () => <Line><path d="M5 4v16M9.5 4v16M13.5 5l5 15M3 20.5h18" /></Line>;

const Arrow = ({ d }) => (
  <svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2"><path d={d} /></svg>
);
export const LeftIcon = () => <Arrow d="M14 4l-7 7 7 7" />;
export const RightIcon = () => <Arrow d="M8 4l7 7-7 7" />;

export const SoundIcon = () => (
  <Line width={1.8}>
    <path d="M4 9.5v5h3.2L12 18.5v-13L7.2 9.5z" />
    <path className="waves" d="M15.2 9.2a4 4 0 0 1 0 5.6M17.8 6.6a7.6 7.6 0 0 1 0 10.8" />
    <path className="cross" d="M16 9.8l4.4 4.4M20.4 9.8L16 14.2" />
  </Line>
);

export const SunAndMoon = () => (
  <span className="mode-icons" aria-hidden="true">
    <svg className="sun-icon" width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="13" cy="13" r="4.5" /><path d="M13 2.5v3M13 20.5v3M2.5 13h3M20.5 13h3M5.6 5.6l2.1 2.1M18.3 18.3l2.1 2.1M20.4 5.6l-2.1 2.1M7.7 18.3l-2.1 2.1" /></svg>
    <svg className="moon-icon" width="26" height="26" viewBox="0 0 26 26" fill="currentColor"><path d="M21 15.5A9 9 0 1 1 10.5 5a7.2 7.2 0 0 0 10.5 10.5z" /></svg>
  </span>
);
