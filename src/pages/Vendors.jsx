import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  getVendor,
  getVendorCatalog,
  listVendors,
  setVendorWo,
  verifyVendor,
} from '../api/admin.js';
import Detail from '../components/Detail.jsx';
import { Icon } from '../components/Icons.jsx';
import {
  EmptyState,
  ErrorState,
  Modal,
  Pagination,
  Spinner,
  VendorStatusBadge,
  formatDate,
  maskAccount,
  useAsync,
  useDebounce,
  useToast,
} from '../components/ui.jsx';

const TABS = [
  { value: '', label: 'Semua' },
  { value: 'pending', label: 'Menunggu' },
  { value: 'active', label: 'Aktif' },
  { value: 'rejected', label: 'Ditolak' },
];

export default function Vendors() {
  const [params, setParams] = useSearchParams();
  const status = params.get('status') || '';
  const detailId = params.get('detail') || '';
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const q = useDebounce(search);

  const { data, loading, error, reload } = useAsync(
    () => listVendors({ page, limit: 8, status, search: q }),
    [page, status, q]
  );

  const setStatus = (value) => {
    setPage(1);
    const next = new URLSearchParams(params);
    if (value) next.set('status', value);
    else next.delete('status');
    next.delete('detail');
    setParams(next);
  };
  const openDetail = (id) => {
    const next = new URLSearchParams(params);
    next.set('detail', id);
    setParams(next);
  };
  const closeDetail = () => {
    const next = new URLSearchParams(params);
    next.delete('detail');
    setParams(next);
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Verifikasi Mitra</h1>
          <p className="muted">Tinjau pendaftaran vendor sebelum mereka tampil di aplikasi.</p>
        </div>
      </div>

      <section className="card">
        <div className="toolbar">
          <div className="tabs" role="tablist">
            {TABS.map((t) => (
              <button
                key={t.value}
                role="tab"
                aria-selected={status === t.value}
                className={`tab ${status === t.value ? 'tab-active' : ''}`}
                onClick={() => setStatus(t.value)}
              >
                {t.label}
              </button>
            ))}
          </div>
          <label className="search">
            <Icon name="search" size={18} />
            <input
              placeholder="Cari nama toko, kota, atau email"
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
          <EmptyState title="Tidak ada mitra" text="Coba ubah filter atau kata kunci pencarian." />
        )}
        {data && data.data.length > 0 && (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Nama Toko</th>
                  <th>Pemilik</th>
                  <th>Kota</th>
                  <th>Terdaftar</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data.data.map((v) => (
                  <tr key={v.id}>
                    <td>
                      <p className="row-title">
                        {v.storeName} {v.isWo && <span className="badge badge-active">WO</span>}
                      </p>
                      <p className="muted small">{v.phone}</p>
                    </td>
                    <td>
                      <p>{v.user?.name}</p>
                      <p className="muted small">{v.user?.email}</p>
                    </td>
                    <td>{v.city}</td>
                    <td>{formatDate(v.createdAt)}</td>
                    <td>
                      <VendorStatusBadge status={v.verificationStatus} />
                    </td>
                    <td className="right">
                      <button className="btn btn-outline btn-sm" onClick={() => openDetail(v.id)}>
                        {v.verificationStatus === 'pending' ? 'Tinjau' : 'Detail'}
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

      {detailId && (
        <VendorDetail
          id={detailId}
          onClose={closeDetail}
          onChanged={() => {
            reload();
          }}
        />
      )}
    </>
  );
}

function VendorDetail({ id, onClose, onChanged }) {
  const toast = useToast();
  const { data: vendor, loading, error, reload } = useAsync(() => getVendor(id), [id]);
  const catalog = useAsync(() => getVendorCatalog(id), [id]);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');

  async function toggleWo() {
    setBusy(true);
    setFormError('');
    try {
      await setVendorWo(id, !vendor.isWo);
      toast(vendor.isWo ? 'Tanda WO dilepas' : 'Mitra ditandai sebagai WO');
      reload();
      onChanged();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function submit(status) {
    setFormError('');
    if (status === 'rejected' && !reason.trim()) {
      setFormError('Alasan penolakan wajib diisi.');
      return;
    }
    setBusy(true);
    try {
      await verifyVendor(id, { status, rejectionReason: reason.trim() });
      toast(status === 'active' ? 'Mitra berhasil disetujui' : 'Mitra ditolak');
      onChanged();
      onClose();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const footer =
    vendor && !rejecting ? (
      <>
        {vendor.verificationStatus === 'active' && (
          <button className="btn btn-outline" onClick={toggleWo} disabled={busy}>
            {vendor.isWo ? 'Lepas Tanda WO' : 'Tandai sebagai WO'}
          </button>
        )}
        {vendor.verificationStatus !== 'rejected' && (
          <button className="btn btn-danger-outline" onClick={() => setRejecting(true)} disabled={busy}>
            Tolak
          </button>
        )}
        {vendor.verificationStatus !== 'active' && (
          <button className="btn btn-primary" onClick={() => submit('active')} disabled={busy}>
            {busy ? 'Memproses…' : 'Setujui'}
          </button>
        )}
      </>
    ) : vendor && rejecting ? (
      <>
        <button className="btn btn-outline" onClick={() => setRejecting(false)} disabled={busy}>
          Batal
        </button>
        <button className="btn btn-danger" onClick={() => submit('rejected')} disabled={busy}>
          {busy ? 'Memproses…' : 'Kirim Penolakan'}
        </button>
      </>
    ) : null;

  return (
    <Modal title="Detail Mitra" onClose={onClose} footer={footer} wide>
      {loading && <Spinner />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {vendor && (
        <>
          <div className="detail-head">
            <div>
              <h3>{vendor.storeName}</h3>
              <p className="muted">
                {vendor.user?.name} · {vendor.user?.email}
              </p>
            </div>
            <div>
              <VendorStatusBadge status={vendor.verificationStatus} />
              {vendor.isWo && (
                <span className="badge badge-active" style={{ marginLeft: 6 }}>
                  WO
                </span>
              )}
            </div>
          </div>

          {vendor.description && <p className="detail-desc">{vendor.description}</p>}

          <dl className="detail-grid">
            <div>
              <dt>
                <Icon name="phone" size={15} /> Telepon
              </dt>
              <dd>{vendor.phone}</dd>
            </div>
            <div>
              <dt>
                <Icon name="pin" size={15} /> Kota
              </dt>
              <dd>{vendor.city}</dd>
            </div>
            <div className="span-2">
              <dt>Alamat</dt>
              <dd>{vendor.address}</dd>
            </div>
            <div>
              <dt>Bank</dt>
              <dd>{vendor.bankName || '-'}</dd>
            </div>
            <div>
              <dt>Nomor Rekening</dt>
              <dd>{maskAccount(vendor.bankAccountNumber)}</dd>
            </div>
            <div>
              <dt>Atas Nama</dt>
              <dd>{vendor.bankAccountHolder || '-'}</dd>
            </div>
            <div>
              <dt>
                <Icon name="star" size={15} /> Rating
              </dt>
              <dd>
                {vendor.reviewCount
                  ? `${Number(vendor.ratingAvg).toFixed(1)} (${vendor.reviewCount} ulasan)`
                  : 'Belum ada ulasan'}
              </dd>
            </div>
            <div>
              <dt>Terdaftar</dt>
              <dd>{formatDate(vendor.createdAt)}</dd>
            </div>
            <div>
              <dt>Terakhir ditinjau</dt>
              <dd>{formatDate(vendor.verifiedAt)}</dd>
            </div>
          </dl>

          {vendor.verificationStatus === 'rejected' && vendor.rejectionReason && (
            <div className="notice notice-error">
              <strong>Alasan penolakan:</strong> {vendor.rejectionReason}
            </div>
          )}

          {rejecting && (
            <label className="field">
              <span>Alasan penolakan</span>
              <textarea
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Jelaskan alasan agar mitra dapat memperbaiki datanya"
                autoFocus
              />
            </label>
          )}
          {formError && (
            <p className="form-error" role="alert">
              {formError}
            </p>
          )}

          {catalog.data && (
            <>
              <h3>Layanan dan Paket</h3>
              <Detail value={catalog.data} />
            </>
          )}
        </>
      )}
    </Modal>
  );
}