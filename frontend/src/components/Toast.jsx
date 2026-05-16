import React, { useEffect } from 'react';

export default function Toast({ id, type = 'info', message, onClose, duration = 4000 }) {
  useEffect(() => {
    const t = setTimeout(() => onClose && onClose(id), duration);
    return () => clearTimeout(t);
  }, [id, duration, onClose]);

  return (
    <div className={`toast ${type}`} role="status">
      <div style={{ flex: 1 }}>{message}</div>
      <div style={{ width: 80 }} className="progress"><i style={{ animationDuration: `${duration}ms` }} /></div>
    </div>
  );
}
