import { useState } from 'react';

const QA = [
  ['Do I need experience to join?', 'No. Every class is scaled to your level and coaches start beginners with the basics.'],
  ['Is there a lock-in contract?', 'No. You can upgrade, downgrade or pause any month from your account.'],
  ['What should I bring to my free session?', 'Comfortable clothes, training shoes, a towel and a water bottle. Lockers and showers are provided.'],
  ['Can I pause my membership?', 'Yes. Pause for travel or injury and resume when you are ready.'],
];

export default function Faq() {
  const [open, setOpen] = useState(-1);
  return (
    <section className="section" id="faq"><div className="wrap" style={{ maxWidth: 780 }}>
      <div className="section-head"><span className="tag">FAQ</span><h2>Questions, answered</h2></div>
      <div className="faq">
        {QA.map(([q, a], i) => (
          <div key={q}>
            <button aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>{q}<span>{open === i ? '−' : '+'}</span></button>
            <div className="a" style={{ maxHeight: open === i ? 200 : 0 }}><p>{a}</p></div>
          </div>
        ))}
      </div>
    </div></section>
  );
}
