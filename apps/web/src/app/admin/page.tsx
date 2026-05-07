'use client';

import { RotateCcw, UserPlus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { DataTable, ErrorState, LoadingState, Notice, Section, useAuth } from '../../components/ui';
import { fetchApi } from '../../lib/api';

interface AdminUser {
  id: string;
  email: string;
  displayName: string;
  role: 'ADMIN' | 'DEMO_USER' | 'VIEWER';
  isActive: boolean;
  lastLoginAt: string | null;
}

interface AiAdminStatus {
  requestedProvider: string;
  provider: string;
  model: string;
  external: boolean;
  configured: boolean;
  fallbackReason: string | null;
  auditEnabled: boolean;
  syntheticOnly: boolean;
  requestTimeoutMs: number;
  maxPromptChars: number;
}

export default function AdminPage() {
  const { canAdmin } = useAuth();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [aiStatus, setAiStatus] = useState<AiAdminStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    email: 'demo.user@example.com',
    displayName: 'Demo User',
    password: 'DemoUser123!',
    role: 'DEMO_USER'
  });

  async function loadUsers() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchApi<{ users: AdminUser[] }>('/admin/users');
      const status = await fetchApi<AiAdminStatus>('/ai/status');
      setUsers(response.users);
      setAiStatus(status);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Nepodařilo se načíst uživatele.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (canAdmin) {
      void loadUsers();
    } else {
      setLoading(false);
    }
  }, [canAdmin]);

  async function createUser(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await fetchApi('/admin/users', { method: 'POST', body: JSON.stringify(form) });
    await loadUsers();
  }

  async function deactivate(id: string) {
    await fetchApi(`/admin/users/${id}/deactivate`, { method: 'PATCH', body: JSON.stringify({}) });
    await loadUsers();
  }

  async function resetPassword(id: string) {
    const password = window.prompt('Nové heslo musí mít alespoň 12 znaků, malé/velké písmeno, číslici a speciální znak.');
    if (!password) return;
    await fetchApi(`/admin/users/${id}/reset-password`, { method: 'POST', body: JSON.stringify({ password }) });
  }

  if (!canAdmin) return <ErrorState message="Admin stránka je dostupná pouze pro roli ADMIN." />;
  if (loading) return <LoadingState />;

  return (
    <>
      <Notice>Demo používá výhradně syntetická data. Správa uživatelů je lokální, bez AD/LDAP/externí identity.</Notice>
      <Section title="AI Gateway status">
        {aiStatus ? (
          <div className="metric-grid">
            <MetricStatus label="AI provider" value={`${aiStatus.provider} / ${aiStatus.model}`} />
            <MetricStatus label="Externí AI" value={aiStatus.external ? 'Aktivní' : 'Mock fallback'} />
            <MetricStatus label="Audit" value={aiStatus.auditEnabled ? 'Zapnutý' : 'Vypnutý'} />
            <MetricStatus label="Synthetic only" value={aiStatus.syntheticOnly ? 'Ano' : 'Ne'} />
          </div>
        ) : (
          <div className="state">AI status není dostupný.</div>
        )}
        {aiStatus?.fallbackReason ? <p className="state">{aiStatus.fallbackReason}</p> : null}
      </Section>
      <Section title="Vytvořit uživatele">
        <form className="form-grid" onSubmit={createUser}>
          <div className="field">
            <label htmlFor="newEmail">E-mail</label>
            <input id="newEmail" onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} type="email" value={form.email} />
          </div>
          <div className="field">
            <label htmlFor="displayName">Jméno</label>
            <input id="displayName" onChange={(event) => setForm((current) => ({ ...current, displayName: event.target.value }))} value={form.displayName} />
          </div>
          <div className="field">
            <label htmlFor="newPassword">Dočasné heslo</label>
            <input id="newPassword" onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))} type="password" value={form.password} />
          </div>
          <div className="field">
            <label htmlFor="role">Role</label>
            <select id="role" onChange={(event) => setForm((current) => ({ ...current, role: event.target.value }))} value={form.role}>
              <option value="DEMO_USER">DEMO_USER</option>
              <option value="VIEWER">VIEWER</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </div>
          <div className="button-row">
            <button type="submit">
              <UserPlus size={17} aria-hidden />
              Vytvořit
            </button>
            <button className="secondary" onClick={loadUsers} type="button">
              <RotateCcw size={17} aria-hidden />
              Obnovit
            </button>
          </div>
        </form>
        {error ? <p className="state error">{error}</p> : null}
      </Section>
      <Section title="Lokální uživatelé">
        <DataTable
          rows={users as unknown as Array<Record<string, unknown>>}
          columns={[
            { key: 'email', label: 'E-mail' },
            { key: 'displayName', label: 'Jméno' },
            { key: 'role', label: 'Role' },
            { key: 'isActive', label: 'Aktivní' },
            { key: 'lastLoginAt', label: 'Poslední login' },
            {
              key: 'actions',
              label: 'Akce',
              render: (row) => (
                <div className="button-row">
                  <button className="secondary" onClick={() => resetPassword(String(row.id))} type="button">
                    Reset hesla
                  </button>
                  <button className="secondary" disabled={row.isActive === false} onClick={() => deactivate(String(row.id))} type="button">
                    Deaktivovat
                  </button>
                </div>
              )
            }
          ]}
        />
      </Section>
    </>
  );
}

function MetricStatus({ label, value }: { label: string; value: string }) {
  return (
    <article className="metric-card tone-blue">
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}
