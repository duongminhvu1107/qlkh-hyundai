import { useState } from "react";
import { BadgeCheck, AlertTriangle, ShieldCheck, Car, Wallet, Truck } from "lucide-react";
import Modal from "./atoms/Modal";
import Field from "./atoms/Field";
import MoneyInput from "./atoms/MoneyInput";
import { vnd, fmtDate, addDays, todayStr } from "../constants";

const emptyForm = {
  vehicleType: "", vehicleColor: "", vehicleYear: "",
  chassisNumber: "", engineNumber: "", plateNumber: "",
  contractPrice: "",
  depositAmount: "", depositPaid: false, depositPaidDate: "",
  payment2: "", payment2Paid: false, payment2PaidDate: "",
  payment3: "", payment3Paid: false, payment3PaidDate: "",
  loanAmount: "", loanBank: "",
  delivered: false, deliveredDate: "",
  promotions: "",
  insuranceIssueDate: "", insuranceType: "", insuranceHotline: "", insuranceRenewalDate: "",
};

// Không vay ngân hàng: Đợt 1 (cột payment_2) = 80% giá chốt hợp đồng; Đợt 2
// (cột payment_3) = phần còn lại = giá chốt hợp đồng - đặt cọc - đợt 1, để
// Đặt cọc + Đợt 1 + Đợt 2 luôn cộng đúng bằng Giá chốt hợp đồng.
// Có vay ngân hàng: chỉ còn 1 khoản "Thanh toán đối ứng" (dùng lại cột
// payment_2) = giá chốt hợp đồng - đặt cọc - số tiền vay; không còn đợt 2.
function computePayments(contractPrice, depositAmount, loanAmount) {
  if (contractPrice === "" || contractPrice === null || contractPrice === undefined) return { payment2: "", payment3: "" };
  const total = Number(contractPrice) || 0;
  const deposit = Number(depositAmount) || 0;
  const hasLoan = Number(loanAmount) > 0;
  if (hasLoan) {
    return { payment2: total - deposit - (Number(loanAmount) || 0), payment3: null };
  }
  const payment2 = Math.round(total * 0.8);
  return { payment2, payment3: total - deposit - payment2 };
}

function PaymentRow({ label, amount, onAmountChange, readOnlyAmount, paid, paidDate, onPaidChange, onDateChange }) {
  return (
    <div className="card-raised" style={{ borderRadius: 8, padding: 10, marginBottom: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 8, flexWrap: "wrap" }}>
        <span style={{ fontSize: 12.5, fontWeight: 700, color: "#435066" }}>{label}</span>
        <label style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, cursor: "pointer", color: paid ? "#3F6B4F" : "#9A9584", fontWeight: 600 }}>
          <input type="checkbox" checked={paid} onChange={(e) => onPaidChange(e.target.checked)} />
          Đã thanh toán
        </label>
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <MoneyInput
          readOnly={readOnlyAmount} style={{ flex: "1 1 140px" }}
          value={amount ?? ""} onChange={(v) => onAmountChange?.(v)} placeholder="Số tiền"
        />
        {paid && (
          <input type="date" style={{ flex: "1 1 140px" }} value={paidDate || ""} onChange={(e) => onDateChange(e.target.value)} />
        )}
      </div>
    </div>
  );
}

