import React from 'react';

export default function GlassCard({ children, glow, delay = 0, hover = true, className = '' }) {
  const style = {
    animationDelay: `${delay}ms`,
    boxShadow: glow ? `0 6px 30px ${glow}33` : undefined,
  };

  return (
    <div
      className={`glass-card ${className} ${hover ? 'hoverable' : ''} fade-in-scale`}
      style={style}
    >
      {children}
    </div>
  );
}
