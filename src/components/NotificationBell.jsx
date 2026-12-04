import { useCallback, useEffect, useRef, useState } from 'react';
import { getUnreadCount, listNotifications, markAllNotificationsRead, markNotificationRead } from '../api/admin.js';
import { Icon } from './Icons.jsx';
import { formatDateTime } from './ui.jsx';

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(0);
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const box = useRef(null);

  const refreshCount = useCallback(() => {
    getUnreadCount()
      .then((d) => setCount(d?.count ?? 0))
      .catch(() => {});
  }, []);

  // titik merah di lonceng: cek saat dibuka lalu tiap 60 detik
  useEffect(() => {
    refreshCount();
    const t = setInterval(refreshCount, 60000);
    return () => clearInterval(t);
  }, [refreshCount]);

  useEffect(() => {
    if (!open) return undefined;
    setError('');
    listNotifications({ page: 1, limit: 10 })
      .then((d) => setItems(d.data))
      .catch((e) => setError(e.message));
    const onDown = (e) => box.current && !box.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  async function read(n) {
    if (n.isRead) return;
    setItems((list) => list.map((x) => (x.id === n.id ? { ...x, isRead: true } : x)));
    setCount((c) => Math.max(0, c - 1));
    try {
      await markNotificationRead(n.id);
    } catch {
      refreshCount();
    }
  }

  async function readAll() {
    setItems((list) => list?.map((x) => ({ ...x, isRead: true })));
    setCount(0);
    try {
      await markAllNotificationsRead();
    } catch {
      refreshCount();
    }
  }

  return (
    <div className="bell" ref={box}>
      <button className="bell-btn" onClick={() => setOpen((o) => !o)} aria-label="Notifikasi" aria-expanded={open}>
        <Icon name="bell" size={20} />
        {count > 0 && <span className="bell-dot" aria-label={`${count} belum dibaca`} />}
      </button>

      {open && (
        <div className="bell-panel" role="dialog" aria-label="Daftar notifikasi">
          <div className="bell-head">
            <strong>Notifikasi</strong>
            {count > 0 && (
              <button className="link link-btn" onClick={readAll}>
                Tandai semua dibaca
              </button>
            )}
          </div>
          {error && <p className="muted pad">{error}</p>}
          {!error && items === null && <p className="muted pad">Memuat…</p>}
          {items && items.length === 0 && <p className="muted pad">Belum ada notifikasi.</p>}
          {items && items.length > 0 && (
            <ul className="bell-list">
              {items.map((n) => (
                <li key={n.id}>
                  <button className={`bell-item ${n.isRead ? '' : 'bell-unread'}`} onClick={() => read(n)}>
                    <span className="row-title">{n.title}</span>
                    {n.body && <span className="muted small">{n.body}</span>}
                    <span className="muted small">{formatDateTime(n.createdAt)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
