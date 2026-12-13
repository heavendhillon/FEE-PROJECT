export default function Chips({ options, value, onChange }) {
  return (
    <div className="chips">
      {options.map(([key, text]) => <button key={key} className={value === key ? 'on' : ''} onClick={() => onChange(key)}>{text}</button>)}
    </div>
  );
}