export default function VehicleDetailModal({ customer, onClose, onSave }) {
  const [form, setForm] = useState({ ...emptyForm, ...(customer.vehicle || {}) });
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const isUpdated = !!(form.chassisNumber && form.engineNumber && form.plateNumber && form.insuranceIssueDate);
  const hasLoan = !!(form.loanAmount && Number(form.loanAmount) > 0);
  const previewRenewal = form.insuranceIssueDate ? (form.insuranceRenewalDate || addDays(form.insuranceIssueDate, 365)) : "";
  const { payment2, payment3 } = computePayments(form.contractPrice, form.depositAmount, form.loanAmount);

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await onSave({ ...form, payment2, payment3 });
      onClose();
    } catch (e) {
      alert(e.message || "Có lỗi xảy ra, vui lòng thử lại.");
      setSaving(false);
    }
  };

  const handleMarkDelivered = async () => {
    if (saving || !confirm("Xác nhận khách đã nhận xe? Khách sẽ chuyển sang tab \"Khách đã giao xe\".")) return;
    setSaving(true);
    try {
      await onSave({ ...form, payment2, payment3, delivered: true, deliveredDate: todayStr() });
      onClose();
    } catch (e) {
      alert(e.message || "Có lỗi xảy ra, vui lòng thử lại.");
      setSaving(false);
    }
  };

  return (
    <Modal title="" onClose={onClose} wide>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: "2px solid #1B2A41", paddingBottom: 14, marginBottom: 18 }}>
        <div>
          <div className="crm-display" style={{ fontSize: 20, fontWeight: 800, textTransform: "uppercase" }}>{customer.name}</div>
          <div style={{ fontSize: 12.5, color: "#435066", marginTop: 3 }}>
            {customer.phone || "—"} · {form.vehicleType || "Chưa có loại xe"} · {form.vehicleColor || "—"}
          </div>
        </div>
        <span className="stamp" style={{
          borderColor: isUpdated ? "#3F6B4F" : "#9A9584",
          color: isUpdated ? "#3F6B4F" : "#6B6656",
          background: isUpdated ? "#E4EDE6" : "#EDEBE0",
        }}>
          {isUpdated ? <BadgeCheck size={12} /> : <AlertTriangle size={12} />}
          {isUpdated ? "Đã cập nhật" : "Chưa cập nhật"}
        </span>
      </div>

      {/* Bảo hiểm */}
      <div style={{ border: "1.5px dashed #C7C2AE", borderRadius: 10, padding: 14, marginBottom: 18, background: "#F6F4EA" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, fontWeight: 700, color: "#B9791F", marginBottom: 10, textTransform: "uppercase" }}>
          <ShieldCheck size={14} /> Bảo hiểm
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <Field label="Ngày cấp bảo hiểm">
            <input type="date" style={{ width: "100%" }} value={form.insuranceIssueDate || ""} onChange={(e) => set("insuranceIssueDate", e.target.value)} />
          </Field>
          <Field label="Hạn tái tục (dự kiến)">
            <input readOnly style={{ width: "100%", background: "#EDEBE0", color: "#435066" }} value={previewRenewal ? fmtDate(previewRenewal) : "—"} />
          </Field>
          <Field label="Loại bảo hiểm">
            <input style={{ width: "100%" }} value={form.insuranceType || ""} onChange={(e) => set("insuranceType", e.target.value)} placeholder="VD: PVI, Bảo Long..." />
          </Field>
          <Field label="Hotline bảo hiểm">
            <input style={{ width: "100%" }} value={form.insuranceHotline || ""} onChange={(e) => set("insuranceHotline", e.target.value)} placeholder="Số hotline hãng bảo hiểm" />
          </Field>
        </div>
      </div>

      {/* Thông tin cơ bản */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
        <Field label="Điện thoại">
          <input readOnly style={{ width: "100%", background: "#F6F4EA" }} value={customer.phone || "—"} />
        </Field>
        <Field label="Ngày sinh">
          <input readOnly style={{ width: "100%", background: "#F6F4EA" }} value={customer.dob ? fmtDate(customer.dob) : "—"} />
        </Field>
        <Field label="Vay ngân hàng">
          {hasLoan ? (
            <input
              style={{ width: "100%", borderColor: "#35587A", color: "#35587A", background: "#DEE7EE", fontWeight: 600 }}
              value={form.loanBank || ""} onChange={(e) => set("loanBank", e.target.value)} placeholder="Tên ngân hàng"
            />
          ) : (
            <span className="stamp" style={{ borderColor: "#9A9584", color: "#6B6656", background: "#EDEBE0" }}>Không vay</span>
          )}
        </Field>
      </div>
      <Field label="Địa chỉ">
        <input readOnly style={{ width: "100%", background: "#F6F4EA" }} value={customer.address || "—"} />
      </Field>

      {/* Thông tin xe */}
      <div style={{ border: "1.5px solid #DDD9C8", borderRadius: 10, padding: 14, marginBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, fontWeight: 700, color: "#35587A", marginBottom: 10, textTransform: "uppercase" }}>
          <Car size={14} /> Thông tin xe
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
          <Field label="Loại xe">
            <input style={{ width: "100%" }} value={form.vehicleType || ""} onChange={(e) => set("vehicleType", e.target.value)} />
          </Field>
          <Field label="Màu xe">
            <input style={{ width: "100%" }} value={form.vehicleColor || ""} onChange={(e) => set("vehicleColor", e.target.value)} />
          </Field>
          <Field label="Năm SX">
            <input style={{ width: "100%" }} value={form.vehicleYear || ""} onChange={(e) => set("vehicleYear", e.target.value)} />
          </Field>
          <Field label="Số khung">
            <input style={{ width: "100%" }} value={form.chassisNumber || ""} onChange={(e) => set("chassisNumber", e.target.value)} />
          </Field>
          <Field label="Số máy">
            <input style={{ width: "100%" }} value={form.engineNumber || ""} onChange={(e) => set("engineNumber", e.target.value)} />
          </Field>
          <Field label="Biển số">
            <input style={{ width: "100%" }} value={form.plateNumber || ""} onChange={(e) => set("plateNumber", e.target.value)} />
          </Field>
        </div>
      </div>

      {/* Trình tự thanh toán */}
      <div style={{ border: "1.5px solid #DDD9C8", borderRadius: 10, padding: 14, marginBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, fontWeight: 700, color: "#3F6B4F", marginBottom: 10, textTransform: "uppercase" }}>
          <Wallet size={14} /> Trình tự thanh toán
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
          <Field label="Giá chốt hợp đồng">
            <MoneyInput style={{ width: "100%" }} value={form.contractPrice ?? ""} onChange={(v) => set("contractPrice", v)} />
          </Field>
          <Field label="Số tiền vay">
            <MoneyInput style={{ width: "100%" }} value={form.loanAmount ?? ""} onChange={(v) => set("loanAmount", v)} />
          </Field>
        </div>

        <PaymentRow
          label="Đặt cọc"
          amount={form.depositAmount} onAmountChange={(v) => set("depositAmount", v)}
          paid={form.depositPaid} onPaidChange={(v) => set("depositPaid", v)}
          paidDate={form.depositPaidDate} onDateChange={(v) => set("depositPaidDate", v)}
        />
        <PaymentRow
          label={hasLoan ? "Thanh toán đối ứng" : "Thanh toán đợt 1 (80%)"}
          amount={payment2} readOnlyAmount
          paid={form.payment2Paid} onPaidChange={(v) => set("payment2Paid", v)}
          paidDate={form.payment2PaidDate} onDateChange={(v) => set("payment2PaidDate", v)}
        />
        {!hasLoan && (
          <PaymentRow
            label="Thanh toán đợt 2 (20%)"
            amount={payment3} readOnlyAmount
            paid={form.payment3Paid} onPaidChange={(v) => set("payment3Paid", v)}
            paidDate={form.payment3PaidDate} onDateChange={(v) => set("payment3PaidDate", v)}
          />
        )}

        {Number(form.contractPrice) > 0 && (
          <div style={{ fontSize: 12.5, color: "#435066", marginTop: 4 }}>
            Tổng giá trị hợp đồng: <strong className="crm-mono">{vnd(form.contractPrice)}</strong>
          </div>
        )}
      </div>

      <Field label="Khuyến mãi phụ kiện">
        <input style={{ width: "100%" }} value={form.promotions || ""} onChange={(e) => set("promotions", e.target.value)} />
      </Field>

      <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
        <button
          className="btn-primary"
          style={{ flex: 2, padding: "11px", border: "none", borderRadius: 9, cursor: saving ? "default" : "pointer" }}
          disabled={saving}
          onClick={handleSave}
        >
          {saving ? "Đang lưu..." : "Lưu thông tin"}
        </button>
        {form.delivered ? (
          <div className="card-raised" style={{ flex: 1, borderRadius: 9, padding: "0 10px", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, color: "#3F6B4F", background: "#E4EDE6", borderColor: "#3F6B4F", fontSize: 12.5, fontWeight: 600, textAlign: "center" }}>
            <Truck size={14} /> Đã giao xe
          </div>
        ) : (
          <button
            onClick={handleMarkDelivered}
            disabled={saving}
            className="btn-stamp"
            style={{ flex: 1, padding: "11px", border: "none", borderRadius: 9, cursor: saving ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, fontSize: 13 }}
          >
            <Truck size={14} /> Đã giao xe
          </button>
        )}
      </div>
    </Modal>
  );
}
