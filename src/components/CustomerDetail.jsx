import { useState } from "react";
import { Phone, Mail, MapPin, Calendar, Edit2, FileText, Trash2, ShoppingBag, StickyNote, Plus, BadgeCheck, HandCoins } from "lucide-react";
import Modal from "./atoms/Modal";
import GroupStamp from "./atoms/GroupStamp";
import MoneyInput from "./atoms/MoneyInput";
import { vnd, fmtDate, todayStr, findGroup, isDeliveredGroup, ORDER_STATUSES, ORDER_STATUS_KEYS } from "../constants";

export default function CustomerDetail({ customer, groups, onClose, onEdit, onDelete, onAddNote, onAddOrder, onUpdateOrderStatus, onCreateQuote, onMarkDeposited }) {
  const canMarkDeposited = !isDeliveredGroup(customer, groups);
  const [noteText, setNoteText] = useState("");
  const [order, setOrder] = useState({ desc: "", amount: "", date: todayStr(), status: "moi" });
  const [busy, setBusy] = useState(false);
  const totalRevenue = (customer.orders || []).reduce((s, o) => s + (Number(o.amount) || 0), 0);

  const withBusy = async (fn) => {
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      alert(e.message || "Có lỗi xảy ra, vui lòng thử lại.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={customer.name} onClose={onClose} wide>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
        <GroupStamp group={findGroup(groups, customer.group)} />
        <span style={{ fontSize: 12.5, color: "#435066", alignSelf: "center" }}>
          Khách hàng từ {fmtDate(customer.createdAt)}
        </span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 18, fontSize: 13.5 }}>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}><Phone size={14} color="#435066" /> {customer.phone || "—"}</div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}><Mail size={14} color="#435066" /> {customer.email || "—"}</div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", gridColumn: "1 / -1" }}><MapPin size={14} color="#435066" /> {customer.address || "—"}</div>
        {customer.dob && <div style={{ display: "flex", gap: 8, alignItems: "center" }}><Calendar size={14} color="#435066" /> Sinh {fmtDate(customer.dob)}</div>}
        {customer.idNumber && <div style={{ display: "flex", gap: 8, alignItems: "center" }}><BadgeCheck size={14} color="#435066" /> CCCD: {customer.idNumber}</div>}
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        <button onClick={() => onEdit(customer)} className="card-raised" style={{ flex: 1, padding: "8px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
          <Edit2 size={13} /> Sửa
        </button>
        {canMarkDeposited && (
          <button
            onClick={() => {
              const label = groups.find((g) => g.isDeliveredTrigger)?.label || "Đã Cọc";
              if (confirm(`Đánh dấu khách này đã đặt cọc và chuyển sang nhóm "${label}"?`)) withBusy(() => onMarkDeposited(customer));
            }}
            disabled={busy}
            className="card-raised" style={{ flex: 1, padding: "8px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600, color: "#3F6B4F", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}
          >
            <HandCoins size={13} /> Đã đặt cọc
          </button>
        )}
        <button onClick={() => onCreateQuote(customer)} className="btn-stamp" style={{ flex: 1, padding: "8px", borderRadius: 8, cursor: "pointer", fontSize: 13, border: "none", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
          <FileText size={13} /> Tạo báo giá
        </button>
        <button
          onClick={() => { if (confirm("Xóa khách hàng này?")) withBusy(async () => { await onDelete(customer.id); onClose(); }); }}
          style={{ padding: "8px 12px", borderRadius: 8, cursor: "pointer", fontSize: 13, background: "none", border: "1.5px solid #DDD9C8", color: "#A63A2E" }}
        >
          <Trash2 size={13} />
        </button>
      </div>

      {/* Orders */}
      <div style={{ marginBottom: 22 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8 }}>
          <h4 style={{ fontSize: 14, fontWeight: 700, margin: 0, display: "flex", gap: 6, alignItems: "center" }}><ShoppingBag size={15} /> Đơn hàng / Doanh thu</h4>
          <span className="crm-mono" style={{ fontSize: 13.5, fontWeight: 600, color: "#3F6B4F" }}>{vnd(totalRevenue)}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 10 }}>
          {(customer.orders || []).length === 0 && <div style={{ fontSize: 13, color: "#9A9584" }}>Chưa có đơn hàng nào.</div>}
          {(customer.orders || []).slice().reverse().map((o) => {
            const st = ORDER_STATUSES[o.status] || ORDER_STATUSES["moi"];
            return (
              <div key={o.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, fontSize: 13, borderBottom: "1px dashed #DDD9C8", paddingBottom: 5 }}>
                <span style={{ flex: 1 }}>{o.desc} <span style={{ color: "#9A9584" }}>· {fmtDate(o.date)}</span></span>
                <select
                  value={o.status || "moi"}
                  onChange={(e) => withBusy(() => onUpdateOrderStatus(customer.id, o.id, e.target.value))}
                  disabled={busy}
                  style={{ fontSize: 11.5, padding: "3px 6px", borderRadius: 6, color: st.color, background: st.bg, border: `1.5px solid ${st.color}` }}
                >
                  {ORDER_STATUS_KEYS.map((k) => <option key={k} value={k}>{ORDER_STATUSES[k].label}</option>)}
                </select>
                <span className="crm-mono" style={{ fontWeight: 600 }}>{vnd(o.amount)}</span>
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <input placeholder="Nội dung đơn hàng" style={{ flex: 2, minWidth: 140 }} value={order.desc} onChange={(e) => setOrder({ ...order, desc: e.target.value })} />
          <MoneyInput placeholder="Số tiền" style={{ flex: 1, minWidth: 100 }} value={order.amount} onChange={(v) => setOrder({ ...order, amount: v })} />
          <button
            onClick={() => {
              if (!order.desc.trim() || !order.amount || busy) return;
              withBusy(async () => { await onAddOrder(customer.id, order); setOrder({ desc: "", amount: "", date: todayStr(), status: "moi" }); });
            }}
            className="btn-primary" style={{ border: "none", borderRadius: 8, padding: "0 12px", cursor: "pointer" }}
          ><Plus size={16} /></button>
        </div>
      </div>

      {/* Notes */}
      <div>
        <h4 style={{ fontSize: 14, fontWeight: 700, margin: "0 0 8px", display: "flex", gap: 6, alignItems: "center" }}><StickyNote size={15} /> Lịch sử liên hệ / chăm sóc</h4>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 10, maxHeight: 180, overflowY: "auto" }} className="scrollbar-thin">
          {(customer.notes || []).length === 0 && <div style={{ fontSize: 13, color: "#9A9584" }}>Chưa có ghi chú nào.</div>}
          {(customer.notes || []).slice().reverse().map((n) => (
            <div key={n.id} style={{ fontSize: 13, background: "#F6F4EA", padding: "7px 10px", borderRadius: 7 }}>
              <div style={{ color: "#9A9584", fontSize: 11, marginBottom: 2 }}>{fmtDate(n.date)}</div>
              {n.text}
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          <input
            placeholder="Ghi lại nội dung trao đổi, chăm sóc..." style={{ flex: 1 }} value={noteText} onChange={(e) => setNoteText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && noteText.trim() && !busy) { withBusy(async () => { await onAddNote(customer.id, noteText); setNoteText(""); }); } }}
          />
          <button
            onClick={() => { if (noteText.trim() && !busy) withBusy(async () => { await onAddNote(customer.id, noteText); setNoteText(""); }); }}
            className="btn-primary" style={{ border: "none", borderRadius: 8, padding: "0 12px", cursor: "pointer" }}
          >
            <Plus size={16} />
          </button>
        </div>
      </div>
    </Modal>
  );
}
