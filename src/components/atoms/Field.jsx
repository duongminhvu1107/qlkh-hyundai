export default function Field({ label, children }) {
  return (
    <label style={{ display: "block", marginBottom: 14 }}>
      <span style={{ display: "block", fontSize: 12.5, fontWeight: 600, color: "#435066", marginBottom: 5 }}>{label}</span>
      {children}
    </label>
  );
}
