import { supabase } from "./supabase";
import { addDays } from "../constants";

// ---------- row <-> app-shape mapping ----------
// Giữ nguyên hình dạng dữ liệu mà các component UI (được port gần như
// nguyên văn từ file gốc) đang mong đợi, để không phải viết lại UI.

function mapNote(n) {
  return { id: n.id, text: n.text, date: n.note_date };
}
function mapOrder(o) {
  return { id: o.id, desc: o.description, amount: o.amount, status: o.status, date: o.order_date };
}
function mapVehicle(v) {
  if (!v) return null;
  return {
    id: v.id,
    vehicleType: v.vehicle_type || "",
    vehicleColor: v.vehicle_color || "",
    vehicleYear: v.vehicle_year || "",
    chassisNumber: v.chassis_number || "",
    engineNumber: v.engine_number || "",
    plateNumber: v.plate_number || "",
    contractPrice: v.contract_price,
    depositAmount: v.deposit_amount,
    depositPaid: v.deposit_paid || false,
    depositPaidDate: v.deposit_paid_date || "",
    payment2: v.payment_2,
    payment2Paid: v.payment_2_paid || false,
    payment2PaidDate: v.payment_2_paid_date || "",
    payment3: v.payment_3,
    payment3Paid: v.payment_3_paid || false,
    payment3PaidDate: v.payment_3_paid_date || "",
    loanAmount: v.loan_amount,
    loanBank: v.loan_bank || "",
    delivered: v.delivered || false,
    deliveredDate: v.delivered_date || "",
    promotions: v.promotions || "",
    insuranceIssueDate: v.insurance_issue_date || "",
    insuranceType: v.insurance_type || "",
    insuranceHotline: v.insurance_hotline || "",
    insuranceRenewalDate: v.insurance_renewal_date || "",
  };
}
function mapGroup(g) {
  return { id: g.id, label: g.label, color: g.color, bg: g.bg, isDeliveredTrigger: g.is_delivered_trigger, sortOrder: g.sort_order };
}
function mapCustomer(c) {
  return {
    id: c.id,
    name: c.name,
    phone: c.phone || "",
    email: c.email || "",
    address: c.address || "",
    group: c.group_id,
    dob: c.dob || "",
    idNumber: c.id_number || "",
    idIssueDate: c.id_issue_date || "",
    createdAt: c.created_at,
    notes: (c.customer_notes || []).map(mapNote),
    orders: (c.customer_orders || []).map(mapOrder),
    vehicle: mapVehicle((c.customer_vehicles || [])[0]),
  };
}
function mapAppointment(a) {
  return { id: a.id, customerId: a.customer_id, title: a.title || "", date: a.appt_date, note: a.note || "", done: a.done };
}
function mapQuoteItem(i) {
  return { id: i.id, desc: i.description, qty: i.qty, price: i.price };
}
function mapQuote(q) {
  return {
    id: q.id,
    customerId: q.customer_id,
    date: q.quote_date,
    note: q.note || "",
    items: (q.quote_items || []).sort((a, b) => a.sort_order - b.sort_order).map(mapQuoteItem),
  };
}

function assertNoError(error, context) {
  if (error) throw new Error(`${context}: ${error.message}`);
}

// ---------- groups ----------
export async function fetchGroups() {
  const { data, error } = await supabase.from("customer_groups").select("*").order("sort_order");
  assertNoError(error, "Không tải được danh sách nhóm khách hàng");
  return data.map(mapGroup);
}

const GROUP_COLOR_PALETTE = [
  { color: "#B9791F", bg: "#F5E9D6" },
  { color: "#35587A", bg: "#DEE7EE" },
  { color: "#3F6B4F", bg: "#E4EDE6" },
  { color: "#6B3F5E", bg: "#EFE1EA" },
  { color: "#8A2F25", bg: "#F3E3E0" },
];

export async function createGroup(label, sortOrder) {
  const palette = GROUP_COLOR_PALETTE[sortOrder % GROUP_COLOR_PALETTE.length];
  const { data, error } = await supabase
    .from("customer_groups")
    .insert({ label, color: palette.color, bg: palette.bg, sort_order: sortOrder })
    .select()
    .single();
  assertNoError(error, "Không tạo được nhóm khách hàng");
  return mapGroup(data);
}

