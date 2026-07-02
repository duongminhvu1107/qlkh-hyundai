// Tên hiển thị theo đơn vị/cấp quản trị đang đăng nhập. Hiện chỉ có 1 đại lý
// nên để cố định ở đây; khi mở rộng nhiều chi nhánh/cấp quản trị sau này,
// đổi chỗ này thành giá trị lấy theo profile của user đăng nhập.
export const ORG_NAME = "Hyundai Nha Trang";
export const APP_NAME = "QLKH";

// Nhóm khách hàng giờ do người dùng tự tạo (bảng customer_groups), không còn
// cố định trong code. `groups` luôn được truyền xuống từ useCrmData.
export const findGroup = (groups, groupId) => groups.find((g) => g.id === groupId) || null;
export const isDeliveredGroup = (customer, groups) => !!findGroup(groups, customer?.group)?.isDeliveredTrigger;

export const ORDER_STATUSES = {
  "moi": { label: "Mới tạo", color: "#B9791F", bg: "#F5E9D6" },
  "dang-xu-ly": { label: "Đang xử lý", color: "#35587A", bg: "#DEE7EE" },
  "hoan-thanh": { label: "Hoàn thành", color: "#3F6B4F", bg: "#E4EDE6" },
  "da-huy": { label: "Đã hủy", color: "#8A2F25", bg: "#F3E3E0" },
};
export const ORDER_STATUS_KEYS = Object.keys(ORDER_STATUSES);

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
export const vnd = (n) => (Number(n) || 0).toLocaleString("vi-VN") + " đ";
export const fmtDate = (d) => {
  if (!d) return "";
  const dt = new Date(d);
  if (isNaN(dt)) return d;
  return dt.toLocaleDateString("vi-VN");
};
export const todayStr = () => new Date().toISOString().slice(0, 10);
export const addDays = (dateStr, days) => {
  if (!dateStr) return "";
  const dt = new Date(dateStr);
  if (isNaN(dt)) return "";
  dt.setDate(dt.getDate() + days);
  return dt.toISOString().slice(0, 10);
};
export const daysUntil = (dateStr) => {
  if (!dateStr) return null;
  const dt = new Date(dateStr);
  if (isNaN(dt)) return null;
  return Math.round((dt - new Date(todayStr())) / 86400000);
};

export const INSURANCE_RENEWAL_WARNING_DAYS = 60;
