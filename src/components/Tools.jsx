import { useEffect, useState } from 'react';
import { FD } from '../data/data';
import { ls } from '../utils';

const ACTIVITY = [['1.2', 'Mostly sitting'], ['1.375', 'Light (1–3 days/week)'], ['1.55', 'Moderate (3–5 days/week)'], ['1.725', 'Heavy (6–7 days/week)']];
const SEX = [['m', 'Male'], ['f', 'Female']];
const BODY = { h: '', w: '', a: '', s: 'm', act: '1.55' };
const valid = ({ h, w, a }) => h > 100 && h < 250 && w > 25 && w < 300 && a > 10 && a < 100;
const bmrOf = ({ h, w, a, s }) => 10 * w + 6.25 * h - 5 * a + (s === 'm' ? 5 : -161);
const BAD = 'Please enter realistic values: height 100–250 cm, weight 25–300 kg, age 10–100.';

// Controlled input or select
function Field({ label, name, form, set, options }) {
  const props = { value: form[name], onChange: (e) => set({ ...form, [name]: e.target.value }) };
  return (
    <label>{label}
      {options ? <select {...props}>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select> : <input type="number" {...props} />}
    </label>
  );
}

const BodyFields = ({ form, set }) => (
  <>
    <Field label="Height (cm)" name="h" form={form} set={set} />
    <Field label="Weight (kg)" name="w" form={form} set={set} />
    <Field label="Age" name="a" form={form} set={set} />
    <Field label="Sex" name="s" form={form} set={set} options={SEX} />
    <Field label="Activity" name="act" form={form} set={set} options={ACTIVITY} />
  </>
);

function Bmi({ book }) {
  const [form, set] = useState(BODY);
  const [res, setRes] = useState(null);
  const submit = (e) => {
    e.preventDefault();
    if (!valid(form)) return setRes(BAD);
    const b = form.w / (form.h / 100) ** 2;
    const [type, program, tip] = b < 18.5 ? ['Underweight', 'Strength & Power', 'build size with a calorie surplus']
      : b < 25 ? ['Healthy range', 'Strength & Power or Boxing Fitness', 'keep building strength and fitness']
      : b < 30 ? ['Overweight', 'Conditioning + Boxing Fitness', 'combine cardio with strength work']
      : ['Obese range', 'Conditioning + Mobility & Recovery', 'start low-impact and progress gradually'];
    setRes(<><b>BMI {b.toFixed(1)}: {type}</b><br />Suggested: <b>{program}</b>, {tip}.<br /><button type="button" className="btn btn-outline-light btn-small" onClick={() => book(null, program)}>Book a trial</button><br /><small>General guide only, not medical advice.</small></>);
  };
  return (
    <div className="card2"><h3>BMI Calculator</h3>
      <form className="f" noValidate onSubmit={submit}><BodyFields form={form} set={set} /><button className="btn btn-primary">Calculate</button></form>
      {res && <div className="res">{res}</div>}
    </div>
  );
}

function Calories({ setTarget }) {
  const [form, set] = useState({ ...BODY, goal: '0' });
  const [res, setRes] = useState(null);
  const submit = (e) => {
    e.preventDefault();
    if (!valid(form)) return setRes(BAD);
    const bmr = bmrOf(form), tdee = bmr * form.act, g = +form.goal;
    const kcal = Math.max(Math.round(tdee + g), form.s === 'm' ? 1500 : 1200);
    const protein = Math.round(form.w * (g < 0 ? 2 : 1.8)), fat = Math.round((kcal * 0.25) / 9);
    const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
    setTarget(kcal);
    setRes(<><b>Daily target: {kcal} kcal</b><br />Maintenance: {Math.round(tdee)} kcal · BMR: {Math.round(bmr)} kcal<br />Protein <b>{protein} g</b> · Carbs <b>{carbs} g</b> · Fat <b>{fat} g</b><br /><small>General guide only, not medical advice.</small></>);
  };
  return (
    <div className="card2"><h3>Calorie &amp; Macro Calculator</h3>
      <form className="f" noValidate onSubmit={submit}>
        <BodyFields form={form} set={set} />
        <Field label="Goal" name="goal" form={form} set={set} options={[['-500', 'Lose fat (about 0.5 kg/week)'], ['0', 'Maintain weight'], ['300', 'Build muscle (lean gain)']]} />
        <button className="btn btn-primary">Calculate my calories</button>
      </form>
      {res && <div className="res">{res}</div>}
    </div>
  );
}

