import { useEffect, useRef, useState } from 'react';

const STATS = [{ n: 500, suffix: '+', label: 'Active members' }, { n: 12, label: 'Certified coaches' }, { text: '24/7', label: 'Facility access' }, { n: 9, label: 'Years in Ludhiana' }];
const HOURS = [[7, 13], [5, 23], [5, 23], [5, 23], [5, 23], [5, 23], [5, 23]];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const fmt = (h) => (h % 12 || 12) + (h < 12 ? ' AM' : ' PM');

function status() {
  const d = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
  const day = d.getDay(), hr = d.getHours() + d.getMinutes() / 60, [from, to] = HOURS[day];
  if (hr >= from && hr < to) return { open: true, text: `Open now · closes ${fmt(to)}` };
  if (hr < from) return { open: false, text: `Closed · opens today at ${fmt(from)}` };
  const next = (day + 1) % 7;
  return { open: false, text: `Closed · opens ${DAYS[next]} at ${fmt(HOURS[next][0])}` };
}

// Counts from 0 to n when it scrolls into view
function Stat({ n = 0, text, suffix, label }) {
  const [value, setValue] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    let frame;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const step = (now) => {
        const p = Math.min(Math.max((now - start) / 1500, 0), 1);
        setValue(Math.round(n * (1 - (1 - p) ** 3)));
        if (p < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    });
    io.observe(ref.current);
    return () => { io.disconnect(); cancelAnimationFrame(frame); };
  }, [n]);
  return <div className="stat"><b ref={ref}>{text || value}{suffix && <span>{suffix}</span>}</b><small>{label}</small></div>;
}

export default function Hero({ book }) {
  const [s, setS] = useState(status);
  useEffect(() => { const t = setInterval(() => setS(status()), 60000); return () => clearInterval(t); }, []);
  return (
    <section className="hero" id="top">
      <div className="wrap hero-inner">
        <div>
          <span className="hero-eyebrow">Strength &amp; conditioning gym</span>
          <h1>Strength is <em>forged</em>,<br />not found.</h1>
          <p className="lede">Barbell strength, boxing conditioning, and real coaching — built for people who want results they can measure, not just a membership card.</p>
          <div className="hero-actions">
            <button className="btn btn-primary" onClick={() => book()}>Start Free Trial</button>
            <a href="#programs" className="btn btn-outline-dark">See Programs</a>
          </div>
          <div className="react-status"><span className={s.open ? 'open-pill' : 'open-pill closed'} role="status"><i />{s.text}</span></div>
        </div>
        <div className="hero-art" />
      </div>
      <div className="wrap stats">{STATS.map((x) => <Stat key={x.label} {...x} />)}</div>
    </section>
  );
}
