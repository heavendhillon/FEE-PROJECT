import { useState } from 'react';
import { ls, sha, checkEmail, checkName, strength } from '../utils';

const users = () => ls('forgeUsers') || {};
const goodPw = (p) => p.length >= 8 && /[A-Za-z]/.test(p) && /\d/.test(p);
const newCode = () => String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, '0');

const TITLES = {
  login: ['Welcome back', 'Log in to your Forge account.'],
  signup: ['Create your account', 'Your first session is on us.'],
  forgot: ['Forgot password?', 'Enter your email and we will give you a reset code.'],
  code: ['Enter reset code', 'Type the 6-digit code.'],
  reset: ['Set a new password', 'Use 8+ characters with a letter and a number.'],
};

export default function AuthForm({ mode, switchTo, onDone }) {
  const [view, setView] = useState(mode);
  const [f, setF] = useState({ name: '', email: '', pw: '', pw2: '', code: '' });
  const [err, setErr] = useState({});
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [reset, setReset] = useState(null); // { code, expires, tries }
  const signup = view === 'signup';
  const login = view === 'login';

  const go = (next) => { setView(next); setErr({}); setShow(false); setF((v) => ({ ...v, pw: '', pw2: '', code: '' })); };
  const set = (key, value) => { setF((v) => ({ ...v, [key]: value })); setErr({}); };
  const finish = (email, message) => { ls('forgeSession', email); onDone(message); };

  const sendCode = () => {
    setReset({ code: newCode(), expires: Date.now() + 10 * 60 * 1000, tries: 0 });
    setF((v) => ({ ...v, code: '' }));
    setErr({});
  };

  const validate = async (email) => {
    const x = {};
    const all = users();
    if (login || signup || view === 'forgot') {
      const em = checkEmail(email);
      if (!em.ok) { x.email = em.msg; x.suggest = em.suggest; }
    }
    if (signup) {
      const nm = checkName(f.name);
      if (!nm.ok) x.name = nm.msg;
      if (all[email]) { x.email = 'An account with this email already exists.'; x.suggest = undefined; }
    }
    if (signup || view === 'reset') {
      if (!goodPw(f.pw)) x.pw = 'Use 8+ characters with a letter and a number.';
      if (f.pw !== f.pw2) x.pw2 = 'Passwords do not match.';
    }
    if (login && !f.pw) x.pw = 'Please enter your password.';
    if ((login || view === 'forgot') && !x.email && !all[email]) x.email = 'No account found with this email.';
    if (login && !x.email && !x.pw) {
      if (!all[email].hash) x.pw = 'No password is set for this account. Use Forgot password to create one.';
      else if (all[email].hash !== (await sha(f.pw))) x.pw = 'Incorrect password.';
    }
    if (view === 'code') {
      if (Date.now() > reset.expires || reset.tries >= 5) x.code = 'This code has expired. Request a new one.';
      else if (f.code !== reset.code) { x.code = 'That code is not correct.'; setReset({ ...reset, tries: reset.tries + 1 }); }
    }
    return x;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    const email = f.email.trim().toLowerCase();
    const x = await validate(email);
    setBusy(false);
    if (Object.values(x).some(Boolean)) return setErr(x);

    if (login) return finish(email, 'Logged in. Welcome back!');
    if (view === 'forgot') { sendCode(); return go('code'); }
    if (view === 'code') return go('reset');

    const all = users();
    const hash = await sha(f.pw);
    const record = signup ? { name: checkName(f.name).name, hash } : { ...all[email], hash };
    ls('forgeUsers', { ...all, [email]: record });
    if (!signup) setReset(null);
    finish(email, signup ? 'Account created. You are logged in.' : 'Password updated. You are logged in.');
  };

  const field = (key, label, props = {}, aside = null) => {
    const secret = key === 'pw' || key === 'pw2';
    return (
      <>
        <div className="label-row"><label htmlFor={key}>{label}</label>{aside}</div>
        <div className={secret ? 'pw' : undefined}>
          <input id={key} value={f[key]} className={err[key] ? 'bad' : ''} aria-invalid={!!err[key]}
            type={secret && !show ? 'password' : 'text'} {...props}
            onChange={(e) => set(key, key === 'code' ? e.target.value.replace(/\D/g, '').slice(0, 6) : e.target.value)} />
          {secret && <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? 'Hide' : 'Show'}</button>}
        </div>
        <div className="err" role="alert">
          {err[key]}
          {key === 'email' && err.suggest && <button type="button" className="sug" onClick={() => set('email', err.suggest)}>{err.suggest}?</button>}
        </div>
      </>
    );
  };

  const score = strength(f.pw);
  const [title, sub] = TITLES[view];
  const button = { login: 'Log in', signup: 'Create account', forgot: 'Send reset code', code: 'Verify code', reset: 'Save password' }[view];

  return (
    <div className="auth-box">
      <div className="auth-logo">FOR<span>GE</span></div>
      <h3>{title}</h3>
      <p className="sub">{sub}</p>

      {view === 'code' && (
        <div className="demo">Demo mode: no email is sent. Your code for <b>{f.email.trim()}</b> is <b>{reset.code}</b>. It expires in 10 minutes.</div>
      )}

      <form className="f" noValidate onSubmit={submit} key={view}>
        {signup && field('name', 'Full name', { autoComplete: 'name', autoFocus: true })}
        {(login || signup || view === 'forgot') && field('email', 'Email', { type: 'email', autoComplete: 'email', placeholder: 'you@example.com', autoFocus: !signup })}
        {view === 'code' && field('code', 'Reset code', { className: err.code ? 'code bad' : 'code', inputMode: 'numeric', autoComplete: 'one-time-code', autoFocus: true })}
        {(login || signup || view === 'reset') && field('pw', view === 'reset' ? 'New password' : 'Password',
          { autoComplete: login ? 'current-password' : 'new-password', autoFocus: view === 'reset' },
          login && <button type="button" className="link" onClick={() => go('forgot')}>Forgot password?</button>)}
        {(signup || view === 'reset') && (
          <>
            <div className="strength"><i style={{ width: score * 25 + '%', background: ['#d33', '#d33', '#e8b34a', '#6ab04c', '#2e9e5b'][score] }} /></div>
            {field('pw2', 'Confirm password', { autoComplete: 'new-password' })}
          </>
        )}
        <button className="btn btn-primary btn-block" disabled={busy}>{button}</button>
      </form>

      {view === 'code' && <p className="alt"><button type="button" className="link" onClick={sendCode}>Resend code</button></p>}
      <p className="alt">
        {login && <>New to Forge? <button type="button" className="link" onClick={() => switchTo('signup')}>Create an account</button></>}
        {signup && <>Already have an account? <button type="button" className="link" onClick={() => switchTo('login')}>Log in</button></>}
        {!login && !signup && <button type="button" className="link" onClick={() => go('login')}>Back to log in</button>}
      </p>
    </div>
  );
}
