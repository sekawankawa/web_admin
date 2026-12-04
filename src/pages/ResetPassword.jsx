import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { resetPassword } from '../api/admin.js';
import { Logo } from '../components/Icons.jsx';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const [token, setToken] = useState(params.get('token') || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    if (newPassword.length < 8 || newPassword.length > 16) return setError('Password baru harus 8–16 karakter.');
    if (!/^(?=.*[A-Za-z])(?=.*\d).+$/.test(newPassword)) return setError('Password baru harus mengandung huruf dan angka.');
    if (newPassword !== confirmPassword) return setError('Konfirmasi password tidak sama dengan password baru.');
    setBusy(true);
    try {
      await resetPassword({ token: token.trim(), newPassword, confirmPassword });
      setDone(true);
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
        <h1>Reset Password</h1>
        <p className="muted">Buat password baru untuk akun admin Anda.</p>

        {done ? (
          <>
            <p className="notice notice-ok">Password berhasil diubah. Silakan masuk dengan password baru.</p>
            <Link to="/login" className="btn btn-primary btn-block">
              Masuk
            </Link>
          </>
        ) : (
          <>
            {!params.get('token') && (
              <label className="field">
                <span>Token reset</span>
                <input value={token} onChange={(e) => setToken(e.target.value)} required />
              </label>
            )}
            <label className="field">
              <span>Password baru</span>
              <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} autoComplete="new-password" required />
            </label>
            <label className="field">
              <span>Konfirmasi password baru</span>
              <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} autoComplete="new-password" required />
            </label>
            <p className="muted small field-hint">8–16 karakter, harus mengandung huruf dan angka.</p>
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <button className="btn btn-primary btn-block" disabled={busy}>
              {busy ? 'Menyimpan…' : 'Simpan Password Baru'}
            </button>
          </>
        )}
      </form>
    </div>
  );
}
