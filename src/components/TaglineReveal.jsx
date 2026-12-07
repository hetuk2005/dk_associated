import React, { useEffect, useRef, useState } from 'react';
const LINES = ['A clearer understanding.', 'A considered next step.'];
export default function TaglineReveal() {
  const ref = useRef(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    const update = () => {
      frame = 0;
      if (media.matches) {
        setActive(7);
        return;
      }
      const bounds = ref.current.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, (innerHeight * .8 - bounds.top) / (innerHeight * .5 + bounds.height * .5)));
      setActive(Math.ceil(progress * 7));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, {
      passive: true
    });
    window.addEventListener('resize', schedule);
    media.addEventListener('change', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      media.removeEventListener('change', schedule);
    };
  }, []);
  let index = 0;
  return <section className="tagline-section" ref={ref} aria-label={LINES.join(' ')}><div className="container"><span className="caption-3 section-kicker">The way we begin</span><h2 className="heading-2" aria-hidden="true">{LINES.map(line => <span className="tagline-line" key={line}>{line.split(' ').map(word => {
            const wordIndex = index++;
            return <span className={`tagline-word ${wordIndex < active ? 'is-active' : ''}`} key={word}>{word} </span>;
          })}</span>)}</h2><p className="body-3">A conversation before a course of action.</p></div></section>;
}
