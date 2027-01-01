// The small line icons on the buttons.
const Line = ({ size = 24, width = 2, children }) => (
  <svg aria-hidden="true" width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round">{children}</svg>
);

export const ListIcon = () => <Line><path d="M4 6h.01M4 12h.01M4 18h.01M9 6h11M9 12h11M9 18h11" /></Line>;
export const ShelfIcon = () => <Line><path d="M5 4v16M9.5 4v16M13.5 5l5 15M3 20.5h18" /></Line>;

export const LockIcon = () => (
  <svg className="lock" aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M5.5 8V5.5a3.5 3.5 0 0 1 7 0V8" /><rect x="3.4" y="8" width="11.2" height="7.6" rx="1.6" fill="currentColor" stroke="none" /></svg>
);

const Arrow = ({ d }) => (
  <svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2"><path d={d} /></svg>
);
export const LeftIcon = () => <Arrow d="M14 4l-7 7 7 7" />;
export const RightIcon = () => <Arrow d="M8 4l7 7-7 7" />;

export const UpIcon = () => <Arrow d="M4 14l7-7 7 7" />;
export const DownIcon = () => <Arrow d="M4 8l7 7 7-7" />;

export const SoundIcon = () => (
  <Line width={1.8}>
    <path d="M4 9.5v5h3.2L12 18.5v-13L7.2 9.5z" />
    <path className="waves" d="M15.2 9.2a4 4 0 0 1 0 5.6M17.8 6.6a7.6 7.6 0 0 1 0 10.8" />
    <path className="cross" d="M16 9.8l4.4 4.4M20.4 9.8L16 14.2" />
  </Line>
);
