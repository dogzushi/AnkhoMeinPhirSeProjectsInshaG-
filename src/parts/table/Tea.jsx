// The cup. It is full at 6 am, goes down all day, and is empty from 6 pm.
const teaAt = (hour) => (hour < 6 ? 0 : Math.max(0, Math.min(1, (18 - hour) / 12)));

export default function Tea({ hour }) {
  const left = teaAt(hour); // 1 = full, 0 = empty
  return (
    <div className="tea" aria-hidden="true">
      <svg viewBox="0 0 142 142">
      <defs>
      <radialGradient id="cupWall"><stop offset="0" stopColor="#E6D2BC" />
      <stop offset=".55" stopColor="#DFC8AF" />
      <stop offset=".8" stopColor="#EBDAC6" />
      <stop offset="1" stopColor="#F6EADC" />
      </radialGradient>
      <radialGradient id="teaFill"><stop offset="0" stopColor="#C07A40" />
      <stop offset=".7" stopColor="#B06A34" />
      <stop offset="1" stopColor="#8E4F22" />
      </radialGradient>
      </defs>
      <circle cx="70" cy="70" r="66" fill="#F3E6D7" />
      <circle cx="70" cy="70" r="66" fill="none" stroke="#CDB299" strokeWidth="1.5" />
      <circle cx="70" cy="70" r="49" fill="none" stroke="#DCC6AF" strokeWidth="2" />
      <path d="M104 56C128 44 140 66 128 80C120 90 106 86 102 80" fill="none" stroke="#E9D6C2" strokeWidth="10" strokeLinecap="round" />
      <circle cx="68" cy="70" r="41" fill="#FBF3EA" stroke="#CDB299" strokeWidth="1.5" />
      <circle cx="68" cy="70" r="36" fill="url(#cupWall)" />
      <circle cx="68" cy="70" r="33.5" fill="none" stroke="#B98A5E" strokeWidth="1.3" opacity=".4" />
      <circle cx="68" cy="70" r="19" fill="#E9D7C3" stroke="#A9713F" strokeWidth="2.2" strokeOpacity=".6" />
      <path d="M60 74l4 2" stroke="#6B4426" strokeWidth="2" strokeLinecap="round" />
      <path d="M71 80l3 -3" stroke="#6B4426" strokeWidth="2" strokeLinecap="round" />
      <path d="M76 68l2 4" stroke="#6B4426" strokeWidth="2" strokeLinecap="round" />
      <path d="M64 64l4 -1" stroke="#6B4426" strokeWidth="2" strokeLinecap="round" />
      <g className="drink" style={{ transform: `scale(${0.5 + left * 0.5})`, opacity: left > 0.03 ? 1 : 0 }}><circle cx="68" cy="70" r="34" fill="url(#teaFill)" />
      <path d="M46 58A26 26 0 0 1 66 45" fill="none" stroke="#F0C08E" strokeWidth="3" strokeLinecap="round" opacity=".7" />
      </g>
      </svg>
      <div className="steam-box" style={{ opacity: Math.max(0, left - 0.3) / 0.7 }}><i /><i /><i /></div>
    </div>
  );
}
