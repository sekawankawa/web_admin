import { Link } from 'react-router-dom';
import { getStats, listVendors } from '../api/admin.js';
import { ErrorState, Spinner, VendorStatusBadge, formatDate, useAsync } from '../components/ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const sum = (obj) => Object.values(obj || {}).reduce((a, b) => a + b, 0);

export default function Dashboard() {
  const { user } = useAuth();
  const stats = useAsync(() => getStats(), []);
  const pending = useAsync(() => listVendors({ status: 'pending', limit: 5 }), []);

  const s = stats.data;
  const vendorTotal = sum(s?.vendorsByStatus);
  const bars = [
    { key: 'pending', label: 'Menunggu', cls: 'bar-pending' },
    { key: 'active', label: 'Aktif', cls: 'bar-active' },
    { key: 'rejected', label: 'Ditolak', cls: 'bar-rejected' },
  ];

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Halo, {user?.name?.split(' ')[0]}!</h1>
          <p className="muted">Rekap aktivitas platform Wedding+.</p>
        </div>
      </div>

      {stats.loading && <Spinner />}
      {stats.error && <ErrorState message={stats.error} onRetry={stats.reload} />}

      {s && (
        <section className="grid-stats">
          <div className="stat-card">
            <span className="stat-num">{String(s.usersByRole.user ?? 0).padStart(2, '0')}</span>
            <span className="stat-label">Calon Pengantin</span>
          </div>
          <div className="stat-card">
            <span className="stat-num">{String(s.usersByRole.vendor ?? 0).padStart(2, '0')}</span>
            <span className="stat-label">Akun Mitra</span>
          </div>
          <div className="stat-card stat-highlight">
            <span className="stat-num">{String(s.vendorsByStatus.pending ?? 0).padStart(2, '0')}</span>
            <span className="stat-label">Menunggu Verifikasi</span>
          </div>
          <div className="stat-card">
            <span className="stat-num">{String(s.vendorsByStatus.active ?? 0).padStart(2, '0')}</span>
            <span className="stat-label">Mitra Aktif</span>
          </div>
        </section>
      )}

      <div className="grid-two">
        <section className="card">
          <div className="card-head">
            <h2>Perlu Diverifikasi</h2>
            <Link to="/vendors?status=pending" className="link">
              Lihat semua
            </Link>
          </div>
          {pending.loading && <Spinner />}
          {pending.error && <ErrorState message={pending.error} onRetry={pending.reload} />}
          {pending.data && pending.data.data.length === 0 && <p className="muted pad">Tidak ada mitra yang menunggu verifikasi.</p>}
          {pending.data && (
            <ul className="list">
              {pending.data.data.map((v) => (
                <li key={v.id}>
                  <Link to={`/vendors?status=pending&detail=${v.id}`} className="list-row">
                    <div>
                      <p className="row-title">{v.storeName}</p>
                      <p className="muted small">
                        {v.city} · daftar {formatDate(v.createdAt)}
                      </p>
                    </div>
                    <VendorStatusBadge status={v.verificationStatus} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card">
          <div className="card-head">
            <h2>Status Mitra</h2>
          </div>
          {s && (
            <div className="bars">
              {bars.map((b) => {
                const n = s.vendorsByStatus[b.key] ?? 0;
                const pct = vendorTotal ? Math.round((n / vendorTotal) * 100) : 0;
                return (
                  <div key={b.key} className="bar-row">
                    <div className="bar-label">
                      <span>{b.label}</span>
                      <span className="muted">
                        {n} · {pct}%
                      </span>
                    </div>
                    <div className="bar-track">
                      <div className={`bar-fill ${b.cls}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
              <p className="muted small">Total {vendorTotal} mitra terdaftar.</p>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
