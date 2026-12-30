// Numbers that follow the student's grades: they ease to a new value and light up briefly,
// so a change further up the list is easy to notice.
import { useEffect, useRef, useState } from 'react';

const prefersStill = () => Boolean(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

// Eases a number to its new value, so CGPA changes are easy to follow.
export function useTweened(value, duration = 550) {
  const [shown, setShown] = useState(value);
  const last = useRef(value);
  useEffect(() => {
    const from = last.current;
    const still = value === null || from === null || !Number.isFinite(value) || !Number.isFinite(from) || from === value || prefersStill();
    if (still) {
      last.current = value;
      setShown(value);
      return undefined;
    }
    let frame;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const next = from + (value - from) * (1 - (1 - progress) ** 3);
      last.current = next;
      setShown(next);
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);
  return shown;
}

// "A adds +0.15": what an A in one course does to the CGPA. Nothing below half a hundredth.
export function GainChip({ label, gain }) {
  const shown = useTweened(gain);
  const chip = useRef(null);
  const text = gain.toFixed(2);
  const last = useRef(text);
  useEffect(() => {
    if (last.current === text) return;
    last.current = text;
    if (!prefersStill()) chip.current?.animate?.([{ backgroundColor: '#f6d98b', transform: 'scale(1.06)' }, {}], { duration: 1100, easing: 'ease-out' });
  }, [text]);
  return gain >= 0.005 ? <span className="impact-chip" ref={chip}>{`${label} +${shown.toFixed(2)}`}</span> : null;
}
