export default function PageHeader({ title, subtitle, action }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 20, flexWrap: "wrap", gap: 10 }}>
      <div>
        <h2 className="crm-display" style={{ fontSize: 26, fontWeight: 700, margin: 0 }}>{title}</h2>
        {subtitle && <p style={{ margin: "4px 0 0", fontSize: 13.5, color: "#435066" }}>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
