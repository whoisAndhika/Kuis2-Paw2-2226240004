import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { deleteBuku, getBukuById } from '@/api/bukuApi';
import KondisiBadge from '@/components/KondisiBadge';
import KetersediaanBadge, { isBukuTersedia } from '@/components/KetersediaanBadge';
import { useAuth } from '@/context/AuthContext';

export default function BukuDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const [buku, setBuku] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await getBukuById(id);
        if (active) setBuku(data);
      } catch (err) {
        if (active) setError(err.message || 'Gagal memuat detail buku');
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
    if (!window.confirm(`Hapus buku "${buku?.judul}"?`)) return;
    setDeleting(true);
    try {
      await deleteBuku(id);
      navigate('/buku');
    } catch (err) {
      setError(err.message || 'Gagal menghapus buku');
      setDeleting(false);
    }
  }

  if (loading) return <p role="status">Memuat detail buku...</p>;

  if (error) {
    return (
      <div>
        <div className="alert alert-error" role="alert">
          {error}
        </div>
        <Link to="/buku" className="btn btn-outline">
          &larr; Kembali ke Daftar Buku
        </Link>
      </div>
    );
  }

  return (
    <section aria-labelledby="buku-detail-heading">
      <div className="page-header">
        <h1 id="buku-detail-heading">{buku.judul}</h1>
        <div className="actions-row">
          <Link to="/buku" className="btn btn-outline">
            &larr; Kembali
          </Link>
          {!isAdmin && isBukuTersedia(buku) && (
            <Link to={`/form-data?bukuId=${id}`} className="btn btn-primary">
              Pinjam Buku Ini
            </Link>
          )}
          {isAdmin && (
            <>
              <Link to={`/buku/${id}/edit`} className="btn btn-outline">
                Edit Buku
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
            <code>{buku._id}</code>
          </dd>

          <dt>ISBN</dt>
          <dd>{buku.isbn}</dd>

          <dt>Judul</dt>
          <dd>{buku.judul}</dd>

          <dt>Stok</dt>
          <dd>{buku.stok} eksemplar</dd>

          <dt>Ketersediaan</dt>
          <dd>
            <KetersediaanBadge buku={buku} />
          </dd>

          <dt>Kondisi</dt>
          <dd>
            <KondisiBadge kondisi={buku.kondisi} />
          </dd>

          <dt>Penerbit</dt>
          <dd>{buku.penerbit?.nama || '-'}</dd>

          <dt>Kota Penerbit</dt>
          <dd>{buku.penerbit?.kota || '-'}</dd>

          <dt>Kategori</dt>
          <dd>
            {buku.kategoriId ? (
              <Link to={`/kategori/${buku.kategoriId._id || buku.kategoriId}`}>
                {buku.kategoriId.kode ? `[${buku.kategoriId.kode}] ` : ''}
                {buku.kategoriId.nama || buku.kategoriId}
              </Link>
            ) : (
              '-'
            )}
          </dd>

          <dt>Dibuat Pada</dt>
          <dd>
            {buku.createdAt ? new Date(buku.createdAt).toLocaleString('id-ID') : '-'}
          </dd>
        </dl>
      </div>
    </section>
  );
}