function Food({ target }) {
  const [q, setQ] = useState('');
  const [meal, setMeal] = useState(() => ls('forgeMeal') || []); // [foodIndex, quantity]
  useEffect(() => { ls('forgeMeal', meal); }, [meal]);

  const change = (i, d) => {
    const next = meal.some((m) => m[0] === i) ? meal.map((m) => (m[0] === i ? [i, m[1] + d] : m)) : [...meal, [i, 1]];
    setMeal(next.filter((m) => m[1] > 0));
  };
  const total = (col) => meal.reduce((sum, [i, n]) => sum + FD[i][col] * n, 0);
  const found = FD.map((f, i) => [f, i]).filter(([f]) => f[0].toLowerCase().includes(q.trim().toLowerCase())).slice(0, q ? 20 : 8);

  return (
    <div className="card2"><h3>Food Calorie Checker</h3>
      <div className="f"><label>Search a food<input value={q} placeholder="e.g. roti, paneer, banana" onChange={(e) => setQ(e.target.value)} /></label></div>
      <div style={{ maxHeight: 170, overflow: 'auto' }}>
        {found.map(([f, i]) => <div className="fr" key={i}><span>{f[0]}<br /><small>{f[1]} · {f[2]} kcal · {f[3]} g protein</small></span><button onClick={() => change(i, 1)}>+</button></div>)}
        {!found.length && <p>No match. Try another word.</p>}
      </div>
      <p><b>Your meal</b></p>
      {meal.map(([i, n]) => <div className="fr" key={i}><span>{FD[i][0]} × {n} = {FD[i][2] * n} kcal</span><span><button onClick={() => change(i, -1)}>−</button> <button onClick={() => change(i, 1)}>+</button></span></div>)}
      <div className="res">{meal.length ? <><b>{total(2)} kcal</b> · {total(3)} g protein{target > 0 && <><br />{Math.round((total(2) / target) * 100)}% of your {target} kcal target</>}</> : 'Nothing added yet.'}</div>
      <button className="btn btn-outline-light btn-small" onClick={() => setMeal([])}>Clear meal</button>
    </div>
  );
}

function Water() {
  const key = 'forgeWater' + new Date().toDateString().replace(/\s/g, '');
  const [form, set] = useState({ w: '', min: '45', weather: '250' });
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState('');
  const [glasses, setGlasses] = useState(0);
  const submit = (e) => {
    e.preventDefault();
    const w = +form.w, min = +form.min;
    if (!(w > 25 && w < 300 && min >= 0 && min <= 600)) { setPlan(null); return setError('Please enter a realistic weight and exercise time.'); }
    const ml = w * 35 + min * 12 + +form.weather, goal = Math.round(ml / 250), saved = ls(key);
    setError(''); setPlan({ ml, goal }); setGlasses(saved?.goal === goal ? saved.n : 0);
  };
  const drink = (i) => { const n = glasses === i + 1 ? i : i + 1; setGlasses(n); ls(key, { goal: plan.goal, n }); };
  return (
    <div className="card2"><h3>Daily Water Intake</h3>
      <form className="f" noValidate onSubmit={submit}>
        <Field label="Weight (kg)" name="w" form={form} set={set} />
        <Field label="Exercise today (minutes)" name="min" form={form} set={set} />
        <Field label="Weather" name="weather" form={form} set={set} options={[['0', 'Cool'], ['250', 'Warm'], ['500', 'Hot and humid']]} />
        <button className="btn btn-primary">Calculate water goal</button>
      </form>
      {error && <div className="res">{error}</div>}
      {plan && (
        <>
          <div className="res"><b>{(plan.ml / 1000).toFixed(1)} litres today</b> (about {plan.goal} glasses of 250 ml)</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {Array.from({ length: plan.goal }, (_, i) => <button key={i} aria-label={`Glass ${i + 1}`} className={i < glasses ? 'gl on' : 'gl'} onClick={() => drink(i)} />)}
          </div>
          <p>{glasses} of {plan.goal} glasses{glasses >= plan.goal && ' · Goal reached!'}</p>
        </>
      )}
    </div>
  );
}

export default function Tools({ book }) {
  const [target, setTarget] = useState(0);
  return (
    <section className="section section-alt" id="tools"><div className="wrap">
      <div className="section-head"><span className="tag">Free Tools</span><h2>Know your numbers</h2><p>Check your BMI, set your calories and macros, look up a meal and track your water.</p></div>
      <div className="g2"><Bmi book={book} /><Calories setTarget={setTarget} /><Food target={target} /><Water /></div>
    </div></section>
  );
}
