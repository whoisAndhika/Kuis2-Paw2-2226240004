# UTS PAW2 — Topik 01. Perpustakaan

- **Mahasiswa**: Ahmad Andhika Pratama (`2226240004`)
- **Entity utama**: Model `Buku`, endpoint `/buku`
- **Entity pendukung**: Model `Kategori`, endpoint `/kategori`

## Menjalankan Backend

```bash
npm install
npm run seed   # isi data contoh Kategori & Buku + akun default
npm run dev    # atau npm start
```

Server berjalan di `http://localhost:3000`.

### Akun Default (dibuat otomatis saat server start / seed)
- **Admin**: username `admin` / password `admin123` (role `admin`, CRUD penuh)
- **User**: username `user` / password `user123` (role `user`, baca & peminjaman)

## Menjalankan Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend berjalan di `http://localhost:5173` (proxy `/api` -> `http://localhost:3000`).

## Daftar Endpoint

| Method | Endpoint | Auth | Keterangan |
| --- | --- | --- | --- |
| GET | `/` | Publik | Info topik & daftar endpoint |
| POST | `/auth/register` | Publik | Registrasi akun baru |
| POST | `/auth/login` | Publik | Login & mendapatkan JWT |
| GET | `/auth/me` | Bearer Token | Profil pengguna aktif |
| GET | `/kategori` | Publik | Daftar semua kategori |
| GET | `/kategori/:id` | Publik | Detail kategori |
| POST | `/kategori` | Admin | Tambah kategori |
| PUT | `/kategori/:id` | Admin | Ubah kategori |
| DELETE | `/kategori/:id` | Admin | Hapus kategori |
| GET | `/buku` | Publik | Daftar buku (filter: `kondisi`, `isbn`, `judul`, `kategoriId`; sort: `sort`) |
| GET | `/buku/:id` | Publik | Detail buku (populate `kategoriId` kode & nama) |
| POST | `/buku` | Admin | Tambah buku |
| PUT | `/buku/:id` | Admin | Ubah buku |
| DELETE | `/buku/:id` | Admin | Hapus buku |

## Contoh Request Body

**POST `/kategori`**
```json
{ "kode": "FIK", "nama": "Fiksi" }
```

**POST `/buku`**
```json
{
  "isbn": "978-602-0001-01-1",
  "judul": "Contoh judul",
  "stok": 10,
  "kondisi": "baru",
  "penerbit": { "nama": "Contoh nama", "kota": "Contoh kota" },
  "kategoriId": "<_id Kategori>"
}
```

**Contoh Filter**
```
GET /buku?kondisi=baik
```
