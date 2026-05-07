'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LogOut,
  Settings,
  Bot,
  BriefcaseBusiness,
  FileText,
  FileSearch,
  GraduationCap,
  LayoutDashboard,
  PlayCircle,
  ShieldCheck,
  ShieldAlert,
  TrendingDown
} from 'lucide-react';
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { fetchApi } from '../lib/api';

export type UserRole = 'ADMIN' | 'DEMO_USER' | 'VIEWER';

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  isActive: boolean;
  lastLoginAt: string | null;
}

export interface AiRuntimeStatus {
  externalAiActive: boolean;
  provider: 'Mock' | 'OpenAI';
  message: string;
  syntheticDataNotice: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  canUseAi: boolean;
  canAdmin: boolean;
  aiRuntime: AiRuntimeStatus | null;
  refreshAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  canUseAi: false,
  canAdmin: false,
  aiRuntime: null,
  refreshAuth: async () => undefined
});

export function useAuth() {
  return useContext(AuthContext);
}

const navigation = [
  { href: '/general-briefing', label: 'General Briefing', icon: ShieldCheck },
  { href: '/', label: 'Overview', icon: LayoutDashboard },
  { href: '/vacancy', label: 'Vacancy', icon: BriefcaseBusiness },
  { href: '/attrition', label: 'Attrition', icon: TrendingDown },
  { href: '/career', label: 'Career', icon: GraduationCap },
  { href: '/scenario', label: 'Scenario', icon: PlayCircle },
  { href: '/assistant', label: 'AI Assistant', icon: Bot },
  { href: '/documents', label: 'Documents', icon: FileSearch },
  { href: '/report', label: 'Report', icon: FileText },
  { href: '/admin', label: 'Admin', icon: Settings, adminOnly: true }
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLogin = pathname === '/login';
  const [user, setUser] = useState<AuthUser | null>(null);
  const [aiRuntime, setAiRuntime] = useState<AiRuntimeStatus | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(!isLogin);

  async function refreshAuth() {
    const response = await fetchApi<{ user: AuthUser }>('/auth/me');
    setUser(response.user);
    const runtime = await fetchApi<AiRuntimeStatus>('/ai/runtime');
    setAiRuntime(runtime);
  }

  useEffect(() => {
    if (isLogin) {
      setLoadingAuth(false);
      setUser(null);
      setAiRuntime(null);
      return;
    }

    let mounted = true;
    setLoadingAuth(true);
    fetchApi<{ user: AuthUser }>('/auth/me')
      .then((response) => {
        if (mounted) {
          setUser(response.user);
        }
        return fetchApi<AiRuntimeStatus>('/ai/runtime');
      })
      .then((runtime) => {
        if (mounted) {
          setAiRuntime(runtime);
        }
      })
      .catch(() => {
        if (mounted) {
          setUser(null);
          setAiRuntime(null);
          router.replace('/login');
        }
      })
      .finally(() => {
        if (mounted) {
          setLoadingAuth(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, [isLogin, router]);

  async function logout() {
    await fetchApi('/auth/logout', { method: 'POST', body: JSON.stringify({}) }).catch(() => undefined);
    setUser(null);
    setAiRuntime(null);
    router.replace('/login');
  }

  const authValue = useMemo(
    () => ({
      user,
      canUseAi: user?.role === 'ADMIN' || user?.role === 'DEMO_USER',
      canAdmin: user?.role === 'ADMIN',
      aiRuntime,
      refreshAuth
    }),
    [user, aiRuntime]
  );

  if (isLogin) {
    return <AuthContext.Provider value={authValue}>{children}</AuthContext.Provider>;
  }

  if (loadingAuth || !user) {
    return (
      <div className="app-shell">
        <LoadingState />
      </div>
    );
  }

  return (
    <AuthContext.Provider value={authValue}>
      <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">AI Personnel Sandbox</p>
          <h1>Armádní demo analytika nad syntetickými personálními daty</h1>
        </div>
        <div className="topbar-actions">
          <div className="user-pill">
            <strong>{user.displayName}</strong>
            <span>{user.role}</span>
          </div>
          {user.role === 'ADMIN' && aiRuntime ? (
            <div className="user-pill">
              <strong>AI provider</strong>
              <span>{aiRuntime.provider}</span>
            </div>
          ) : null}
          <button className="secondary" onClick={logout} type="button">
            <LogOut size={17} aria-hidden />
            Logout
          </button>
          <div className="safety-pill">
            <ShieldAlert size={18} aria-hidden />
            <span>syntetická data, žádné automatizované rozhodnutí</span>
          </div>
        </div>
      </header>
      <nav className="nav-tabs" aria-label="Dashboard navigation">
        {navigation.filter((item) => !item.adminOnly || user.role === 'ADMIN').map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link className={active ? 'nav-tab active' : 'nav-tab'} href={item.href} key={item.href}>
              <Icon size={17} aria-hidden />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
      <main>{children}</main>
      </div>
    </AuthContext.Provider>
  );
}

export function Notice({ children }: { children: ReactNode }) {
  return (
    <section className="notice">
      <ShieldAlert size={20} aria-hidden />
      <p>{children}</p>
    </section>
  );
}

export function AiSafetyBadge({ useCase }: { useCase?: string }) {
  return (
    <div className="ai-badge-row">
      <span className="ai-badge">Syntetická data</span>
      <span className="ai-badge">Demo AI výstup</span>
      <span className="ai-badge">Není automatizované rozhodnutí</span>
      {useCase ? <span className="ai-badge use-case">{useCase}</span> : null}
    </div>
  );
}

export function AiRuntimeNotice() {
  const { aiRuntime } = useAuth();
  if (!aiRuntime || aiRuntime.externalAiActive) {
    return null;
  }
  return <div className="state ai-runtime">{aiRuntime.message}</div>;
}

export function MetricCard({
  label,
  value,
  detail,
  tone = 'neutral'
}: {
  label: string;
  value: string | number;
  detail?: string;
  tone?: 'neutral' | 'blue' | 'amber' | 'red' | 'green';
}) {
  return (
    <article className={`metric-card tone-${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
      {detail ? <small>{detail}</small> : null}
    </article>
  );
}

export function Section({
  title,
  children,
  actions
}: {
  title: string;
  children: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <section className="section">
      <div className="section-heading">
        <h2>{title}</h2>
        {actions}
      </div>
      {children}
    </section>
  );
}

export function BarList({
  items,
  labelKey,
  valueKey,
  max,
  valueSuffix = ''
}: {
  items: Array<Record<string, string | number>>;
  labelKey: string;
  valueKey: string;
  max?: number;
  valueSuffix?: string;
}) {
  const computedMax = max ?? Math.max(1, ...items.map((item) => Number(item[valueKey] ?? 0)));

  return (
    <div className="bar-list">
      {items.map((item) => {
        const value = Number(item[valueKey] ?? 0);
        const width = Math.max(4, Math.round((value / computedMax) * 100));
        return (
          <div className="bar-row" key={`${item[labelKey]}-${value}`}>
            <div className="bar-label">
              <span>{item[labelKey]}</span>
              <strong>
                {value}
                {valueSuffix}
              </strong>
            </div>
            <div className="bar-track" aria-hidden>
              <div className="bar-fill" style={{ width: `${width}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function LoadingState() {
  return <div className="state">Načítám analytická data...</div>;
}

export function ErrorState({ message }: { message: string }) {
  return <div className="state error">Nepodařilo se načíst data: {message}</div>;
}

export function DataTable({
  columns,
  rows
}: {
  columns: Array<{ key: string; label: string; render?: (row: Record<string, unknown>) => ReactNode }>;
  rows: Array<Record<string, unknown>>;
}) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key}>{column.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={String(row.id ?? row.code ?? row.syntheticPersonId ?? index)}>
              {columns.map((column) => (
                <td key={column.key}>{column.render ? column.render(row) : String(row[column.key] ?? '')}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function RiskHeatmap({
  items,
  labelKey,
  valueKey
}: {
  items: Array<Record<string, string | number>>;
  labelKey: string;
  valueKey: string;
}) {
  return (
    <div className="heatmap-grid">
      {items.map((item) => {
        const value = Number(item[valueKey] ?? 0);
        const level = value >= 0.7 ? 'critical' : value >= 0.55 ? 'high' : value >= 0.4 ? 'medium' : 'low';
        return (
          <div className={`heat-cell ${level}`} key={`${item[labelKey]}-${value}`}>
            <span>{item[labelKey]}</span>
            <strong>{value}</strong>
          </div>
        );
      })}
    </div>
  );
}
