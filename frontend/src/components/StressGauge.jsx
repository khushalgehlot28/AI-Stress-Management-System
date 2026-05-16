import React, { useEffect, useRef, useState } from 'react';

function valueToColor(v) {
  if (v < 40) return '#10b981';
  if (v < 70) return '#f59e0b';
  return '#ef4444';
}

export default function StressGauge({ value = 0, size = 180 }) {
  const [angle, setAngle] = useState(-90);
  const needleRef = useRef();

  useEffect(() => {
    const v = Math.max(0, Math.min(100, value));
    const target = -90 + (v / 100) * 180;
    let rafId;
    const start = performance.now();
    const dur = 1000;
    const from = -90;
    function tick(now) {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      setAngle(from + (target - from) * eased);
      if (t < 1) rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value]);

  const color = valueToColor(value);

  return (
    <div style={{ width: size, height: size / 2, position: 'relative' }}>
      <svg width={size} height={size / 2} viewBox={`0 0 ${size} ${size/2}`}>
        <defs>
          <linearGradient id="gaugeGrad" x1="0" x2="1">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="50%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#ef4444" />
          </linearGradient>
        </defs>
        <g transform={`translate(${size/2}, ${size/2})`}>
          <path d={`M ${-size/2 + 12} 0 A ${size/2 - 12} ${size/2 - 12} 0 0 1 ${size/2 - 12} 0`} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="12" />
          <path d={`M ${-size/2 + 12} 0 A ${size/2 - 12} ${size/2 - 12} 0 0 1 ${size/2 - 12} 0`} fill="none" stroke="url(#gaugeGrad)" strokeWidth="8" strokeLinecap="round" strokeDasharray="1 0" opacity="0.9" />
        </g>
      </svg>
      <div ref={needleRef} style={{ position: 'absolute', left: '50%', top: '50%', transformOrigin: '50% 60%', transform: `translate(-50%,-20%) rotate(${angle}deg)`, transition: 'transform 300ms ease-out' }}>
        <div style={{ width: 4, height: size/2 * 0.6, background: color, borderRadius: 4 }} />
      </div>
      <div style={{ position: 'absolute', right: 8, top: 8, fontSize: 14, fontWeight: 700 }}>{value}</div>
    </div>
  );
}
