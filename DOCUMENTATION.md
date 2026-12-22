# Documentation du projet Finance perso & pro

## 1. Résumé pour un débutant

Ce projet est une application web de gestion de finances personnelles et professionnelles. Elle permet de suivre des revenus, des dépenses, des clients, des impayés, des objectifs d’épargne, des prévisions de trésorerie et des scénarios.

Le site est actuellement en ligne à cette adresse :

https://finance-lafouche.vercel.app/

Le code source se trouve sur GitHub :

https://github.com/lucasfouche49-ui/jeu-voiture

Les données sont enregistrées dans le navigateur avec `localStorage`. Il n’y a pas de compte utilisateur, de backend et de synchronisation entre les appareils.

## 2. Historique de la discussion

1. Des extraits React ont été fournis pour créer une application financière.
2. Une partie de ces extraits dépendait de Base44, notamment pour l’authentification, la réinitialisation du mot de passe, le MFA et l’OAuth.
3. Le dépôt GitHub contient au départ un petit jeu de voiture dans `index.html`.
4. Le jeu a été remplacé par une application React/Vite autonome.
5. Les dépendances à Base44 ont été exclues du projet intégré.
6. Les pages Finance ont été ajoutées progressivement.
7. Le site a été publié sur Vercel.
8. La configuration Vercel a été ajoutée pour éviter les erreurs 404 lors de l’actualisation des routes.
9. Les pull requests #1 et #2 ont été fusionnées dans `main`.

## 3. Fonctionnalités actuelles

| Page | Fonction |
| --- | --- |
| Tableau de bord | Revenus, dépenses, solde, épargne, graphique sur 12 mois, score financier, réserve fiscale et alertes |
| Revenus | Ajout, modification et suppression des revenus avec statut d’encaissement |
| Dépenses | Ajout, modification et suppression des dépenses personnelles et professionnelles |
| Clients | Suivi de la part de chaque client, des montants en attente et des retards |
| Objectifs | Objectifs d’épargne, progression, contributions et date prévisionnelle |
| Prévisions | Trésorerie projetée à 3, 6 ou 12 mois et détail mois par mois |
| Simulateur | Scénarios de perte d’un client, de hausse des tarifs ou de dépense imprévue |
| Paramètres | Devise, taux fiscal, objectif d’épargne, catégories et données de démonstration |

Des données d’exemple sur 12 mois sont disponibles pour découvrir l’application. Elles peuvent être effacées depuis le tableau de bord ou les paramètres.

## 4. Architecture technique

Technologies utilisées :

- React
- Vite
- Tailwind CSS
- React Router
- Lucide React pour les icônes
- SVG pour les graphiques, sans dépendance de visualisation supplémentaire

Le stockage local utilise la clé :

```text
finance-personnelle-v1
```

Structure principale :

```text
src/
├── components/
│   ├── charts/
│   ├── dashboard/
│   ├── goals/
│   ├── movements/
│   └── ui/
├── data/
├── hooks/
├── lib/
├── pages/
├── App.jsx
├── main.jsx
└── styles.css
```

Fichiers importants :

- `src/hooks/useFinance.jsx` : état global et persistance locale
- `src/lib/finance.js` : calculs financiers
- `src/lib/format.js` : formats de dates et de montants
- `src/pages/` : pages de l’application
- `vercel.json` : réécriture des routes pour les applications monopage

## 5. Données et calculs

Les données principales sont :

- `revenus`
- `depenses`
- `clients`
- `objectifs`
- `settings`

Les calculs principaux sont :

- `monthlySeries` : séries mensuelles de revenus et dépenses
- `clientBreakdown` : répartition des revenus par client
- `taxReserve` : estimation de la réserve fiscale
- `buildForecast` : projection de trésorerie
- `goalProjection` : date prévisionnelle d’un objectif
- `globalBalance` : solde global
- `averageMonthlyNet` : capacité d’épargne moyenne

Le taux fiscal est stocké sous forme décimale dans les données, par exemple `0.25` pour 25 %. L’écran Paramètres affiche et saisit ce taux en pourcentage.

## 6. Base44 : état précis

Il faut distinguer deux choses.

### Dans le dépôt actuel

Le code intégré au dépôt ne contient pas les modules Base44. Les pages d’authentification, de MFA, d’inscription, de réinitialisation du mot de passe et d’OAuth fournies pendant la discussion n’ont pas été ajoutées.

### Dans les extraits fournis pendant la discussion

