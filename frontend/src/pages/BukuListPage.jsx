import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { deleteBuku, getAllBuku } from '@/api/bukuApi';
import KondisiBadge from '@/components/KondisiBadge';
import KetersediaanBadge, { isBukuTersedia } from '@/components/KetersediaanBadge';
import { useAuth } from '@/context/AuthContext';

const KONDISI_CHIPS = [
  { label: 'Semua Kondisi', value: '' },
  { label: 'Baru', value: 'baru' },
  { label: 'Baik', value: 'baik' },
  { label: 'Rusak', value: 'rusak' },
];

const TERSEDIA_CHIPS = [
  { label: 'Semua Status', value: '' },
  { label: 'Tersedia (Ada)', value: 'true' },
  { label: 'Tidak Tersedia (Habis/Rusak)', value: 'false' },
];

export default function BukuListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [bukuList, setBukuList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const { isAdmin } = useAuth();

  async function handleDeleteBuku(id, judul) {
    if (!window.confirm(`Hapus buku "${judul}"?`)) return;
    setError('');
    try {
      await deleteBuku(id);
      setBukuList((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setError(err.message || 'Gagal menghapus buku');
    }
  }

  const activeKondisi = searchParams.get('kondisi') || '';
  const activeTersedia = searchParams.get('tersedia') || '';
  const activeKategoriId = searchParams.get('kategoriId') || '';
  const [queryFilter, setQueryFilter] = useState(
    searchParams.get('q') || searchParams.get('isbn') || ''
  );
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || '');

  useEffect(() => {
    let active = true;

    async function fetchBuku() {
      setLoading(true);
      setError('');
      try {
        const data = await getAllBuku({
          q: searchParams.get('q') || undefined,
          kondisi: searchParams.get('kondisi') || undefined,
          kategoriId: searchParams.get('kategoriId') || undefined,
          isbn: searchParams.get('isbn') || undefined,
          tersedia: searchParams.get('tersedia') || undefined,
          sort: searchParams.get('sort') || undefined,
        });
        if (active) setBukuList(Array.isArray(data) ? data : []);
      } catch (err) {
        if (active) setError(err.message || 'Gagal mengambil data buku');
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchBuku();
    return () => {
      active = false;
    };
  }, [searchParams]);

  function handleKondisiChip(kondisiValue) {
    const next = new URLSearchParams(searchParams);
    if (kondisiValue) next.set('kondisi', kondisiValue);
    else next.delete('kondisi');
    setSearchParams(next);
  }

  function handleTersediaChip(tersediaValue) {
    const next = new URLSearchParams(searchParams);
    if (tersediaValue) next.set('tersedia', tersediaValue);
    else next.delete('tersedia');
    setSearchParams(next);
  }

  function handleFilterSubmit(e) {
    e.preventDefault();
    const next = new URLSearchParams(searchParams);
    next.delete('isbn');
    if (queryFilter.trim()) next.set('q', queryFilter.trim());
    else next.delete('q');

    if (sortBy) next.set('sort', sortBy);
    else next.delete('sort');

    setSearchParams(next);
  }

  function handleReset() {
    setQueryFilter('');
    setSortBy('');
    setSearchParams({});
  }

  return (
    <section className="animate-in" aria-labelledby="buku-heading">
      <div className="page-header">
        <div>
          <span className="page-eyebrow">Katalog Perpustakaan</span>
          <h1 id="buku-heading">Daftar Buku</h1>
          <p className="page-subtitle">
            {isAdmin
              ? 'Kelola koleksi buku, pantau stok, dan saring berdasarkan kondisi buku.'
              : 'Jelajahi koleksi buku perpustakaan dan pilih buku yang ingin dipinjam.'}
          </p>
        </div>
        <div className="actions-row">
          {activeKategoriId && (
            <Link to="/kategori" className="btn btn-outline">
              Ganti Kategori
            </Link>
          )}
          {isAdmin ? (
            <Link to="/buku/tambah" className="btn btn-primary">
              + Tambah Buku
            </Link>
          ) : (
            <Link
              to={`/form-data?auto=1${activeKategoriId ? `&kategoriId=${activeKategoriId}` : ''}`}
              className="btn btn-primary"
            >
              Form Peminjaman
            </Link>
          )}
        </div>
      </div>

      <div className="toolbar">
        <div className="chip-group" role="group" aria-label="Filter ketersediaan buku">
          {TERSEDIA_CHIPS.map((chip) => {
            const isSelected = activeTersedia === chip.value;
            return (
              <button
                key={chip.label}
                type="button"
                className={isSelected ? 'chip-btn active' : 'chip-btn'}
                aria-pressed={isSelected}
                onClick={() => handleTersediaChip(chip.value)}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        <div className="chip-group" role="group" aria-label="Filter cepat kondisi buku">
          {KONDISI_CHIPS.map((chip) => {
            const isSelected = activeKondisi.toLowerCase() === chip.value;
            return (
              <button
                key={chip.label}
                type="button"
                className={isSelected ? 'chip-btn active' : 'chip-btn'}
                aria-pressed={isSelected}
                onClick={() => handleKondisiChip(chip.value)}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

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
      </div>

      <search>
        <form className="card filter-form" onSubmit={handleFilterSubmit}>
          <div className="field">
            <label htmlFor="filter-q">Cari Judul atau ISBN</label>
            <input
              id="filter-q"
              name="q"
              type="text"
              placeholder="Contoh: Laskar Pelangi atau 978-602-..."
              value={queryFilter}
              onChange={(e) => setQueryFilter(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="filter-sort">Urutkan</label>
            <select
              id="filter-sort"
              name="sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="">Default</option>
              <option value="isbn">ISBN (A-Z)</option>
              <option value="judul">Judul (A-Z)</option>
              <option value="stok">Stok Terendah</option>
            </select>
          </div>

          <div className="actions-row">
            <button type="submit" className="btn btn-primary">
              Terapkan
            </button>
            <button type="button" className="btn btn-outline" onClick={handleReset}>
              Reset
            </button>
          </div>
        </form>
      </search>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="cards-grid" role="status" aria-label="Memuat data buku">
          <div className="skeleton-card" />
          <div className="skeleton-card" />
          <div className="skeleton-card" />
        </div>
      ) : bukuList.length === 0 ? (
        <div className="card">
          <p>
            <strong>Buku tidak ada / tidak ditemukan</strong> sesuai kata kunci atau filter saat ini.
          </p>
          <button type="button" className="btn btn-outline" onClick={handleReset}>
            Tampilkan Semua Buku
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="cards-grid">
          {bukuList.map((buku) => (
            <article key={buku._id} className="item-card card-interactive">
              <div>
                <div className="item-card-head">
                  <div>
                    <span className="item-code">{buku.isbn}</span>
                    <h2 className="item-title">{buku.judul}</h2>
                  </div>
                  <KondisiBadge kondisi={buku.kondisi} />
                </div>

                <p className="item-metric" style={{ marginTop: '0.75rem' }}>
                  {buku.stok} <span>eksemplar</span>
                </p>

                <div className="tag-row" style={{ marginTop: '0.75rem' }}>
                  <KetersediaanBadge buku={buku} />
                  {buku.kategoriId?.nama && (
                    <span className="feature-tag">
                      🏷️ [{buku.kategoriId.kode}] {buku.kategoriId.nama}
                    </span>
                  )}
                  {buku.penerbit?.nama && (
                    <span className="feature-tag">🏢 {buku.penerbit.nama}</span>
                  )}
                  {buku.penerbit?.kota && (
                    <span className="feature-tag">📍 {buku.penerbit.kota}</span>
                  )}
                </div>
              </div>

              <div className="item-card-footer">
                <Link to={`/buku/${buku._id}`} className="btn btn-outline btn-sm">
                  Detail
                </Link>
                <div className="actions-row">
                  {!isAdmin && isBukuTersedia(buku) && (
                    <Link to={`/form-data?bukuId=${buku._id}`} className="btn btn-primary btn-sm">
                      Pinjam
                    </Link>
                  )}
                  {isAdmin && (
                    <>
                      <Link to={`/buku/${buku._id}/edit`} className="btn btn-outline btn-sm">
                        Edit
                      </Link>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDeleteBuku(buku._id, buku.judul)}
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
          aria-labelledby="buku-table-caption"
          className="table-wrapper"
        >
          <table className="data-table">
            <caption id="buku-table-caption">
              Menampilkan {bukuList.length} data buku dari API UTS
            </caption>
            <thead>
              <tr>
                <th scope="col">ISBN</th>
                <th scope="col">Judul</th>
                <th scope="col">Kategori</th>
                <th scope="col">Ketersediaan</th>
                <th scope="col">Kondisi</th>
                <th scope="col">Penerbit</th>
                <th scope="col">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {bukuList.map((buku) => (
                <tr key={buku._id}>
                  <th scope="row">{buku.isbn}</th>
                  <td data-label="Judul">{buku.judul}</td>
                  <td data-label="Kategori">
                    {buku.kategoriId?.nama
                      ? `[${buku.kategoriId.kode}] ${buku.kategoriId.nama}`
                      : '-'}
                  </td>
                  <td data-label="Ketersediaan">
                    <KetersediaanBadge buku={buku} />
                  </td>
                  <td data-label="Kondisi">
                    <KondisiBadge kondisi={buku.kondisi} />
                  </td>
                  <td data-label="Penerbit">
                    {buku.penerbit?.nama || '-'}
                    {buku.penerbit?.kota ? ` (${buku.penerbit.kota})` : ''}
                  </td>
                  <td data-label="Aksi">
                    <div className="actions-row">
                      <Link to={`/buku/${buku._id}`} className="btn btn-outline btn-sm">
                        Detail
                      </Link>
                      {isAdmin && (
                        <>
                          <Link to={`/buku/${buku._id}/edit`} className="btn btn-outline btn-sm">
                            Edit
                          </Link>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDeleteBuku(buku._id, buku.judul)}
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
