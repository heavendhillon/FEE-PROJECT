import { useEffect, useRef, useState } from 'react';

// Add VITE_RAZORPAY_KEY_ID=rzp_test_xxx to a .env file to use real Razorpay test checkout
const KEY = import.meta.env.VITE_RAZORPAY_KEY_ID;
const BANKS = ['State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Punjab National Bank'];
const inr = (n) => '₹' + n.toLocaleString('en-IN');

const luhn = (num) => [...num].reverse().reduce((sum, d, i) => {
  const n = i % 2 ? d * 2 : +d;
  return sum + (n > 9 ? n - 9 : n);
}, 0) % 10 === 0;

const loadRazorpay = () => new Promise((ok, fail) => {
  if (window.Razorpay) return ok();
  const s = document.createElement('script');
  s.src = 'https://checkout.razorpay.com/v1/checkout.js';
  s.onload = ok;
  s.onerror = () => { s.remove(); fail(); };
  document.body.appendChild(s);
});

export default function Checkout({ user, order, onPaid }) {
  const [method, setMethod] = useState('card');
  const [step, setStep] = useState('form'); // form, busy, done
  const [f, setF] = useState({ card: '', name: user.name, exp: '', cvv: '', upi: '', bank: '' });
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []); // closing the popup cancels payment

  const input = (key, label, props = {}, format = (v) => v) => (
    <label>{label}
      <input value={f[key]} {...props} onChange={(e) => { setF({ ...f, [key]: format(e.target.value) }); setError(''); }} />
    </label>
  );
  const digits = (max) => (v) => v.replace(/\D/g, '').slice(0, max);

  const finish = (id, via) => {
    const r = { id, via, at: new Date().toLocaleDateString('en-IN') };
    setReceipt(r);
    setStep('done');
    onPaid(r);
  };

  const process = (via, fail) => {
    setStep('busy');
    timer.current = setTimeout(() => {
      if (fail) { setStep('form'); return setError('Your bank declined this card. No money was taken. Try another method.'); }
      finish('DEMO' + Date.now().toString().slice(-10), via);
    }, 1800);
  };

  const check = () => {
    if (method === 'upi') return /^[\w.-]{2,}@[a-z]{2,}$/i.test(f.upi) ? '' : 'Enter a UPI ID like name@okaxis.';
    if (method === 'bank') return f.bank ? '' : 'Choose your bank.';
    const num = f.card.replace(/\s/g, '');
    if (num.length < 13 || !luhn(num)) return 'Enter a valid card number.';
    if (f.name.trim().length < 2) return 'Enter the name on the card.';
    const [m, y] = f.exp.split('/').map(Number);
    if (!(m >= 1 && m <= 12 && f.exp.length === 5) || new Date(2000 + y, m) <= new Date()) return 'Enter a future expiry date (MM/YY).';
    return f.cvv.length >= 3 ? '' : 'Enter the 3 or 4 digit CVV.';
  };

  const pay = (e) => {
    e.preventDefault();
    const msg = check();
    if (msg) return setError(msg);
    if (method === 'card') return process('Card ending ' + f.card.slice(-4), f.card.endsWith('0002'));
    process(method === 'upi' ? 'UPI ' + f.upi : f.bank);
  };

  const razorpay = async () => {
    setError('');
    try { await loadRazorpay(); } catch { return setError('Could not load Razorpay. Check your connection.'); }
    const rz = new window.Razorpay({
      key: KEY, amount: order.amount * 100, currency: 'INR',
      name: 'Forge Athletic Club', description: `${order.plan} (${order.cycle})`,
      prefill: { name: user.name, email: user.email }, theme: { color: '#ff4530' },
      handler: (res) => finish(res.razorpay_payment_id, 'Razorpay'),
    });
    rz.on('payment.failed', (res) => setError(res.error.description));
    rz.open();
  };

  if (step === 'done') return (
    <div className="pay">
      <div className="pay-tick">✓</div>
      <h3>Payment successful</h3>
      <p>Your {order.plan} membership is active.</p>
      <dl>
        <dt>Amount paid</dt><dd>{inr(order.amount)}</dd>
        <dt>Paid by</dt><dd>{receipt.via}</dd>
        <dt>Payment ID</dt><dd>{receipt.id}</dd>
        <dt>Date</dt><dd>{receipt.at}</dd>
      </dl>
    </div>
  );

  return (
    <div className="pay">
      <h3>Checkout</h3>
      <dl>
        <dt>{order.plan} plan, {order.cycle}</dt><dd>{inr(order.amount)}</dd>
        <dt>Account</dt><dd>{user.email}</dd>
      </dl>
      {step === 'busy' ? <div className="pay-busy" role="status"><i />Processing payment…</div>
        : KEY ? <><button className="btn btn-primary btn-block" onClick={razorpay}>Pay {inr(order.amount)} with Razorpay</button><p className="pay-err" role="alert">{error}</p></>
        : <form className="f" noValidate onSubmit={pay}>
            <div className="chips">
              {[['card', 'Card'], ['upi', 'UPI'], ['bank', 'Net banking']].map(([id, text]) => (
                <button type="button" key={id} className={method === id ? 'on' : ''} onClick={() => { setMethod(id); setError(''); }}>{text}</button>
              ))}
            </div>
            {method === 'card' && <>
              {input('card', 'Card number', { inputMode: 'numeric', placeholder: '4111 1111 1111 1111' }, (v) => digits(16)(v).replace(/(.{4})(?=.)/g, '$1 '))}
              {input('name', 'Name on card')}
              <div className="pay-row">
                {input('exp', 'Expiry', { inputMode: 'numeric', placeholder: 'MM/YY' }, (v) => digits(4)(v).replace(/(\d{2})(?=\d)/, '$1/'))}
                {input('cvv', 'CVV', { inputMode: 'numeric', type: 'password' }, digits(4))}
              </div>
            </>}
            {method === 'upi' && input('upi', 'UPI ID', { placeholder: 'name@okaxis' })}
            {method === 'bank' && <label>Bank
              <select value={f.bank} onChange={(e) => { setF({ ...f, bank: e.target.value }); setError(''); }}>
                <option value="">Select your bank</option>{BANKS.map((b) => <option key={b}>{b}</option>)}
              </select>
            </label>}
          <p className="pay-err" role="alert">{error}</p>
          <button className="btn btn-primary btn-block">Pay {inr(order.amount)}</button>
        </form>}
    </div>
  );
}
