import { useEffect, useRef, useState } from 'react';

// Counts up to a number so changes feel smooth. Anything that is not a number is shown as it is.
export default function CountUp({ value, suffix = '' }) {
  const isNumber = typeof value === 'number';
  const [shown, setShown] = useState(isNumber ? 0 : value);
  const from = useRef(0);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!isNumber || reduced) {
      setShown(value);
      from.current = isNumber ? value : 0;
      return undefined;
    }
    const start = performance.now();
    const begin = from.current;
    let frame;
    function tick(now) {
      const progress = Math.min((now - start) / 450, 1);
      const eased = 1 - (1 - progress) ** 3;
      const current = Math.round(begin + (value - begin) * eased);
      setShown(current);
      from.current = current;
      if (progress < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, isNumber]);

  return <>{shown}{isNumber ? suffix : ''}</>;
}
