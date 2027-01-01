// The ink pen. Ali clicks it to write. For visitors it just lies there.
export default function Pen({ isAli, writing, label, onClick }) {
  const drawing = (
    <svg aria-hidden="true" viewBox="0 0 196 30"><path d="M2 15L34 7V23Z" fill="#D2AE77" />
    <path d="M4 15H26" stroke="#6E5230" strokeWidth="1.2" />
    <circle cx="27" cy="15" r="2" fill="#6E5230" />
    <path d="M34 6H60V24H34Z" fill="#2C2C2C" />
    <path d="M60 4.500H182Q194 5 194 15T182 25.500H60Z" fill="#1F1F1F" />
    <path d="M60 4.500h7v21h-7zM118 4.500h4v21h-4z" fill="#C49B5E" />
    <path d="M70 9H180" stroke="#6A6A6A" strokeWidth="2" strokeLinecap="round" />
    <path d="M126 9.500H172Q176 9.5 176 12H126Z" fill="#D9B77F" />
    </svg>
  );
  if (!isAli) return <div className="pen" aria-hidden="true">{drawing}</div>;
  return <button type="button" className={'pen' + (writing ? ' writing' : '')} aria-label={label} disabled={writing} onClick={onClick}>{drawing}</button>;
}
