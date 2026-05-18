import React, { useMemo } from 'react';

const COLORS = ['#7c3aed', '#38bdf8', '#a78bfa'];

function rand(min, max) {
  return Math.random() * (max - min) + min;
}

export default function ParticleField({ count = 20, className = '' }) {
  const particles = useMemo(() => {
    return Array.from({ length: count }).map(() => {
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      const size = Math.round(rand(2, 5));
      const left = `${rand(0, 100)}%`;
      const top = `${rand(60, 100)}%`;
      const duration = `${rand(8, 20)}s`;
      const delay = `${rand(0, 8)}s`;
      const angle = rand(-30, 30);
      return { color, size, left, top, duration, delay, angle };
    });
  }, [count]);

  return (
    <div className={`particle-field ${className}`} aria-hidden>
      {particles.map((p, i) => (
        <span
          key={i}
          className="particle"
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
            background: p.color,
            transform: `rotate(${p.angle}deg)`,
            animationDuration: p.duration,
            animationDelay: p.delay,
            // tie custom duration variable for particle-drift
            ['--particle-duration']: p.duration,
          }}
        />
      ))}
    </div>
  );
}
