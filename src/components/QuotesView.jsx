import { useState, useEffect } from "react";
import { Plus, FileText, Printer, Trash2 } from "lucide-react";
import PageHeader from "./atoms/PageHeader";
import QuoteForm from "./QuoteForm";
import QuotePrint from "./QuotePrint";
import { vnd, fmtDate } from "../constants";

export default function QuotesView({ quotes, customers, onAdd, onDelete, prefillCustomerId, clearPrefill }) {
  const [showForm, setShowForm] = useState(!!prefillCustomerId);
  const [printing, setPrinting] = useState(null);

  useEffect(() => { if (prefillCustomerId) setShowForm(true); }, [prefillCustomerId]);

  const handleDelete = async (id) => {
    try {
      await onDelete(id);
    } catch (e) {
      alert(e.message || "Có lỗi xảy ra, vui lòng thử lại.");
    }
  };

  return (
    <div>
      <PageHeader title="Báo giá" subtitle="Tạo và xem lại báo giá cho khách hàng" action={
        <button onClick={() => setShowForm(true)} className="btn-primary" style={{ padding: "9px 16px", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 13.5, display: "flex", alignItems: "center", gap: 6 }}>
          <Plus size={15} /> Tạo báo giá
        </button>
      } />

      {quotes.length === 0 && (
        <div className="card-raised" style={{ borderRadius: 12, padding: 30, textAlign: "center", color: "#9A9584", fontSize: 13.5 }}>
          Chưa có báo giá nào. Nhấn "Tạo báo giá" để bắt đầu.
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {quotes.slice().reverse().map((q) => {
          const c = customers.find((c) => c.id === q.customerId);
          const total = q.items.reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.price) || 0), 0);
          return (
            <div key={q.id} className="card-raised" style={{ borderRadius: 10, padding: "12px 16px", display: "flex", alignItems: "center", gap: 12 }}>
              <FileText size={17} color="#A63A2E" />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 13.5 }}>{c ? c.name : "Khách đã xóa"}</div>
                <div style={{ fontSize: 12, color: "#9A9584" }}>{fmtDate(q.date)} · {q.items.length} mục</div>
              </div>
              <div className="crm-mono" style={{ fontWeight: 600, color: "#3F6B4F" }}>{vnd(total)}</div>
              <button onClick={() => setPrinting(q)} className="card-raised" style={{ border: "1.5px solid #DDD9C8", borderRadius: 7, padding: "6px 10px", cursor: "pointer", fontSize: 12.5, display: "flex", gap: 5, alignItems: "center" }}>
                <Printer size={13} /> Xem
              </button>
              <button onClick={() => handleDelete(q.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "#9A9584" }}><Trash2 size={14} /></button>
            </div>
          );
        })}
      </div>

      {showForm && (
        <QuoteForm
          customers={customers}
          prefillCustomerId={prefillCustomerId}
          onClose={() => { setShowForm(false); clearPrefill && clearPrefill(); }}
          onSave={async (q) => { const created = await onAdd(q); setShowForm(false); clearPrefill && clearPrefill(); setPrinting(created); }}
        />
      )}

      {printing && <QuotePrint quote={printing} customer={customers.find((c) => c.id === printing.customerId)} onClose={() => setPrinting(null)} />}
    </div>
  );
}
