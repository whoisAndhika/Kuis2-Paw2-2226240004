import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getAllBuku } from '@/api/bukuApi';
import { createPeminjaman, getMyPeminjaman } from '@/api/peminjamanApi';
import { useAuth } from '@/context/AuthContext';

function getTodayIso() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60000);
  return local.toISOString().slice(0, 10);
}

function formatTanggal(dateInput) {
  if (!dateInput) return '-';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function getSisaHariInfo(record) {
  if (record.status === 'dikembalikan') {
    return {
      label: `Dikembalikan (${formatTanggal(record.tanggalDikembalikan)})`,
      badgeClass: 'badge-success',
    };
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(record.tanggalKembali);
  due.setHours(0, 0, 0, 0);
  const diffDays = Math.round((due - today) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return {
      label: `Terlambat ${Math.abs(diffDays)} hari`,
      badgeClass: 'badge-danger',
    };
  }
  if (diffDays === 0) {
    return {
      label: 'Jatuh tempo hari ini',
      badgeClass: 'badge-warning',
    };
  }
  return {
    label: `Sisa ${diffDays} hari lagi`,
    badgeClass: 'badge-info',
  };
}

export default function FormDataPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();

  const [bukuId, setBukuId] = useState('');
  const [tanggalPinjam, setTanggalPinjam] = useState(getTodayIso);
  const [durasiHari, setDurasiHari] = useState('3');
  const [catatan, setCatatan] = useState('');

  const [bukuList, setBukuList] = useState([]);
  const [riwayat, setRiwayat] = useState([]);
  const [loadingRiwayat, setLoadingRiwayat] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [autoNote, setAutoNote] = useState('');

  async function loadBooks(requestedBukuId, requestedKategoriId, isAuto) {
    try {
      const data = await getAllBuku({ kategoriId: requestedKategoriId });
      if (!Array.isArray(data)) return;
      const available = data.filter(
        (b) => Number(b.stok) > 0 && (b.kondisi || '').toLowerCase() !== 'rusak'
      );
      setBukuList(available);

      if (available.length === 0) {
        setBukuId('');
        setAutoNote('Belum ada buku layak pinjam dengan stok > 0 saat ini.');
        return;
      }

      const matched = requestedBukuId
        ? available.find((b) => b._id === requestedBukuId)
        : null;
      const chosen = matched || available[0];

      setBukuId(chosen._id);
      if (matched) {
        setAutoNote(`Buku dipilih: ${chosen.isbn} — ${chosen.judul}.`);
      } else if (isAuto || !requestedBukuId) {
        setAutoNote(`Otomatis memilih buku tersedia: ${chosen.isbn} — ${chosen.judul}.`);
      }
    } catch {
      // Abaikan jika API gagal dimuat sementara
    }
  }

  async function loadRiwayat() {
    setLoadingRiwayat(true);
    try {
      const data = await getMyPeminjaman();
      setRiwayat(Array.isArray(data) ? data : []);
    } catch {
      setRiwayat([]);
    } finally {
      setLoadingRiwayat(false);
    }
  }

  useEffect(() => {
    const requestedBukuId = searchParams.get('bukuId') || '';
    const requestedKategoriId = searchParams.get('kategoriId') || undefined;
    const isAuto = searchParams.get('auto') === '1';

    loadBooks(requestedBukuId, requestedKategoriId, isAuto);
    loadRiwayat();
  }, [searchParams]);

  function handleAutoPick() {
    if (bukuList.length === 0) return;
    const others = bukuList.filter((b) => b._id !== bukuId);
    const pool = others.length > 0 ? others : bukuList;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    setBukuId(chosen._id);
    setAutoNote(`Otomatis memilih buku tersedia: ${chosen.isbn} — ${chosen.judul}.`);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg('');
    setStatusMsg('');

    if (!bukuId) {
      setErrorMsg('Silakan pilih buku yang tersedia.');
      return;
    }
    const durasi = Number(durasiHari);
    if (!tanggalPinjam) {
      setErrorMsg('Tanggal pinjam wajib diisi.');
      return;
    }
    if (Number.isNaN(durasi) || durasi < 1 || durasi > 3) {
      setErrorMsg('Durasi pinjam maksimal 3 hari (1–3 hari).');
      return;
    }

    setSubmitting(true);
    try {
      const created = await createPeminjaman({
        bukuId,
        tanggalPinjam,
        durasiHari: durasi,
        catatan,
      });

      setStatusMsg(
        `Berhasil meminjam "${created.bukuId?.judul || 'buku'}". Batas pengembalian: ${formatTanggal(created.tanggalKembali)}.`
      );
      setCatatan('');

      await Promise.all([
        loadRiwayat(),
        loadBooks('', searchParams.get('kategoriId') || undefined, true),
      ]);
    } catch (err) {
      setErrorMsg(err.message || 'Gagal memproses peminjaman buku.');
    } finally {
      setSubmitting(false);
    }
  }

  function getEstimasiKembali() {
    const durasi = Number(durasiHari);
    if (!tanggalPinjam || Number.isNaN(durasi) || durasi < 1) return '-';
    const d = new Date(`${tanggalPinjam}T00:00:00`);
    if (Number.isNaN(d.getTime())) return '-';
    d.setDate(d.getDate() + durasi);
    return formatTanggal(d);
  }

  const alamatAkun = [
    user?.alamat?.jalan,
    user?.alamat?.kota,
    user?.alamat?.provinsi,
    user?.alamat?.kodePos,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <section className="animate-in" aria-labelledby="form-data-heading">
      <div className="page-header">
        <div>
          <span className="page-eyebrow">Layanan Anggota Perpustakaan</span>
          <h1 id="form-data-heading">Pinjam Buku &amp; Riwayat</h1>
          <p className="page-subtitle">
            Data peminjam otomatis diambil dari akun Anda. Cukup pilih buku dan durasi pinjam.
          </p>
        </div>
        <Link to="/buku" className="btn btn-outline">
          &larr; Kembali ke Katalog
        </Link>
      </div>

      {statusMsg && (
        <div
          className="card"
          role="status"
          aria-live="polite"
          style={{ marginBottom: '1.25rem', borderColor: 'var(--success)', color: 'var(--success)' }}
        >
          <strong>✓ {statusMsg}</strong>
        </div>
      )}

      {errorMsg && (
        <div className="alert alert-error" role="alert">
          {errorMsg}
        </div>
      )}

      <div style={{ display: 'grid', gap: '1rem', maxInlineSize: '52rem' }}>
        {/* Identitas otomatis dari akun */}
        <div className="card" style={{ background: 'var(--surface-tint)' }}>
          <div className="stat-top" style={{ marginBottom: '0.5rem' }}>
            <strong style={{ fontSize: '0.95rem' }}>Identitas Peminjam (Dari Akun Anda)</strong>
            <span className="badge badge-user">@{user?.username}</span>
          </div>
          <div className="hint" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem 1.25rem' }}>
            <span>
              <strong>Nama:</strong> {user?.namaLengkap || '-'}
            </span>
            <span>
              <strong>Email:</strong> {user?.email || '-'}
            </span>
            {alamatAkun && (
              <span>
                <strong>Alamat:</strong> {alamatAkun}
              </span>
            )}
          </div>
        </div>

        {/* Form ringkas */}
        <form className="card" onSubmit={handleSubmit}>
          <h2 style={{ margin: '0 0 1rem', fontSize: '1.2rem' }}>Formulir Peminjaman Ringkas</h2>

          <div className="field">
            <label htmlFor="pinjam-buku">
              Pilih Buku Tersedia <span aria-hidden="true">*</span>
            </label>
            <div className="actions-row">
              <select
                id="pinjam-buku"
                required
                style={{ flex: 1, minWidth: 0 }}
                value={bukuId}
                onChange={(e) => setBukuId(e.target.value)}
              >
                <option value="">-- Pilih Buku Tersedia --</option>
                {bukuList.map((b) => (
                  <option key={b._id} value={b._id}>
                    {b.isbn} &mdash; {b.judul} (stok: {b.stok})
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="btn btn-outline"
                onClick={handleAutoPick}
                disabled={bukuList.length === 0}
              >
                ✨ Pilihkan Otomatis
              </button>
            </div>
            {autoNote && <span className="hint">{autoNote}</span>}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(12rem, 1fr))', gap: '1rem' }}>
            <div className="field">
              <label htmlFor="pinjam-tgl">
                Tanggal Pinjam <span aria-hidden="true">*</span>
              </label>
              <input
                id="pinjam-tgl"
                type="date"
                required
                value={tanggalPinjam}
                onChange={(e) => setTanggalPinjam(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="pinjam-durasi">
                Durasi Pinjam (Maks. 3 Hari) <span aria-hidden="true">*</span>
              </label>
              <select
                id="pinjam-durasi"
                required
                value={durasiHari}
                onChange={(e) => setDurasiHari(e.target.value)}
              >
                <option value="1">1 Hari</option>
                <option value="2">2 Hari</option>
                <option value="3">3 Hari (Maksimal)</option>
              </select>
              <span className="hint">
                Batas pengembalian: <strong>{getEstimasiKembali()}</strong>
              </span>
            </div>
          </div>

          <div className="field">
            <label htmlFor="pinjam-catatan">Catatan (Opsional)</label>
            <input
              id="pinjam-catatan"
              type="text"
              placeholder="Contoh: Untuk referensi kuliah"
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting || bukuList.length === 0}
          >
            {submitting ? 'Memproses...' : 'Konfirmasi Pinjam Buku'}
          </button>
        </form>
      </div>

      {/* RIWAYAT PEMINJAMAN & WAKTU PENGEMBALIAN */}
      <section aria-labelledby="riwayat-heading" style={{ marginTop: '1.5rem' }}>
        <div className="page-header" style={{ marginBottom: '1rem' }}>
          <div>
            <span className="page-eyebrow">Jadwal &amp; Status</span>
            <h2 id="riwayat-heading" style={{ margin: 0, fontSize: '1.35rem' }}>
              Riwayat Peminjaman &amp; Waktu Pengembalian ({riwayat.length})
            </h2>
          </div>
        </div>

        {loadingRiwayat ? (
          <div className="skeleton-card" role="status" aria-label="Memuat riwayat peminjaman" />
        ) : riwayat.length === 0 ? (
          <div className="card">
            <p className="hint" style={{ margin: 0 }}>
              Anda belum memiliki riwayat peminjaman buku.
            </p>
          </div>
        ) : (
          <div className="table-wrapper" tabIndex={0} role="region" aria-label="Tabel riwayat peminjaman">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">ISBN</th>
                  <th scope="col">Judul Buku</th>
                  <th scope="col">Tanggal Pinjam</th>
                  <th scope="col">Waktu Pengembalian</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {riwayat.map((item) => {
                  const info = getSisaHariInfo(item);
                  return (
                    <tr key={item._id}>
                      <th scope="row">{item.bukuId?.isbn || '-'}</th>
                      <td data-label="Judul Buku">
                        {item.bukuId ? (
                          <Link to={`/buku/${item.bukuId._id}`}>{item.bukuId.judul}</Link>
                        ) : (
                          'Buku dihapus'
                        )}
                      </td>
                      <td data-label="Tanggal Pinjam">{formatTanggal(item.tanggalPinjam)}</td>
                      <td data-label="Waktu Pengembalian">
                        <strong>{formatTanggal(item.tanggalKembali)}</strong>
                        <div className="hint">Durasi: {item.durasiHari} hari</div>
                      </td>
                      <td data-label="Status">
                        <span className={`badge ${info.badgeClass}`}>{info.label}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  );
}
