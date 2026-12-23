import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { deleteBuku, getApiInfo, getAllBuku } from '@/api/bukuApi';
import { getAllKategori } from '@/api/kategoriApi';
import KondisiBadge from '@/components/KondisiBadge';
import KetersediaanBadge, { isBukuTersedia } from '@/components/KetersediaanBadge';
import { useAuth } from '@/context/AuthContext';

export default function HomePage() {
  const { isAuthenticated, isAdmin, user } = useAuth();
  const navigate = useNavigate();
  const [info, setInfo] = useState(null);
  const [books, setBooks] = useState([]);
  const [quickQuery, setQuickQuery] = useState('');
  const [stats, setStats] = useState({
    buku: 0,
    totalStok: 0,
    kategori: 0,
    tersedia: 0,
    tidakTersedia: 0,
    baru: 0,
    baik: 0,
    rusak: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadDashboard(signalRef = { active: true }) {
    setLoading(true);
    setError('');
    try {
      const [apiInfo, bukuList, kategoriList] = await Promise.all([
        getApiInfo(),
        getAllBuku(),
        getAllKategori(),
      ]);

      if (!signalRef.active) return;

      setInfo(apiInfo);
      const safeBuku = Array.isArray(bukuList) ? bukuList : [];
      const safeKat = Array.isArray(kategoriList) ? kategoriList : [];

      let baru = 0;
      let baik = 0;
      let rusak = 0;
      let totalStok = 0;
      let tersedia = 0;
      let tidakTersedia = 0;

      for (const b of safeBuku) {
        totalStok += Number(b.stok || 0);
        const k = (b.kondisi || '').toLowerCase();
        if (k.includes('baru')) baru += 1;
        else if (k.includes('baik')) baik += 1;
        else rusak += 1;

        if (isBukuTersedia(b)) tersedia += 1;
        else tidakTersedia += 1;
      }

      setBooks(safeBuku);
      setStats({
        buku: safeBuku.length,
        totalStok,
        kategori: safeKat.length,
        tersedia,
        tidakTersedia,
        baru,
        baik,
        rusak,
      });
    } catch (err) {
      if (signalRef.active) setError(err.message || 'Gagal memuat data dari API UTS');
    } finally {
      if (signalRef.active) setLoading(false);
    }
  }

  useEffect(() => {
    const signalRef = { active: true };
    loadDashboard(signalRef);
    return () => {
      signalRef.active = false;
    };
  }, []);

  function handleQuickSearch(e) {
    e.preventDefault();
    const q = quickQuery.trim();
    navigate(q ? `/buku?q=${encodeURIComponent(q)}` : '/buku');
  }

  async function handleAdminDelete(id, judul) {
    if (!window.confirm(`Hapus buku "${judul}"?`)) return;
    try {
      await deleteBuku(id);
      await loadDashboard({ active: true });
    } catch (err) {
      setError(err.message || 'Gagal menghapus buku');
    }
  }

  const total = stats.buku || 1;
  const pctBaru = Math.round((stats.baru / total) * 100);
  const pctBaik = Math.round((stats.baik / total) * 100);
  const pctRusak = Math.max(0, 100 - pctBaru - pctBaik);
  const pctLayak = stats.buku > 0 ? Math.round((stats.tersedia / stats.buku) * 100) : 0;

  return (
    <section className="animate-in" aria-labelledby="home-heading">
      {/* HERO BERBEDA UNTUK ADMIN, USER, DAN GUEST */}
      {isAdmin ? (
        <div className="hero-editorial">
          <div>
            <span className="hero-pill">🛡️ Mode Pengurus Buku (Admin Eksklusif)</span>
            <h1 id="home-heading">Dashboard Pengurus Perpustakaan</h1>
            <p>
              Selamat datang, <strong>{user?.namaLengkap || user?.username}</strong>. Anda memiliki
              akses eksklusif untuk menambah, memperbarui, dan menghapus koleksi buku serta kategori.
            </p>
            <div className="actions-row">
              <Link to="/peminjaman-admin" className="btn btn-primary">
                Lihat Data Peminjam &rarr;
              </Link>
              <Link to="/buku/tambah" className="btn btn-outline">
                + Tambah Buku Baru
              </Link>
              <Link to="/buku" className="btn btn-outline">
                Kelola Semua Buku
              </Link>
            </div>
          </div>

          <aside className="hero-panel" aria-label="Pencarian cepat inventaris">
            <span className="page-eyebrow">Inventaris Cepat</span>
            <h2 style={{ margin: '0.15rem 0 0.25rem', fontSize: '1.15rem' }}>
              Cari Buku di Inventaris
            </h2>
            <p className="hint" style={{ margin: 0 }}>
              Cari berdasarkan judul buku atau nomor ISBN.
            </p>
            <form className="hero-search" onSubmit={handleQuickSearch}>
              <input
                type="text"
                placeholder="Judul atau ISBN..."
                aria-label="Cari judul atau ISBN buku"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
              />
              <button type="submit" className="btn btn-primary btn-sm">
                Cari
              </button>
            </form>
            <div className="chip-group" style={{ marginTop: '0.85rem' }}>
              <Link to="/buku?tersedia=true" className="chip-btn" style={{ textDecoration: 'none' }}>
                Ada ({stats.tersedia})
              </Link>
              <Link to="/buku?tersedia=false" className="chip-btn" style={{ textDecoration: 'none' }}>
                Tidak Ada ({stats.tidakTersedia})
              </Link>
              <Link to="/buku?kondisi=rusak" className="chip-btn" style={{ textDecoration: 'none' }}>
                Rusak ({stats.rusak})
              </Link>
            </div>
          </aside>
        </div>
      ) : isAuthenticated ? (
        <div className="hero-editorial">
          <div>
            <span className="hero-pill">👤 Portal Anggota &bull; {user?.username}</span>
            <h1 id="home-heading">Cari &amp; Pinjam Buku Perpustakaan</h1>
            <p>
              Halo <strong>{user?.namaLengkap || user?.username}</strong>! Temukan buku yang Anda
              butuhkan, cek ketersediaan stok (ada atau tidak ada), dan ajukan peminjaman dengan mudah.
            </p>
            <div className="actions-row">
              <Link to="/buku" className="btn btn-primary">
                Jelajahi Katalog Buku &rarr;
              </Link>
              <Link to="/form-data" className="btn btn-outline">
                Pinjam &amp; Riwayat Saya
              </Link>
              <Link to="/kategori" className="btn btn-outline">
                Lihat Kategori
              </Link>
            </div>
          </div>

          <aside className="hero-panel" aria-label="Pencarian cepat katalog">
            <span className="page-eyebrow">Pencarian Anggota</span>
            <h2 style={{ margin: '0.15rem 0 0.25rem', fontSize: '1.15rem' }}>
              Cari Judul atau ISBN Buku
            </h2>
            <p className="hint" style={{ margin: 0 }}>
              Ketik kata kunci judul atau ISBN untuk melihat ketersediaan buku.
            </p>
            <form className="hero-search" onSubmit={handleQuickSearch}>
              <input
                type="text"
                placeholder="Contoh: Laskar Pelangi atau 978-..."
                aria-label="Cari judul atau ISBN buku"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
              />
              <button type="submit" className="btn btn-primary btn-sm">
                Cari
              </button>
            </form>
            <div className="chip-group" style={{ marginTop: '0.85rem' }}>
              <Link to="/buku?tersedia=true" className="chip-btn" style={{ textDecoration: 'none' }}>
                ✓ Tersedia ({stats.tersedia})
              </Link>
              <Link to="/buku?tersedia=false" className="chip-btn" style={{ textDecoration: 'none' }}>
                ✕ Tidak Ada ({stats.tidakTersedia})
              </Link>
              <Link to="/buku?kondisi=baru" className="chip-btn" style={{ textDecoration: 'none' }}>
                Kondisi Baru
              </Link>
            </div>
          </aside>
        </div>
      ) : (
        <div className="hero-editorial">
          <div>
            <span className="hero-pill">
              ● {info?.mahasiswa || 'Ahmad Andhika Pratama (2226240004)'}
            </span>
            <h1 id="home-heading">{info?.topik || 'Sistem Informasi Perpustakaan'}</h1>
            <p>
              Selamat datang di portal perpustakaan. Silakan <strong>Login</strong> atau{' '}
              <strong>Registrasi</strong> sebagai anggota untuk mencari buku, melihat status
              ketersediaan (ada/tidak ada), dan melakukan peminjaman.
            </p>
            <div className="actions-row">
              <Link to="/login" className="btn btn-primary">
                Masuk (Login) &rarr;
              </Link>
              <Link to="/register" className="btn btn-outline">
                Daftar Anggota Baru
              </Link>
            </div>
          </div>

          <aside className="hero-panel" aria-label="Informasi akses">
            <span className="page-eyebrow">Hak Akses Sistem</span>
            <h2 style={{ margin: '0.15rem 0 0.5rem', fontSize: '1.15rem' }}>
              2 Antarmuka Terpisah
            </h2>
            <ul style={{ margin: 0, paddingInlineStart: '1.1rem', display: 'grid', gap: '0.45rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              <li>
                <strong>Admin (Pengurus Buku):</strong> Akses eksklusif kelola tambah, edit, &amp; hapus buku/kategori.
              </li>
              <li>
                <strong>User (Anggota):</strong> Akses terbatas untuk mencari buku, cek ketersediaan, &amp; pinjam buku.
              </li>
            </ul>
          </aside>
        </div>
      )}

      {error && (
        <div className="alert alert-error" role="alert">
          <strong>Koneksi API bermasalah:</strong> {error}. Pastikan backend berjalan di{' '}
          <code>{import.meta.env.VITE_API_TARGET || 'http://localhost:3000'}</code>.
        </div>
      )}

      {loading ? (
        <div className="bento-grid" role="status" aria-label="Memuat ringkasan data">
          <div className="skeleton-card bento-stat" />
          <div className="skeleton-card bento-stat" />
          <div className="skeleton-card bento-stat" />
          <div className="skeleton-card bento-stat" />
        </div>
      ) : (
        <>
          {/* 4 KPI CARDS BERWARNA */}
          <div className="bento-grid">
            <div className="card card-interactive bento-stat stat-card-blue">
              <div className="stat-top">
                <p className="stat-label">Total Judul Buku</p>
                <span className="stat-icon" aria-hidden="true">📚</span>
              </div>
              <p className="stat-value">{stats.buku}</p>
              <Link to={isAuthenticated ? '/buku' : '/login'} className="stat-link">
                {isAuthenticated ? 'Lihat semua buku →' : 'Login untuk akses →'}
              </Link>
            </div>

            <div className="card card-interactive bento-stat stat-card-green">
              <div className="stat-top">
                <p className="stat-label">Buku Tersedia (Ada)</p>
                <span className="stat-icon" aria-hidden="true">✅</span>
              </div>
              <p className="stat-value">{stats.tersedia}</p>
              <Link to={isAuthenticated ? '/buku?tersedia=true' : '/login'} className="stat-link">
                {stats.totalStok} total eksemplar &rarr;
              </Link>
            </div>

            <div className="card card-interactive bento-stat stat-card-rose">
              <div className="stat-top">
                <p className="stat-label">Tidak Ada / Rusak</p>
                <span className="stat-icon" aria-hidden="true">⚠️</span>
              </div>
              <p className="stat-value">{stats.tidakTersedia}</p>
              <Link to={isAuthenticated ? '/buku?tersedia=false' : '/login'} className="stat-link">
                Cek buku kosong/rusak &rarr;
              </Link>
            </div>

            <div className="card card-interactive bento-stat stat-card-amber">
              <div className="stat-top">
                <p className="stat-label">Total Kategori</p>
                <span className="stat-icon" aria-hidden="true">🏷️</span>
              </div>
              <p className="stat-value">{stats.kategori}</p>
              <Link to={isAuthenticated ? '/kategori' : '/login'} className="stat-link">
                {isAdmin ? 'Kelola kategori →' : 'Lihat kategori →'}
              </Link>
            </div>

            <div className="card" style={{ gridColumn: 'span 12' }}>
              <div className="stat-top">
                <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Distribusi Kondisi &amp; Ketersediaan</h2>
                <span className="badge badge-success">{pctLayak}% Buku Tersedia</span>
              </div>

              <div className="condition-bar" role="img" aria-label={`Baru ${pctBaru}%, Baik ${pctBaik}%, Rusak ${pctRusak}%`}>
                {stats.baru > 0 && <div className="cond-seg-baru" style={{ width: `${pctBaru}%` }} />}
                {stats.baik > 0 && <div className="cond-seg-baik" style={{ width: `${pctBaik}%` }} />}
                {stats.rusak > 0 && <div className="cond-seg-rusak" style={{ width: `${pctRusak}%` }} />}
              </div>

              <ul className="legend-list">
                <li className="legend-item">
                  <span>
                    <span className="legend-dot" style={{ background: 'var(--success)' }} />
                    Kondisi Baru
                  </span>
                  <strong>{stats.baru} judul</strong>
                </li>
                <li className="legend-item">
                  <span>
                    <span className="legend-dot" style={{ background: 'var(--info)' }} />
                    Kondisi Baik
                  </span>
                  <strong>{stats.baik} judul</strong>
                </li>
                <li className="legend-item">
                  <span>
                    <span className="legend-dot" style={{ background: 'var(--danger)' }} />
                    Kondisi Rusak
                  </span>
                  <strong>{stats.rusak} judul</strong>
                </li>
              </ul>
            </div>
          </div>

          {/* KONTEN UTAMA BERBEDA: TABEL MANAJEMEN UNTUK ADMIN vs KATALOG KARTU UNTUK USER */}
          {isAdmin ? (
            <section aria-labelledby="admin-table-heading">
              <div className="page-header" style={{ marginBottom: '1rem' }}>
                <div>
                  <span className="page-eyebrow">Panel Pengurus Buku</span>
                  <h2 id="admin-table-heading" style={{ margin: 0, fontSize: '1.35rem' }}>
                    Inventaris &amp; Ketersediaan Buku
                  </h2>
                </div>
                <Link to="/buku/tambah" className="btn btn-primary btn-sm">
                  + Tambah Buku
                </Link>
              </div>

              <div tabIndex={0} role="region" aria-label="Tabel inventaris buku admin" className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th scope="col">ISBN</th>
                      <th scope="col">Judul</th>
                      <th scope="col">Kategori</th>
                      <th scope="col">Ketersediaan</th>
                      <th scope="col">Kondisi</th>
                      <th scope="col">Aksi Pengurus</th>
                    </tr>
                  </thead>
                  <tbody>
                    {books.map((buku) => (
                      <tr key={buku._id}>
                        <th scope="row">{buku.isbn}</th>
                        <td data-label="Judul">{buku.judul}</td>
                        <td data-label="Kategori">
                          {buku.kategoriId?.nama ? `[${buku.kategoriId.kode}] ${buku.kategoriId.nama}` : '-'}
                        </td>
                        <td data-label="Ketersediaan">
                          <KetersediaanBadge buku={buku} />
                        </td>
                        <td data-label="Kondisi">
                          <KondisiBadge kondisi={buku.kondisi} />
                        </td>
                        <td data-label="Aksi">
                          <div className="actions-row">
                            <Link to={`/buku/${buku._id}/edit`} className="btn btn-outline btn-sm">
                              Edit
                            </Link>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => handleAdminDelete(buku._id, buku.judul)}
                            >
                              Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ) : (
            books.length > 0 && (
              <section aria-labelledby="recent-heading">
                <div className="page-header" style={{ marginBottom: '1rem' }}>
                  <div>
                    <span className="page-eyebrow">Sorotan Katalog</span>
                    <h2 id="recent-heading" style={{ margin: 0, fontSize: '1.35rem' }}>
                      Koleksi Buku Perpustakaan
                    </h2>
                  </div>
                  <Link to={isAuthenticated ? '/buku' : '/login'} className="btn btn-outline btn-sm">
                    {isAuthenticated ? 'Lihat Semua →' : 'Login untuk Cari →'}
                  </Link>
                </div>
                <div className="cards-grid">
                  {books.slice(0, 6).map((buku) => (
                    <article key={buku._id} className="item-card card-interactive">
                      <div>
                        <div className="item-card-head">
                          <div>
                            <span className="item-code">{buku.isbn}</span>
                            <h3 className="item-title">{buku.judul}</h3>
                          </div>
                          <KondisiBadge kondisi={buku.kondisi} />
                        </div>
                        <div className="tag-row" style={{ marginTop: '0.75rem' }}>
                          <KetersediaanBadge buku={buku} />
                          {buku.kategoriId?.nama && (
                            <span className="feature-tag">
                              [{buku.kategoriId.kode}] {buku.kategoriId.nama}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="item-card-footer">
                        <span className="hint">
                          {buku.penerbit?.nama ? `${buku.penerbit.nama}` : 'Penerbit -'}
                        </span>
                        {isAuthenticated ? (
                          <div className="actions-row">
                            <Link to={`/buku/${buku._id}`} className="btn btn-outline btn-sm">
                              Detail
                            </Link>
                            {isBukuTersedia(buku) && (
                              <Link to={`/form-data?bukuId=${buku._id}`} className="btn btn-primary btn-sm">
                                Pinjam
                              </Link>
                            )}
                          </div>
                        ) : (
                          <Link to="/login" className="btn btn-outline btn-sm">
                            Login
                          </Link>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )
          )}
        </>
      )}
    </section>
  );
}
