import { useEffect } from 'react';

// Lays out the children of a grid in even rows (2 + 2 instead of 3 + 1, 3 + 2 instead of 4 + 1).
// It works out how many columns fit at the current width and zoom level, then spreads the
// items over the fewest rows those columns allow.
export default function useBalancedColumns(ref, count, minWidth = 190, gap = 12) {
  useEffect(() => {
    const box = ref.current;
    if (!box || !count) return undefined;
    const update = () => {
      const fit = Math.max(1, Math.floor((box.clientWidth + gap) / (minWidth + gap)));
      // At most 3 across, and 4 items always make 2 + 2 (never 3 + 1).
      let columns = Math.min(fit, 3);
      if (count === 4) columns = Math.min(columns, 2);
      columns = Math.ceil(count / Math.ceil(count / columns));
      box.style.gridTemplateColumns = `repeat(${columns}, minmax(0, 1fr))`;
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(box);
    return () => observer.disconnect();
  // No dependency list: the grid may appear after the count is known (for example once the page
  // has finished loading), so the layout is checked after every render.
  });
}
