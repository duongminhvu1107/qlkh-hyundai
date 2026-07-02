export default function StatCard({ icon, label, value, mono }) {
  return (
    <div className="card-raised" style={{ borderRadius: 12, padding: "16px 18px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 7, color: "#435066", marginBottom: 8 }}>
        {icon}<span style={{ fontSize: 12.5, fontWeight: 600 }}>{label}</span>
      </div>
      <div className={mono ? "crm-mono" : "crm-display"} style={{ fontSize: mono ? 20 : 24, fontWeight: 700, overflowWrap: "anywhere" }}>{value}</div>
    </div>
  );
}
