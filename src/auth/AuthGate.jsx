import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import Login from "./Login";
import GlobalStyle from "../components/GlobalStyle";

export default function AuthGate({ children }) {
  const [session, setSession] = useState(undefined); // undefined = chưa xác định, null = chưa đăng nhập

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  if (session === undefined) {
    return (
      <div className="crm-root" style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh" }}>
        <GlobalStyle />
        <div style={{ color: "#435066", fontSize: 14 }}>Đang kiểm tra đăng nhập...</div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="crm-root">
        <GlobalStyle />
        <Login />
      </div>
    );
  }

  return children(session);
}
