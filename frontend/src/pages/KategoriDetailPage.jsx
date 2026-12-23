import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { deleteKategori, getKategoriById } from '@/api/kategoriApi';
import { useAuth } from '@/context/AuthContext';

export default function KategoriDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const [kategori, setKategori] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await getKategoriById(id);
        if (active) setKategori(data);
      } catch (err) {
        if (active) setError(err.message || 'Gagal memuat detail kategori');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

  async function handleDelete() {
    if (!window.confirm(`Hapus kategori "${kategori?.nama}"?`)) return;
    setDeleting(true);
    try {
      await deleteKategori(id);
      navigate('/kategori');
    } catch (err) {
      setError(err.message || 'Gagal menghapus kategori');
      setDeleting(false);
    }
  }

  if (loading) return <p role="status">Memuat detail kategori...</p>;

  if (error) {
    return (
      <div>
        <div className="alert alert-error" role="alert">
          {error}
        </div>
        <Link to="/kategori" className="btn btn-outline">
          &larr; Kembali ke Daftar Kategori
        </Link>
      </div>
    );
  }

  return (
    <section aria-labelledby="kategori-detail-heading">
      <div className="page-header">
        <h1 id="kategori-detail-heading">
          [{kategori.kode}] {kategori.nama}
        </h1>
        <div className="actions-row">
          <Link to="/kategori" className="btn btn-outline">
            &larr; Kembali
          </Link>
          <Link to={`/buku?kategoriId=${id}`} className="btn btn-primary">
            Lihat Buku di Kategori Ini
          </Link>
          {isAdmin && (
            <>
              <Link to={`/kategori/${id}/edit`} className="btn btn-outline">
                Edit Kategori
              </Link>
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? 'Menghapus...' : 'Hapus'}
              </button>
            </>
          )}
        </div>
      </div>

      <div className="card">
        <dl className="detail-list">
          <dt>ID</dt>
          <dd>
            <code>{kategori._id}</code>
          </dd>

          <dt>Kode Kategori</dt>
          <dd>{kategori.kode}</dd>

          <dt>Nama Kategori</dt>
          <dd>{kategori.nama}</dd>

          <dt>Dibuat Pada</dt>
          <dd>
            {kategori.createdAt ? new Date(kategori.createdAt).toLocaleString('id-ID') : '-'}
          </dd>
        </dl>
      </div>
    </section>
  );
}
