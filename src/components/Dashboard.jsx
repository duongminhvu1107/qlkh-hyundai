import { useState } from "react";
import { Users, CalendarClock, ShieldAlert, Plus, Bell, AlertTriangle, Calendar } from "lucide-react";
import PageHeader from "./atoms/PageHeader";
import StatCard from "./atoms/StatCard";
import GroupStamp from "./atoms/GroupStamp";
import { fmtDate, todayStr, daysUntil, INSURANCE_RENEWAL_WARNING_DAYS } from "../constants";

export default function Dashboard({ customers, appointments, groups, setView, openNewCustomer, onCreateGroup }) {
  const [notifStatus, setNotifStatus] = useState(
    typeof Notification !== "undefined" ? Notification.permission : "unsupported"
  );
  const [addingGroup, setAddingGroup] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");

  const today = todayStr();

  const pending = appointments.filter((a) => !a.done);
  const overdueOrTodayAppts = pending
    .filter((a) => a.date <= today)
    .map((a) => ({ id: a.id, date: a.date, title: a.title || "Hẹn khách", customerName: (customers.find((c) => c.id === a.customerId) || {}).name || "Khách đã xóa" }));
  const upcoming = pending
    .filter((a) => a.date > today)
    .slice()
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 5);

  const insuranceReminders = customers
    .filter((c) => c.vehicle?.insuranceRenewalDate)
    .map((c) => ({ id: c.vehicle.id, date: c.vehicle.insuranceRenewalDate, customerName: c.name, days: daysUntil(c.vehicle.insuranceRenewalDate) }))
    .filter((r) => r.days !== null && r.days <= INSURANCE_RENEWAL_WARNING_DAYS)
    .sort((a, b) => a.days - b.days);

  const counts = groups.map((g) => ({ group: g, count: customers.filter((c) => c.group === g.id).length }));

  const enableNotifications = async () => {
    if (typeof Notification === "undefined") return;
    const perm = await Notification.requestPermission();
    setNotifStatus(perm);
    if (perm === "granted") {
      const dueToday = pending.filter((a) => a.date === today);
      dueToday.forEach((a) => {
        const c = customers.find((cc) => cc.id === a.customerId);
        new Notification(a.title || "Lịch hẹn hôm nay", { body: c ? c.name : "Khách hàng" });
      });
    }
  };

  const handleCreateGroup = async () => {
    if (!newGroupName.trim()) return;
    try {
      await onCreateGroup(newGroupName.trim());
      setNewGroupName("");
      setAddingGroup(false);
    } catch (e) {
      alert(e.message || "Không tạo được nhóm mới.");
    }
  };

  return (
    <div>
      <PageHeader title="Tổng quan" subtitle="Bức tranh chung về sổ khách hàng của bạn" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, marginBottom: 16 }}>
        <StatCard icon={<Users size={18} />} label="Tổng khách hàng" value={customers.length} />
        <StatCard icon={<CalendarClock size={18} />} label="Lịch hẹn sắp tới" value={upcoming.length + overdueOrTodayAppts.length} />
        <StatCard icon={<ShieldAlert size={18} />} label="Sắp hết hạn bảo hiểm" value={insuranceReminders.length} />
      </div>

      <div className="card-raised" style={{ borderRadius: 14, padding: 20, marginBottom: 16 }}>
        <h4 style={{ margin: "0 0 14px", fontSize: 14.5, fontWeight: 700 }}>Phân loại khách hàng</h4>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 14 }}>
          {counts.map(({ group, count }) => (
            <div key={group.id} className="card-raised" style={{ borderRadius: 10, padding: "8px 14px", display: "flex", alignItems: "center", gap: 10, minWidth: 140 }}>
              <GroupStamp group={group} />
              <span className="crm-mono" style={{ fontWeight: 600, marginLeft: "auto" }}>{count}</span>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button onClick={openNewCustomer} className="btn-primary" style={{ padding: "9px 14px", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 13.5, display: "flex", alignItems: "center", gap: 6 }}>
            <Plus size={15} /> Thêm khách hàng
          </button>
          <button onClick={() => setAddingGroup((v) => !v)} className="card-raised" style={{ padding: "9px 14px", borderRadius: 8, cursor: "pointer", fontSize: 13.5, display: "flex", alignItems: "center", gap: 6 }}>
            <Plus size={15} /> Tạo nhóm mới
          </button>
        </div>
        {addingGroup && (
          <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
            <input
              autoFocus style={{ flex: 1 }} placeholder="VD: Khách chờ xe chuẩn bị ra mắt"
              value={newGroupName} onChange={(e) => setNewGroupName(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleCreateGroup(); }}
            />
            <button onClick={handleCreateGroup} className="btn-primary" style={{ border: "none", borderRadius: 8, padding: "0 14px", cursor: "pointer" }}>Thêm</button>
          </div>
        )}
      </div>

      {(overdueOrTodayAppts.length > 0 || insuranceReminders.length > 0) && (
        <div className="card-raised urgent-card" style={{ borderRadius: 14, padding: 20, marginBottom: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 8 }}>
            <h4 style={{ margin: 0, fontSize: 14.5, fontWeight: 700, display: "flex", gap: 7, alignItems: "center", color: "#A63A2E" }}>
              <AlertTriangle size={16} /> Hôm nay & quá hạn
            </h4>
            {notifStatus !== "granted" && notifStatus !== "unsupported" && (
              <button onClick={enableNotifications} className="card-raised" style={{ border: "1.5px solid #DDD9C8", borderRadius: 8, padding: "6px 12px", cursor: "pointer", fontSize: 12.5, display: "flex", gap: 6, alignItems: "center" }}>
                <Bell size={13} /> Bật thông báo nhắc lịch
              </button>
            )}
          </div>

          {insuranceReminders.length > 0 && (
            <div style={{ marginBottom: overdueOrTodayAppts.length > 0 ? 16 : 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 700, color: "#A63A2E", textTransform: "uppercase", marginBottom: 8 }}>
                <ShieldAlert size={13} /> Bảo hiểm sắp tái tục ({insuranceReminders.length})
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {insuranceReminders.map((item) => (
                  <div key={item.id} className="card-raised" style={{ borderRadius: 8, padding: "8px 12px", display: "flex", justifyContent: "space-between", alignItems: "center", borderLeft: "3px solid #A63A2E" }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13.5 }}>{item.customerName}</div>
                      <div style={{ fontSize: 11.5, color: "#9A9584" }}>{item.days < 0 ? `Quá hạn ${Math.abs(item.days)} ngày` : item.days === 0 ? "Hết hạn hôm nay" : `Còn ${item.days} ngày`}</div>
                    </div>
                    <div className="crm-mono" style={{ fontSize: 12.5, color: "#A63A2E", fontWeight: 700 }}>{fmtDate(item.date)}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {overdueOrTodayAppts.length > 0 && (
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 700, color: "#435066", textTransform: "uppercase", marginBottom: 8 }}>
                <Calendar size={13} /> Lịch hẹn ({overdueOrTodayAppts.length})
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {overdueOrTodayAppts.map((item) => (
                  <div key={item.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px dashed #DDD9C8", paddingBottom: 8 }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13.5 }}>{item.title}</div>
                      <div style={{ fontSize: 12, color: "#9A9584" }}>{item.customerName}</div>
                    </div>
                    <div className="crm-mono" style={{ fontSize: 12.5, color: "#A63A2E", fontWeight: 700 }}>{item.date === today ? "Hôm nay" : fmtDate(item.date)}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="card-raised" style={{ borderRadius: 14, padding: 20 }}>
        <h4 style={{ margin: "0 0 14px", fontSize: 14.5, fontWeight: 700 }}>Lịch hẹn gần nhất</h4>
        {upcoming.length === 0 && <div style={{ fontSize: 13, color: "#9A9584" }}>Không có lịch hẹn nào sắp tới.</div>}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {upcoming.map((a) => {
            const c = customers.find((c) => c.id === a.customerId);
            return (
              <div key={a.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px dashed #DDD9C8", paddingBottom: 8 }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13.5 }}>{a.title || "Hẹn khách"}</div>
                  <div style={{ fontSize: 12, color: "#9A9584" }}>{c ? c.name : "Khách đã xóa"}</div>
                </div>
                <div className="crm-mono" style={{ fontSize: 12.5, color: "#35587A", fontWeight: 600 }}>{fmtDate(a.date)}</div>
              </div>
            );
          })}
        </div>
        <button onClick={() => setView("appointments")} style={{ marginTop: 14, background: "none", border: "none", color: "#1B2A41", fontWeight: 600, fontSize: 13, cursor: "pointer", padding: 0 }}>Xem tất cả lịch hẹn →</button>
      </div>
    </div>
  );
}
