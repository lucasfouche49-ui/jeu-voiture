function isoDate(monthOffset, day) {
  const now = new Date();
  const date = new Date(now.getFullYear(), now.getMonth() + monthOffset, day);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function createDemoData() {
  const clients = [
    { id: 'client-studio', name: 'Studio Nord', email: 'contact@studionord.fr', payment_terms: 30, is_demo: true },
    { id: 'client-cafe', name: 'Café Lumière', email: 'bonjour@cafelumiere.fr', payment_terms: 15, is_demo: true },
    { id: 'client-atelier', name: 'Atelier Martin', email: 'martin@ateliermartin.fr', payment_terms: 30, is_demo: true },
  ];
  const revenus = [];
  const depenses = [];

  for (let offset = 11; offset >= 0; offset -= 1) {
    const current = offset === 0;
    const index = 11 - offset;
    revenus.push(
      {
        id: `demo-r-studio-${offset}`,
        source: 'Studio Nord',
        amount: 2400 + index * 40,
        date: isoDate(offset, current ? 8 : 5),
        category: 'Prestation',
        status: current ? 'en_attente' : 'recu',
        scope: 'pro',
        note: 'Facture mensuelle',
      },
      {
        id: `demo-r-cafe-${offset}`,
        source: 'Café Lumière',
        amount: 620 + index * 12,
        date: isoDate(offset, current ? 3 : 12),
        category: 'Design',
        status: current ? 'en_retard' : 'recu',
        scope: 'pro',
        note: 'Identité visuelle',
        lateDays: current ? 12 : 0,
      },
      {
        id: `demo-r-atelier-${offset}`,
        source: 'Atelier Martin',
        amount: 900 + index * 20,
        date: isoDate(offset, 20),
        category: 'Consulting',
        status: 'recu',
        scope: 'pro',
        note: 'Mission ponctuelle',
      },
    );
    depenses.push(
      {
        id: `demo-d-loyer-${offset}`,
        label: 'Loyer atelier',
        amount: 1200,
        date: isoDate(offset, 2),
        category: 'Logement',
        scope: 'pro',
        note: 'Espace de travail',
      },
      {
        id: `demo-d-courses-${offset}`,
        label: 'Courses',
        amount: 420 + index * 8,
        date: isoDate(offset, 10),
        category: 'Alimentation',
        scope: 'perso',
        note: '',
      },
      {
        id: `demo-d-outils-${offset}`,
        label: 'Logiciels',
        amount: 89,
        date: isoDate(offset, 15),
        category: 'Logiciels',
        scope: 'pro',
        note: 'Abonnements',
      },
      {
        id: `demo-d-resto-${offset}`,
        label: 'Restaurant',
        amount: 180 + index * 9,
        date: isoDate(offset, 18),
        category: 'Loisirs',
        scope: 'perso',
        note: '',
      },
    );
  }

  return {
    revenus,
    depenses,
    clients,
    objectifs: [
      {
        id: 'objective-safety',
        name: 'Fonds de sécurité',
        target_amount: 10000,
        current_amount: 6500,
        deadline: isoDate(8, 1),
      },
    ],
    settings: {
      currency: 'EUR',
      tax_rate: 0.25,
      stability: 'stable',
      savings_target: 500,
      income_categories: ['Prestation', 'Consulting', 'Design'],
      expense_categories: ['Logement', 'Alimentation', 'Logiciels', 'Loisirs', 'Transport'],
      demo_seeded: true,
    },
  };
}
