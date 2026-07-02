import { useState, useMemo } from "react";
import { Search, Plus, Phone, Mail, Car, LayoutGrid, List as ListIcon } from "lucide-react";
import PageHeader from "./atoms/PageHeader";
import GroupStamp from "./atoms/GroupStamp";
import FilterChip from "./atoms/FilterChip";
import IconToggle from "./atoms/IconToggle";
import DeliveredCustomersView from "./DeliveredCustomersView";
import { vnd, findGroup, isDeliveredGroup } from "../constants";

export default function CustomersView({ customers, groups, onOpen, onNew }) {
  const [tab, setTab] = useState("list"); // "list" | "delivered"
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [layout, setLayout] = useState("card");

  const filtered = useMemo(() => {
    return customers.filter((c) => {
      const matchGroup = filter === "all" || c.group === filter;
      const q = query.trim().toLowerCase();
      const matchQuery = !q || c.name.toLowerCase().includes(q) || (c.phone || "").includes(q);
      return matchGroup && matchQuery;
    }).sort((a, b) => a.name.localeCompare(b.name, "vi"));
  }, [customers, query, filter]);

  const deliveredCount = customers.filter((c) => c.vehicle?.delivered).length;

  return (
    <div>
      <PageHeader title="Khách hàng" subtitle={tab === "list" ? `${customers.length} khách hàng trong sổ` : `${deliveredCount} khách đã giao xe`} action={
        tab === "list" ? (
          <button onClick={onNew} className="btn-primary" style={{ padding: "9px 16px", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 13.5, display: "flex", alignItems: "center", gap: 6 }}>
            <Plus size={15} /> Thêm khách hàng
          </button>
        ) : null
      } />

      <div style={{ display: "flex", gap: 6, marginBottom: 16 }}>
        <FilterChip label="Danh sách khách hàng" active={tab === "list"} onClick={() => setTab("list")} />
        <FilterChip label="Khách đã giao xe" active={tab === "delivered"} onClick={() => setTab("delivered")} />
      </div>

      {tab === "delivered" ? (
        <DeliveredCustomersView customers={customers} groups={groups} onOpen={onOpen} />
      ) : (
      <>
      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ position: "relative", flex: "1 1 220px" }}>
          <Search size={15} style={{ position: "absolute", left: 10, top: 10, color: "#9A9584" }} />
          <input placeholder="Tìm theo tên hoặc số điện thoại..." style={{ width: "100%", paddingLeft: 32 }} value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <FilterChip label="Tất cả" active={filter === "all"} onClick={() => setFilter("all")} />
          {groups.map((g) => (
            <FilterChip key={g.id} label={g.label} active={filter === g.id} onClick={() => setFilter(g.id)} />
          ))}
        </div>
        <div style={{ display: "flex", gap: 3, marginLeft: "auto" }}>
          <IconToggle active={layout === "card"} onClick={() => setLayout("card")}><LayoutGrid size={15} /></IconToggle>
          <IconToggle active={layout === "table"} onClick={() => setLayout("table")}><ListIcon size={15} /></IconToggle>
        </div>
      </div>

      {filtered.length === 0 && (
        <div className="card-raised" style={{ borderRadius: 12, padding: 30, textAlign: "center", color: "#9A9584", fontSize: 13.5 }}>
          Không tìm thấy khách hàng nào phù hợp.
        </div>
      )}

      {layout === "card" ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 12 }}>
          {filtered.map((c) => {
            const delivered = isDeliveredGroup(c, groups);
            const revenue = (c.orders || []).reduce((s, o) => s + (Number(o.amount) || 0), 0);
            const amount = delivered ? c.vehicle?.contractPrice : revenue;
            return (
              <div key={c.id} onClick={() => onOpen(c)} className="card-raised" style={{ borderRadius: 12, padding: 16, cursor: "pointer" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                  <div className="crm-display" style={{ fontWeight: 700, fontSize: 16 }}>{c.name}</div>
                  <GroupStamp group={findGroup(groups, c.group)} />
                </div>
                <div style={{ fontSize: 12.5, color: "#435066", display: "flex", flexDirection: "column", gap: 3, marginBottom: 10 }}>
                  {c.phone && <div style={{ display: "flex", gap: 6, alignItems: "center" }}><Phone size={11} /> {c.phone}</div>}
                  {delivered
                    ? <div style={{ display: "flex", gap: 6, alignItems: "center" }}><Car size={11} /> {c.vehicle?.vehicleType || "Chưa nhập loại xe"}</div>
                    : (c.email && <div style={{ display: "flex", gap: 6, alignItems: "center" }}><Mail size={11} /> {c.email}</div>)}
                </div>
                <div className="crm-mono" style={{ fontSize: 12.5, fontWeight: 600, color: "#3F6B4F", borderTop: "1px dashed #DDD9C8", paddingTop: 8 }}>
                  {amount ? vnd(amount) : "—"}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card-raised" style={{ borderRadius: 12, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
            <thead>
              <tr style={{ background: "#F6F4EA", textAlign: "left" }}>
                {["Tên", "Điện thoại", "Nhóm", "Giá trị", ""].map((h) => (
                  <th key={h} style={{ padding: "10px 14px", fontWeight: 700, fontSize: 12, color: "#435066", borderBottom: "1px solid #DDD9C8" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => {
                const delivered = isDeliveredGroup(c, groups);
                const revenue = (c.orders || []).reduce((s, o) => s + (Number(o.amount) || 0), 0);
                const amount = delivered ? c.vehicle?.contractPrice : revenue;
                return (
                  <tr key={c.id} onClick={() => onOpen(c)} style={{ cursor: "pointer", borderBottom: "1px solid #EDEBE0" }}>
                    <td style={{ padding: "10px 14px", fontWeight: 600 }}>{c.name}</td>
                    <td style={{ padding: "10px 14px", color: "#435066" }}>{c.phone || "—"}</td>
                    <td style={{ padding: "10px 14px" }}><GroupStamp group={findGroup(groups, c.group)} /></td>
                    <td className="crm-mono" style={{ padding: "10px 14px", fontWeight: 600, color: "#3F6B4F" }}>{amount ? vnd(amount) : "—"}</td>
                    <td style={{ padding: "10px 14px", color: "#9A9584" }}>→</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      </>
      )}
    </div>
  );
}