Des traces Base44 subsistent encore dans plusieurs extraits, notamment :

- `base44` dans les pages de connexion, d’inscription et de réinitialisation
- `base44Client`
- `authMfa`, `authMfaFlow` et `MfaFlow`
- `OAuthConsent` et les appels `/api/apps/.../mcp/...`
- les composants d’authentification comme `AuthLayout`, `MfaScreen` et `GoogleIcon`

Ces extraits ne doivent pas être copiés tels quels dans le projet.

Pour éliminer complètement Base44, il faut :

1. Supprimer les imports et appels `base44`.
2. Ne pas intégrer les pages MFA et OAuth liées à ce service.
3. Si des comptes utilisateurs sont nécessaires, choisir un backend d’authentification et réécrire ces écrans.
4. Ne pas simuler une connexion ou une réinitialisation de mot de passe sans backend.

## 7. Lancer le site en local sous Windows

Prérequis : Node.js 20 ou plus, idéalement via `fnm`.

Dans PowerShell :

```powershell
Set-Location $env:USERPROFILE
git clone https://github.com/lucasfouche49-ui/jeu-voiture.git
Set-Location .\jeu-voiture
git checkout main
fnm env --use-on-cd --shell powershell | Out-String | Invoke-Expression
npm install
npm run dev
```

Ouvrir ensuite :

```text
http://localhost:5173/
```

Le terminal doit rester ouvert pendant l’utilisation. Pour arrêter le serveur, utiliser `Ctrl+C`.

## 8. Déployer sur Vercel

Le projet Vercel utilisé est `finance-lafouche`.

Depuis le dossier du projet, avec Vercel CLI connecté :

```powershell
npx vercel@latest login
npx vercel@latest --prod
```

Si Vercel demande de lier à un projet existant, sélectionner `finance-lafouche`.

Pour les variables d’environnement de développement, répondre `no`, car l’application n’en utilise pas.

La configuration `vercel.json` ajoute une réécriture vers `index.html`. Elle permet d’ouvrir directement des routes comme `/revenus`, `/clients` ou `/objectifs` sans erreur 404.

## 9. Vérifications effectuées

Commandes :

```powershell
npm run build
npm audit
```

Résultats :

- build de production réussi
- audit npm sans vulnérabilité
- accueil vérifié sur Vercel
- routes `/revenus`, `/depenses`, `/clients`, `/objectifs`, `/previsions`, `/simulateur` et `/parametres` vérifiées en HTTP 200

## 10. Améliorations restantes

### Prioritaires

1. Nettoyer les extraits Base44 fournis pendant la discussion.
2. Ajouter des tests unitaires pour `src/lib/finance.js`.
3. Ajouter une CI GitHub Actions pour exécuter le build et l’audit à chaque PR.
4. Ajouter l’export et l’import des données en JSON ou CSV.
5. Prévoir des sauvegardes, car `localStorage` peut être effacé.

### Fonctionnelles

1. Détecter les doublons de dépenses.
2. Détecter les hausses de prix d’abonnements.
3. Affiner les prévisions avec des revenus réellement récurrents ou variables.
4. Ajouter des objectifs récurrents et des alertes d’échéance.
5. Prévoir une authentification réelle si un usage multi-utilisateur est nécessaire.

### Technique

1. Tester l’accessibilité et le responsive mobile.
2. Ajouter des tests end-to-end pour les parcours principaux.
3. Optimiser la taille du bundle si nécessaire.
4. Documenter les règles de calcul pour les utilisateurs.

### Visibilité

1. Ajouter le site à Google Search Console.
2. Demander l’indexation de l’URL de production.
3. Vérifier les métadonnées et le titre des pages.

## 11. Sécurité et limites

- Ne jamais commit de token, mot de passe, clé API ou fichier `.env`.
- Ne pas exposer le serveur de développement avec `--host` si ce n’est pas voulu.
- `localStorage` ne convient pas à un usage multi-utilisateur ou sensible.
- Une authentification réelle nécessite un backend et une gestion sécurisée des sessions.

## 12. Liens utiles

- Site en ligne : https://finance-lafouche.vercel.app/
- Dépôt GitHub : https://github.com/lucasfouche49-ui/jeu-voiture
- Pull request #1 : https://github.com/lucasfouche49-ui/jeu-voiture/pull/1
- Pull request #2 : https://github.com/lucasfouche49-ui/jeu-voiture/pull/2
