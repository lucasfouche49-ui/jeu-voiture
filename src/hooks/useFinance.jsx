import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { createDemoData } from '@/data/demo';

const STORAGE_KEY = 'finance-personnelle-v1';
const FinanceContext = createContext(null);

const DEFAULT_SETTINGS = {
  currency: 'EUR',
  tax_rate: 0.25,
  stability: 'stable',
  savings_target: 0,
  income_categories: ['Prestation', 'Consulting', 'Design'],
  expense_categories: ['Logement', 'Alimentation', 'Logiciels', 'Loisirs', 'Transport'],
  demo_seeded: false,
};

function createEmptyData() {
  return {
    revenus: [],
    depenses: [],
    clients: [],
    objectifs: [],
    settings: { ...DEFAULT_SETTINGS },
  };
}

function uid(prefix) {
  const id = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return `${prefix}-${id}`;
}

function normalizeData(value) {
  const empty = createEmptyData();
  const objectifs = (value?.objectifs || []).map((goal) => ({
    ...goal,
    name: goal.name || goal.label || 'Objectif',
    target_amount: goal.target_amount ?? goal.target ?? 0,
    current_amount: goal.current_amount ?? goal.current ?? 0,
  }));
  return {
    ...empty,
    ...value,
    objectifs,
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

  const objectifsApi = useMemo(() => ({
    create: (values) => setData((previous) => ({
      ...previous,
      objectifs: [...previous.objectifs, { ...values, id: uid('objective') }],
    })),
    update: (id, values) => setData((previous) => ({
      ...previous,
      objectifs: previous.objectifs.map((goal) => goal.id === id ? { ...goal, ...values } : goal),
    })),
    remove: (id) => setData((previous) => ({
      ...previous,
      objectifs: previous.objectifs.filter((goal) => goal.id !== id),
    })),
  }), []);

  const saveSettings = async (values) => {
    setData((previous) => ({
      ...previous,
      settings: { ...previous.settings, ...values },
    }));
  };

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
    objectifsApi,
    saveSettings,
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
