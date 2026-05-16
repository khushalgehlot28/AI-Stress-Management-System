import React, { useEffect, useState } from 'react';

export default function ProgressRing({ value = 0, size = 72, stroke = 8, color = '#7c3aed', label, sublabel }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const [offset, setOffset] = useState(circumference);

  useEffect(() => {
    const v = Math.max(0, Math.min(100, value));
    const to = circumference - (v / 100) * circumference;
    // animate
    let rafId;
    const start = performance.now();
    const dur = 1200;
    const from = circumference;
    function tick(now) {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      setOffset(from + (to - from) * eased);
      if (t < 1) rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, circumference]);

  return (
    <div style={{ width: size, height: size, display: 'inline-block' }} className="progress-ring">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <filter id="glow">
            <feGaussianBlur stdDeviation="4" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <g transform={`translate(${size/2}, ${size/2})`}>
          <circle r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={stroke} cx="0" cy="0" />
          <circle r={radius} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" cx="0" cy="0"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 0.4s linear' }}
            filter="url(#glow)"
          />
        </g>
      </svg>
      {label && <div style={{ textAlign: 'center', marginTop: 6 }}>
        <div className="text-sm font-semibold">{label}</div>
        {sublabel && <div className="text-xs text-muted">{sublabel}</div>}
      </div>}
    </div>
  );
}
