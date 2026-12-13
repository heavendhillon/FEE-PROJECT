import { useState } from 'react';
import { ls } from '../utils';

const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const nice = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const BODY = 'Body weight';

function Chart({ points }) {
  if (!points.length) return <p>Add an entry to see your progress.</p>;
  const values = points.map((p) => p[1]);
  const min = Math.min(...values), range = Math.max(...values) - min || 1;
  const xy = points.map(([, v], i) => [points.length > 1 ? 10 + (i * 280) / (points.length - 1) : 150, 110 - ((v - min) / range) * 90]);
  const first = points[0], last = points[points.length - 1];
  const change = +(last[1] - first[1]).toFixed(1);
  return (
    <>
      <svg viewBox="0 0 300 120" role="img" aria-label={`Progress from ${first[1]} kg to ${last[1]} kg`}>
        <polyline points={xy.join(' ')} fill="none" stroke="var(--ember)" strokeWidth="2" />
        {xy.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3.5" fill="var(--ember)"><title>{`${nice(points[i][0])}: ${points[i][1]} kg`}</title></circle>)}
      </svg>
      <p className="res">Latest <b>{last[1]} kg</b> on {nice(last[0])}. Change since {nice(first[0])}: <b>{change > 0 ? '+' : ''}{change} kg</b></p>
    </>
  );
}

function Tracker({ email }) {
  const key = 'forgeLog:' + email;
  const [log, setLog] = useState(() => ls(key) || []);
  const [type, setType] = useState('workout');
  const [f, setF] = useState({ date: today(), name: '', sets: '', reps: '', kg: '' });
  const [error, setError] = useState('');
  const [chosen, setChosen] = useState(BODY);
  const save = (next) => { setLog(next); ls(key, next); };

  const input = (k, label, props) => (
    <label>{label}<input value={f[k]} {...props} onChange={(e) => { setF({ ...f, [k]: e.target.value }); setError(''); }} /></label>
  );

  const add = (e) => {
    e.preventDefault();
    const workout = type === 'workout';
    const name = workout ? f.name.trim() : BODY;
    const kg = Number(f.kg), sets = Number(f.sets), reps = Number(f.reps);
    if (!f.date || f.date > today()) return setError('Choose today or an earlier date.');
    if (!name) return setError('Enter the exercise name.');
    if (workout && !(Number.isInteger(sets) && sets > 0 && Number.isInteger(reps) && reps > 0)) return setError('Enter sets and reps as whole numbers.');
    if (f.kg === '' || !(workout ? kg >= 0 && kg <= 500 : kg > 25 && kg < 300)) return setError('Enter a realistic weight in kg.');
    // match an existing exercise regardless of capital letters
    const label = log.find((x) => x.name.toLowerCase() === name.toLowerCase())?.name || name;
    save([...log, { id: Date.now(), date: f.date, name: label, kg, ...(workout && { sets, reps }) }]);
    setChosen(label);
    setF({ ...f, name: '', sets: '', reps: '', kg: '' });
  };

  const sorted = [...log].sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
  const names = [...new Set([BODY, ...log.map((x) => x.name)])];
  const series = names.includes(chosen) ? chosen : BODY;
  // one point per day: heaviest lift, or the latest body weight
  const days = {};
  sorted.filter((x) => x.name === series).forEach((x) => { days[x.date] = series === BODY ? x.kg : Math.max(days[x.date] ?? 0, x.kg); });

  return (
    <>
      <div className="g2">
        <div className="card2"><h3>Log progress</h3>
          <div className="chips">
            {[['workout', 'Workout'], ['body', BODY]].map(([id, text]) => <button type="button" key={id} className={type === id ? 'on' : ''} onClick={() => { setType(id); setError(''); }}>{text}</button>)}
          </div>
          <form className="f" noValidate onSubmit={add}>
            {input('date', 'Date', { type: 'date', max: today() })}
            {type === 'workout' && <>
              {input('name', 'Exercise', { placeholder: 'e.g. Squat', list: 'exercises' })}
              <datalist id="exercises">{names.slice(1).map((n) => <option key={n} value={n} />)}</datalist>
              <div className="pay-row">{input('sets', 'Sets', { type: 'number' })}{input('reps', 'Reps', { type: 'number' })}</div>
            </>}
            {input('kg', type === 'workout' ? 'Weight lifted (kg, 0 for bodyweight)' : 'Your weight (kg)', { type: 'number' })}
            <p className="pay-err" role="alert">{error}</p>
            <button className="btn btn-primary">Save entry</button>
          </form>
        </div>
        <div className="card2"><h3>Your progress</h3>
          <div className="f"><label>Show<select value={series} onChange={(e) => setChosen(e.target.value)}>{names.map((n) => <option key={n}>{n}</option>)}</select></label></div>
          <Chart points={Object.entries(days)} />
        </div>
      </div>
      <div className="card2 dash-gap"><h3>History</h3>
        <div className="dash-list">
          {[...sorted].reverse().map((x) => (
            <div className="fr" key={x.id}>
              <span>{x.name}<br /><small>{nice(x.date)} · {x.sets ? `${x.sets} × ${x.reps} at ` : ''}{x.kg} kg</small></span>
              <button aria-label={`Delete ${x.name} entry`} onClick={() => save(log.filter((y) => y.id !== x.id))}>×</button>
            </div>
          ))}
          {!log.length && <p>No entries yet. Log your first workout.</p>}
        </div>
      </div>
    </>
  );
}

export default function Dashboard({ user }) {
  const [, refresh] = useState(0);
  const m = user.membership;
  const active = m && new Date(m.until) > new Date();
  const payments = user.payments || (m ? [m] : []);
  const leads = ls('forgeLeads') || [];
  const mine = leads.filter((l) => l.email === user.email);
  const cancel = (lead) => { ls('forgeLeads', leads.filter((l) => l !== lead)); refresh((n) => n + 1); };

  return (
    <section className="section section-alt" id="dashboard"><div className="wrap">
      <div className="section-head"><h2>{user.name.split(' ')[0]}’s dashboard</h2><p>Your membership, bookings and training in one place.</p></div>
      <div className="g2 dash-top">
        <div className="card2"><h3>Membership</h3>
          {active ? <p><b>{m.plan}</b> ({m.cycle}), active until {nice(m.until)}. {Math.ceil((new Date(m.until) - new Date()) / 86400000)} days left.</p>
            : <p>No active plan. <a className="dash-link" href="#membership">Choose a plan</a></p>}
          {payments.length > 0 && <div className="dash-list">{[...payments].reverse().map((p) => (
            <div className="fr" key={p.id}><span>{p.plan} · ₹{p.amount.toLocaleString('en-IN')}<br /><small>{p.at} · {p.via} · {p.id}</small></span></div>
          ))}</div>}
        </div>
        <div className="card2"><h3>Trial and session requests</h3>
          <div className="dash-list">
            {mine.map((l, i) => (
              <div className="fr" key={i}><span>{l.message || l.program}<br /><small>Requested {l.at}</small></span><button onClick={() => cancel(l)}>Cancel</button></div>
            ))}
            {!mine.length && <p>Nothing booked. <a className="dash-link" href="#schedule">See the timetable</a></p>}
          </div>
        </div>
      </div>
      <Tracker email={user.email} />
    </div></section>
  );
}
