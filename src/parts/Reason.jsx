// One of a book's two answers. Shows soft lines until it arrives.
export default function Reason({ of, which }) {
  if (!of) return <span className="reason-lines" role="img" aria-label="Loading"><i /><i /></span>;
  if (of.failed) return "This didn't load. Check your internet.";
  return of[which] || 'Not written yet';
}
