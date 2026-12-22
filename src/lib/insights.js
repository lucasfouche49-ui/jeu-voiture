import { clientBreakdown, sumAmount } from '@/lib/finance';
import { toNumber } from '@/lib/format';

export function clientDependency(revenus, clients) {
  const [topClient] = clientBreakdown(revenus, clients);
  if (!topClient || topClient.total <= 0 || topClient.share < 40) return null;
  return {
    type: 'dependency',
    topClient: topClient.name,
    share: topClient.share,
    message: `Ta dépendance à ${topClient.name} représente ${Math.round(topClient.share)} % de tes revenus encaissés.`,
  };
}

export function healthScore({ series, revenus, depenses, clients }) {
  const received = sumAmount(revenus.filter((item) => item.status === 'recu'));
  const pending = sumAmount(revenus.filter((item) => item.status !== 'recu'));
  const balance = received - sumAmount(depenses);
  const dependency = clientDependency(revenus, clients);
  let score = 75;
  const tips = [];

  if (balance < 0) {
    score -= 20;
    tips.push('Tes dépenses dépassent tes revenus encaissés ce mois-ci.');
  } else {
    tips.push('Ton solde global reste positif.');
  }
  if (received > 0 && pending > received * 0.5) {
    score -= 10;
    tips.push('Relance les factures en attente pour améliorer ta trésorerie.');
  }
  if (dependency) {
    score -= 15;
    tips.push(`Diversifie tes clients : ${dependency.topClient} représente ${Math.round(dependency.share)} % de tes revenus.`);
  }
  if (series.length > 1 && series.at(-1).net > series.at(-2).net) {
    score += 5;
    tips.push('Ton solde net progresse par rapport au mois dernier.');
  }

  return { score: Math.max(0, Math.min(100, score)), tips: tips.slice(0, 3) };
}

export function detectAnomalies(depenses) {
  if (depenses.length < 3) return [];
  const average = sumAmount(depenses) / depenses.length;
  return depenses
    .filter((item) => toNumber(item.amount) > average * 1.8)
    .sort((a, b) => toNumber(b.amount) - toNumber(a.amount))
    .slice(0, 3)
    .map((item) => ({
      id: item.id,
      label: item.label,
      amount: toNumber(item.amount),
      date: item.date,
      message: `${item.label} dépasse 1,8× ta dépense moyenne.`,
    }));
}
