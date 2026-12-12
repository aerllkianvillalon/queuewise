import { useEffect } from 'react';

// Shows the page name on the browser tab.
export default function useTitle(title) {
  useEffect(() => { document.title = `${title} | QueueWise`; }, [title]);
}
