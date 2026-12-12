import { useEffect } from 'react';

// Lays out the children of a grid in even rows (2 + 2 instead of 3 + 1, 3 + 3 instead of 5 + 1).
// It works out how many columns fit at the current width and zoom level, then spreads the
// items over the fewest rows those columns allow.
export default function useBalancedColumns(ref, count, minWidth = 190, gap = 12) {
  useEffect(() => {
    const box = ref.current;
    if (!box || !count) return undefined;
    const update = () => {
      const fit = Math.max(1, Math.floor((box.clientWidth + gap) / (minWidth + gap)));
      const rows = Math.ceil(count / fit);
      const columns = Math.ceil(count / rows);
      box.style.gridTemplateColumns = `repeat(${columns}, minmax(0, 1fr))`;
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(box);
    return () => observer.disconnect();
  }, [ref, count, minWidth, gap]);
}
