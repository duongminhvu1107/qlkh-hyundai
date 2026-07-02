export default function FilterChip({ label, active, onClick }) {
  return (
    <button onClick={onClick} style={{
      padding: "6px 13px", borderRadius: 999, fontSize: 12.5, fontWeight: 600, cursor: "pointer",
      border: `1.5px solid ${active ? "#1B2A41" : "#DDD9C8"}`,
      background: active ? "#1B2A41" : "#FDFCF7",
      color: active ? "#F6F4EA" : "#435066",
    }}>{label}</button>
  );
}
