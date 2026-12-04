import { useRef, useState } from 'react';
import { changePassword, getProfile, updateProfile, uploadAvatar } from '../api/admin.js';
import { Avatar, ErrorState, Spinner, useAsync, useToast } from '../components/ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const PASSWORD_RULE = /^(?=.*[A-Za-z])(?=.*\d).+$/;

export default function Profile() {
  const { data, loading, error, reload } = useAsync(() => getProfile(), []);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Profil Saya</h1>
          <p className="muted">Ubah data akun dan keamanan password admin.</p>
        </div>
      </div>

      {loading && <Spinner />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && (
        <div className="grid-two grid-profile">
          <ProfileForm profile={data} />
          <PasswordForm />
        </div>
      )}
    </>
  );
}

function ProfileForm({ profile }) {
  const toast = useToast();
  const { updateUser } = useAuth();
  const fileRef = useRef(null);
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl);
  const [uploading, setUploading] = useState(false);
  const [values, setValues] = useState({
    name: profile.name || '',
    nickname: profile.nickname || '',
    phone: profile.phone || '',
    birthDate: profile.birthDate ? String(profile.birthDate).slice(0, 10) : '',
    gender: profile.gender || '',
    city: profile.city || '',
    province: profile.province || '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }));

  async function onAvatar(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return toast('Format foto harus jpg, png, atau webp', 'error');
    if (file.size > 5 * 1024 * 1024) return toast('Ukuran foto maksimal 5 MB', 'error');
    setUploading(true);
    try {
      const updated = await uploadAvatar(file);
      setAvatarUrl(updated.avatarUrl);
      updateUser({ avatarUrl: updated.avatarUrl });
      toast('Foto profil diperbarui');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setUploading(false);
    }
  }

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (values.name.trim().length < 2) return setError('Nama minimal 2 karakter.');
    if (values.nickname.trim() && values.nickname.trim().length < 2) return setError('Nama panggilan minimal 2 karakter.');
    if (values.phone.trim() && !/^[0-9+]{8,20}$/.test(values.phone.trim())) {
      return setError('Nomor telepon hanya boleh angka dan +, 8–20 karakter.');
    }
    setBusy(true);
    try {
      const updated = await updateProfile(values);
      updateUser({ name: updated.name });
      toast('Profil berhasil disimpan');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card" onSubmit={submit}>
      <div className="card-head">
        <h2>Data Akun</h2>
      </div>

      <div className="avatar-row">
        <Avatar user={{ name: values.name, avatarUrl }} size={72} />
        <div>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => fileRef.current?.click()} disabled={uploading}>
            {uploading ? 'Mengunggah…' : 'Ganti Foto'}
          </button>
          <p className="muted small">JPG, PNG, atau WebP, maksimal 5 MB.</p>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={onAvatar} />
        </div>
      </div>

      <label className="field">
        <span>Email</span>
        <input value={profile.email} disabled />
      </label>
      <div className="field-row">
        <label className="field">
          <span>Nama</span>
          <input value={values.name} onChange={set('name')} maxLength={150} required />
        </label>
        <label className="field">
          <span>Nama panggilan</span>
          <input value={values.nickname} onChange={set('nickname')} maxLength={50} />
        </label>
      </div>
      <div className="field-row">
        <label className="field">
          <span>Telepon</span>
          <input value={values.phone} onChange={set('phone')} inputMode="tel" placeholder="08123456789" />
        </label>
        <label className="field">
          <span>Tanggal lahir</span>
          <input type="date" value={values.birthDate} onChange={set('birthDate')} />
        </label>
      </div>
      <div className="field-row">
        <label className="field">
          <span>Gender</span>
          <select value={values.gender} onChange={set('gender')}>
            <option value="">Belum diisi</option>
            <option value="male">Laki-laki</option>
            <option value="female">Perempuan</option>
          </select>
        </label>
        <label className="field">
          <span>Kota</span>
          <input value={values.city} onChange={set('city')} maxLength={100} />
        </label>
      </div>
      <label className="field">
        <span>Provinsi</span>
        <input value={values.province} onChange={set('province')} maxLength={100} />
      </label>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <button className="btn btn-primary" disabled={busy}>
        {busy ? 'Menyimpan…' : 'Simpan Perubahan'}
      </button>
    </form>
  );
}

function PasswordForm() {
  const toast = useToast();
  const empty = { oldPassword: '', newPassword: '', confirmPassword: '' };
  const [values, setValues] = useState(empty);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setError('');
    const { oldPassword, newPassword, confirmPassword } = values;
    if (!oldPassword) return setError('Password lama wajib diisi.');
    if (newPassword.length < 8 || newPassword.length > 16) return setError('Password baru harus 8–16 karakter.');
    if (!PASSWORD_RULE.test(newPassword)) return setError('Password baru harus mengandung huruf dan angka.');
    if (newPassword !== confirmPassword) return setError('Konfirmasi password tidak sama dengan password baru.');
    setBusy(true);
    try {
      await changePassword(values);
      setValues(empty);
      toast('Password berhasil diubah');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card" onSubmit={submit}>
      <div className="card-head">
        <h2>Keamanan Akun</h2>
      </div>
      <label className="field">
        <span>Password lama</span>
        <input type="password" value={values.oldPassword} onChange={set('oldPassword')} autoComplete="current-password" />
      </label>
      <label className="field">
        <span>Password baru</span>
        <input type="password" value={values.newPassword} onChange={set('newPassword')} autoComplete="new-password" />
      </label>
      <label className="field">
        <span>Konfirmasi password baru</span>
        <input type="password" value={values.confirmPassword} onChange={set('confirmPassword')} autoComplete="new-password" />
      </label>
      <p className="muted small field-hint">8–16 karakter, harus mengandung huruf dan angka.</p>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <button className="btn btn-primary" disabled={busy}>
        {busy ? 'Menyimpan…' : 'Ubah Password'}
      </button>
    </form>
  );
}
