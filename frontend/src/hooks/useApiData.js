import { useState, useEffect } from 'react';
import api from '../services/api';

export function useApiData(endpoint) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await api.get(endpoint);
      setData(res.data.data || res.data);
    } catch {
      setError('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, [endpoint]);

  return { data, loading, error, refetch: fetch };
}
