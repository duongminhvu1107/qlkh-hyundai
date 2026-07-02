import { X } from "lucide-react";

export default function Modal({ title, onClose, children, wide }) {
  return (
    <div
      className="no-print"
      style={{ position: "fixed", inset: 0, background: "rgba(27,42,65,0.35)", zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}
      onClick={onClose}
    >
      <div
        className="card-raised scrollbar-thin"
        style={{ width: "100%", maxWidth: wide ? 640 : 460, maxHeight: "88vh", overflowY: "auto", borderRadius: 14, padding: 24 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <h3 className="crm-display" style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>{title}</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "#435066" }}>
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
