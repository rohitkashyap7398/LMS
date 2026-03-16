import { useEffect } from 'react';
import Icon from './Icon';

export default function Modal({ title, onClose, children, maxWidth = 480 }) {
  useEffect(() => {
    const esc = e => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth }}>
        <div className="modal-header">
          <h2 className="modal-title">{title}</h2>
          <button className="modal-close" onClick={onClose}>
            <Icon name="x" size={15} style={{ stroke:'var(--red)', fill:'none' }} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
