// The maker's pixel doodle from their portfolio (ssmunna.vercel.app), used as the
// CreditMap logo. Frames f1/f2 wave, f3 is a thumbs-up. It waves on load, now and
// then, and on hover; it gives a thumbs-up on a "creditmap:cheer" event (a course
// ticked, a route used). Movement stops when the system asks for reduced motion.
import { useEffect, useRef, useState } from 'react';

const frames = [{"cls":"","paths":[["#5d5f49","M9 1h.8v.8h-.8zM10 1h.8v.8h-.8zM11 1h.8v.8h-.8zM12 1h.8v.8h-.8zM13 1h.8v.8h-.8zM14 1h.8v.8h-.8zM15 1h.8v.8h-.8zM7 2h.8v.8h-.8zM8 2h.8v.8h-.8zM9 2h.8v.8h-.8zM10 2h.8v.8h-.8zM11 2h.8v.8h-.8zM12 2h.8v.8h-.8zM13 2h.8v.8h-.8zM14 2h.8v.8h-.8zM15 2h.8v.8h-.8zM16 2h.8v.8h-.8zM17 2h.8v.8h-.8zM6 3h.8v.8h-.8zM7 3h.8v.8h-.8zM8 3h.8v.8h-.8zM9 3h.8v.8h-.8zM10 3h.8v.8h-.8zM14 3h.8v.8h-.8zM15 3h.8v.8h-.8zM16 3h.8v.8h-.8zM17 3h.8v.8h-.8zM18 3h.8v.8h-.8zM5 4h.8v.8h-.8zM6 4h.8v.8h-.8zM7 4h.8v.8h-.8zM8 4h.8v.8h-.8zM9 4h.8v.8h-.8zM15 4h.8v.8h-.8zM16 4h.8v.8h-.8zM17 4h.8v.8h-.8zM18 4h.8v.8h-.8zM19 4h.8v.8h-.8zM5 5h.8v.8h-.8zM6 5h.8v.8h-.8zM7 5h.8v.8h-.8zM8 5h.8v.8h-.8zM9 5h.8v.8h-.8zM15 5h.8v.8h-.8zM16 5h.8v.8h-.8zM17 5h.8v.8h-.8zM18 5h.8v.8h-.8zM19 5h.8v.8h-.8z"],["#5e5e5e","M11 3h.8v.8h-.8zM12 3h.8v.8h-.8zM13 3h.8v.8h-.8zM10 4h.8v.8h-.8zM11 4h.8v.8h-.8zM12 4h.8v.8h-.8zM13 4h.8v.8h-.8zM14 4h.8v.8h-.8zM5 6h.8v.8h-.8zM6 6h.8v.8h-.8zM18 6h.8v.8h-.8zM19 6h.8v.8h-.8zM5 7h.8v.8h-.8zM7 7h.8v.8h-.8zM8 7h.8v.8h-.8zM9 7h.8v.8h-.8zM15 7h.8v.8h-.8zM16 7h.8v.8h-.8zM17 7h.8v.8h-.8zM19 7h.8v.8h-.8z"],["#9a9070","M10 5h.8v.8h-.8zM11 5h.8v.8h-.8zM12 5h.8v.8h-.8zM13 5h.8v.8h-.8zM14 5h.8v.8h-.8z"],["#b5805a","M7 6h.8v.8h-.8zM8 6h.8v.8h-.8zM9 6h.8v.8h-.8zM10 6h.8v.8h-.8zM11 6h.8v.8h-.8zM12 6h.8v.8h-.8zM13 6h.8v.8h-.8zM14 6h.8v.8h-.8zM15 6h.8v.8h-.8zM16 6h.8v.8h-.8zM17 6h.8v.8h-.8zM6 7h.8v.8h-.8zM10 7h.8v.8h-.8zM11 7h.8v.8h-.8zM12 7h.8v.8h-.8zM13 7h.8v.8h-.8zM14 7h.8v.8h-.8zM18 7h.8v.8h-.8zM5 8h.8v.8h-.8zM19 8h.8v.8h-.8zM5 9h.8v.8h-.8zM11 9h.8v.8h-.8zM12 9h.8v.8h-.8zM13 9h.8v.8h-.8zM19 9h.8v.8h-.8zM4 10h.8v.8h-.8zM5 10h.8v.8h-.8zM11 10h.8v.8h-.8zM12 10h.8v.8h-.8zM13 10h.8v.8h-.8zM19 10h.8v.8h-.8zM20 10h.8v.8h-.8zM5 11h.8v.8h-.8zM6 11h.8v.8h-.8zM7 11h.8v.8h-.8zM8 11h.8v.8h-.8zM9 11h.8v.8h-.8zM10 11h.8v.8h-.8zM11 11h.8v.8h-.8zM13 11h.8v.8h-.8zM14 11h.8v.8h-.8zM15 11h.8v.8h-.8zM16 11h.8v.8h-.8zM17 11h.8v.8h-.8zM18 11h.8v.8h-.8zM19 11h.8v.8h-.8zM6 12h.8v.8h-.8zM7 12h.8v.8h-.8zM8 12h.8v.8h-.8zM9 12h.8v.8h-.8zM10 12h.8v.8h-.8zM11 12h.8v.8h-.8zM12 12h.8v.8h-.8zM13 12h.8v.8h-.8zM14 12h.8v.8h-.8zM15 12h.8v.8h-.8zM16 12h.8v.8h-.8zM17 12h.8v.8h-.8zM18 12h.8v.8h-.8zM11 20h.8v.8h-.8zM12 20h.8v.8h-.8zM13 20h.8v.8h-.8zM12 21h.8v.8h-.8z"],["#8a8a8a","M6 8h.8v.8h-.8zM7 8h.8v.8h-.8zM8 8h.8v.8h-.8zM9 8h.8v.8h-.8zM10 8h.8v.8h-.8zM11 8h.8v.8h-.8zM12 8h.8v.8h-.8zM13 8h.8v.8h-.8zM14 8h.8v.8h-.8zM15 8h.8v.8h-.8zM16 8h.8v.8h-.8zM17 8h.8v.8h-.8zM18 8h.8v.8h-.8z"],["#1c1c1c","M6 9h.8v.8h-.8zM8 9h.8v.8h-.8zM9 9h.8v.8h-.8zM10 9h.8v.8h-.8zM14 9h.8v.8h-.8zM16 9h.8v.8h-.8zM17 9h.8v.8h-.8zM18 9h.8v.8h-.8zM6 10h.8v.8h-.8zM7 10h.8v.8h-.8zM8 10h.8v.8h-.8zM9 10h.8v.8h-.8zM10 10h.8v.8h-.8zM14 10h.8v.8h-.8zM15 10h.8v.8h-.8zM16 10h.8v.8h-.8zM17 10h.8v.8h-.8zM18 10h.8v.8h-.8z"],["#9a9a9a","M7 9h.8v.8h-.8zM15 9h.8v.8h-.8z"],["#8f5f40","M12 11h.8v.8h-.8z"],["#4c4c4c","M5 12h.8v.8h-.8zM19 12h.8v.8h-.8zM5 13h.8v.8h-.8zM6 13h.8v.8h-.8zM7 13h.8v.8h-.8zM8 13h.8v.8h-.8zM9 13h.8v.8h-.8zM10 13h.8v.8h-.8zM11 13h.8v.8h-.8zM12 13h.8v.8h-.8zM13 13h.8v.8h-.8zM14 13h.8v.8h-.8zM15 13h.8v.8h-.8zM16 13h.8v.8h-.8zM17 13h.8v.8h-.8zM18 13h.8v.8h-.8zM19 13h.8v.8h-.8zM5 14h.8v.8h-.8zM6 14h.8v.8h-.8zM7 14h.8v.8h-.8zM8 14h.8v.8h-.8zM16 14h.8v.8h-.8zM17 14h.8v.8h-.8zM18 14h.8v.8h-.8zM19 14h.8v.8h-.8zM5 15h.8v.8h-.8zM6 15h.8v.8h-.8zM7 15h.8v.8h-.8zM8 15h.8v.8h-.8zM9 15h.8v.8h-.8zM15 15h.8v.8h-.8zM16 15h.8v.8h-.8zM17 15h.8v.8h-.8zM18 15h.8v.8h-.8zM19 15h.8v.8h-.8zM6 16h.8v.8h-.8zM7 16h.8v.8h-.8zM8 16h.8v.8h-.8zM9 16h.8v.8h-.8zM10 16h.8v.8h-.8zM11 16h.8v.8h-.8zM12 16h.8v.8h-.8zM13 16h.8v.8h-.8zM14 16h.8v.8h-.8zM15 16h.8v.8h-.8zM16 16h.8v.8h-.8zM17 16h.8v.8h-.8zM18 16h.8v.8h-.8zM7 17h.8v.8h-.8zM8 17h.8v.8h-.8zM9 17h.8v.8h-.8zM10 17h.8v.8h-.8zM11 17h.8v.8h-.8zM12 17h.8v.8h-.8zM13 17h.8v.8h-.8zM14 17h.8v.8h-.8zM15 17h.8v.8h-.8zM16 17h.8v.8h-.8zM17 17h.8v.8h-.8zM8 18h.8v.8h-.8zM9 18h.8v.8h-.8zM10 18h.8v.8h-.8zM11 18h.8v.8h-.8zM12 18h.8v.8h-.8zM13 18h.8v.8h-.8zM14 18h.8v.8h-.8zM15 18h.8v.8h-.8zM16 18h.8v.8h-.8zM10 19h.8v.8h-.8zM11 19h.8v.8h-.8zM12 19h.8v.8h-.8zM13 19h.8v.8h-.8zM14 19h.8v.8h-.8z"],["#f2f2f2","M9 14h.8v.8h-.8zM10 14h.8v.8h-.8zM11 14h.8v.8h-.8zM12 14h.8v.8h-.8zM13 14h.8v.8h-.8zM14 14h.8v.8h-.8zM15 14h.8v.8h-.8zM10 15h.8v.8h-.8zM11 15h.8v.8h-.8zM12 15h.8v.8h-.8zM13 15h.8v.8h-.8zM14 15h.8v.8h-.8z"],["#c2f7a7","M3 20h.8v.8h-.8zM4 20h.8v.8h-.8zM5 20h.8v.8h-.8zM6 20h.8v.8h-.8zM7 20h.8v.8h-.8zM8 20h.8v.8h-.8zM9 20h.8v.8h-.8zM15 20h.8v.8h-.8zM16 20h.8v.8h-.8zM17 20h.8v.8h-.8zM18 20h.8v.8h-.8zM19 20h.8v.8h-.8zM20 20h.8v.8h-.8zM21 20h.8v.8h-.8zM2 21h.8v.8h-.8zM3 21h.8v.8h-.8zM4 21h.8v.8h-.8zM5 21h.8v.8h-.8zM6 21h.8v.8h-.8zM7 21h.8v.8h-.8zM8 21h.8v.8h-.8zM9 21h.8v.8h-.8zM10 21h.8v.8h-.8zM14 21h.8v.8h-.8zM15 21h.8v.8h-.8zM16 21h.8v.8h-.8zM17 21h.8v.8h-.8zM18 21h.8v.8h-.8zM19 21h.8v.8h-.8zM20 21h.8v.8h-.8zM21 21h.8v.8h-.8zM22 21h.8v.8h-.8zM1 22h.8v.8h-.8zM2 22h.8v.8h-.8zM3 22h.8v.8h-.8zM4 22h.8v.8h-.8zM5 22h.8v.8h-.8zM6 22h.8v.8h-.8zM7 22h.8v.8h-.8zM8 22h.8v.8h-.8zM9 22h.8v.8h-.8zM10 22h.8v.8h-.8zM11 22h.8v.8h-.8zM13 22h.8v.8h-.8zM14 22h.8v.8h-.8zM15 22h.8v.8h-.8zM16 22h.8v.8h-.8zM17 22h.8v.8h-.8zM18 22h.8v.8h-.8zM19 22h.8v.8h-.8zM20 22h.8v.8h-.8zM21 22h.8v.8h-.8zM22 22h.8v.8h-.8zM23 22h.8v.8h-.8zM1 23h.8v.8h-.8zM2 23h.8v.8h-.8zM3 23h.8v.8h-.8zM4 23h.8v.8h-.8zM5 23h.8v.8h-.8zM6 23h.8v.8h-.8zM7 23h.8v.8h-.8zM8 23h.8v.8h-.8zM9 23h.8v.8h-.8zM10 23h.8v.8h-.8zM11 23h.8v.8h-.8zM12 23h.8v.8h-.8zM13 23h.8v.8h-.8zM14 23h.8v.8h-.8zM15 23h.8v.8h-.8zM16 23h.8v.8h-.8zM17 23h.8v.8h-.8zM18 23h.8v.8h-.8zM19 23h.8v.8h-.8zM20 23h.8v.8h-.8zM21 23h.8v.8h-.8zM22 23h.8v.8h-.8zM23 23h.8v.8h-.8z"],["#1a1a1a","M10 20h.8v.8h-.8zM14 20h.8v.8h-.8zM11 21h.8v.8h-.8zM13 21h.8v.8h-.8zM12 22h.8v.8h-.8z"]]},{"cls":"f1","paths":[["#b5805a","M22 6h.8v.8h-.8zM24 6h.8v.8h-.8zM22 7h.8v.8h-.8zM23 7h.8v.8h-.8zM24 7h.8v.8h-.8zM22 8h.8v.8h-.8zM23 8h.8v.8h-.8zM24 8h.8v.8h-.8zM22 9h.8v.8h-.8zM23 9h.8v.8h-.8zM24 9h.8v.8h-.8zM21 10h.8v.8h-.8zM22 10h.8v.8h-.8zM23 10h.8v.8h-.8zM24 10h.8v.8h-.8zM22 11h.8v.8h-.8zM23 11h.8v.8h-.8zM24 11h.8v.8h-.8zM22 12h.8v.8h-.8zM23 12h.8v.8h-.8zM24 12h.8v.8h-.8zM22 13h.8v.8h-.8zM23 13h.8v.8h-.8z"],["#c2f7a7","M21 14h.8v.8h-.8zM22 14h.8v.8h-.8zM21 15h.8v.8h-.8zM22 15h.8v.8h-.8zM21 16h.8v.8h-.8zM22 16h.8v.8h-.8zM21 17h.8v.8h-.8zM22 17h.8v.8h-.8zM21 18h.8v.8h-.8zM22 18h.8v.8h-.8zM21 19h.8v.8h-.8zM22 19h.8v.8h-.8zM22 20h.8v.8h-.8z"]]},{"cls":"f2","paths":[["#b5805a","M23 6h.8v.8h-.8zM25 6h.8v.8h-.8zM23 7h.8v.8h-.8zM24 7h.8v.8h-.8zM25 7h.8v.8h-.8zM23 8h.8v.8h-.8zM24 8h.8v.8h-.8zM25 8h.8v.8h-.8zM23 9h.8v.8h-.8zM24 9h.8v.8h-.8zM25 9h.8v.8h-.8zM22 10h.8v.8h-.8zM23 10h.8v.8h-.8zM24 10h.8v.8h-.8zM25 10h.8v.8h-.8zM23 11h.8v.8h-.8zM24 11h.8v.8h-.8zM25 11h.8v.8h-.8zM23 12h.8v.8h-.8zM24 12h.8v.8h-.8zM25 12h.8v.8h-.8zM23 13h.8v.8h-.8zM24 13h.8v.8h-.8z"],["#c2f7a7","M21 14h.8v.8h-.8zM22 14h.8v.8h-.8zM21 15h.8v.8h-.8zM22 15h.8v.8h-.8zM21 16h.8v.8h-.8zM22 16h.8v.8h-.8zM21 17h.8v.8h-.8zM22 17h.8v.8h-.8zM21 18h.8v.8h-.8zM22 18h.8v.8h-.8zM21 19h.8v.8h-.8zM22 19h.8v.8h-.8zM22 20h.8v.8h-.8z"]]},{"cls":"f3","paths":[["#b5805a","M22 8h.8v.8h-.8zM22 9h.8v.8h-.8zM22 10h.8v.8h-.8zM22 11h.8v.8h-.8zM23 11h.8v.8h-.8zM24 11h.8v.8h-.8zM22 12h.8v.8h-.8zM23 12h.8v.8h-.8zM24 12h.8v.8h-.8zM22 13h.8v.8h-.8zM23 13h.8v.8h-.8zM24 13h.8v.8h-.8zM22 14h.8v.8h-.8zM23 14h.8v.8h-.8zM24 14h.8v.8h-.8z"],["#c2f7a7","M22 15h.8v.8h-.8zM23 15h.8v.8h-.8zM22 16h.8v.8h-.8zM23 16h.8v.8h-.8zM22 17h.8v.8h-.8zM23 17h.8v.8h-.8zM22 18h.8v.8h-.8zM23 18h.8v.8h-.8zM22 19h.8v.8h-.8zM23 19h.8v.8h-.8zM22 20h.8v.8h-.8zM23 20h.8v.8h-.8z"]]}];

