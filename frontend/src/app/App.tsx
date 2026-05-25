import { useState, type FormEvent } from 'react';

import { Dashboard } from '../features/dashboard/Dashboard';
import { login, register, seedDemoData } from '../features/auth/authApi';
import type { AuthResponse } from '../features/auth/types';

const STORAGE_KEY = 'taskflow.auth';

function readStoredAuth(): AuthResponse | null {
  const value = localStorage.getItem(STORAGE_KEY);
  return value ? (JSON.parse(value) as AuthResponse) : null;
}

function AuthScreen({ onAuthenticated }: { onAuthenticated: (auth: AuthResponse) => void }) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('Demo Manager');
  const [email, setEmail] = useState('demo@example.com');
  const [password, setPassword] = useState('DemoPass123');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  async function finishAuth(request: Promise<AuthResponse>) {
    setError('');
    setIsLoading(true);
    try {
      const auth = await request;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
      onAuthenticated(auth);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mode === 'register') {
      void finishAuth(register({ email, password, full_name: fullName }));
      return;
    }
    void finishAuth(login({ email, password }));
  }

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <div>
          <span className="brand__mark">T</span>
          <p className="eyebrow">TaskFlow</p>
          <h1>Sign in to your task workspace</h1>
          <p className="auth-panel__copy">
            Use the demo button to upload sample projects and tasks to PostgreSQL, then explore
            the working dashboard.
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="segmented-control" aria-label="Authentication mode">
            <button type="button" className={mode === 'login' ? 'is-active' : ''} onClick={() => setMode('login')}>
              Login
            </button>
            <button type="button" className={mode === 'register' ? 'is-active' : ''} onClick={() => setMode('register')}>
              Register
            </button>
          </div>

          {mode === 'register' && (
            <label>
              Full name
              <input value={fullName} onChange={(event) => setFullName(event.target.value)} required />
            </label>
          )}
          <label>
            Email
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </label>
          <label>
            Password
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
          </label>

          {error && <p className="form-error">{error}</p>}

          <button className="primary-action primary-action--wide" type="submit" disabled={isLoading}>
            {isLoading ? 'Please wait' : mode === 'register' ? 'Create account' : 'Login'}
          </button>
          <button className="secondary-action" type="button" onClick={() => void finishAuth(seedDemoData())} disabled={isLoading}>
            Seed demo data and enter
          </button>
        </form>
      </section>
    </main>
  );
}

export function App() {
  const [auth, setAuth] = useState<AuthResponse | null>(() => readStoredAuth());

  function logout() {
    localStorage.removeItem(STORAGE_KEY);
    setAuth(null);
  }

  if (!auth) {
    return <AuthScreen onAuthenticated={setAuth} />;
  }

  return <Dashboard auth={auth} onLogout={logout} />;
}
