import { useState } from 'react';
import Chips from './Chips';
import { S } from '../data/data';

const NAMES = ['All', 'Strength & Power', 'Conditioning', 'Boxing Fitness', 'Mobility & Recovery'].map((n) => [n, n]);

export default function Schedule({ book }) {
  const [program, setProgram] = useState('All');
  const [day, setDay] = useState('All');
  const rows = S.filter((r) => (program === 'All' || r[2] === program) && (day === 'All' || r[0] === day));
  return (
    <section className="section" id="schedule"><div className="wrap">
      <div className="section-head"><span className="tag">Schedule</span><h2>Weekly class timetable</h2><p>Find a slot that fits your day, then book it in one click.</p></div>
      <Chips options={NAMES} value={program} onChange={setProgram} />
      <div className="chips"><select aria-label="Filter by day" value={day} onChange={(e) => setDay(e.target.value)}>
        {['All', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <option key={d}>{d}</option>)}
      </select></div>
      <div style={{ overflowX: 'auto' }}><table className="tt">
        <thead><tr><th>Day</th><th>Time</th><th>Program</th><th>Coach</th><th /></tr></thead>
        <tbody>
          {rows.map((r) => <tr key={r[0] + r[1]}>{r.map((c) => <td key={c}>{c}</td>)}<td><button className="btn btn-outline-light btn-small" onClick={() => book(null, r[2])}>Book</button></td></tr>)}
          {!rows.length && <tr><td colSpan="5">No classes match.</td></tr>}
        </tbody>
      </table></div>
    </div></section>
  );
}
