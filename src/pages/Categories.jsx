import { useState } from 'react';
import { createCategory, deleteCategory, listCategories, updateCategory } from '../api/admin.js';
import { Icon } from '../components/Icons.jsx';
import { EmptyState, ErrorState, Modal, Spinner, useAsync, useToast } from '../components/ui.jsx';

export default function Categories() {
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(() => listCategories(), []);
  const [editing, setEditing] = useState(null); // null | {} (baru) | kategori
  const [deleting, setDeleting] = useState(null);

  async function confirmDelete() {
    try {
      await deleteCategory(deleting.id);
      toast('Kategori dihapus');
      setDeleting(null);
      reload();
    } catch (err) {
      toast(err.message, 'error');
      setDeleting(null);
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Kategori Layanan</h1>
          <p className="muted">Kategori ini dipakai vendor untuk layanan dan calon pengantin untuk kebutuhan acara.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setEditing({})}>
          <Icon name="plus" size={18} /> Tambah Kategori
        </button>
      </div>

      <section className="card">
        {loading && <Spinner />}
        {error && <ErrorState message={error} onRetry={reload} />}
        {data && data.length === 0 && <EmptyState title="Belum ada kategori" text="Tambahkan kategori pertama." />}
        {data && data.length > 0 && (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th style={{ width: 80 }}>Urutan</th>
                  <th>Nama</th>
                  <th>Ikon</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data.map((c) => (
                  <tr key={c.id}>
                    <td>{c.sortOrder}</td>
                    <td className="row-title">{c.name}</td>
                    <td className="muted">{c.icon || '-'}</td>
                    <td className="right">
                      <button className="icon-btn" onClick={() => setEditing(c)} aria-label={`Ubah ${c.name}`}>
                        <Icon name="edit" size={18} />
                      </button>
                      <button className="icon-btn icon-btn-danger" onClick={() => setDeleting(c)} aria-label={`Hapus ${c.name}`}>
                        <Icon name="trash" size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {editing && (
        <CategoryForm
          category={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            reload();
          }}
        />
      )}

      {deleting && (
        <Modal
          title="Hapus kategori?"
          onClose={() => setDeleting(null)}
          footer={
            <>
              <button className="btn btn-outline" onClick={() => setDeleting(null)}>
                Batal
              </button>
              <button className="btn btn-danger" onClick={confirmDelete}>
                Hapus
              </button>
            </>
          }
        >
          <p>
            Kategori <strong>{deleting.name}</strong> akan dihapus. Kategori yang masih dipakai layanan atau rencana pernikahan mungkin ditolak oleh server.
          </p>
        </Modal>
      )}
    </>
  );
}

function CategoryForm({ category, onClose, onSaved }) {
  const toast = useToast();
  const isNew = !category.id;
  const [name, setName] = useState(category.name || '');
  const [icon, setIcon] = useState(category.icon || '');
  const [sortOrder, setSortOrder] = useState(category.sortOrder ?? '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (!name.trim()) return setError('Nama wajib diisi.');
    const dto = { name: name.trim() };
    if (icon.trim()) dto.icon = icon.trim();
    if (sortOrder !== '') dto.sortOrder = Number(sortOrder);
    setBusy(true);
    try {
      if (isNew) await createCategory(dto);
      else await updateCategory(category.id, dto);
      toast(isNew ? 'Kategori ditambahkan' : 'Kategori diperbarui');
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal title={isNew ? 'Tambah Kategori' : 'Ubah Kategori'} onClose={onClose}>
      <form onSubmit={submit}>
        <label className="field">
          <span>Nama</span>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} autoFocus />
        </label>
        <label className="field">
          <span>Ikon (opsional)</span>
          <input value={icon} onChange={(e) => setIcon(e.target.value)} maxLength={100} placeholder="mis. catering" />
        </label>
        <label className="field">
          <span>Urutan (opsional)</span>
          <input type="number" min={0} value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} />
        </label>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="modal-foot modal-foot-inline">
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Batal
          </button>
          <button className="btn btn-primary" disabled={busy}>
            {busy ? 'Menyimpan…' : 'Simpan'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
