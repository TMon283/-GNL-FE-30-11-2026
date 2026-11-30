import { useEffect, useState } from 'react';
import api from '../api/axiosClient.js';

// Danh mục lấy từ GET /api/categories
export default function useCategories() {
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    api
      .get('/categories', { signal: controller.signal })
      .then((res) => setCategories(Array.isArray(res.data) ? res.data : []))
      .catch((err) => {
        if (controller.signal.aborted) return;
        setError(err?.response?.data?.message || err.message);
      });
    return () => controller.abort();
  }, []);

  return { categories, error };
}
