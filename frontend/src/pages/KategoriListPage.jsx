import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { deleteKategori, getAllKategori } from '@/api/kategoriApi';
import { useAuth } from '@/context/AuthContext';

export default function KategoriListPage() {
  const [kategoriList, setKategoriList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const { isAdmin } = useAuth();

  async function handleDeleteKategori(id, nama) {
    if (!window.confirm(`Hapus kategori "${nama}"?`)) return;
    setError('');
    try {
      await deleteKategori(id);
      setKategoriList((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setError(err.message || 'Gagal menghapus kategori');
    }
  }

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await getAllKategori();
        if (active) setKategoriList(Array.isArray(data) ? data : []);
      } catch (err) {
        if (active) setError(err.message || 'Gagal memuat data kategori');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="animate-in" aria-labelledby="kategori-heading">
      <div className="page-header">
        <div>
          <span className="page-eyebrow">Klasifikasi Koleksi</span>
          <h1 id="kategori-heading">Daftar Kategori</h1>
          <p className="page-subtitle">
            {isAdmin
              ? 'Kelola kode dan nama kategori buku yang menjadi referensi setiap buku.'
              : 'Pilih kategori untuk memfilter buku berdasarkan klasifikasi.'}
          </p>
        </div>

        <div className="actions-row">
          <div className="segmented" role="group" aria-label="Mode tampilan">
            <button
              type="button"
              className={viewMode === 'grid' ? 'seg-btn active' : 'seg-btn'}
              aria-pressed={viewMode === 'grid'}
              onClick={() => setViewMode('grid')}
            >
              Kartu
            </button>
            <button
              type="button"
              className={viewMode === 'table' ? 'seg-btn active' : 'seg-btn'}
              aria-pressed={viewMode === 'table'}
              onClick={() => setViewMode('table')}
            >
              Tabel
            </button>
          </div>

          {isAdmin && (
            <Link to="/kategori/tambah" className="btn btn-primary">
              + Tambah Kategori
            </Link>
          )}
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="cards-grid" role="status" aria-label="Memuat data kategori">
          <div className="skeleton-card" />
          <div className="skeleton-card" />
        </div>
      ) : kategoriList.length === 0 ? (
        <div className="card">
          <p>Belum ada data kategori.</p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="cards-grid">
          {kategoriList.map((kategori) => (
            <article key={kategori._id} className="item-card card-interactive">
              <div>
                <div className="item-card-head">
                  <div>
                    <span className="item-code">Kode {kategori.kode}</span>
                    <h2 className="item-title">{kategori.nama}</h2>
                  </div>
                  <span className="stat-icon" aria-hidden="true">🏷️</span>
                </div>
              </div>

              <div className="item-card-footer">
                <Link to={`/kategori/${kategori._id}`} className="btn btn-outline btn-sm">
                  Detail
                </Link>
                <div className="actions-row">
                  <Link
                    to={`/buku?kategoriId=${kategori._id}`}
                    className="btn btn-primary btn-sm"
                  >
                    Lihat Buku
                  </Link>
                  {isAdmin && (
                    <>
                      <Link
                        to={`/kategori/${kategori._id}/edit`}
                        className="btn btn-outline btn-sm"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDeleteKategori(kategori._id, kategori.nama)}
                      >
                        Hapus
                      </button>
                    </>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div
          tabIndex={0}
          role="region"
          aria-labelledby="kategori-table-caption"
          className="table-wrapper"
        >
          <table className="data-table">
            <caption id="kategori-table-caption">
              Menampilkan {kategoriList.length} data kategori dari API UTS
            </caption>
            <thead>
              <tr>
                <th scope="col">Kode Kategori</th>
                <th scope="col">Nama Kategori</th>
                <th scope="col">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {kategoriList.map((kategori) => (
                <tr key={kategori._id}>
                  <th scope="row">{kategori.kode}</th>
                  <td data-label="Nama Kategori">{kategori.nama}</td>
                  <td data-label="Aksi">
                    <div className="actions-row">
                      <Link to={`/kategori/${kategori._id}`} className="btn btn-outline btn-sm">
                        Detail
                      </Link>
                      <Link
                        to={`/buku?kategoriId=${kategori._id}`}
                        className="btn btn-primary btn-sm"
                      >
                        Lihat Buku
                      </Link>
                      {isAdmin && (
                        <>
                          <Link
                            to={`/kategori/${kategori._id}/edit`}
                            className="btn btn-outline btn-sm"
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDeleteKategori(kategori._id, kategori.nama)}
                          >
                            Hapus
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
