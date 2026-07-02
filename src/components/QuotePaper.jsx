import { vnd, fmtDate } from "../constants";

export default function QuotePaper({ quote, customer, total, print }) {
  return (
    <div style={{ padding: print ? "40px 50px" : "26px 30px 34px", fontFamily: "'Inter', sans-serif", color: "#1B2A41" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: "2.5px solid #1B2A41", paddingBottom: 16, marginBottom: 20 }}>
        <div>
          <div className="crm-display" style={{ fontSize: 24, fontWeight: 900 }}>BÁO GIÁ</div>
          <div style={{ fontSize: 12.5, color: "#435066" }}>Ngày lập: {fmtDate(quote.date)}</div>
        </div>
        <span className="stamp" style={{ borderColor: "#A63A2E", color: "#A63A2E", background: "#F3E3E0", fontSize: 12 }}>Bản báo giá</span>
      </div>

      <div style={{ marginBottom: 20, fontSize: 13.5 }}>
        <div style={{ color: "#9A9584", fontSize: 11.5, fontWeight: 600, textTransform: "uppercase", marginBottom: 3 }}>Kính gửi</div>
        <div style={{ fontWeight: 700, fontSize: 15 }}>{customer ? customer.name : "—"}</div>
        {customer?.phone && <div style={{ color: "#435066" }}>{customer.phone}</div>}
        {customer?.address && <div style={{ color: "#435066" }}>{customer.address}</div>}
      </div>

      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, marginBottom: 16 }}>
        <thead>
          <tr style={{ borderBottom: "1.5px solid #1B2A41" }}>
            <th style={{ textAlign: "left", padding: "6px 4px" }}>Nội dung</th>
            <th style={{ textAlign: "right", padding: "6px 4px" }}>SL</th>
            <th style={{ textAlign: "right", padding: "6px 4px" }}>Đơn giá</th>
            <th style={{ textAlign: "right", padding: "6px 4px" }}>Thành tiền</th>
          </tr>
        </thead>
        <tbody>
          {quote.items.filter((i) => i.desc.trim()).map((i) => (
            <tr key={i.id} style={{ borderBottom: "1px dashed #DDD9C8" }}>
              <td style={{ padding: "7px 4px" }}>{i.desc}</td>
              <td className="crm-mono" style={{ textAlign: "right", padding: "7px 4px" }}>{i.qty}</td>
              <td className="crm-mono" style={{ textAlign: "right", padding: "7px 4px" }}>{vnd(i.price)}</td>
              <td className="crm-mono" style={{ textAlign: "right", padding: "7px 4px", fontWeight: 600 }}>{vnd((Number(i.qty) || 0) * (Number(i.price) || 0))}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 20 }}>
        <div style={{ minWidth: 200, display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: 16, borderTop: "2px solid #1B2A41", paddingTop: 8 }}>
          <span>Tổng cộng</span><span className="crm-mono">{vnd(total)}</span>
        </div>
      </div>

      {quote.note && (
        <div style={{ fontSize: 12.5, color: "#435066", background: "#F6F4EA", padding: "10px 14px", borderRadius: 8 }}>
          <strong>Ghi chú: </strong>{quote.note}
        </div>
      )}
    </div>
  );
}
