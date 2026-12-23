import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAllPeminjamanAdmin, kembalikanPeminjaman } from '@/api/peminjamanApi';
import KondisiBadge from '@/components/KondisiBadge';

function formatTanggal(dateInput) {
  if (!dateInput) return '-';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function getDeadlineBadge(item) {
  if (item.status === 'dikembalikan') {
    return {
      text: `Dikembalikan (${formatTanggal(item.tanggalDikembalikan)})`,
      cls: 'badge-success',
    };
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(item.tanggalKembali);
  due.setHours(0, 0, 0, 0);
  const diff = Math.round((due - today) / (1000 * 60 * 60 * 24));
  if (diff < 0) return { text: `Terlambat ${Math.abs(diff)} hr`, cls: 'badge-danger' };
  if (diff === 0) return { text: 'Jatuh tempo hari ini', cls: 'badge-warning' };
  return { text: `Dipinjam (sisa ${diff} hr)`, cls: 'badge-info' };
}

export default function PeminjamanAdminPage() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [kondisiFilter, setKondisiFilter] = useState('');

  // Form pencatatan kondisi saat pengembalian
  const [returningItem, setReturningItem] = useState(null);
  const [kondisiKembali, setKondisiKembali] = useState('baik');
  const [catatanPengembalian, setCatatanPengembalian] = useState('');
  const [submittingReturn, setSubmittingReturn] = useState(false);

  async function loadData(qVal = appliedQuery, statusVal = statusFilter, kondisiVal = kondisiFilter) {
    setLoading(true);
    setError('');
    try {
      const data = await getAllPeminjamanAdmin({
        q: qVal || undefined,
        status: statusVal || undefined,
        kondisiKembali: kondisiVal || undefined,
      });
      setRecords(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Gagal memuat data peminjam');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData(appliedQuery, statusFilter, kondisiFilter);
  }, [appliedQuery, statusFilter, kondisiFilter]);

  function handleSearch(e) {
    e.preventDefault();
    setAppliedQuery(query.trim());
  }

  function handleReset() {
    setQuery('');
    setAppliedQuery('');
    setStatusFilter('');
    setKondisiFilter('');
  }

  function openReturnForm(item) {
    setReturningItem(item);
    setKondisiKembali(item.bukuId?.kondisi || 'baik');
    setCatatanPengembalian('');
    setError('');
  }

  async function handleConfirmReturn(e) {
    e.preventDefault();
    if (!returningItem) return;

    setSubmittingReturn(true);
    setError('');
    try {
      await kembalikanPeminjaman(returningItem._id, {
        kondisiKembali,
        catatanPengembalian: catatanPengembalian.trim(),
      });
      setReturningItem(null);
      setCatatanPengembalian('');
      await loadData(appliedQuery, statusFilter, kondisiFilter);
    } catch (err) {
      setError(err.message || 'Gagal memproses pengembalian');
    } finally {
      setSubmittingReturn(false);
    }
  }

  const totalDipinjam = records.filter((r) => r.status === 'dipinjam').length;
  const totalDikembalikan = records.filter((r) => r.status === 'dikembalikan').length;
  const totalRusakKembali = records.filter((r) => r.kondisiKembali === 'rusak').length;

  return (
    <section className="animate-in" aria-labelledby="admin-peminjam-heading">
      <div className="page-header">
        <div>
          <span className="page-eyebrow">Admin Eksklusif &bull; Pelacakan Buku</span>
          <h1 id="admin-peminjam-heading">Data Peminjam &amp; Pengembalian</h1>
          <p className="page-subtitle">
            Pantau peminjam aktif, jadwal pengembalian, serta catat kondisi buku saat dikembalikan.
          </p>
        </div>
        <div className="actions-row">
          <span className="badge badge-info">Dipinjam: {totalDipinjam}</span>
          <span className="badge badge-success">Dikembalikan: {totalDikembalikan}</span>
          {totalRusakKembali > 0 && (
            <span className="badge badge-danger">Rusak saat Kembali: {totalRusakKembali}</span>
          )}
        </div>
      </div>

      {/* PANEL CATAT KONDISI PENGEMBALIAN */}
      {returningItem && (
        <form
          className="card"
          onSubmit={handleConfirmReturn}
          style={{
            marginBottom: '1.25rem',
            borderColor: 'var(--primary)',
            background: 'var(--surface-tint)',
          }}
        >
          <div className="page-header" style={{ marginBottom: '0.75rem' }}>
            <div>
              <span className="page-eyebrow">Konfirmasi Pengembalian Buku</span>
              <h2 style={{ margin: 0, fontSize: '1.2rem' }}>
                {returningItem.bukuId?.judul || 'Buku'} ({returningItem.bukuId?.isbn || '-'})
              </h2>
              <p className="hint" style={{ margin: '0.2rem 0 0' }}>
                Peminjam: <strong>{returningItem.userId?.namaLengkap || returningItem.userId?.username}</strong>
              </p>
            </div>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setReturningItem(null)}
            >
              Batal
            </button>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(14rem, 1fr))',
              gap: '1rem',
            }}
          >
            <div className="field">
              <label htmlFor="return-kondisi">
                Kondisi Buku Saat Dikembalikan <span aria-hidden="true">*</span>
              </label>
              <select
                id="return-kondisi"
                required
                value={kondisiKembali}
                onChange={(e) => setKondisiKembali(e.target.value)}
              >
                <option value="baik">Baik (Aman &amp; Layak Pinjam)</option>
                <option value="baru">Baru (Masih Seperti Baru)</option>
                <option value="rusak">Rusak (Catat Kerusakan)</option>
              </select>
              {kondisiKembali === 'rusak' && (
                <span className="hint" style={{ color: 'var(--danger)' }}>
                  Status buku di katalog otomatis ditandai <strong>rusak</strong> dan riwayat kerusakan tercatat atas nama peminjam ini.
                </span>
              )}
            </div>

            <div className="field">
              <label htmlFor="return-catatan">Catatan Kondisi / Kerusakan (Opsional)</label>
              <input
                id="return-catatan"
                type="text"
                placeholder={
                  kondisiKembali === 'rusak'
                    ? 'Contoh: Cover sobek / halaman basah'
                    : 'Contoh: Lengkap, tidak ada coretan'
                }
                value={catatanPengembalian}
                onChange={(e) => setCatatanPengembalian(e.target.value)}
              />
            </div>
          </div>

          <div className="actions-row">
            <button type="submit" className="btn btn-primary" disabled={submittingReturn}>
              {submittingReturn ? 'Menyimpan...' : 'Simpan Pengembalian'}
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setReturningItem(null)}
            >
              Batal
            </button>
          </div>
        </form>
      )}

      <div className="toolbar">
        <div className="chip-group" role="group" aria-label="Filter status peminjaman">
          {[
            { label: 'Semua', status: '', kondisi: '' },
            { label: 'Sedang Dipinjam', status: 'dipinjam', kondisi: '' },
            { label: 'Sudah Dikembalikan', status: 'dikembalikan', kondisi: '' },
            { label: 'Rusak saat Kembali', status: 'dikembalikan', kondisi: 'rusak' },
          ].map((chip) => {
            const active = statusFilter === chip.status && kondisiFilter === chip.kondisi;
            return (
              <button
                key={chip.label}
                type="button"
                className={active ? 'chip-btn active' : 'chip-btn'}
                onClick={() => {
                  setStatusFilter(chip.status);
                  setKondisiFilter(chip.kondisi);
                }}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>

      <search>
        <form className="card filter-form" onSubmit={handleSearch}>
          <div className="field">
            <label htmlFor="search-peminjam">Cari Peminjam / Buku / Kota / Catatan Kerusakan</label>
            <input
              id="search-peminjam"
              type="text"
              placeholder="Contoh: nama peminjam, username, kota, judul buku, atau 'rusak'..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="actions-row">
            <button type="submit" className="btn btn-primary">
              Cari Data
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
        <div className="skeleton-card" role="status" aria-label="Memuat data peminjam" />
      ) : records.length === 0 ? (
        <div className="card">
          <p style={{ margin: 0 }}>
            Tidak ada data peminjaman yang cocok dengan pencarian atau filter saat ini.
          </p>
        </div>
      ) : (
        <div className="table-wrapper" tabIndex={0} role="region" aria-label="Tabel data peminjam">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Buku (ISBN &amp; Judul)</th>
                <th scope="col">Peminjam</th>
                <th scope="col">Kontak &amp; Alamat</th>
                <th scope="col">Tgl Pinjam &amp; Kembali</th>
                <th scope="col">Status &amp; Kondisi Kembali</th>
                <th scope="col">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {records.map((item) => {
                const u = item.userId || {};
                const b = item.bukuId || {};
                const alamat = [u.alamat?.jalan, u.alamat?.kota, u.alamat?.provinsi]
                  .filter(Boolean)
                  .join(', ');
                const badge = getDeadlineBadge(item);

                return (
                  <tr key={item._id}>
                    <th scope="row">
                      <div>{b.isbn || '-'}</div>
                      <div style={{ fontFamily: 'var(--font-sans)', fontWeight: 600 }}>
                        {b._id ? <Link to={`/buku/${b._id}`}>{b.judul}</Link> : b.judul || '-'}
                      </div>
                    </th>
                    <td data-label="Peminjam">
                      <strong>{u.namaLengkap || '-'}</strong>
                      <div className="hint">@{u.username || '-'}</div>
                    </td>
                    <td data-label="Kontak & Alamat">
                      <div>{u.email || '-'}</div>
                      <div className="hint">{alamat || 'Alamat belum diisi'}</div>
                    </td>
                    <td data-label="Jadwal">
                      <div>Pinjam: {formatTanggal(item.tanggalPinjam)}</div>
                      <div>
                        <strong>Kembali: {formatTanggal(item.tanggalKembali)}</strong>
                      </div>
                    </td>
                    <td data-label="Status & Kondisi">
                      <div style={{ display: 'grid', gap: '0.35rem', justifyItems: 'start' }}>
                        <span className={`badge ${badge.cls}`}>{badge.text}</span>
                        {item.status === 'dikembalikan' && item.kondisiKembali && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
                            <span className="hint">Kondisi:</span>
                            <KondisiBadge kondisi={item.kondisiKembali} />
                          </div>
                        )}
                        {item.catatanPengembalian && (
                          <span className="hint" style={{ color: item.kondisiKembali === 'rusak' ? 'var(--danger)' : undefined }}>
                            Catatan: {item.catatanPengembalian}
                          </span>
                        )}
                      </div>
                    </td>
                    <td data-label="Aksi">
                      {item.status === 'dipinjam' ? (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => openReturnForm(item)}
                        >
                          Proses Pengembalian
                        </button>
                      ) : (
                        <span className="hint">Tercatat</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
