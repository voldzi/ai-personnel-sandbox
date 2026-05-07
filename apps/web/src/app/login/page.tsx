'use client';

import { LockKeyhole, ShieldAlert } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { fetchApi } from '../../lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function login(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await fetchApi('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      router.replace('/general-briefing');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Přihlášení selhalo.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-panel">
        <div className="login-brand">
          <ShieldAlert size={28} aria-hidden />
          <div>
            <p className="eyebrow">AI Personnel Sandbox</p>
            <h1>Lokální přihlášení</h1>
          </div>
        </div>
        <p className="login-copy">Demo je chráněné lokálním účtem. Aplikace používá výhradně syntetická data.</p>
        <form onSubmit={login}>
          <div className="field">
            <label htmlFor="email">E-mail</label>
            <input id="email" autoComplete="email" onChange={(event) => setEmail(event.target.value)} required type="email" value={email} />
          </div>
          <div className="field">
            <label htmlFor="password">Heslo</label>
            <input
              id="password"
              autoComplete="current-password"
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </div>
          {error ? <p className="state error">{error}</p> : null}
          <button disabled={loading} type="submit">
            <LockKeyhole size={17} aria-hidden />
            Přihlásit
          </button>
        </form>
      </section>
    </main>
  );
}
