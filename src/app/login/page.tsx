'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('james@jdnexus.co');
  const [password, setPassword] = useState('hive2026');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await signIn('credentials', { email, password, redirect: false });
    setLoading(false);
    if (res?.error) {
      setError('Invalid email or password');
    } else {
      router.push('/');
    }
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'grid', placeItems: 'center',
      background: '#1F4D4A', fontFamily: 'Plus Jakarta Sans, sans-serif',
    }}>
      <form onSubmit={handleSubmit} style={{
        background: '#fff', borderRadius: 16, padding: 40, width: 360,
        boxShadow: '0 20px 60px rgba(0,0,0,.3)',
      }}>
        <div style={{ fontFamily: 'Sora, sans-serif', fontSize: 28, fontWeight: 800, color: '#1F4D4A', marginBottom: 4 }}>
          HIVE
        </div>
        <div style={{ fontSize: 13, color: '#888', marginBottom: 24 }}>
          Marketing OS by JD Nexus
        </div>

        <label style={{ fontSize: 12, fontWeight: 600, color: '#333' }}>Email</label>
        <input
          type="email" value={email} onChange={e => setEmail(e.target.value)}
          style={{ width: '100%', padding: '10px 12px', marginTop: 6, marginBottom: 16, borderRadius: 8, border: '1px solid #ddd', fontSize: 14 }}
        />

        <label style={{ fontSize: 12, fontWeight: 600, color: '#333' }}>Password</label>
        <input
          type="password" value={password} onChange={e => setPassword(e.target.value)}
          style={{ width: '100%', padding: '10px 12px', marginTop: 6, marginBottom: 20, borderRadius: 8, border: '1px solid #ddd', fontSize: 14 }}
        />

        {error && <div style={{ color: '#c0392b', fontSize: 13, marginBottom: 12 }}>{error}</div>}

        <button type="submit" disabled={loading} style={{
          width: '100%', padding: '12px', borderRadius: 8, border: 'none',
          background: '#F2994A', color: '#fff', fontWeight: 700, fontSize: 14, cursor: 'pointer',
        }}>
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  );
}
