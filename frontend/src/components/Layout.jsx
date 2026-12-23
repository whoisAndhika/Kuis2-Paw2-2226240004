import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

function getResolvedScheme() {
  const stored = localStorage.getItem('color-scheme');
  if (stored === 'light' || stored === 'dark') return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export default function Layout() {
  const appTitle = import.meta.env.VITE_APP_TITLE || 'Perpustakaan';
  const [scheme, setScheme] = useState(getResolvedScheme);
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  useEffect(() => {
    function handleStorage(e) {
      if (e.key === 'color-scheme') {
        const next = e.newValue || 'light dark';
        const meta = document.querySelector('meta[name="color-scheme"]');
        if (meta) meta.content = next;
        setScheme(getResolvedScheme());
      }
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  function toggleTheme() {
    const current = getResolvedScheme();
    const target = current === 'dark' ? 'light' : 'dark';
    const systemPref = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    const meta = document.querySelector('meta[name="color-scheme"]');

    try {
      if (target === systemPref) {
        localStorage.removeItem('color-scheme');
        if (meta) meta.content = 'light dark';
      } else {
        localStorage.setItem('color-scheme', target);
        if (meta) meta.content = target;
      }
    } catch {
      if (meta) meta.content = target;
    }
    setScheme(target);
  }

  const roleMode = isAdmin ? 'admin' : isAuthenticated ? 'user' : 'guest';

  return (
    <div className="app-shell" data-role={roleMode}>
      <header className="site-header">
        <div className="header-inner">
          <NavLink to="/" className="site-logo">
            <span className="logo-mark" aria-hidden="true">
              {isAdmin ? 'A' : 'P'}
            </span>
            <span className="logo-text">
              <span className="logo-title">
                {isAdmin ? `${appTitle} • Admin` : appTitle}
              </span>
              <span className="logo-sub">
                {isAdmin
                  ? 'Portal Pengurus Buku • Akses Eksklusif'
                  : isAuthenticated
                    ? 'Portal Anggota • Cari & Pinjam Buku'
                    : 'Ahmad Andhika Pratama • 2226240004'}
              </span>
            </span>
          </NavLink>

          <div className="header-actions">
            <nav className="site-nav" aria-label="Navigasi utama">
              <ul className="site-menu">
                <li>
                  <NavLink
                    to="/"
                    end
                    className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                  >
                    {isAdmin ? 'Dashboard Admin' : 'Beranda'}
                  </NavLink>
                </li>
                {isAuthenticated && (
                  <>
                    <li>
                      <NavLink
                        to="/buku"
                        end={isAdmin}
                        className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                      >
                        {isAdmin ? 'Kelola Buku' : 'Cari Buku'}
                      </NavLink>
                    </li>
                    <li>
                      <NavLink
                        to="/kategori"
                        end={isAdmin}
                        className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                      >
                        {isAdmin ? 'Kelola Kategori' : 'Kategori'}
                      </NavLink>
                    </li>
                  </>
                )}
                {isAdmin ? (
                  <>
                    <li>
                      <NavLink
                        to="/peminjaman-admin"
                        className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                      >
                        Data Peminjam
                      </NavLink>
                    </li>
                    <li>
                      <NavLink
                        to="/buku/tambah"
                        className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                      >
                        + Buku
                      </NavLink>
                    </li>
                  </>
                ) : isAuthenticated ? (
                  <li>
                    <NavLink
                      to="/form-data"
                      className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                    >
                      Peminjaman
                    </NavLink>
                  </li>
                ) : (
                  <li>
                    <NavLink
                      to="/register"
                      className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                    >
                      Registrasi
                    </NavLink>
                  </li>
                )}
              </ul>
            </nav>

            {isAuthenticated ? (
              <div className="actions-row">
                <span className={isAdmin ? 'badge badge-admin' : 'badge badge-user'}>
                  {isAdmin ? '🛡️ Admin' : '👤 User'}: {user.username}
                </span>
                <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            ) : (
              <div className="actions-row">
                <Link to="/login" className="btn btn-primary btn-sm">
                  Login
                </Link>
              </div>
            )}

            <button
              type="button"
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label={scheme === 'dark' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
              title={scheme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
            >
              <span aria-hidden="true">{scheme === 'dark' ? '☀️' : '🌙'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="container main-content">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span>Perpustakaan Digital &bull; Ahmad Andhika Pratama (2226240004)</span>
          <span>Portal Anggota &amp; Pengurus Buku</span>
        </div>
      </footer>
    </div>
  );
}
