import { useEffect, useState } from 'react';
import { TS } from '../data/data';

export default function Testimonials() {
  const [i, setI] = useState(0);
  const go = (n) => setI((n + TS.length) % TS.length);
  useEffect(() => { const t = setTimeout(() => go(i + 1), 6000); return () => clearTimeout(t); }, [i]);
  const [name, since, text] = TS[i];
  return (
    <section className="testimonial"><div className="wrap">
      <blockquote>"{text}"</blockquote>
      <cite>{name}<span>{since}</span></cite>
      <div className="chips" style={{ justifyContent: 'center', marginTop: 22 }}>
        <button aria-label="Previous" onClick={() => go(i - 1)}>‹</button>
        {TS.map((t, j) => <button key={t[0]} className={i === j ? 'on' : ''} aria-label={`Testimonial ${j + 1}`} onClick={() => go(j)}>•</button>)}
        <button aria-label="Next" onClick={() => go(i + 1)}>›</button>
      </div>
    </div></section>
  );
}
