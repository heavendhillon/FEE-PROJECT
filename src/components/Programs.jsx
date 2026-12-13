import { useState } from 'react';
import Chips from './Chips';
import { P } from '../data/data';

const GOALS = [['all', 'All programs'], ['muscle', 'Build muscle'], ['fat', 'Lose fat'], ['stamina', 'Stamina'], ['recovery', 'Recovery'], ['beginner', 'Beginner']];

export default function Programs({ book, setModal }) {
  const [goal, setGoal] = useState('all');
  const details = (p) => setModal(
    <>
      <h3>{p.n}</h3><span className="lvl">{p.l}</span><p>{p.d}</p>
      <p><b>What you will do</b></p><ul>{p.do.map((x) => <li key={x}>{x}</li>)}</ul>
      <p><b>Who it is for:</b> {p.w}</p><p><b>Sample week:</b> {p.wkp}</p><p><b>Equipment:</b> {p.e}</p>
      <button className="btn btn-primary btn-small" onClick={() => book(null, p.n)}>Book a free trial</button>
    </>
  );
  return (
    <section className="section" id="programs"><div className="wrap">
      <div className="section-head"><span className="tag">Programs</span><h2>Pick your discipline</h2><p>Every program is coached, scaled to your level, and tracked — so week one and week twelve don't feel like the same workout.</p></div>
      <Chips options={GOALS} value={goal} onChange={setGoal} />
      <div className="program-grid">
        {P.map((p) => (
          <div key={p.n} className="program-card" style={{ display: goal === 'all' || p.g.includes(goal) ? '' : 'none' }}>
            <span className="mark">{p.m}</span><h3>{p.n}</h3><span className="lvl">{p.l}</span><p>{p.d}</p>
            <div className="pmeta"><span>{p.min} min</span><span>{p.wk} days/week</span><span>Intensity <i>{'●'.repeat(p.i) + '○'.repeat(5 - p.i)}</i></span></div>
            <div className="tags">{p.t.map((t) => <span key={t}>{t}</span>)}</div>
            <div className="pbtn">
              <button className="btn btn-outline-light btn-small" onClick={() => details(p)}>Details</button>
              <button className="btn btn-primary btn-small" onClick={() => book(null, p.n)}>Book trial</button>
            </div>
          </div>
        ))}
      </div>
    </div></section>
  );
}
