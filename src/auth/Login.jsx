import { useState } from "react";
import { Users, Mail, Loader2, BadgeCheck, AlertTriangle } from "lucide-react";
import { supabase } from "../lib/supabase";

export default function Login() {
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [msg, setMsg] = useState(null); // { type: 'ok' | 'error', text }

  const sendLink = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSending(true);
    setMsg(null);
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: window.location.origin },
    });
    setSending(false);
    if (error) {
      setMsg({ type: "error", text: "Không gửi được email. Vui lòng thử lại." });
    } else {
      setMsg({ type: "ok", text: "Đã gửi link đăng nhập tới email của bạn — hãy kiểm tra hộp thư." });
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <div className="card-raised" style={{ width: "100%", maxWidth: 380, borderRadius: 14, padding: 28 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 22 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: "#1B2A41", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Users size={17} color="#F6F4EA" />
          </div>
          <span className="crm-display" style={{ fontWeight: 700, fontSize: 18 }}>Sổ Khách Hàng</span>
        </div>

        <p style={{ fontSize: 13.5, color: "#435066", margin: "0 0 18px" }}>
          Đăng nhập bằng email — không cần mật khẩu. Chúng tôi sẽ gửi cho bạn một đường link đăng nhập.
        </p>

        <form onSubmit={sendLink}>
          <label style={{ display: "block", marginBottom: 14 }}>
            <span style={{ display: "block", fontSize: 12.5, fontWeight: 600, color: "#435066", marginBottom: 5 }}>Email</span>
            <div style={{ position: "relative" }}>
              <Mail size={15} style={{ position: "absolute", left: 10, top: 10, color: "#9A9584" }} />
              <input
                type="email"
                required
                style={{ width: "100%", paddingLeft: 32 }}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ban@vidu.com"
              />
            </div>
          </label>

          <button
            type="submit"
            className="btn-primary"
            disabled={sending || !email.trim()}
            style={{ width: "100%", padding: "11px", border: "none", borderRadius: 9, cursor: sending ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 7 }}
          >
            {sending ? <Loader2 size={15} className="spin" /> : <Mail size={15} />}
            {sending ? "Đang gửi..." : "Gửi link đăng nhập"}
          </button>
        </form>

        {msg && (
          <div style={{ marginTop: 14, fontSize: 12.5, fontWeight: 600, color: msg.type === "ok" ? "#3F6B4F" : "#A63A2E", display: "flex", alignItems: "flex-start", gap: 6 }}>
            {msg.type === "ok" ? <BadgeCheck size={14} style={{ marginTop: 1, flexShrink: 0 }} /> : <AlertTriangle size={14} style={{ marginTop: 1, flexShrink: 0 }} />}
            <span>{msg.text}</span>
          </div>
        )}
      </div>
    </div>
  );
}
