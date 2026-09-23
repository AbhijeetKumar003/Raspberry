import { useEffect, useRef, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { formatCurrency } from '@/lib/format';

interface StatCardProps {
  label: string;
  value: number;
  tone?: 'default' | 'positive' | 'negative';
  hint?: string;
  delay?: number;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** Animates a currency value counting up from 0, respecting the user's reduced-motion preference. */
function useCountUp(target: number, durationMs = 900) {
  const [display, setDisplay] = useState(0);
  const frame = useRef<number | undefined>(undefined);

  useEffect(() => {
    // Reduced motion: skip the animation entirely. The hook returns `target` directly in that
    // case (see below), so no state update is needed here.
    if (prefersReducedMotion()) return;

    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - (1 - progress) * (1 - progress);
      setDisplay(target * eased);
      if (progress < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => {
      if (frame.current) cancelAnimationFrame(frame.current);
    };
  }, [target, durationMs]);

  return prefersReducedMotion() ? target : display;
}

export function StatCard({ label, value, tone = 'default', hint, delay = 0 }: StatCardProps) {
  const animated = useCountUp(value);
  return (
    <Card className={`stat-card stat-card-${tone}`} delay={delay}>
      <span className="stat-card-label">{label}</span>
      <span className="stat-card-value">{formatCurrency(animated)}</span>
      {hint ? <span className="stat-card-hint">{hint}</span> : null}
    </Card>
  );
}
