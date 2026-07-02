import { useState } from "react";
import { X } from "lucide-react";
import Modal from "./atoms/Modal";
import Field from "./atoms/Field";
import MoneyInput from "./atoms/MoneyInput";
import { uid, vnd, todayStr } from "../constants";

export default function QuoteForm({ customers, prefillCustomerId, onClose, onSave }) {
  const [customerId, setCustomerId] = useState(prefillCustomerId || customers[0]?.id || "");
  const [note, setNote] = useState("");
  const [items, setItems] = useState([{ id: uid(), desc: "", qty: 1, price: "" }]);
  const [saving, setSaving] = useState(false);

  const updateItem = (id, k, v) => setItems((its) => its.map((i) => (i.id === id ? { ...i, [k]: v } : i)));
  const addItem = () => setItems((its) => [...its, { id: uid(), desc: "", qty: 1, price: "" }]);
  const removeItem = (id) => setItems((its) => its.filter((i) => i.id !== id));
  const total = items.reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.price) || 0), 0);

  const handleSave = async () => {
    if (!customerId || items.every((i) => !i.desc.trim()) || saving) return;
    setSaving(true);
    try {
      await onSave({ customerId, date: todayStr(), items, note });
    } catch (e) {
      alert(e.message || "Có lỗi xảy ra, vui lòng thử lại.");
      setSaving(false);
    }
  };

  return (
    <Modal title="Tạo báo giá" onClose={onClose} wide>
      <Field label="Khách hàng">
        <select style={{ width: "100%" }} value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
          {customers.length === 0 && <option value="">Chưa có khách hàng</option>}
          {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </Field>

      <div style={{ marginBottom: 10 }}>
        <span style={{ display: "block", fontSize: 12.5, fontWeight: 600, color: "#435066", marginBottom: 6 }}>Danh sách sản phẩm / dịch vụ</span>
        {items.map((i) => (
          <div key={i.id} style={{ display: "flex", gap: 6, marginBottom: 6 }}>
            <input placeholder="Nội dung" style={{ flex: 3 }} value={i.desc} onChange={(e) => updateItem(i.id, "desc", e.target.value)} />
            <input placeholder="SL" type="number" style={{ flex: 1 }} value={i.qty} onChange={(e) => updateItem(i.id, "qty", e.target.value)} />
            <MoneyInput placeholder="Đơn giá" style={{ flex: 1.4 }} value={i.price} onChange={(v) => updateItem(i.id, "price", v)} />
            <button onClick={() => removeItem(i.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "#9A9584" }}><X size={16} /></button>
          </div>
        ))}
        <button onClick={addItem} style={{ background: "none", border: "none", color: "#1B2A41", fontWeight: 600, fontSize: 12.5, cursor: "pointer", padding: "4px 0" }}>+ Thêm dòng</button>
      </div>

      <Field label="Ghi chú">
        <input style={{ width: "100%" }} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Điều khoản, thời hạn báo giá..." />
      </Field>

      <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: 15, margin: "10px 0 16px" }}>
        <span>Tổng cộng</span><span className="crm-mono" style={{ color: "#3F6B4F" }}>{vnd(total)}</span>
      </div>

      <button className="btn-primary" style={{ width: "100%", padding: "11px", border: "none", borderRadius: 9, cursor: saving ? "default" : "pointer" }}
        disabled={!customerId || items.every((i) => !i.desc.trim()) || saving}
        onClick={handleSave}>
        {saving ? "Đang lưu..." : "Lưu báo giá"}
      </button>
    </Modal>
  );
}
