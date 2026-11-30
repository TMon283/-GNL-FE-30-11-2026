// Định dạng giá kiểu Việt Nam: 135000 -> "135.000 ₫"
export function formatPrice(value) {
  const n = Number(value) || 0;
  const digits = String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${n < 0 ? '-' : ''}${digits} ₫`;
}

export const STATUS_LABELS = {
  active: 'Đang phát hành',
  inactive: 'Ngừng phát hành',
};

// Lấy thông báo lỗi: ưu tiên message của server
export function getErrorMessage(err, fallback = 'Đã có lỗi xảy ra, vui lòng thử lại') {
  return err?.response?.data?.message || err?.message || fallback;
}
