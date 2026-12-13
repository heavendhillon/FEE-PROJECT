import { useEffect } from 'react';

export default function Modal({ children, onClose }) {
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && onClose();
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  }, [onClose]);
  if (!children) return null;
  return (
    <div className="modal open" role="dialog" aria-modal="true" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="box"><button className="x" aria-label="Close" onClick={onClose}>×</button>{children}</div>
    </div>
  );
}
