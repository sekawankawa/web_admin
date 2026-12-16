import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Icon, Logo } from './Icons.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { Avatar } from './ui.jsx';
import NotificationBell from './NotificationBell.jsx';
import { getProfile } from '../api/admin.js';
import { USE_MOCK } from '../api/client.js';

const NAV = [
  { to: '/', label: 'Ringkasan', icon: 'dashboard', end: true },
  { to: '/vendors', label: 'Verifikasi Mitra', icon: 'store' },
  { to: '/users', label: 'Pengguna', icon: 'users' },
  { to: '/categories', label: 'Kategori Layanan', icon: 'tag' },
  { to: '/profile', label: 'Profil Saya', icon: 'user' },
  { to: '/deals', label: 'Transaksi', icon: 'tag' },
  { to: '/reviews', label: 'Ulasan', icon: 'users' },
  { to: '/audit', label: 'Audit Log', icon: 'dashboard' },
];

export default function Layout() {
  const { user, logout, updateUser } = useAuth();
  const [open, setOpen] = useState(false);

  // ambil foto dan nama terbaru untuk topbar
  useEffect(() => {
    getProfile()
      .then((p) => updateUser({ name: p.name, avatarUrl: p.avatarUrl }))
      .catch(() => {});
  }, [updateUser]);

  return (
    <div className="shell">
      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <Logo />
        <p className="sidebar-role">Panel Admin</p>
        <nav>
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className="nav-item" onClick={() => setOpen(false)}>
              <Icon name={n.icon} />
              <span>{n.label}</span>
            </NavLink>
          ))}
        </nav>
        <button className="nav-item nav-logout" onClick={logout}>
          <Icon name="logout" />
          <span>Keluar</span>
        </button>
      </aside>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}

      <div className="main">
        <header className="topbar">
          <button className="icon-btn menu-btn" onClick={() => setOpen(true)} aria-label="Buka menu">
            <Icon name="menu" />
          </button>
          <div className="topbar-spacer" />
          {USE_MOCK && <span className="mock-pill">Data dummy</span>}
          <NotificationBell />
          <Link to="/profile" className="profile-chip">
            <Avatar user={user} />
            <span className="profile-name">{user?.name}</span>
          </Link>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
