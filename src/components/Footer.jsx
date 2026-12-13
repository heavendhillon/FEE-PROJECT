import { useState } from 'react';
import { ls, checkEmail } from '../utils';

function Newsletter() {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const submit = (e) => {
    e.preventDefault();
    if (!checkEmail(email).ok) return setMsg('Enter a valid email.');
    ls('forgeNews', [...(ls('forgeNews') || []), email]);
    setEmail('');
    setMsg('Subscribed. Thank you!');
  };
  return (
    <form className="chips" style={{ margin: '28px 0' }} noValidate onSubmit={submit}>
      <input type="email" aria-label="Newsletter email" placeholder="Newsletter: your email" value={email} onChange={(e) => setEmail(e.target.value)} style={{ padding: 10, minWidth: 240 }} />
      <button className="btn btn-primary btn-small">Subscribe</button><span>{msg}</span>
    </form>
  );
}

export default function Footer({ setModal }) {
  const showLeads = () => {
    const leads = ls('forgeLeads') || [];
    setModal(<><h3>Saved enquiries</h3>{leads.length ? leads.map((l, i) => <p key={i}><b>{l.name}</b><br />{l.program} / {l.plan}<br /><small>{l.at}</small></p>) : <p>No enquiries yet.</p>}</>);
  };
  return (
    <footer>

      <div className="wrap">

        <div className="footer-grid">

          <div>

            <div className="logo">
              FOR<span>GE</span>
            </div>

            <p>
              A strength and conditioning gym in Ludhiana built around
              coaching, small groups, and programming that actually adapts to you.
            </p>

          </div>


          <div className="footer-col">

            <h4>Explore</h4>

            <ul>
              <li><a href="#programs">Programs</a></li>
              <li><a href="#trainers">Trainers</a></li>
              <li><a href="#membership">Membership</a></li>
              <li><a href="#why">Why Forge</a></li>
            </ul>

          </div>


          <div className="footer-col">

            <h4>Hours</h4>

            <ul>
              <li>Mon – Sat: 5 AM – 11 PM</li>
              <li>Sunday: 7 AM – 1 PM</li>
              <li>24/7 for Performance &amp; Elite</li>
            </ul>

          </div>


          <div className="footer-col">

            <h4>Visit</h4>

            <ul>
              <li>Model Town Extension</li>
              <li>Ludhiana, Punjab</li>
              <li>hello@forgeathletic.club</li>
            </ul>

          </div>

        </div>


        <Newsletter />
        <div className="footer-bottom">

          <span>
            © 2026 Forge Athletic Club. All rights reserved.
          </span>

          <div className="socials">
            <a href="https://instagram.com" target="_blank" rel="noopener">Instagram</a>
            <a href="https://youtube.com" target="_blank" rel="noopener">YouTube</a>
            <a href="https://wa.me/919876543210" target="_blank" rel="noopener">WhatsApp</a>
            <button className="btn btn-outline-dark btn-small" onClick={showLeads}>Saved enquiries (demo)</button>
          </div>

        </div>

      </div>

    </footer>
  );
}
