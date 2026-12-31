// Things that move on every frame.
import { useEffect, useRef } from 'react';

const less = matchMedia('(prefers-reduced-motion: reduce)');
export const isCalm = () => less.matches; // true for people who ask their computer for less motion
export const wait = (ms) => new Promise((done) => setTimeout(done, isCalm() ? 0 : ms));

// Runs draw(now, seconds, calm) on every frame while the part is on the page.
// These parts change the page directly, because asking React 60 times a second would be slow.
export function useFrame(draw) {
  const latest = useRef(draw);
  useEffect(() => { latest.current = draw; });
  useEffect(() => {
    let before = performance.now(), frame;
    const step = (now) => {
      const seconds = Math.min(0.05, Math.max(0, (now - before) / 1000));
      before = now;
      latest.current(now, seconds, isCalm());
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, []);
}
