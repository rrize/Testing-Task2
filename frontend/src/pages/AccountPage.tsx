import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { Link, useNavigate } from 'react-router-dom';

export function AccountPage() {
  const nav = useNavigate();
  const [me, setMe] = useState<{ id: string; name: string; email: string } | null>(null);

  useEffect(() => {
    api
      .get('/account')
      .then((r) => setMe(r.data))
      .catch(() => nav('/login'));
  }, [nav]);

  async function logout() {
    await api.post('/auth/logout');
    nav('/login');
  }

  return (
    <>
      <div className="topbar">
        <h2>Your account</h2>
        <div className="row">
          {me ? <span>Hi, {me.name}!</span> : <Link to="/login">Login</Link>}
          <button onClick={logout}>Logout</button>
        </div>
      </div>
      <div className="card">
        {me ? (
          <div>
            <p><strong>Name:</strong> {me.name}</p>
            <p><strong>Email:</strong> {me.email}</p>
          </div>
        ) : (
          <p className="help">Loading your profile...</p>
        )}
      </div>
    </>
  );
}


