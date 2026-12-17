'use client';

import { useEffect, useState } from 'react';

import usePrefersReducedMotion from '@/hooks/usePrefersReducedMotion';
import { formatCountdown } from '@/lib/avite';

interface AviteCountdownProps {
  startsAt: string;
  endsAt: string | null;
}

export default function AviteCountdown({
  startsAt,
  endsAt,
}: AviteCountdownProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    setNowMs(Date.now());
    const intervalMs = prefersReducedMotion ? 60000 : 1000;
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, intervalMs);

    return () => window.clearInterval(id);
  }, [prefersReducedMotion]);

  const reading = formatCountdown(
    startsAt,
    endsAt,
    nowMs,
    !prefersReducedMotion,
  );

  return (
    <div className="avite-detail-cell">
      <dt>{reading.label}</dt>
      <dd>
        <strong
          className={reading.isLive ? 'avite-countdown-value' : undefined}
        >
          {reading.text}
        </strong>
      </dd>
    </div>
  );
}
