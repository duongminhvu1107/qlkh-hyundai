import { useState } from "react";
import { Plus } from "lucide-react";
import Modal from "./atoms/Modal";
import Field from "./atoms/Field";

export default function CustomerForm({ initial, groups, onCreateGroup, onSave, onClose }) {
  const [form, setForm] = useState(
    initial || { name: "", phone: "", email: "", address: "", group: groups[0]?.id || "", dob: "", idNumber: "", idIssueDate: "" }
  );
  const [saving, setSaving] = useState(false);
  const [addingGroup, setAddingGroup] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSave = async () => {
    if (!form.name.trim() || saving) return;
    setSaving(true);
    try {
      await onSave(form);
    } catch (e) {
      alert(e.message || "Có lỗi xảy ra, vui lòng thử lại.");
      setSaving(false);
    }
  };

  const handleCreateGroup = async () => {
    if (!newGroupName.trim()) return;
    try {
      const g = await onCreateGroup(newGroupName.trim());
      set("group", g.id);
      setNewGroupName("");
      setAddingGroup(false);
    } catch (e) {
      alert(e.message || "Không tạo được nhóm mới.");
    }
  };

  return (
    <Modal title={initial ? "Sửa thông tin khách hàng" : "Thêm khách hàng mới"} onClose={onClose}>
      <Field label="Tên khách hàng *">
        <input style={{ width: "100%" }} value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Nguyễn Văn A" />
      </Field>
      <Field label="Số điện thoại">
        <input style={{ width: "100%" }} value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="09xx xxx xxx" />
      </Field>
      <Field label="Email">
        <input style={{ width: "100%" }} value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="email@vidu.com" />
      </Field>
      <Field label="Địa chỉ">
        <input style={{ width: "100%" }} value={form.address} onChange={(e) => set("address", e.target.value)} placeholder="Địa chỉ" />
      </Field>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <Field label="Ngày sinh">
          <input type="date" style={{ width: "100%" }} value={form.dob || ""} onChange={(e) => set("dob", e.target.value)} />
        </Field>
        <Field label="Số CCCD">
          <input style={{ width: "100%" }} value={form.idNumber || ""} onChange={(e) => set("idNumber", e.target.value)} placeholder="Số căn cước công dân" />
        </Field>
      </div>
      <Field label="Ngày cấp CCCD">
        <input type="date" style={{ width: "100%" }} value={form.idIssueDate || ""} onChange={(e) => set("idIssueDate", e.target.value)} />
      </Field>
      <Field label="Nhóm / Trạng thái">
        <div style={{ display: "flex", gap: 6 }}>
          <select style={{ width: "100%" }} value={form.group} onChange={(e) => set("group", e.target.value)}>
            {groups.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}
          </select>
          <button type="button" onClick={() => setAddingGroup((v) => !v)} className="card-raised" style={{ flexShrink: 0, width: 38, borderRadius: 8, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Plus size={15} />
          </button>
        </div>
        {addingGroup && (
          <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
            <input
              autoFocus style={{ width: "100%" }} placeholder="Tên nhóm mới, VD: Khách chờ xe ra mắt"
              value={newGroupName} onChange={(e) => setNewGroupName(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleCreateGroup(); }}
            />
            <button type="button" onClick={handleCreateGroup} className="btn-primary" style={{ border: "none", borderRadius: 8, padding: "0 12px", cursor: "pointer", flexShrink: 0 }}>Thêm</button>
          </div>
        )}
      </Field>
      <button
        className="btn-primary"
        style={{ width: "100%", padding: "11px", border: "none", borderRadius: 9, cursor: saving ? "default" : "pointer", marginTop: 8 }}
        disabled={!form.name.trim() || saving}
        onClick={handleSave}
      >
        {saving ? "Đang lưu..." : "Lưu khách hàng"}
      </button>
    </Modal>
  );
}
