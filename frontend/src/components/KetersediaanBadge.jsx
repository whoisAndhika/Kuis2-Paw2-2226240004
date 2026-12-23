export function isBukuTersedia(buku) {
  if (!buku) return false;
  const stok = Number(buku.stok || 0);
  const kondisi = (buku.kondisi || '').toLowerCase();
  return stok > 0 && kondisi !== 'rusak';
}

export default function KetersediaanBadge({ buku }) {
  const stok = Number(buku?.stok || 0);
  const kondisi = (buku?.kondisi || '').toLowerCase();

  if (kondisi === 'rusak') {
    return (
      <span className="badge badge-danger" title="Buku rusak, tidak dapat dipinjam">
        ● Tidak Tersedia (Rusak)
      </span>
    );
  }

  if (stok <= 0) {
    return (
      <span className="badge badge-danger" title="Stok buku sedang habis">
        ● Tidak Ada (Stok Habis)
      </span>
    );
  }

  return (
    <span className="badge badge-success" title={`Tersedia ${stok} eksemplar`}>
      ● Tersedia ({stok})
    </span>
  );
}
