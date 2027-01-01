// The table lamp, seen from above. Anyone can click it.
const PLEATS = Array.from({ length: 28 }, (_, i) => {
  const x = Math.cos(i * Math.PI / 14), y = Math.sin(i * Math.PI / 14);
  return `M${(100 + 34 * x).toFixed(1)} ${(100 + 34 * y).toFixed(1)}L${(100 + 92 * x).toFixed(1)} ${(100 + 92 * y).toFixed(1)}`;
});

export default function Lamp({ on, onClick }) {
  return (
    <button type="button" className="lamp" aria-label={on ? 'Turn the lamp off' : 'Turn the lamp on'} onClick={onClick}>
      <svg aria-hidden="true" viewBox="0 0 200 200">
      <defs>
      <radialGradient id="lamp-shade"><stop offset="0" stopColor="#F6E9D8" />
      <stop offset=".7" stopColor="#E2C9AC" />
      <stop offset="1" stopColor="#C4A17D" />
      </radialGradient>
      <radialGradient id="lamp-lit"><stop offset="0" stopColor="#FFE9BF" />
      <stop offset=".36" stopColor="#F3C585" />
      <stop offset=".8" stopColor="#CF9557" />
      <stop offset="1" stopColor="#9C683A" />
      </radialGradient>
      </defs>
      <path d="M100 100L-60 -40" stroke="#6E5230" strokeWidth="13" strokeLinecap="round" />
      <path d="M98 96L-62 -44" stroke="#C49B5E" strokeWidth="5" strokeLinecap="round" />
      <circle cx="100" cy="100" r="93" fill="url(#lamp-shade)" />
      <circle className="lit" cx="100" cy="100" r="93" fill="url(#lamp-lit)" />
      {PLEATS.map((d) => <path key={d} d={d} stroke="#A98763" strokeWidth="1.2" opacity=".5" />)}
      <circle cx="100" cy="100" r="93" fill="none" stroke="#9C7650" strokeWidth="2.5" />
      <circle cx="100" cy="100" r="34" fill="#8E6B45" />
      <circle className="lit" cx="100" cy="100" r="34" fill="#FFE6B2" />
      <path d="M66 100h68M100 66v68" stroke="#7A5A34" strokeWidth="3.5" />
      <circle cx="100" cy="100" r="9" fill="#C49B5E" stroke="#7A5A34" strokeWidth="1.5" />
      </svg>
    </button>
  );
}
