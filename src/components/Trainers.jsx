import { useState } from 'react';
import Chips from './Chips';
import { TR } from '../data/data';
import riya from '../assets/riya.png';

const unsplash = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=80`;
const COACHES = [
  { n: 'Arjun Kapoor', role: 'Head Strength Coach', d: 'Former state-level powerlifter, 10 years coaching raw strength and technique.', img: unsplash('photo-1583454110551-21f2fa2afe61'), color: 't1', ...TR['Arjun Kapoor'] },
  { n: 'Riya Sharma', role: 'Boxing & Conditioning', d: 'Ex-amateur boxer turned coach, runs our pad work and metabolic conditioning sessions.', img: riya, color: 't2', ...TR['Riya Sharma'] },
  { n: 'Manpreet Virk', role: 'Mobility & Recovery Lead', d: 'Certified physiotherapist keeping members training through injuries, not around them.', img: unsplash('photo-1571019613454-1cb2f99b2d8b'), color: 't3', ...TR['Manpreet Virk'] },
];
const FILTERS = [['all', 'All coaches'], ['strength', 'Strength'], ['boxing', 'Boxing & Group'], ['recovery', 'Recovery']];

export default function Trainers({ book, setModal }) {
  const [filter, setFilter] = useState('all');
  const session = (c) => book(null, null, `I would like a session with ${c.n}.`);
  const profile = (c) => setModal(
    <>
      <h3>{c.n}</h3><p><b>{c.role}</b></p><p>{c.r}★ · {c.cl} clients · {c.y} years</p><p>{c.bio}</p>
      <ul>{c.a.map((x) => <li key={x}>{x}</li>)}</ul>
      <p><b>Certification:</b> {c.c}</p><p><b>Specialties:</b> {c.t.join(', ')}</p><p><b>Available:</b> {c.sl}</p>
      <button className="btn btn-primary btn-small" onClick={() => session(c)}>Book a session</button>
    </>
  );
  return (
    <section className="section section-alt" id="trainers"><div className="wrap">
      <div className="section-head"><span className="tag">Coaching staff</span><h2>The people behind the programming</h2><p>Every coach at Forge competes or has competed in their discipline — this isn't theory from a course.</p></div>
      <Chips options={FILTERS} value={filter} onChange={setFilter} />
      <div className="trainer-grid">
        {COACHES.map((c) => (
          <div key={c.n} className="trainer-card" tabIndex="0" style={{ display: filter === 'all' || c.f === filter ? '' : 'none' }}
            onClick={() => profile(c)} onKeyDown={(e) => e.key === 'Enter' && e.target === e.currentTarget && profile(c)}>
            <div className={`trainer-photo ${c.color}`}><span className="yrs">{c.y} YRS</span>{c.img ? <img src={c.img} alt={c.n} /> : c.ini}</div>
            <div className="trainer-body">
              <h3>{c.n}</h3><div className="role">{c.role}</div><p>{c.d}</p>
              <div className="tags">{c.t.map((t) => <span key={t}>{t}</span>)}</div>
              <div className="tstats"><div><b>{c.y}</b>Years</div><div><b>{c.cl}</b>Clients</div><div><b>{c.r}★</b>Rating</div></div>
              <p className="tq">“{c.q}”</p>
              <button className="btn btn-primary btn-small btn-block" onClick={(e) => { e.stopPropagation(); session(c); }}>Book a session</button>
            </div>
          </div>
        ))}
      </div>
    </div></section>
  );
}
