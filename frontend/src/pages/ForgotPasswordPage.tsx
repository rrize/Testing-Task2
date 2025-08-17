import React, { useState } from 'react';
import { api } from '../api/client';
import { EmailHint } from '../components/FieldHint';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to send email');
    }
  }

  return (
    <div className="container">
      <h2>Forgot password</h2>
      {sent ? (
        <p className="ok">Check your email inbox for the reset link.</p>
      ) : (
        <form onSubmit={onSubmit}>
          <div>
            <label>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <EmailHint value={email} />
          </div>
          {error && <p className="error">{error}</p>}
          <button type="submit">Send reset link</button>
        </form>
      )}
    </div>
  );
}


