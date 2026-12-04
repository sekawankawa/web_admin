import { useState } from 'react';
import { Link } from 'react-router-dom';
import { forgotPassword } from '../api/admin.js';
import { Logo } from '../components/Icons.jsx';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await forgotPassword(email.trim());
      setMessage(res?.message || 'Jika email terdaftar, instruksi reset password telah dikirim');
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
        <h1>Lupa Password</h1>
        <p className="muted">Masukkan email akun admin. Tautan reset akan dikirim jika email terdaftar.</p>

        {message ? (
          <>
            <p className="notice notice-ok">{message}</p>
            <Link to="/login" className="btn btn-outline btn-block">
              Kembali ke halaman masuk
            </Link>
          </>
        ) : (
          <>
            <label className="field">
              <span>Email</span>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
            </label>
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <button className="btn btn-primary btn-block" disabled={busy}>
              {busy ? 'Mengirim…' : 'Kirim Tautan Reset'}
            </button>
            <p className="hint">
              <Link to="/login" className="link">
                Kembali ke halaman masuk
              </Link>
            </p>
          </>
        )}
      </form>
    </div>
  );
}