// ---------- fetch ----------
export async function fetchCustomers() {
  const { data, error } = await supabase
    .from("customers")
    .select("*, customer_notes(*), customer_orders(*), customer_vehicles(*)")
    .order("name");
  assertNoError(error, "Không tải được danh sách khách hàng");
  return data.map(mapCustomer);
}

export async function fetchAppointments() {
  const { data, error } = await supabase.from("appointments").select("*").order("appt_date");
  assertNoError(error, "Không tải được lịch hẹn");
  return data.map(mapAppointment);
}

export async function fetchQuotes() {
  const { data, error } = await supabase
    .from("quotes")
    .select("*, quote_items(*)")
    .order("quote_date");
  assertNoError(error, "Không tải được báo giá");
  return data.map(mapQuote);
}

// ---------- customers ----------
export async function createCustomer(form) {
  const { data, error } = await supabase
    .from("customers")
    .insert({
      name: form.name,
      phone: form.phone || null,
      email: form.email || null,
      address: form.address || null,
      group_id: form.group,
      dob: form.dob || null,
      id_number: form.idNumber || null,
      id_issue_date: form.idIssueDate || null,
    })
    .select("*, customer_notes(*), customer_orders(*), customer_vehicles(*)")
    .single();
  assertNoError(error, "Không thêm được khách hàng");
  return mapCustomer(data);
}

