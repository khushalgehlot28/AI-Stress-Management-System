import React, { useEffect, useRef, useState } from 'react';

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

export default function AnimatedCounter({ value = 0, duration = 1500, prefix = '', suffix = '', className = '' }) {
  const ref = useRef();
  const [display, setDisplay] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const start = performance.now();
          const from = 0;
          const to = Number(value);
          function raf(now) {
            const t = Math.min(1, (now - start) / duration);
            const eased = easeOutCubic(t);
            setDisplay(Math.round(from + (to - from) * eased));
            if (t < 1) requestAnimationFrame(raf);
          }
          requestAnimationFrame(raf);
        }
      });
    }, { threshold: 0.5 });

    obs.observe(el);
    return () => obs.disconnect();
  }, [value, duration]);

  return (
    <div ref={ref} className={`animated-counter ${className} number-count`}>{prefix}{display}{suffix}</div>
  );
}
