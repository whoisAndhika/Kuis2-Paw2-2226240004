import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createKategori, getKategoriById, updateKategori } from '@/api/kategoriApi';

export default function KategoriFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [kode, setKode] = useState('');
  const [nama, setNama] = useState('');
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const data = await getKategoriById(id);
        if (!active) return;
        setKode(data.kode || '');
        setNama(data.nama || '');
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
  }, [id, isEdit]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const payload = { kode: kode.trim(), nama: nama.trim() };
      if (isEdit) {
        await updateKategori(id, payload);
        navigate(`/kategori/${id}`);
      } else {
        const created = await createKategori(payload);
        navigate(`/kategori/${created._id || ''}`);
      }
    } catch (err) {
      setError(err.message || 'Gagal menyimpan data kategori');
      setSubmitting(false);
    }
  }

  if (loading) return <p role="status">Memuat formulir kategori...</p>;

  return (
    <section aria-labelledby="kategori-form-heading">
      <div className="page-header">
        <h1 id="kategori-form-heading">{isEdit ? 'Edit Kategori' : 'Tambah Kategori Baru'}</h1>
        <Link to="/kategori" className="btn btn-outline">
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
          <label htmlFor="kode">
            Kode Kategori <span aria-hidden="true">*</span>
          </label>
          <input
            id="kode"
            name="kode"
            type="text"
            required
            placeholder="Contoh: FIK"
            autoCorrect="off"
            spellCheck={false}
            value={kode}
            onChange={(e) => setKode(e.target.value)}
          />
          <span className="hint">Akan otomatis disimpan dalam huruf kapital oleh API.</span>
        </div>

        <div className="field">
          <label htmlFor="nama">
            Nama Kategori <span aria-hidden="true">*</span>
          </label>
          <input
            id="nama"
            name="nama"
            type="text"
            required
            placeholder="Contoh: Fiksi"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
          />
        </div>

        <div className="actions-row">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Simpan Kategori'}
          </button>
          <Link to="/kategori" className="btn btn-outline">
            Batal
          </Link>
        </div>
      </form>
    </section>
  );
}
