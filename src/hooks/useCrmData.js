import { useState, useEffect, useRef, useCallback } from "react";
import * as api from "../lib/api";

export function useCrmData() {
  const [customers, setCustomers] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [quotes, setQuotes] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const refetchTimer = useRef(null);

  const loadAll = useCallback(async () => {
    const [c, a, q, g] = await Promise.all([
      api.fetchCustomers(),
      api.fetchAppointments(),
      api.fetchQuotes(),
      api.fetchGroups(),
    ]);
    setCustomers(c);
    setAppointments(a);
    setQuotes(q);
    setGroups(g.slice().sort((x, y) => x.sortOrder - y.sortOrder));
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        await loadAll();
        setError(null);
      } catch (e) {
        if (!cancelled) setError(e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    // Khi có thay đổi từ thiết bị/phiên khác, tự tải lại (gộp các thay đổi
    // dồn dập trong 400ms để tránh gọi API liên tục).
    const scheduleRefetch = () => {
      clearTimeout(refetchTimer.current);
      refetchTimer.current = setTimeout(() => {
        loadAll().catch((e) => setError(e.message));
      }, 400);
    };
    const unsubscribe = api.subscribeToChanges(scheduleRefetch);

    return () => {
      cancelled = true;
      clearTimeout(refetchTimer.current);
      unsubscribe();
    };
  }, [loadAll]);

  const actions = {
    createGroup: async (label) => {
      const g = await api.createGroup(label, groups.length);
      setGroups((gs) => [...gs, g].sort((x, y) => x.sortOrder - y.sortOrder));
      return g;
    },
    saveCustomer: async (form) => {
      const saved = form.id ? await api.updateCustomer(form.id, form) : await api.createCustomer(form);
      setCustomers((cs) => {
        const rest = cs.filter((c) => c.id !== saved.id);
        return [...rest, saved].sort((a, b) => a.name.localeCompare(b.name, "vi"));
      });
      return saved;
    },
    deleteCustomer: async (id) => {
      await api.deleteCustomer(id);
      setCustomers((cs) => cs.filter((c) => c.id !== id));
    },
    addNote: async (customerId, text) => {
      const note = await api.addNote(customerId, text);
      setCustomers((cs) => cs.map((c) => (c.id === customerId ? { ...c, notes: [...c.notes, note] } : c)));
      return note;
    },
    addOrder: async (customerId, order) => {
      const o = await api.addOrder(customerId, order);
      setCustomers((cs) => cs.map((c) => (c.id === customerId ? { ...c, orders: [...c.orders, o] } : c)));
      return o;
    },
    updateOrderStatus: async (customerId, orderId, status) => {
      const o = await api.updateOrderStatus(orderId, status);
      setCustomers((cs) =>
        cs.map((c) => (c.id === customerId ? { ...c, orders: c.orders.map((x) => (x.id === o.id ? o : x)) } : c))
      );
      return o;
    },
    saveVehicle: async (customerId, form) => {
      const current = customers.find((c) => c.id === customerId);
      const vehicle = await api.saveVehicle(customerId, current?.vehicle?.id || null, form);
      setCustomers((cs) => cs.map((c) => (c.id === customerId ? { ...c, vehicle } : c)));
      return vehicle;
    },
    addAppointment: async (a) => {
      const created = await api.createAppointment(a);
      setAppointments((as) => [...as, created]);
      return created;
    },
    toggleAppointment: async (id) => {
      const current = appointments.find((a) => a.id === id);
      if (!current) return;
      const updated = await api.setAppointmentDone(id, !current.done);
      setAppointments((as) => as.map((a) => (a.id === id ? updated : a)));
    },
    deleteAppointment: async (id) => {
      await api.deleteAppointment(id);
      setAppointments((as) => as.filter((a) => a.id !== id));
    },
    addQuote: async (q) => {
      const created = await api.createQuote(q);
      setQuotes((qs) => [...qs, created]);
      return created;
    },
    deleteQuote: async (id) => {
      await api.deleteQuote(id);
      setQuotes((qs) => qs.filter((q) => q.id !== id));
    },
  };

  return { customers, appointments, quotes, groups, loading, error, actions };
}