export async function updateCustomer(id, form) {
  const { data, error } = await supabase
    .from("customers")
    .update({
      name: form.name,
      phone: form.phone || null,
      email: form.email || null,
      address: form.address || null,
      group_id: form.group,
      dob: form.dob || null,
      id_number: form.idNumber || null,
      id_issue_date: form.idIssueDate || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("*, customer_notes(*), customer_orders(*), customer_vehicles(*)")
    .single();
  assertNoError(error, "Không cập nhật được khách hàng");
  return mapCustomer(data);
}

export async function deleteCustomer(id) {
  const { error } = await supabase.from("customers").delete().eq("id", id);
  assertNoError(error, "Không xóa được khách hàng");
}

export async function addNote(customerId, text) {
  const { data, error } = await supabase
    .from("customer_notes")
    .insert({ customer_id: customerId, text })
    .select()
    .single();
  assertNoError(error, "Không thêm được ghi chú");
  return mapNote(data);
}

export async function addOrder(customerId, order) {
  const { data, error } = await supabase
    .from("customer_orders")
    .insert({
      customer_id: customerId,
      description: order.desc,
      amount: Number(order.amount) || 0,
      status: order.status || "moi",
      order_date: order.date,
    })
    .select()
    .single();
  assertNoError(error, "Không thêm được đơn hàng");
  return mapOrder(data);
}

export async function updateOrderStatus(orderId, status) {
  const { data, error } = await supabase
    .from("customer_orders")
    .update({ status })
    .eq("id", orderId)
    .select()
    .single();
  assertNoError(error, "Không cập nhật được trạng thái đơn hàng");
  return mapOrder(data);
}

export async function saveVehicle(customerId, vehicleId, form) {
  const renewalDate = form.insuranceIssueDate
    ? (form.insuranceRenewalDate || addDays(form.insuranceIssueDate, 365))
    : (form.insuranceRenewalDate || null);
  const payload = {
    customer_id: customerId,
    vehicle_type: form.vehicleType || null,
    vehicle_color: form.vehicleColor || null,
    vehicle_year: form.vehicleYear || null,
    chassis_number: form.chassisNumber || null,
    engine_number: form.engineNumber || null,
    plate_number: form.plateNumber || null,
    contract_price: form.contractPrice === "" ? null : Number(form.contractPrice) || null,
    deposit_amount: form.depositAmount === "" ? null : Number(form.depositAmount) || null,
    deposit_paid: !!form.depositPaid,
    deposit_paid_date: form.depositPaidDate || null,
    payment_2: form.payment2 === "" ? null : Number(form.payment2) || null,
    payment_2_paid: !!form.payment2Paid,
    payment_2_paid_date: form.payment2PaidDate || null,
    payment_3: form.payment3 === "" ? null : Number(form.payment3) || null,
    payment_3_paid: !!form.payment3Paid,
    payment_3_paid_date: form.payment3PaidDate || null,
    loan_amount: form.loanAmount === "" ? null : Number(form.loanAmount) || null,
    loan_bank: form.loanBank || null,
    delivered: !!form.delivered,
    delivered_date: form.deliveredDate || null,
    promotions: form.promotions || null,
    insurance_issue_date: form.insuranceIssueDate || null,
    insurance_type: form.insuranceType || null,
    insurance_hotline: form.insuranceHotline || null,
    insurance_renewal_date: renewalDate,
    updated_at: new Date().toISOString(),
  };
  const query = vehicleId
    ? supabase.from("customer_vehicles").update(payload).eq("id", vehicleId)
    : supabase.from("customer_vehicles").insert(payload);
  const { data, error } = await query.select().single();
  assertNoError(error, "Không lưu được thông tin xe");
  return mapVehicle(data);
}

// ---------- appointments ----------
export async function createAppointment(a) {
  const { data, error } = await supabase
    .from("appointments")
    .insert({
      customer_id: a.customerId || null,
      title: a.title || null,
      appt_date: a.date,
      note: a.note || null,
    })
    .select()
    .single();
  assertNoError(error, "Không thêm được lịch hẹn");
  return mapAppointment(data);
}

export async function setAppointmentDone(id, done) {
  const { data, error } = await supabase
    .from("appointments")
    .update({ done })
    .eq("id", id)
    .select()
    .single();
  assertNoError(error, "Không cập nhật được lịch hẹn");
  return mapAppointment(data);
}

export async function deleteAppointment(id) {
  const { error } = await supabase.from("appointments").delete().eq("id", id);
  assertNoError(error, "Không xóa được lịch hẹn");
}

// ---------- quotes ----------
export async function createQuote(q) {
  const { data: quoteRow, error: quoteErr } = await supabase
    .from("quotes")
    .insert({ customer_id: q.customerId || null, quote_date: q.date, note: q.note || null })
    .select()
    .single();
  assertNoError(quoteErr, "Không tạo được báo giá");

  const items = q.items
    .filter((i) => i.desc.trim())
    .map((i, idx) => ({
      quote_id: quoteRow.id,
      description: i.desc,
      qty: Number(i.qty) || 0,
      price: Number(i.price) || 0,
      sort_order: idx,
    }));

  let itemRows = [];
  if (items.length > 0) {
    const { data, error } = await supabase.from("quote_items").insert(items).select();
    assertNoError(error, "Không lưu được các dòng báo giá");
    itemRows = data;
  }

  return mapQuote({ ...quoteRow, quote_items: itemRows });
}

export async function deleteQuote(id) {
  const { error } = await supabase.from("quotes").delete().eq("id", id);
  assertNoError(error, "Không xóa được báo giá");
}

// ---------- realtime ----------
export function subscribeToChanges(onChange) {
  const channel = supabase
    .channel("crm-changes")
    .on("postgres_changes", { event: "*", schema: "public", table: "customers" }, onChange)
    .on("postgres_changes", { event: "*", schema: "public", table: "customer_notes" }, onChange)
    .on("postgres_changes", { event: "*", schema: "public", table: "customer_orders" }, onChange)
    .on("postgres_changes", { event: "*", schema: "public", table: "appointments" }, onChange)
    .on("postgres_changes", { event: "*", schema: "public", table: "quotes" }, onChange)
    .on("postgres_changes", { event: "*", schema: "public", table: "quote_items" }, onChange)
    .on("postgres_changes", { event: "*", schema: "public", table: "customer_vehicles" }, onChange)
    .on("postgres_changes", { event: "*", schema: "public", table: "customer_groups" }, onChange)
    .subscribe();
  return () => supabase.removeChannel(channel);
}
