import { useState } from "react";
import { Plus, Check, Trash2 } from "lucide-react";
import PageHeader from "./atoms/PageHeader";
import AppointmentForm from "./AppointmentForm";
import { fmtDate } from "../constants";

function Section({ title, items, customers, onToggle, onDelete, muted }) {
  return (
    <div style={{ marginBottom: 22 }}>
      <h4 style={{ fontSize: 13.5, fontWeight: 700, color: "#435066", marginBottom: 8 }}>{title}</h4>
      {items.length === 0 && <div style={{ fontSize: 13, color: "#9A9584" }}>Không có lịch hẹn.</div>}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {items.map((a) => {
          const c = customers.find((c) => c.id === a.customerId);
          return (
            <div key={a.id} className="card-raised" style={{ borderRadius: 10, padding: "12px 16px", display: "flex", alignItems: "center", gap: 12, opacity: muted ? 0.6 : 1 }}>
              <button onClick={() => onToggle(a.id)} style={{
                width: 22, height: 22, borderRadius: 6, border: "1.5px solid " + (a.done ? "#3F6B4F" : "#DDD9C8"),
                background: a.done ? "#3F6B4F" : "transparent", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
              }}>{a.done && <Check size={14} color="white" />}</button>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 13.5, textDecoration: a.done ? "line-through" : "none" }}>{a.title || "Hẹn khách"}</div>
                <div style={{ fontSize: 12, color: "#9A9584" }}>{c ? c.name : "Khách đã xóa"}{a.note ? " · " + a.note : ""}</div>
              </div>
              <div className="crm-mono" style={{ fontSize: 12.5, fontWeight: 600, color: "#35587A" }}>{fmtDate(a.date)}</div>
              <button onClick={() => onDelete(a.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "#9A9584" }}><Trash2 size={14} /></button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function AppointmentsView({ appointments, customers, onAdd, onToggle, onDelete }) {
  const [showForm, setShowForm] = useState(false);
  const sorted = appointments.slice().sort((a, b) => new Date(a.date) - new Date(b.date));
  const upcoming = sorted.filter((a) => !a.done);
  const done = sorted.filter((a) => a.done);

  const safeAction = (fn) => async (...args) => {
    try {
      await fn(...args);
    } catch (e) {
      alert(e.message || "Có lỗi xảy ra, vui lòng thử lại.");
    }
  };

  return (
    <div>
      <PageHeader title="Lịch hẹn" subtitle="Theo dõi các cuộc hẹn và follow-up với khách hàng" action={
        <button onClick={() => setShowForm(true)} className="btn-primary" style={{ padding: "9px 16px", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 13.5, display: "flex", alignItems: "center", gap: 6 }}>
          <Plus size={15} /> Thêm lịch hẹn
        </button>
      } />

      <Section title="Sắp tới" items={upcoming} customers={customers} onToggle={safeAction(onToggle)} onDelete={safeAction(onDelete)} />
      {done.length > 0 && <Section title="Đã hoàn thành" items={done} customers={customers} onToggle={safeAction(onToggle)} onDelete={safeAction(onDelete)} muted />}

      {showForm && <AppointmentForm customers={customers} onClose={() => setShowForm(false)} onSave={async (a) => { await onAdd(a); setShowForm(false); }} />}
    </div>
  );
}
