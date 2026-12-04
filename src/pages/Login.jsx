import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Logo } from '../components/Icons.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { USE_MOCK } from '../api/client.js';

export default function Login() {
  const { user, signIn } = useAuth();
  const [email, setEmail] = useState(USE_MOCK ? 'admin@weddingplus.local' : '');
  const [password, setPassword] = useState(USE_MOCK ? 'password123' : '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await signIn({ email: email.trim(), password });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={onSubmit}>
        <Logo />
        <h1>Masuk Admin</h1>
        <p className="muted">Kelola mitra, pengguna, dan kategori layanan Wedding+.</p>

        <label className="field">
          <span>Email</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@weddingplus.local" required autoFocus />
        </label>
        <label className="field">
          <span>Password</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required />
        </label>

        <p className="forgot-link">
          <Link to="/forgot-password" className="link">
            Lupa password?
          </Link>
        </p>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <button className="btn btn-primary btn-block" disabled={busy}>
          {busy ? 'Memproses…' : 'Masuk'}
        </button>

        {USE_MOCK && <p className="hint">Mode data dummy: email apa pun dengan password minimal 8 karakter dapat masuk.</p>}
      </form>
    </div>
  );
}
