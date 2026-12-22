import { NavLink, Navigate, Route, Routes } from 'react-router-dom';
import {
  ArrowDownLeft, ArrowUpRight, LayoutDashboard, Settings, SlidersHorizontal,
  Target, TrendingUp, Users, WalletCards,
} from 'lucide-react';
import { FinanceProvider } from '@/hooks/useFinance';
import Dashboard from '@/pages/Dashboard';
import Revenus from '@/pages/Revenus';
import Depenses from '@/pages/Depenses';
import Clients from '@/pages/Clients';
import Objectifs from '@/pages/Objectifs';
import Previsions from '@/pages/Previsions';
import Simulateur from '@/pages/Simulateur';
import Parametres from '@/pages/Parametres';

const links = [
  { to: '/', label: 'Tableau de bord', icon: LayoutDashboard, end: true },
  { to: '/revenus', label: 'Revenus', icon: ArrowDownLeft },
  { to: '/depenses', label: 'Dépenses', icon: ArrowUpRight },
  { to: '/clients', label: 'Clients', icon: Users },
  { to: '/objectifs', label: 'Objectifs', icon: Target },
  { to: '/previsions', label: 'Prévisions', icon: TrendingUp },
  { to: '/simulateur', label: 'Simulateur', icon: SlidersHorizontal },
  { to: '/parametres', label: 'Paramètres', icon: Settings },
];

export default function App() {
  return (
    <FinanceProvider>
      <div className="min-h-screen">
        <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
            <NavLink to="/" className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-primary text-primary-foreground">
                <WalletCards className="h-4 w-4" />
              </span>
              <span className="font-heading text-sm font-semibold">Finance perso & pro</span>
            </NavLink>
            <nav className="flex gap-1 overflow-x-auto" aria-label="Navigation principale">
              {links.map((link) => {
                const Icon = link.icon;
                return (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.end}
                    className={({ isActive }) => `inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-[11px] font-medium transition-colors ${isActive ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'}`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {link.label}
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/revenus" element={<Revenus />} />
            <Route path="/depenses" element={<Depenses />} />
            <Route path="/clients" element={<Clients />} />
            <Route path="/objectifs" element={<Objectifs />} />
            <Route path="/previsions" element={<Previsions />} />
            <Route path="/simulateur" element={<Simulateur />} />
            <Route path="/parametres" element={<Parametres />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <footer className="mx-auto max-w-7xl px-4 pb-6 text-center text-[10px] text-muted-foreground sm:px-6 lg:px-8">
          Tes données sont stockées localement dans ce navigateur.
        </footer>
      </div>
    </FinanceProvider>
  );
}
