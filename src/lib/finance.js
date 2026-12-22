import { toNumber } from '@/lib/format';

const MONTHS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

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
