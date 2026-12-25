import { useEffect, useRef, useState } from 'react';
import { animate } from 'framer-motion';

interface CountUpProps {
  to: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  className?: string;
}

export default function CountUp({ to, duration = 1.2, prefix = '', suffix = '', decimals = 0, className = '' }: CountUpProps) {
  const [display, setDisplay] = useState(0);
  const prevTo = useRef(0);

  useEffect(() => {
    const controls = animate(prevTo.current, to, {
      duration,
      ease: 'easeOut',
      onUpdate: (v) => setDisplay(v),
    });
    prevTo.current = to;
    return () => controls.stop();
  }, [to, duration]);

  const formatted = display.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return <span className={className}>{prefix}{formatted}{suffix}</span>;
}
