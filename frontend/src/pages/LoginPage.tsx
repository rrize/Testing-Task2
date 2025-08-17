import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { EmailHint, PasswordHint } from '../components/FieldHint';

export function LoginPage() {
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api.post('/auth/login', { email, password });
      nav('/todos');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed');
    }
  }

  const canSubmit = useMemo(() => email && password, [email, password]);

  return (
    <div className="container">
      <h2>Login</h2>
      <form onSubmit={onSubmit}>
        <div>
          <label>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <EmailHint value={email} />
        </div>
        <div>
          <label>Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <PasswordHint value={password} />
        </div>
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={!canSubmit}>Sign in</button>
      </form>
      <p className="help" style={{ marginTop: '0.75rem' }}>
        <Link to="/forgot-password">Forgot password?</Link>
      </p>
      <p className="help">
        No account? <Link to="/register">Register</Link>
      </p>
    </div>
  );
}


