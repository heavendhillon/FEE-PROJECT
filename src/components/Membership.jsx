import { useState } from 'react';

const PLANS = [
  ['Starter', 1999, 'Best for open-floor training', ['Full strength floor access', '2 group classes per week', 'Locker & shower access', 'Monthly progress check-in']],
  ['Performance', 3499, 'Best for consistent progress', ['Unlimited group classes', '24/7 facility access', 'Biweekly coach check-ins', 'Nutrition guidance included']],
  ['Elite', 5999, 'Best for dedicated athletes', ['Everything in Performance', 'Weekly 1:1 coaching session', 'Recovery room priority booking', 'Quarterly performance testing']],
];

export default function Membership({ join, user }) {
  const [yearly, setYearly] = useState(false);
  const active = user?.membership && new Date(user.membership.until) > new Date() ? user.membership.plan : null;
  return (
    <section className="section section-dark" id="membership"><div className="wrap">
      <div className="section-head"><span className="tag">Membership</span><h2>Plans that scale with you</h2><p>No lock-in contracts. Upgrade, downgrade, or pause any month from your account.</p></div>
      <div className="bill"><span>Monthly</span><button className="tg" aria-pressed={yearly} aria-label="Toggle yearly billing" onClick={() => setYearly(!yearly)} /><span>Yearly <b style={{ color: 'var(--gold)' }}>(2 months free)</b></span></div>
      <div className="plan-grid">
        {PLANS.map(([name, price, note, items], i) => (
          <div key={name} className={i === 1 ? 'plan-card featured' : 'plan-card'}>
            {i === 1 && <div className="badge">Most popular</div>}
            <div className="plan-name">{name}</div>
            <div className="plan-price">₹{Math.round(yearly ? (price * 10) / 12 : price).toLocaleString('en-IN')}<sub>{yearly ? '/mo, billed yearly' : '/mo'}</sub></div>
            <div className="plan-note">{note}</div>
            <ul>{items.map((x) => <li key={x}>{x}</li>)}</ul>
            <button className="btn btn-outline-dark btn-block" disabled={active === name} onClick={() => join(name, yearly ? price * 10 : price, yearly)}>{active === name ? 'Your current plan' : `Choose ${name}`}</button>
          </div>
        ))}
      </div>
    </div></section>
  );
}
