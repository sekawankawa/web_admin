import { useState } from 'react';
import { listUsers, setUserActive } from '../api/admin.js';
import Detail from '../components/Detail.jsx';
import { Icon } from '../components/Icons.jsx';
import {
  EmptyState,
  ErrorState,
  Modal,
  Pagination,
  RoleBadge,
  Spinner,
  formatDate,
  initials,
  useAsync,
  useDebounce,
  useToast,
} from '../components/ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const ROLES = [
  { value: '', label: 'Semua' },
  { value: 'user', label: 'Calon Pengantin' },
  { value: 'vendor', label: 'Mitra' },
  { value: 'admin', label: 'Admin' },
];

export default function Users() {
  const toast = useToast();
  const { user: me } = useAuth();
  const [role, setRole] = useState('');
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState('');
  const [selected, setSelected] = useState(null);
  const q = useDebounce(search);

  const { data, loading, error, reload } = useAsync(
    () => listUsers({ page, limit: 10, role, search: q }),
    [page, role, q]
  );

  async function toggle(u) {
    setBusyId(u.id);
    try {
      await setUserActive(u.id, !u.isActive);
      toast(u.isActive ? `${u.name} dinonaktifkan` : `${u.name} diaktifkan kembali`);
      reload();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusyId('');
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Pengguna</h1>
          <p className="muted">Kelola akun calon pengantin, mitra, dan admin.</p>
        </div>
      </div>

      <section className="card">
        <div className="toolbar">
          <div className="tabs" role="tablist">
            {ROLES.map((r) => (
              <button
                key={r.value}
                role="tab"
                aria-selected={role === r.value}
                className={`tab ${role === r.value ? 'tab-active' : ''}`}
                onClick={() => {
                  setRole(r.value);
                  setPage(1);
                }}
              >
                {r.label}
              </button>
            ))}
          </div>
          <label className="search">
            <Icon name="search" size={18} />
            <input
              placeholder="Cari nama atau email"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </label>
        </div>

        {loading && <Spinner />}
        {error && <ErrorState message={error} onRetry={reload} />}
        {data && data.data.length === 0 && (
          <EmptyState
            title="Pengguna tidak ditemukan"
            text="Coba ubah filter atau kata kunci pencarian."
          />
        )}
        {data && data.data.length > 0 && (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Pengguna</th>
                  <th>Peran</th>
                  <th>Lokasi</th>
                  <th>Bergabung</th>
                  <th>Aktif</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {data.data.map((u) => (
                  <tr key={u.id} className={u.isActive ? '' : 'row-muted'}>
                    <td>
                      <div className="user-cell">
                        <span className="avatar avatar-sm">{initials(u.name)}</span>
                        <div>
                          <p className="row-title">{u.name}</p>
                          <p className="muted small">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <RoleBadge role={u.role} />
                    </td>
                    <td>{[u.city, u.province].filter(Boolean).join(', ') || '-'}</td>
                    <td>{formatDate(u.createdAt)}</td>
                    <td>
                      <button
                        role="switch"
                        aria-checked={u.isActive}
                        aria-label={`Status aktif ${u.name}`}
                        className={`switch ${u.isActive ? 'switch-on' : ''}`}
                        disabled={busyId === u.id || u.id === me?.id}
                        title={u.id === me?.id ? 'Tidak dapat menonaktifkan akun sendiri' : undefined}
                        onClick={() => toggle(u)}
                      >
                        <span className="switch-knob" />
                      </button>
                    </td>
                    <td>
                      <button className="btn btn-outline" onClick={() => setSelected(u)}>
                        Detail
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {data && <Pagination meta={data.meta} onPage={setPage} />}
      </section>

      {selected && (
        <Modal title="Detail Pengguna" onClose={() => setSelected(null)}>
          <Detail value={selected} />
        </Modal>
      )}
    </>
  );
}