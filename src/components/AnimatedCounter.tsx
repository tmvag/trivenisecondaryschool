import { useEffect, useRef, useState } from 'react';

interface AnimatedCounterProps {
  value: number | string;
  durationMs?: number;
  className?: string;
}

export function AnimatedCounter({ value, durationMs = 700, className = '' }: AnimatedCounterProps) {
  const numeric = typeof value === 'number' ? value : /^\d+$/.test(value.trim()) ? Number(value.trim()) : null;
  const [display, setDisplay] = useState(0);
  const startedRef = useRef(false);
  const elRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (numeric === null) return;
    const node = elRef.current;
    if (!node) return;

    const animate = () => {
      if (startedRef.current) return;
      startedRef.current = true;
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min((now - start) / durationMs, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplay(Math.round(eased * numeric));
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          animate();
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [numeric, durationMs]);

  useEffect(() => {
    if (numeric !== null && startedRef.current) {
      setDisplay(numeric);
    }
  }, [numeric]);

  return (
    <span ref={elRef} className={`tabular-nums ${className}`}>
      {numeric !== null ? display.toLocaleString() : value}
    </span>
  );
}
