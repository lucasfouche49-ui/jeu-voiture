import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { createDemoData } from '@/data/demo';

const STORAGE_KEY = 'finance-personnelle-v1';
const FinanceContext = createContext(null);

function createEmptyData() {
  return {
    revenus: [],
    depenses: [],
    clients: [],
    objectifs: [],
    settings: {
      currency: 'EUR',
      tax_rate: 0.25,
      stability: 'stable',
      demo_seeded: false,
    },
  };
}

function uid(prefix) {
  const id = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return `${prefix}-${id}`;
}

function normalizeData(value) {
  const empty = createEmptyData();
  return {
    ...empty,
    ...value,
    settings: { ...empty.settings, ...value?.settings },
  };
}

export function FinanceProvider({ children }) {
  const [data, setData] = useState(createEmptyData);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      setData(stored ? normalizeData(JSON.parse(stored)) : createDemoData());
    } catch {
      setData(createDemoData());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!loading) localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data, loading]);

  const clientsApi = useMemo(() => ({
    create: (values) => setData((previous) => ({
      ...previous,
      clients: [...previous.clients, { ...values, id: uid('client') }],
    })),
    update: (id, values) => setData((previous) => ({
      ...previous,
      clients: previous.clients.map((client) => client.id === id ? { ...client, ...values } : client),
    })),
    remove: (id) => setData((previous) => ({
      ...previous,
      clients: previous.clients.filter((client) => client.id !== id),
    })),
  }), []);

  const revenusApi = useMemo(() => ({
    create: (values) => setData((previous) => ({
      ...previous,
      revenus: [...previous.revenus, { ...values, id: uid('revenue') }],
    })),
    update: (id, values) => setData((previous) => ({
      ...previous,
      revenus: previous.revenus.map((revenue) => revenue.id === id ? { ...revenue, ...values } : revenue),
    })),
    remove: (id) => setData((previous) => ({
      ...previous,
      revenus: previous.revenus.filter((revenue) => revenue.id !== id),
    })),
  }), []);

  const depensesApi = useMemo(() => ({
    create: (values) => setData((previous) => ({
      ...previous,
      depenses: [...previous.depenses, { ...values, id: uid('expense') }],
    })),
    update: (id, values) => setData((previous) => ({
      ...previous,
      depenses: previous.depenses.map((expense) => expense.id === id ? { ...expense, ...values } : expense),
    })),
    remove: (id) => setData((previous) => ({
      ...previous,
      depenses: previous.depenses.filter((expense) => expense.id !== id),
    })),
  }), []);

  const seedDemo = async () => {
    setBusy(true);
    try {
      setData(createDemoData());
    } finally {
      setBusy(false);
    }
  };

  const clearDemo = async () => {
    setBusy(true);
    try {
      setData(createEmptyData());
    } finally {
      setBusy(false);
    }
  };

  const value = {
    ...data,
    loading,
    busy,
    clientsApi,
    revenusApi,
    depensesApi,
    seedDemo,
    clearDemo,
  };

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const context = useContext(FinanceContext);
  if (!context) throw new Error('useFinance doit être utilisé dans FinanceProvider');
  return context;
}
