import React, { useMemo, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { PasswordHint } from '../components/FieldHint';

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const nav = useNavigate();
  const token = params.get('token') || '';
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      // Send token in both body and query to avoid any proxy/body parsing edge cases
      await api.post(`/auth/reset-password${token ? `?token=${encodeURIComponent(token)}` : ''}` , { token, password });
      nav('/login');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Reset failed');
    }
  }

  const canSubmit = useMemo(() => Boolean(password), [password]);

  return (
    <div className="container">
      <h2>Reset password</h2>
      <form onSubmit={onSubmit}>
        <div>
          <label>New password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <PasswordHint value={password} />
        </div>
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={!canSubmit}>Update password</button>
      </form>
    </div>
  );
}


