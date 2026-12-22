import { toNumber } from '@/lib/format';

export const CURRENCIES = ['EUR', 'USD', 'GBP', 'CHF', 'CAD'];

const MONTHS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const MONTH_NAMES = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

function parseDate(value) {
  if (!value) return null;
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T12:00:00`)
    : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function sumAmount(items) {
  return items.reduce((total, item) => total + toNumber(item.amount), 0);
}

export function monthlySeries(revenus, depenses, months = 12) {
  const now = new Date();
  const series = [];
  let cumul = 0;

  for (let offset = months - 1; offset >= 0; offset -= 1) {
    const monthDate = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const year = monthDate.getFullYear();
    const month = monthDate.getMonth();
    const inMonth = (item) => {
      const date = parseDate(item.date);
      return date && date.getFullYear() === year && date.getMonth() === month;
    };
    const monthRevenus = revenus.filter(inMonth);
    const monthDepenses = depenses.filter(inMonth);
    const totalRevenus = sumAmount(monthRevenus);
    const totalDepenses = sumAmount(monthDepenses);
    const net = totalRevenus - totalDepenses;
    cumul += net;
    series.push({
      key: `${year}-${String(month + 1).padStart(2, '0')}`,
      label: MONTHS[month],
      year,
      revenus: totalRevenus,
      depenses: totalDepenses,
      net,
      cumul,
    });
  }

  return series;
}

export function taxReserve(revenus, taxRate) {
  const rawRate = toNumber(taxRate);
  const rate = rawRate > 1 ? rawRate / 100 : rawRate;
  const now = new Date();
  const yearToDate = sumAmount(
    revenus.filter((item) => {
      const date = parseDate(item.date);
      return date && date.getFullYear() === now.getFullYear();
    }),
  ) * rate;

  return {
    monthly: yearToDate / Math.max(1, now.getMonth() + 1),
    yearToDate,
    rate,
  };
}

export function nextTaxDeadlines(count = 2) {
  const now = new Date();
  const deadlines = [];
  let month = new Date(now.getFullYear(), now.getMonth(), 15);
  if (month <= now) month = new Date(now.getFullYear(), now.getMonth() + 1, 15);

  for (let index = 0; index < count; index += 1) {
    const date = new Date(month.getFullYear(), month.getMonth() + index, 15);
    deadlines.push(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-15`);
  }

  return deadlines;
}

export function clientBreakdown(revenus, clients = []) {
  const entries = new Map();
  const ensure = (name) => {
    if (!entries.has(name)) {
      entries.set(name, {
        name,
        total: 0,
        pending: 0,
        late: 0,
        lateCount: 0,
        lateDays: 0,
        averageLate: 0,
        share: 0,
      });
    }
    return entries.get(name);
  };

  clients.forEach((client) => ensure(client.name));

  revenus.forEach((revenue) => {
    const entry = ensure(revenue.source || 'Sans client');
    const amount = toNumber(revenue.amount);
    if (revenue.status === 'recu') {
      entry.total += amount;
      return;
    }
    entry.pending += amount;
    if (revenue.status === 'en_retard') {
      const client = clients.find((item) => item.name === revenue.source);
      const date = parseDate(revenue.date);
      const dueDate = date ? new Date(date) : null;
      if (dueDate) dueDate.setDate(dueDate.getDate() + Number(client?.payment_terms ?? 30));
      const computedLate = dueDate
        ? Math.max(0, Math.round((new Date() - dueDate) / 86400000))
        : 0;
      entry.late += amount;
      entry.lateCount += 1;
      entry.lateDays += toNumber(revenue.lateDays || computedLate);
    }
  });

  const grandTotal = Array.from(entries.values()).reduce((total, entry) => total + entry.total, 0);
  return Array.from(entries.values())
    .map((entry) => ({
      ...entry,
      share: grandTotal ? (entry.total / grandTotal) * 100 : 0,
      averageLate: entry.lateCount ? Math.round(entry.lateDays / entry.lateCount) : 0,
    }))
    .sort((a, b) => b.total - a.total);
}

export function globalBalance(revenus, depenses) {
  const received = revenus
    .filter((item) => item.status === 'recu')
    .reduce((total, item) => total + toNumber(item.amount), 0);
  return received - sumAmount(depenses);
}

export function averageMonthlyNet(series) {
  if (!series.length) return 0;
  return series.reduce((total, item) => total + item.net, 0) / series.length;
}

export function variation(current, previous) {
  if (!previous) return current ? null : 0;
  return Math.round(((current - previous) / Math.abs(previous)) * 1000) / 10;
}

export function monthLabel(key, withYear = true) {
  const [year, month] = String(key).split('-').map(Number);
  if (!year || !month || month < 1 || month > 12) return key;
  return `${MONTH_NAMES[month - 1]}${withYear ? ` ${year}` : ''}`;
}

export function goalProjection(goal, monthlySavings) {
  const target = toNumber(goal.target_amount);
  const current = toNumber(goal.current_amount);
  const remaining = Math.max(0, target - current);
  if (remaining <= 0) return { remaining: 0, eta: null, reachable: true };

  const savings = toNumber(monthlySavings);
  if (savings <= 0) return { remaining, eta: null, reachable: false };

  const monthsNeeded = Math.ceil(remaining / savings);
  const eta = new Date();
  eta.setDate(1);
  eta.setMonth(eta.getMonth() + monthsNeeded);
  const etaValue = `${eta.getFullYear()}-${String(eta.getMonth() + 1).padStart(2, '0')}-01`;

  let reachable = true;
  if (goal.deadline) {
    const deadline = parseDate(goal.deadline);
    if (deadline) {
      const monthsAvailable = (deadline - new Date()) / (86400000 * 30.44);
      reachable = monthsAvailable >= monthsNeeded;
    }
  }

  return { remaining, eta: etaValue, reachable };
}

function forecastAverages(items, key) {
  const now = new Date();
  const groups = new Map();

  items.forEach((item) => {
    const date = parseDate(item.date);
    if (!date) return;
    const monthsBack = (now.getFullYear() - date.getFullYear()) * 12 + now.getMonth() - date.getMonth();
    if (monthsBack < 0 || monthsBack >= 6) return;
    const name = item[key] || 'Autre';
    if (!groups.has(name)) groups.set(name, { total: 0, months: new Set() });
    const group = groups.get(name);
    group.total += toNumber(item.amount);
    group.months.add(`${date.getFullYear()}-${date.getMonth()}`);
  });

  let recurring = 0;
  let variable = 0;
  groups.forEach((group) => {
    const average = group.total / 6;
    if (group.months.size >= 3) recurring += average;
    else variable += average;
  });

  return { recurring, variable };
}

export function buildForecast(revenus, depenses, months = 6) {
  const income = forecastAverages(revenus, 'source');
  const expense = forecastAverages(depenses, 'label');
  const monthlyRevenue = income.recurring + income.variable;
  const monthlyExpense = expense.recurring + expense.variable;
  const net = monthlyRevenue - monthlyExpense;
  let cumul = globalBalance(revenus, depenses);
  const rows = [];
  const now = new Date();

  for (let index = 0; index < months; index += 1) {
    const date = new Date(now.getFullYear(), now.getMonth() + index, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    cumul += net;
    rows.push({
      key,
      label: monthLabel(key),
      revenus: monthlyRevenue,
      depenses: monthlyExpense,
      net,
      cumul,
    });
  }

  return {
    rows,
    assumptions: {
      recurringIncome: income.recurring,
      variableIncome: income.variable,
      recurringExpense: expense.recurring,
      variableExpense: expense.variable,
    },
  };
}
