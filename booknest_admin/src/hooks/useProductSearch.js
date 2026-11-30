// Mục 4.3.4c – hook đã sửa từ src/ai/useProductSearch_ai.js
// Lỗi của bản AI: không huỷ/bỏ qua request cũ, nên response về SAU (dù là của từ khoá cũ)
// sẽ ghi đè kết quả mới. Bản sửa huỷ request cũ bằng AbortController và chỉ cho request
// mới nhất được cập nhật state. Ngoài ra lấy message của server khi lỗi và có hàm reload.
import { useCallback, useEffect, useState } from 'react';
import api from '../api/axiosClient.js';

export const PAGE_SIZE = 8;

export default function useProductSearch({ q = '', category = '', status = '', page = 1 }) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let ignore = false;

    const params = { page, limit: PAGE_SIZE };
    const keyword = q.trim();
    if (keyword) params.q = keyword;
    if (category) params.category = category;
    if (status) params.status = status;

    setLoading(true);
    setError(null);

    api
      .get('/products', { params, signal: controller.signal })
      .then((res) => {
        if (ignore) return;
        setData(Array.isArray(res.data?.data) ? res.data.data : []);
        setTotal(Number(res.data?.total) || 0);
        setLoading(false);
      })
      .catch((err) => {
        if (ignore || controller.signal.aborted) return; // request cũ: bỏ qua
        setData([]);
        setTotal(0);
        const serverMessage = err?.response?.data?.message;
        setError(
          serverMessage ||
            (!err?.response?.data || err.code === 'ERR_NETWORK'
              ? 'Không kết nối được tới máy chủ API (hãy chạy npm run api)'
              : err.message),
        );
        setLoading(false);
      });

    return () => {
      ignore = true;
      controller.abort();
    };
  }, [q, category, status, page, reloadKey]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  return { data, total, loading, error, reload };
}
