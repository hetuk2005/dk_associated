import { useEffect, useState } from 'react';

// Each caller supplies the explicit inputs that change its query.
export default function useAsyncList(load, dependencies = []) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    Promise.resolve().then(load).then((response) => {
      if (active) setData(response.data || []);
    }).catch((err) => {
      if (active) setError(err.message || 'Content could not be loaded.');
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [...dependencies, attempt]);
  return { data, setData, loading, error, retry: () => setAttempt((value) => value + 1) };
}
