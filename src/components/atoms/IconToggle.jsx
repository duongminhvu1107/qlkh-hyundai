export default function IconToggle({ active, onClick, children }) {
  return (
    <button onClick={onClick} style={{
      width: 34, height: 34, display: "flex", alignItems: "center", justifyContent: "center",
      border: "1.5px solid " + (active ? "#1B2A41" : "#DDD9C8"), borderRadius: 8, cursor: "pointer",
      background: active ? "#1B2A41" : "#FDFCF7", color: active ? "#F6F4EA" : "#435066",
    }}>{children}</button>
  );
}
