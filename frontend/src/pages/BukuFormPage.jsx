import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createBuku, getBukuById, updateBuku } from '@/api/bukuApi';
import { createKategori, getAllKategori } from '@/api/kategoriApi';

const INITIAL_FORM = {
  isbn: '',
  judul: '',
  stok: '0',
  kondisi: 'baru',
  penerbitNama: '',
  penerbitKota: '',
  kategoriId: '',
};

export default function BukuFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL_FORM);
  const [kategoriList, setKategoriList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Inline tambah kategori baru
  const [showNewKat, setShowNewKat] = useState(false);
  const [newKatKode, setNewKatKode] = useState('');
  const [newKatNama, setNewKatNama] = useState('');
  const [savingKat, setSavingKat] = useState(false);
  const [katError, setKatError] = useState('');

  useEffect(() => {
    let active = true;
    async function init() {
      setLoading(true);
      setError('');
      try {
        const kategoriData = await getAllKategori();
        if (!active) return;
        const safeKategori = Array.isArray(kategoriData) ? kategoriData : [];
        setKategoriList(safeKategori);

        if (isEdit) {
          const buku = await getBukuById(id);
          if (!active) return;
          setForm({
            isbn: buku.isbn || '',
            judul: buku.judul || '',
            stok: String(buku.stok ?? 0),
            kondisi: (buku.kondisi || 'baru').toLowerCase(),
            penerbitNama: buku.penerbit?.nama || '',
            penerbitKota: buku.penerbit?.kota || '',
            kategoriId: buku.kategoriId?._id || buku.kategoriId || '',
          });
        } else if (safeKategori.length > 0) {
          setForm((prev) => ({ ...prev, kategoriId: safeKategori[0]._id }));
        }
      } catch (err) {
        if (active) setError(err.message || 'Gagal memuat data formulir');
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  function handleChange(e) {
    const { name, value } = e.target;
    if (name === 'stok') {
      const digitsOnly = value.replace(/\D/g, '');
      setForm((prev) => ({ ...prev, stok: digitsOnly }));
      return;
    }
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleCreateKategoriInline() {
    setKatError('');
    const kode = newKatKode.trim();
    const nama = newKatNama.trim();
    if (!kode || !nama) {
      setKatError('Kode dan nama kategori wajib diisi.');
      return;
    }

    setSavingKat(true);
    try {
      const created = await createKategori({ kode, nama });
      setKategoriList((prev) => [...prev, created]);
      setForm((prev) => ({ ...prev, kategoriId: created._id }));
      setNewKatKode('');
      setNewKatNama('');
      setShowNewKat(false);
    } catch (err) {
      setKatError(err.message || 'Gagal menambah kategori baru');
    } finally {
      setSavingKat(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    const payload = {
      isbn: form.isbn.trim(),
      judul: form.judul.trim(),
      stok: Number(form.stok),
      kondisi: form.kondisi.trim(),
      penerbit: {
        nama: form.penerbitNama.trim(),
        kota: form.penerbitKota.trim(),
      },
      kategoriId: form.kategoriId,
    };

    try {
      if (isEdit) {
        await updateBuku(id, payload);
        navigate(`/buku/${id}`);
      } else {
        const created = await createBuku(payload);
        navigate(`/buku/${created._id || ''}`);
      }
    } catch (err) {
      setError(err.message || 'Gagal menyimpan data buku');
      setSubmitting(false);
    }
  }

  if (loading) return <p role="status">Memuat formulir buku...</p>;

  return (
    <section aria-labelledby="buku-form-heading">
      <div className="page-header">
        <h1 id="buku-form-heading">{isEdit ? 'Edit Buku' : 'Tambah Buku Baru'}</h1>
        <Link to="/buku" className="btn btn-outline">
          &larr; Kembali
        </Link>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      <form className="card form-card" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="isbn">
            ISBN <span aria-hidden="true">*</span>
          </label>
          <input
            id="isbn"
            name="isbn"
            type="text"
            required
            autoCorrect="off"
            spellCheck={false}
            placeholder="Contoh: 978-602-0001-01-1"
            value={form.isbn}
            onChange={handleChange}
          />
        </div>

        <div className="field">
          <label htmlFor="judul">
            Judul Buku <span aria-hidden="true">*</span>
          </label>
          <input
            id="judul"
            name="judul"
            type="text"
            required
            placeholder="Contoh: Laskar Pelangi"
            value={form.judul}
            onChange={handleChange}
          />
        </div>

        <div className="field">
          <label htmlFor="stok">
            Stok <span aria-hidden="true">*</span>
          </label>
          <input
            id="stok"
            name="stok"
            type="text"
            inputMode="numeric"
            pattern="\d+"
            required
            placeholder="Minimal 0"
            aria-describedby="stok-help"
            value={form.stok}
            onChange={handleChange}
          />
          <span id="stok-help" className="hint">
            Masukkan jumlah eksemplar (angka bulat minimal 0).
          </span>
        </div>

        <div className="field">
          <label htmlFor="kondisi">
            Kondisi <span aria-hidden="true">*</span>
          </label>
          <select
            id="kondisi"
            name="kondisi"
            required
            value={form.kondisi}
            onChange={handleChange}
          >
            <option value="baru">Baru</option>
            <option value="baik">Baik</option>
            <option value="rusak">Rusak</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="kategoriId">
            Kategori <span aria-hidden="true">*</span>
          </label>
          <div className="actions-row">
            <select
              id="kategoriId"
              name="kategoriId"
              required
              style={{ flex: 1, minWidth: 0 }}
              value={form.kategoriId}
              onChange={handleChange}
            >
              <option value="">-- Pilih Kategori --</option>
              {kategoriList.map((k) => (
                <option key={k._id} value={k._id}>
                  [{k.kode}] {k.nama}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setShowNewKat((s) => !s);
                setKatError('');
              }}
            >
              {showNewKat ? 'Tutup' : '+ Kategori Baru'}
            </button>
          </div>
          {kategoriList.length === 0 && !showNewKat && (
            <span className="hint">
              Belum ada kategori. Klik <strong>+ Kategori Baru</strong> untuk membuat kategori.
            </span>
          )}

          {showNewKat && (
            <div
              style={{
                marginTop: '0.65rem',
                padding: '0.9rem',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--surface-tint)',
                border: '1px solid var(--border)',
                display: 'grid',
                gap: '0.65rem',
              }}
            >
              <strong style={{ fontSize: '0.9rem' }}>Buat Kategori Baru</strong>
              {katError && (
                <div className="alert alert-error" role="alert" style={{ marginBottom: 0 }}>
                  {katError}
                </div>
              )}
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(7rem, 0.45fr) 1fr', gap: '0.65rem' }}>
                <input
                  type="text"
                  placeholder="Kode (cth: KMK)"
                  aria-label="Kode kategori baru"
                  value={newKatKode}
                  onChange={(e) => setNewKatKode(e.target.value)}
                />
                <input
                  type="text"
                  placeholder="Nama kategori (cth: Komik)"
                  aria-label="Nama kategori baru"
                  value={newKatNama}
                  onChange={(e) => setNewKatNama(e.target.value)}
                />
              </div>
              <div className="actions-row">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={savingKat}
                  onClick={handleCreateKategoriInline}
                >
                  {savingKat ? 'Menyimpan...' : 'Simpan & Pilih Kategori'}
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setShowNewKat(false);
                    setKatError('');
                  }}
                >
                  Batal
                </button>
              </div>
            </div>
          )}
        </div>

        <fieldset>
          <legend>Informasi Penerbit (Subdocument)</legend>
          <div className="field">
            <label htmlFor="penerbitNama">Nama Penerbit</label>
            <input
              id="penerbitNama"
              name="penerbitNama"
              type="text"
              placeholder="Contoh: Bentang Pustaka"
              value={form.penerbitNama}
              onChange={handleChange}
            />
          </div>

          <div className="field">
            <label htmlFor="penerbitKota">Kota Penerbit</label>
            <input
              id="penerbitKota"
              name="penerbitKota"
              type="text"
              placeholder="Contoh: Yogyakarta"
              value={form.penerbitKota}
              onChange={handleChange}
            />
          </div>
        </fieldset>

        <div className="actions-row">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Simpan Buku'}
          </button>
          <Link to="/buku" className="btn btn-outline">
            Batal
          </Link>
        </div>
      </form>
    </section>
  );
}
