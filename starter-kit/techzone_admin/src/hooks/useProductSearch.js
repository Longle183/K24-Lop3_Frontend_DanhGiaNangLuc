import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import api from '../api/axiosClient.js';

export default function useProductSearch({ q = '', category = '', status = '', page = 1, limit = 10 }) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);
  const queryKey = `${q}\0${category}\0${status}\0${page}\0${limit}`;
  const [loadedKey, setLoadedKey] = useState('');

  const refetch = useCallback(() => {
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get('/products', {
          params: { q, category, status, page, limit },
          signal: controller.signal,
        });
        if (!controller.signal.aborted) {
          setData(res.data?.data ?? []);
          setTotal(res.data?.total ?? 0);
          setLoadedKey(queryKey);
        }
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError' || err.code === 'ERR_CANCELED') {
          return;
        }
        if (!controller.signal.aborted) {
          setError(err.response?.data?.message || err.message || 'Lỗi tải dữ liệu');
          setLoadedKey('');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();
    return () => controller.abort();
  }, [q, category, status, page, limit, reloadTick, queryKey]);

  return { data, total, loading, error, refetch, isSynced: loadedKey === queryKey };
}
