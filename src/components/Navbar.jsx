import { useEffect, useState } from 'react';
import { ls } from '../utils';

const LINKS = [['programs', 'Programs'], ['schedule', 'Schedule'], ['why', 'Why Forge'], ['trainers', 'Trainers'], ['membership', 'Membership'], ['tools', 'Tools'], ['faq', 'FAQ'], ['contact', 'Contact']];

export default function Navbar({ user, openAuth, logout }) {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(() => !!ls('forgeDark'));
  const [scroll, setScroll] = useState({ y: 0, current: '' });

  useEffect(() => { document.body.classList.toggle('dark', dark); ls('forgeDark', dark); }, [dark]);
  useEffect(() => {
    const onScroll = () => {
      let current = '';
      document.querySelectorAll('section[id]').forEach((s) => { if (s.offsetTop - 140 <= scrollY) current = s.id; });
      setScroll({ y: scrollY, current });
    };
    addEventListener('scroll', onScroll, { passive: true });
    return () => removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <header className={scroll.y > 40 ? 'nav sm' : 'nav'}>
        <div className="wrap nav-inner">
          <a href="#top" className="logo">FOR<span>GE</span></a>
          <input type="checkbox" id="nav-toggle" checked={open} onChange={() => setOpen(!open)} />
          <ul className="nav-links">
            {LINKS.map(([id, text]) => <li key={id}><a href={'#' + id} className={scroll.current === id ? 'on' : ''} onClick={() => setOpen(false)}>{text}</a></li>)}
            <li><button className="theme-btn" aria-label="Toggle dark mode" onClick={() => setDark(!dark)}>{dark ? '☀' : '☾'}</button></li>
            <li className="auth-li">
              {user ? (<><a className="uname" href="#dashboard" onClick={() => setOpen(false)}>My dashboard</a><button className="btn btn-outline-dark btn-small" onClick={logout}>Log out</button></>)
                : (<><button className="btn btn-outline-dark btn-small" onClick={() => openAuth('login')}>Login</button><button className="btn btn-primary btn-small" onClick={() => openAuth('signup')}>Sign up</button></>)}
            </li>
          </ul>
          <label htmlFor="nav-toggle" className="nav-burger" aria-label="Toggle menu"><span /><span /><span /></label>
        </div>
      </header>
      <div className="fab">
        <a href="https://wa.me/919876543210" target="_blank" rel="noopener" aria-label="WhatsApp">WA</a>
        <a className="call" href="tel:+919876543210">Call</a>
        <button id="totop" className={scroll.y > 600 ? 'show' : ''} aria-label="Back to top" onClick={() => scrollTo({ top: 0, behavior: 'smooth' })}>↑</button>
      </div>
    </>
  );
}
