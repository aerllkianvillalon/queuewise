import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from './api.js';

// Loads data from the API. Pass refreshMs to reload automatically (no WebSockets).
export default function useLoad(path, refreshMs) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const latest = useRef(0);

  const reload = useCallback(async () => {
    if (!path) return;
    const requestNumber = ++latest.current;
    try {
      const result = await api(path);
      if (requestNumber !== latest.current) return; // ignore old replies
      setData(result);
      setError('');
    } catch (err) {
      if (requestNumber === latest.current) setError(err.message);
    }
  }, [path]);

  useEffect(() => {
    setData(null);
    setError('');
    reload();
    const timer = refreshMs ? setInterval(reload, refreshMs) : null;
    return () => {
      latest.current += 1;
      clearInterval(timer);
    };
  }, [reload, refreshMs]);

  return { data, error, reload };
}
