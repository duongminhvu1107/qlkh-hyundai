import { useState } from "react";
import Modal from "./atoms/Modal";
import Field from "./atoms/Field";
import { todayStr } from "../constants";

export default function AppointmentForm({ customers, onClose, onSave }) {
  const [form, setForm] = useState({ customerId: customers[0]?.id || "", title: "", date: todayStr(), note: "" });
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSave = async () => {
    if (!form.customerId || saving) return;
    setSaving(true);
    try {
      await onSave(form);
    } catch (e) {
      alert(e.message || "Có lỗi xảy ra, vui lòng thử lại.");
      setSaving(false);
    }
  };

  return (
    <Modal title="Thêm lịch hẹn" onClose={onClose}>
      <Field label="Khách hàng">
        <select style={{ width: "100%" }} value={form.customerId} onChange={(e) => set("customerId", e.target.value)}>
          {customers.length === 0 && <option value="">Chưa có khách hàng</option>}
          {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </Field>
      <Field label="Tiêu đề">
        <input style={{ width: "100%" }} value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="VD: Gọi tư vấn lại" />
      </Field>
      <Field label="Ngày hẹn">
        <input type="date" style={{ width: "100%" }} value={form.date} onChange={(e) => set("date", e.target.value)} />
      </Field>
      <Field label="Ghi chú">
        <input style={{ width: "100%" }} value={form.note} onChange={(e) => set("note", e.target.value)} placeholder="Ghi chú thêm (tùy chọn)" />
      </Field>
      <button className="btn-primary" style={{ width: "100%", padding: "11px", border: "none", borderRadius: 9, cursor: saving ? "default" : "pointer" }}
        disabled={!form.customerId || saving} onClick={handleSave}>{saving ? "Đang lưu..." : "Lưu lịch hẹn"}</button>
    </Modal>
  );
}
