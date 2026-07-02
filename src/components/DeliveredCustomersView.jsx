import { Phone, Car, BadgeCheck, AlertTriangle, ShieldAlert } from "lucide-react";
import { fmtDate, daysUntil, INSURANCE_RENEWAL_WARNING_DAYS } from "../constants";

export default function DeliveredCustomersView({ customers, groups, onOpen }) {
  const delivered = customers.filter((c) => c.vehicle?.delivered).sort((a, b) => a.name.localeCompare(b.name, "vi"));
  const deliveredGroupLabel = groups.find((g) => g.isDeliveredTrigger)?.label || "Đã Cọc";

  return (
    <div>
      {delivered.length === 0 && (
        <div className="card-raised" style={{ borderRadius: 12, padding: 30, textAlign: "center", color: "#9A9584", fontSize: 13.5 }}>
          Chưa có khách hàng nào được đánh dấu "Đã giao xe". Vào hồ sơ khách hàng nhóm "{deliveredGroupLabel}" và bấm nút "Đã giao xe" để hiển thị tại đây.
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 12 }}>
        {delivered.map((c) => {
          const v = c.vehicle;
          const isUpdated = !!(v?.chassisNumber && v?.engineNumber && v?.plateNumber && v?.insuranceIssueDate);
          const renewalDays = v?.insuranceRenewalDate ? daysUntil(v.insuranceRenewalDate) : null;
          const renewalUrgent = renewalDays !== null && renewalDays <= INSURANCE_RENEWAL_WARNING_DAYS;
          return (
            <div key={c.id} onClick={() => onOpen(c)} className="card-raised" style={{ borderRadius: 12, padding: 16, cursor: "pointer" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                <div className="crm-display" style={{ fontWeight: 700, fontSize: 16 }}>{c.name}</div>
                <span className="stamp" style={{
                  borderColor: isUpdated ? "#3F6B4F" : "#9A9584",
                  color: isUpdated ? "#3F6B4F" : "#6B6656",
                  background: isUpdated ? "#E4EDE6" : "#EDEBE0",
                  fontSize: 10,
                }}>
                  {isUpdated ? <BadgeCheck size={11} /> : <AlertTriangle size={11} />}
                  {isUpdated ? "Đã cập nhật" : "Chưa cập nhật"}
                </span>
              </div>
              <div style={{ fontSize: 12.5, color: "#435066", display: "flex", flexDirection: "column", gap: 3, marginBottom: 10 }}>
                {c.phone && <div style={{ display: "flex", gap: 6, alignItems: "center" }}><Phone size={11} /> {c.phone}</div>}
                <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                  <Car size={11} /> {v?.vehicleType || "Chưa nhập loại xe"}{v?.vehicleColor ? ` · ${v.vehicleColor}` : ""}
                </div>
                {v?.plateNumber && <div style={{ color: "#9A9584" }}>Biển số: {v.plateNumber}</div>}
              </div>
              <div style={{
                display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, fontWeight: 600,
                color: renewalUrgent ? "#A63A2E" : "#435066", borderTop: "1px dashed #DDD9C8", paddingTop: 8,
              }}>
                {renewalUrgent && <ShieldAlert size={13} />}
                {v?.insuranceRenewalDate
                  ? <span>Hạn tái tục BH: <span className="crm-mono">{fmtDate(v.insuranceRenewalDate)}</span>{renewalUrgent ? ` (còn ${Math.max(renewalDays, 0)} ngày)` : ""}</span>
                  : "Chưa có hạn tái tục BH"}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
