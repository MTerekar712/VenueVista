import { useState, useEffect, useCallback } from 'react';
import { getVenues } from '../services/venueService';

export default function useVenues(params = {}) {
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [totalCount, setTotalCount] = useState(0);

  const serializedParams = JSON.stringify(params);

  const fetchVenues = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const parsed = JSON.parse(serializedParams);
      const cleanParams = {};
      Object.entries(parsed).forEach(([key, value]) => {
        if (value !== '' && value !== null && value !== undefined && value !== 'all') {
          cleanParams[key] = value;
        }
      });
      const data = await getVenues(cleanParams);
      if (data && data.data) {
        setVenues(data.data);
        setTotalCount(data.count || data.data.length);
      } else if (Array.isArray(data)) {
        setVenues(data);
        setTotalCount(data.length);
      } else {
        setVenues([]);
        setTotalCount(0);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to fetch venues');
      setVenues([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  }, [serializedParams]);

  useEffect(() => {
    fetchVenues();
  }, [fetchVenues]);

  return { venues, loading, error, totalCount, refetch: fetchVenues };
}
