import { useState } from 'react';
import { deleteReview, getDeal, listAuditLogs, listDeals, listReviews } from '../api/admin.js';
import Detail from '../components/Detail.jsx';
import { EmptyState, ErrorState, Modal, Pagination, Spinner, formatDate, useAsync, useToast } from '../components/ui.jsx';

const TYPES = {
  deals: { title: 'Transaksi', load: listDeals, label: (d) => `${d.bookingCode} · ${d.status}` },
  reviews: { title: 'Ulasan', load: listReviews, label: (r) => `★ ${r.rating} · ${r.comment || 'Tanpa komentar'}` },
  audit: { title: 'Audit Log', load: listAuditLogs, label: (a) => a.action },
};

export default function Records({ type }) {
  const { title, load, label } = TYPES[type];
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [reason, setReason] = useState('');
  const { data, loading, error, reload } = useAsync(() => load({ page, limit: 10 }), [type, page]);

  async function open(row) {
    setReason('');
    try {
      setSelected(type === 'deals' ? await getDeal(row.id) : row);
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  async function remove() {
    try {
      await deleteReview(selected.id, reason);
      toast('Ulasan dihapus');
      setSelected(null);
      reload();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  return (
    <>
      <div className="page-head"><h1>{title}</h1></div>
      <section className="card">
        {loading && <Spinner />}
        {error && <ErrorState message={error} onRetry={reload} />}
        {data && !data.data.length && <EmptyState title="Belum ada data" />}
        {data?.data.length > 0 && (
          <div className="table-wrap">
            <table className="table">
              <tbody>
                {data.data.map((row) => (
                  <tr key={row.id}>
                    <td>{label(row)}</td>
                    <td>{formatDate(row.createdAt)}</td>
                    <td><button className="btn btn-outline" onClick={() => open(row)}>Detail</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {data && <Pagination meta={data.meta} onPage={setPage} />}
      </section>

      {selected && (
        <Modal title={`Detail ${title}`} onClose={() => setSelected(null)} wide>
          <Detail value={selected} />
          {type === 'reviews' && (
            <>
              <input placeholder="Alasan hapus" value={reason} onChange={(e) => setReason(e.target.value)} />
              <button className="btn btn-outline" onClick={remove} disabled={!reason.trim()}>Hapus Ulasan</button>
            </>
          )}
        </Modal>
      )}
    </>
  );
}