import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { EmailHint, PasswordHint } from '../components/FieldHint';

export function RegisterPage() {
  const nav = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api.post('/auth/register', { name, email, password });
      nav('/todos');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  }

  const canSubmit = useMemo(() => name && email && password, [name, email, password]);

  return (
    <div className="container">
      <h2>Register</h2>
      <form onSubmit={onSubmit}>
        <div>
          <label>Name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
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
        <button type="submit" disabled={!canSubmit}>Create account</button>
      </form>
      <p className="help" style={{ marginTop: '0.75rem' }}>
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </div>
  );
}


