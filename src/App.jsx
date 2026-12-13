import { useEffect, useState } from 'react';
import { ls } from './utils';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Programs from './components/Programs';
import Schedule from './components/Schedule';
import Why from './components/Why';
import Trainers from './components/Trainers';
import Membership from './components/Membership';
import Tools from './components/Tools';
import Testimonials from './components/Testimonials';
import Results from './components/Results';
import Blog from './components/Blog';
import Faq from './components/Faq';
import Contact from './components/Contact';
import Footer from './components/Footer';
import Modal from './components/Modal';
import AuthForm from './components/AuthForm';
import Dashboard from './components/Dashboard';
import Checkout from './components/Checkout';

const currentUser = () => {
  const email = ls('forgeSession');
  const u = email && (ls('forgeUsers') || {})[email];
  return u ? { email, ...u } : null;
};

export default function App() {
  const [user, setUser] = useState(currentUser);
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState('');
  const close = () => setModal(null);

  // `next` runs after login/signup, e.g. to continue to payment
  const openAuth = (mode, next) =>
    setModal(<AuthForm key={mode} mode={mode} switchTo={(m) => openAuth(m, next)} onDone={(msg) => { setUser(currentUser()); setToast(msg); next ? next() : close(); }} />);

  const join = (plan, amount, yearly) => {
    const u = currentUser();
    if (!u) return openAuth('signup', () => join(plan, amount, yearly));
    const order = { plan, amount, cycle: yearly ? 'yearly' : 'monthly' };
    const onPaid = (receipt) => {
      const users = ls('forgeUsers') || {};
      const until = new Date();
      until.setMonth(until.getMonth() + (yearly ? 12 : 1));
      const old = users[u.email] || {};
      const record = { ...order, ...receipt, until: until.toISOString() };
      users[u.email] = { ...old, membership: record, payments: [...(old.payments || (old.membership ? [old.membership] : [])), record] };
      ls('forgeUsers', users);
      setUser(currentUser());
    };
    setModal(<Checkout key={plan + order.cycle} user={u} order={order} onPaid={onPaid} />);
  };

  // Booking needs an account first
  const book = (plan, program, message) => {
    const u = currentUser();
    if (!u) return openAuth('signup');
    const leads = ls('forgeLeads') || [];
    ls('forgeLeads', [...leads, { name: u.name, email: u.email, program: program || 'Not sure yet', plan: plan || 'Not sure yet', message: message || '', at: new Date().toLocaleString() }]);
    setModal(<><h3>Request received</h3><p>Thanks, {u.name.split(' ')[0]}! We have your free trial request{program && <> for <b>{program}</b></>}. We will email you at <b>{u.email}</b> to confirm a time.</p></>);
  };

  const logout = () => { localStorage.removeItem('forgeSession'); setUser(null); setToast('You have been logged out.'); };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  // Fade sections in as they scroll into view
  useEffect(() => {
    const io = new IntersectionObserver((entries) => entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      target.classList.add('in');
      io.unobserve(target);
      setTimeout(() => target.classList.remove('rv', 'in'), 700);
    }), { threshold: 0.12 });
    document.querySelectorAll('.program-card,.trainer-card,.plan-card,.section-head,.card2,.tile').forEach((el) => { el.classList.add('rv'); io.observe(el); });
    return () => io.disconnect();
  }, []);

  return (
    <>
      <a className="skip" href="#programs">Skip to content</a>
      <div className="preloader" aria-hidden="true">
        <div className="preloader-mark">FOR<span>GE</span></div>
        <div className="preloader-bar-track"><div className="preloader-bar-fill" /></div>
        <div className="preloader-status">Loading</div>
      </div>
      <div className="site">
        <Navbar user={user} openAuth={openAuth} logout={logout} />
        <Hero book={book} />
        <Programs book={book} setModal={setModal} />
        <Schedule book={book} />
        <Why />
        <Trainers book={book} setModal={setModal} />
        <Membership join={join} user={user} />
        {user && <Dashboard key={user.email} user={user} />}
        <Tools book={book} />
        <Testimonials />
        <Results />
        <Blog />
        <Faq />
        <section className="cta-banner"><div className="wrap cta-inner">
          <h2>Your first session is on us. Come see the floor.</h2>
          <button className="btn btn-primary" onClick={() => book()}>Sign up for a Free Trial</button>
        </div></section>
        <Contact />
        <Footer setModal={setModal} />
      </div>
      <Modal onClose={close}>{modal}</Modal>
      {toast && <div className="toast" role="status">{toast}</div>}
    </>
  );
}