// A still sprite for print: the base frame plus one pose (f1 wave, f3 thumbs-up).
export function BuddySprite({ pose = 'f3', className }) {
  return (
    <svg className={className} viewBox="0 0 26 24" aria-hidden="true" focusable="false">
      {frames.filter(({ cls }) => !cls || cls === pose).map(({ cls, paths }) => (
        <g key={cls || 'base'}>{paths.map(([fill, d]) => <path key={fill + d.slice(0, 12)} fill={fill} d={d}/>)}</g>
      ))}
    </svg>
  );
}

export const cheer = () => globalThis.dispatchEvent?.(new Event('creditmap:cheer'));

export default function PixelBuddy() {
  // run counts actions: a new key remounts the sprite, so its frames restart at once.
  const [{ action, run }, setState] = useState({ action: 'wave', run: 0 });
  const timer = useRef(null);

  function act(name, ms) {
    clearTimeout(timer.current);
    setState((previous) => ({ action: name, run: previous.run + 1 }));
    timer.current = setTimeout(() => setState((previous) => ({ ...previous, action: '' })), ms);
  }

  useEffect(() => {
    timer.current = setTimeout(() => setState((previous) => ({ ...previous, action: '' })), 1800);
    const onCheer = () => act('thumb', 2200);
    const idle = setInterval(() => { if (!document.hidden) act('wave', 1800); }, 16000);
    addEventListener('creditmap:cheer', onCheer);
    return () => {
      clearTimeout(timer.current);
      clearInterval(idle);
      removeEventListener('creditmap:cheer', onCheer);
    };
  }, []);

  return (
    <span key={run} className={`brand-mark${action ? ` ${action}` : ''}`} aria-hidden="true" onMouseEnter={() => act('wave', 1800)}>
      <span className="buddy">
        <svg className="buddy-sprite" viewBox="0 0 26 24" focusable="false">
          {frames.map(({ cls, paths }) => (
            <g key={cls || 'base'} className={cls || undefined}>
              {paths.map(([fill, d]) => <path key={fill + d.slice(0, 12)} fill={fill} d={d}/>)}
            </g>
          ))}
        </svg>
      </span>
      <svg className="buddy-check" viewBox="0 0 16 16"><path d="m4 8.3 2.6 2.6L12 5.4" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
    </span>
  );
}
