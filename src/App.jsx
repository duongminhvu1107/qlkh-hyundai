import { useState } from "react";
import { Users, Home, Calendar, FileText, LogOut } from "lucide-react";
import { supabase } from "./lib/supabase";
import { useCrmData } from "./hooks/useCrmData";
import AuthGate from "./auth/AuthGate";
import GlobalStyle from "./components/GlobalStyle";
import Dashboard from "./components/Dashboard";
import CustomersView from "./components/CustomersView";
import AppointmentsView from "./components/AppointmentsView";
import QuotesView from "./components/QuotesView";
import CustomerForm from "./components/CustomerForm";
import CustomerDetail from "./components/CustomerDetail";
import VehicleDetailModal from "./components/VehicleDetailModal";
import { isDeliveredGroup, ORG_NAME, APP_NAME } from "./constants";

const NAV = [
  { key: "dashboard", label: "Tổng quan", icon: Home },
  { key: "customers", label: "Khách hàng", icon: Users },
  { key: "appointments", label: "Lịch hẹn", icon: Calendar },
  { key: "quotes", label: "Báo giá", icon: FileText },
];

function AppShell({ session }) {
  const { customers, appointments, quotes, groups, loading, error, actions } = useCrmData();
  const [view, setView] = useState("dashboard");
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [openCustomerId, setOpenCustomerId] = useState(null);
  const [openVehicleId, setOpenVehicleId] = useState(null);
  const [showNewForm, setShowNewForm] = useState(false);
  const [quotePrefillId, setQuotePrefillId] = useState(null);

  const openCustomer = customers.find((c) => c.id === openCustomerId) || null;
  const openVehicleCustomer = customers.find((c) => c.id === openVehicleId) || null;

  const handleSaveCustomer = async (form) => {
    await actions.saveCustomer(form);
    setEditingCustomer(null);
    setShowNewForm(false);
  };

  const handleOpenCustomer = (c) => {
    if (isDeliveredGroup(c, groups)) setOpenVehicleId(c.id);
    else setOpenCustomerId(c.id);
  };

  const handleMarkDeposited = async (customer) => {
    try {
      const deliveredGroup = groups.find((g) => g.isDeliveredTrigger);
      await actions.saveCustomer({ ...customer, group: deliveredGroup?.id });
      setOpenCustomerId(null);
      setOpenVehicleId(customer.id);
    } catch (e) {
      alert(e.message || "Có lỗi xảy ra, vui lòng thử lại.");
    }
  };

  if (loading) {
    return (
      <div className="crm-root" style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh" }}>
        <GlobalStyle />
        <div style={{ color: "#435066", fontSize: 14 }}>Đang tải dữ liệu...</div>
      </div>
    );
  }

  return (
    <div className="crm-root">
      <GlobalStyle />
      <style>{`
        .layout { display: flex; min-height: 100vh; }
        .sidebar { width: 220px; flex-shrink: 0; padding: 22px 14px; border-right: 1px solid #DDD9C8; position: relative; }
        .main { flex: 1; padding: 26px 30px 90px; max-width: 1080px; }
        .bottom-nav { display: none; }
        @media (max-width: 760px) {
          .sidebar { display: none; }
          .main { padding: 18px 16px 90px; }
          .bottom-nav {
            display: flex; position: fixed; bottom: 0; left: 0; right: 0; background: #FDFCF7;
            border-top: 1px solid #DDD9C8; z-index: 40; padding: 6px 4px;
          }
          .dash-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>

      <div className="layout no-print">
        <aside className="sidebar">
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 26, padding: "0 8px" }}>
            <div style={{ width: 30, height: 30, borderRadius: 8, background: "#1B2A41", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Users size={16} color="#F6F4EA" />
            </div>
            <div style={{ lineHeight: 1.2 }}>
              <div className="crm-display" style={{ fontWeight: 700, fontSize: 15 }}>{ORG_NAME}</div>
              <div style={{ fontSize: 10.5, color: "#9A9584", fontWeight: 600, letterSpacing: "0.06em" }}>{APP_NAME}</div>
            </div>
          </div>
          {NAV.map((n) => (
            <button key={n.key} onClick={() => setView(n.key)} className={"nav-item" + (view === n.key ? " active" : "")}
              style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "10px 12px", borderRadius: 9, border: "none", background: "transparent", cursor: "pointer", fontSize: 13.5, fontWeight: 600, marginBottom: 4, textAlign: "left", color: "inherit" }}>
              <n.icon size={16} /> {n.label}
            </button>
          ))}
          <div style={{ position: "absolute", bottom: 20, left: 14, right: 14, fontSize: 11, color: "#9A9584" }}>
            <div style={{ marginBottom: 6, wordBreak: "break-all" }}>{session.user.email}</div>
            {error && <div style={{ color: "#A63A2E", marginBottom: 6 }}>Lỗi đồng bộ: {error}</div>}
            <button onClick={() => supabase.auth.signOut()} style={{ display: "flex", alignItems: "center", gap: 5, background: "none", border: "none", cursor: "pointer", color: "#435066", fontWeight: 600, fontSize: 11, padding: 0 }}>
              <LogOut size={12} /> Đăng xuất
            </button>
          </div>
        </aside>

        <main className="main">
          {view === "dashboard" && (
            <Dashboard
              customers={customers} appointments={appointments} groups={groups}
              setView={setView} openNewCustomer={() => setShowNewForm(true)} onCreateGroup={actions.createGroup}
            />
          )}
          {view === "customers" && <CustomersView customers={customers} groups={groups} onOpen={handleOpenCustomer} onNew={() => setShowNewForm(true)} />}
          {view === "appointments" && <AppointmentsView appointments={appointments} customers={customers} onAdd={actions.addAppointment} onToggle={actions.toggleAppointment} onDelete={actions.deleteAppointment} />}
          {view === "quotes" && (
            <QuotesView
              quotes={quotes} customers={customers} onAdd={actions.addQuote} onDelete={actions.deleteQuote}
              prefillCustomerId={quotePrefillId} clearPrefill={() => setQuotePrefillId(null)}
            />
          )}
        </main>
      </div>

      <nav className="bottom-nav no-print">
        {NAV.map((n) => (
          <button key={n.key} onClick={() => setView(n.key)} style={{
            flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3, padding: "6px 0",
            border: "none", background: "transparent", cursor: "pointer", color: view === n.key ? "#1B2A41" : "#9A9584", fontWeight: 600, fontSize: 10.5
          }}>
            <n.icon size={18} /> {n.label}
          </button>
        ))}
      </nav>

      {showNewForm && <CustomerForm groups={groups} onCreateGroup={actions.createGroup} onClose={() => setShowNewForm(false)} onSave={handleSaveCustomer} />}
      {editingCustomer && <CustomerForm initial={editingCustomer} groups={groups} onCreateGroup={actions.createGroup} onClose={() => setEditingCustomer(null)} onSave={handleSaveCustomer} />}
      {openCustomer && !editingCustomer && (
        <CustomerDetail
          customer={openCustomer}
          groups={groups}
          onClose={() => setOpenCustomerId(null)}
          onEdit={(c) => setEditingCustomer(c)}
          onDelete={actions.deleteCustomer}
          onAddNote={actions.addNote}
          onAddOrder={actions.addOrder}
          onUpdateOrderStatus={actions.updateOrderStatus}
          onCreateQuote={(c) => { setQuotePrefillId(c.id); setOpenCustomerId(null); setView("quotes"); }}
          onMarkDeposited={handleMarkDeposited}
        />
      )}
      {openVehicleCustomer && (
        <VehicleDetailModal
          customer={openVehicleCustomer}
          onClose={() => setOpenVehicleId(null)}
          onSave={(form) => actions.saveVehicle(openVehicleCustomer.id, form)}
        />
      )}
    </div>
  );
}

export default function App() {
  return <AuthGate>{(session) => <AppShell session={session} />}</AuthGate>;
}
