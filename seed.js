require('dotenv').config();
const mongoose = require('mongoose');
const Kategori = require('./models/KategoriModels');
const Buku = require('./models/BukuModels');
const { ensureDefaultUsers } = require('./controllers/AuthController');

const MONGODB_URI = process.env.MONGODB_URI;

const seedKategori = [
  { kode: 'FIK', nama: 'Fiksi' },
  { kode: 'NFK', nama: 'Non-Fiksi' },
  { kode: 'TEK', nama: 'Teknologi' },
  { kode: 'SEJ', nama: 'Sejarah' },
  { kode: 'SAI', nama: 'Sains & Matematika' },
  { kode: 'BIS', nama: 'Bisnis & Ekonomi' },
  { kode: 'PND', nama: 'Pendidikan' },
  { kode: 'AGM', nama: 'Agama & Filsafat' },
  { kode: 'SAS', nama: 'Sastra & Bahasa' },
  { kode: 'SEN', nama: 'Seni & Desain' },
];

function buildSeedBuku(kategoriMap) {
  return [
    // 1. FIK - Fiksi (10 buku)
    { isbn: '978-602-0001-01-1', judul: 'Laskar Pelangi', stok: 10, kondisi: 'baru', penerbit: { nama: 'Bentang Pustaka', kota: 'Yogyakarta' }, kategoriId: kategoriMap.FIK },
    { isbn: '978-602-0001-02-8', judul: 'Bumi Manusia', stok: 7, kondisi: 'baik', penerbit: { nama: 'Lentera Dipantara', kota: 'Jakarta' }, kategoriId: kategoriMap.FIK },
    { isbn: '978-602-0001-03-1', judul: 'Sang Pemimpi', stok: 8, kondisi: 'baru', penerbit: { nama: 'Bentang Pustaka', kota: 'Yogyakarta' }, kategoriId: kategoriMap.FIK },
    { isbn: '978-602-0001-04-1', judul: 'Negeri 5 Menara', stok: 6, kondisi: 'baik', penerbit: { nama: 'Gramedia Pustaka Utama', kota: 'Jakarta' }, kategoriId: kategoriMap.FIK },
    { isbn: '978-602-0001-05-1', judul: 'Perahu Kertas', stok: 5, kondisi: 'baik', penerbit: { nama: 'Bentang Pustaka', kota: 'Yogyakarta' }, kategoriId: kategoriMap.FIK },
    { isbn: '978-602-0001-06-1', judul: 'Pulang', stok: 4, kondisi: 'baru', penerbit: { nama: 'Republika', kota: 'Jakarta' }, kategoriId: kategoriMap.FIK },
    { isbn: '978-602-0001-07-1', judul: 'Hujan', stok: 0, kondisi: 'baik', penerbit: { nama: 'Gramedia Pustaka Utama', kota: 'Jakarta' }, kategoriId: kategoriMap.FIK },
    { isbn: '978-602-0001-08-1', judul: 'Laut Bercerita', stok: 9, kondisi: 'baru', penerbit: { nama: 'Kepustakaan Populer Gramedia', kota: 'Jakarta' }, kategoriId: kategoriMap.FIK },
    { isbn: '978-602-0001-09-1', judul: 'Cantik Itu Luka', stok: 3, kondisi: 'baik', penerbit: { nama: 'Gramedia Pustaka Utama', kota: 'Jakarta' }, kategoriId: kategoriMap.FIK },
    { isbn: '978-602-0001-10-1', judul: 'Ronggeng Dukuh Paruk', stok: 2, kondisi: 'rusak', penerbit: { nama: 'Gramedia Pustaka Utama', kota: 'Jakarta' }, kategoriId: kategoriMap.FIK },

    // 2. NFK - Non-Fiksi (10 buku)
    { isbn: '978-602-0002-01-8', judul: 'Filosofi Teras', stok: 12, kondisi: 'baru', penerbit: { nama: 'Kompas', kota: 'Jakarta' }, kategoriId: kategoriMap.NFK },
    { isbn: '978-602-0002-02-5', judul: 'Atomic Habits (Edisi Indonesia)', stok: 0, kondisi: 'baik', penerbit: { nama: 'Gramedia Pustaka Utama', kota: 'Jakarta' }, kategoriId: kategoriMap.NFK },
    { isbn: '978-602-0002-03-1', judul: 'Sebuah Seni untuk Bersikap Bodo Amat', stok: 8, kondisi: 'baik', penerbit: { nama: 'Gramedia Widiasarana', kota: 'Jakarta' }, kategoriId: kategoriMap.NFK },
    { isbn: '978-602-0002-04-1', judul: 'Berani Tidak Disukai', stok: 6, kondisi: 'baru', penerbit: { nama: 'Gramedia Pustaka Utama', kota: 'Jakarta' }, kategoriId: kategoriMap.NFK },
    { isbn: '978-602-0002-05-1', judul: 'Bicara Itu Ada Seninya', stok: 5, kondisi: 'baik', penerbit: { nama: 'Bhuana Ilmu Populer', kota: 'Jakarta' }, kategoriId: kategoriMap.NFK },
    { isbn: '978-602-0002-06-1', judul: 'Deep Work (Edisi Indonesia)', stok: 4, kondisi: 'baru', penerbit: { nama: 'Renebook', kota: 'Jakarta' }, kategoriId: kategoriMap.NFK },
    { isbn: '978-602-0002-07-1', judul: 'Thinking, Fast and Slow', stok: 3, kondisi: 'baik', penerbit: { nama: 'Gramedia Pustaka Utama', kota: 'Jakarta' }, kategoriId: kategoriMap.NFK },
    { isbn: '978-602-0002-08-1', judul: 'Man Search for Meaning', stok: 7, kondisi: 'baru', penerbit: { nama: 'Noura Books', kota: 'Jakarta' }, kategoriId: kategoriMap.NFK },
    { isbn: '978-602-0002-09-1', judul: 'Grit: Kekuatan Passion dan Kegigihan', stok: 4, kondisi: 'baik', penerbit: { nama: 'Gramedia Pustaka Utama', kota: 'Jakarta' }, kategoriId: kategoriMap.NFK },
    { isbn: '978-602-0002-10-1', judul: 'Seni Hidup Minimalis', stok: 1, kondisi: 'rusak', penerbit: { nama: 'Gramedia Pustaka Utama', kota: 'Jakarta' }, kategoriId: kategoriMap.NFK },

    // 3. TEK - Teknologi (10 buku)
    { isbn: '978-602-0003-01-5', judul: 'Pemrograman Web Modern dengan Node.js & React', stok: 5, kondisi: 'baik', penerbit: { nama: 'Informatika', kota: 'Bandung' }, kategoriId: kategoriMap.TEK },
    { isbn: '978-602-0003-02-2', judul: 'Clean Code (Edisi Bahasa Indonesia)', stok: 3, kondisi: 'baik', penerbit: { nama: 'Penerbit Andi', kota: 'Yogyakarta' }, kategoriId: kategoriMap.TEK },
    { isbn: '978-602-0003-03-1', judul: 'Algoritma dan Struktur Data dengan Python', stok: 9, kondisi: 'baru', penerbit: { nama: 'Informatika', kota: 'Bandung' }, kategoriId: kategoriMap.TEK },
    { isbn: '978-602-0003-04-1', judul: 'Desain Basis Data MongoDB & NoSQL', stok: 6, kondisi: 'baru', penerbit: { nama: 'Elex Media Komputindo', kota: 'Jakarta' }, kategoriId: kategoriMap.TEK },
    { isbn: '978-602-0003-05-1', judul: 'Arsitektur Microservices & REST API', stok: 4, kondisi: 'baik', penerbit: { nama: 'Penerbit Andi', kota: 'Yogyakarta' }, kategoriId: kategoriMap.TEK },
    { isbn: '978-602-0003-06-1', judul: 'Dasar-Dasar Keamanan Siber', stok: 7, kondisi: 'baru', penerbit: { nama: 'Informatika', kota: 'Bandung' }, kategoriId: kategoriMap.TEK },
    { isbn: '978-602-0003-07-1', judul: 'Machine Learning Praktis untuk Pemula', stok: 0, kondisi: 'baik', penerbit: { nama: 'Elex Media Komputindo', kota: 'Jakarta' }, kategoriId: kategoriMap.TEK },
    { isbn: '978-602-0003-08-1', judul: 'DevOps & Kontainerisasi dengan Docker', stok: 5, kondisi: 'baru', penerbit: { nama: 'Penerbit Andi', kota: 'Yogyakarta' }, kategoriId: kategoriMap.TEK },
    { isbn: '978-602-0003-09-1', judul: 'Jaringan Komputer & Protokol TCP/IP', stok: 6, kondisi: 'baik', penerbit: { nama: 'Informatika', kota: 'Bandung' }, kategoriId: kategoriMap.TEK },
    { isbn: '978-602-0003-10-1', judul: 'Panduan Lengkap TypeScript Modern', stok: 8, kondisi: 'baru', penerbit: { nama: 'Deepublish', kota: 'Yogyakarta' }, kategoriId: kategoriMap.TEK },

    // 4. SEJ - Sejarah (10 buku)
    { isbn: '978-602-0004-01-2', judul: 'Sejarah Nusantara Kuno', stok: 2, kondisi: 'rusak', penerbit: { nama: 'Gramedia Pustaka Utama', kota: 'Jakarta' }, kategoriId: kategoriMap.SEJ },
    { isbn: '978-602-0004-02-1', judul: 'Sapiens: Riwayat Singkat Umat Manusia', stok: 10, kondisi: 'baru', penerbit: { nama: 'Kepustakaan Populer Gramedia', kota: 'Jakarta' }, kategoriId: kategoriMap.SEJ },
    { isbn: '978-602-0004-03-1', judul: 'Nusantara: Sejarah Indonesia', stok: 5, kondisi: 'baik', penerbit: { nama: 'Kepustakaan Populer Gramedia', kota: 'Jakarta' }, kategoriId: kategoriMap.SEJ },
    { isbn: '978-602-0004-04-1', judul: 'Sejarah Dunia yang Disembunyikan', stok: 6, kondisi: 'baru', penerbit: { nama: 'Alvabet', kota: 'Jakarta' }, kategoriId: kategoriMap.SEJ },
    { isbn: '978-602-0004-05-1', judul: 'Majapahit: Kejayaan Kerajaan Maritim', stok: 4, kondisi: 'baik', penerbit: { nama: 'Kompas', kota: 'Jakarta' }, kategoriId: kategoriMap.SEJ },
    { isbn: '978-602-0004-06-1', judul: 'Revolusi Nasional Indonesia 1945–1949', stok: 3, kondisi: 'baik', penerbit: { nama: 'Pustaka Jaya', kota: 'Bandung' }, kategoriId: kategoriMap.SEJ },
    { isbn: '978-602-0004-07-1', judul: 'Sriwijaya: Penguasa Lautan Asia Tenggara', stok: 0, kondisi: 'baik', penerbit: { nama: 'Ombak', kota: 'Yogyakarta' }, kategoriId: kategoriMap.SEJ },
    { isbn: '978-602-0004-08-1', judul: 'Guns, Germs, and Steel (Edisi Indonesia)', stok: 4, kondisi: 'baru', penerbit: { nama: 'Kepustakaan Populer Gramedia', kota: 'Jakarta' }, kategoriId: kategoriMap.SEJ },
    { isbn: '978-602-0004-09-1', judul: 'Jalur Rempah dan Perdagangan Dunia', stok: 7, kondisi: 'baru', penerbit: { nama: 'Kompas', kota: 'Jakarta' }, kategoriId: kategoriMap.SEJ },
    { isbn: '978-602-0004-10-1', judul: 'Perang Dunia II dalam Arsip', stok: 5, kondisi: 'baik', penerbit: { nama: 'Pustaka Alvabet', kota: 'Jakarta' }, kategoriId: kategoriMap.SEJ },

    // 5. SAI - Sains & Matematika (10 buku)
    { isbn: '978-602-0005-01-1', judul: 'Kosmos (Edisi Bahasa Indonesia)', stok: 8, kondisi: 'baru', penerbit: { nama: 'Kepustakaan Populer Gramedia', kota: 'Jakarta' }, kategoriId: kategoriMap.SAI },
    { isbn: '978-602-0005-02-1', judul: 'A Brief History of Time', stok: 6, kondisi: 'baik', penerbit: { nama: 'Gramedia Pustaka Utama', kota: 'Jakarta' }, kategoriId: kategoriMap.SAI },
    { isbn: '978-602-0005-03-1', judul: 'Kalkulus Dasar & Penerapannya', stok: 9, kondisi: 'baru', penerbit: { nama: 'Erlangga', kota: 'Jakarta' }, kategoriId: kategoriMap.SAI },
    { isbn: '978-602-0005-04-1', judul: 'Fisika Kuantum untuk Pembaca Umum', stok: 4, kondisi: 'baik', penerbit: { nama: 'Kepustakaan Populer Gramedia', kota: 'Jakarta' }, kategoriId: kategoriMap.SAI },
    { isbn: '978-602-0005-05-1', judul: 'Aljabar Linear Elementer', stok: 7, kondisi: 'baik', penerbit: { nama: 'Erlangga', kota: 'Jakarta' }, kategoriId: kategoriMap.SAI },
    { isbn: '978-602-0005-06-1', judul: 'Biologi Molekuler & Genetika Modern', stok: 5, kondisi: 'baru', penerbit: { nama: 'ITB Press', kota: 'Bandung' }, kategoriId: kategoriMap.SAI },
    { isbn: '978-602-0005-07-1', judul: 'Kimia Organik Terapan', stok: 0, kondisi: 'baik', penerbit: { nama: 'UGM Press', kota: 'Yogyakarta' }, kategoriId: kategoriMap.SAI },
    { isbn: '978-602-0005-08-1', judul: 'Statistika Probabilitas & Analisis Data', stok: 6, kondisi: 'baru', penerbit: { nama: 'Informatika', kota: 'Bandung' }, kategoriId: kategoriMap.SAI },
    { isbn: '978-602-0005-09-1', judul: 'Astrofisika untuk Orang Sibuk', stok: 5, kondisi: 'baik', penerbit: { nama: 'Bentang Pustaka', kota: 'Yogyakarta' }, kategoriId: kategoriMap.SAI },
    { isbn: '978-602-0005-10-1', judul: 'Matematika Diskrit & Logika', stok: 8, kondisi: 'baru', penerbit: { nama: 'Informatika', kota: 'Bandung' }, kategoriId: kategoriMap.SAI },

    // 6. BIS - Bisnis & Ekonomi (10 buku)
    { isbn: '978-602-0006-01-1', judul: 'The Psychology of Money (Edisi Indonesia)', stok: 11, kondisi: 'baru', penerbit: { nama: 'Baca', kota: 'Tangerang' }, kategoriId: kategoriMap.BIS },
    { isbn: '978-602-0006-02-1', judul: 'Rich Dad Poor Dad (Edisi Indonesia)', stok: 7, kondisi: 'baik', penerbit: { nama: 'Gramedia Pustaka Utama', kota: 'Jakarta' }, kategoriId: kategoriMap.BIS },
    { isbn: '978-602-0006-03-1', judul: 'Zero to One: Membangun Startup', stok: 5, kondisi: 'baru', penerbit: { nama: 'Gramedia Pustaka Utama', kota: 'Jakarta' }, kategoriId: kategoriMap.BIS },
    { isbn: '978-602-0006-04-1', judul: 'The Lean Startup (Edisi Indonesia)', stok: 4, kondisi: 'baik', penerbit: { nama: 'Bentang Pustaka', kota: 'Yogyakarta' }, kategoriId: kategoriMap.BIS },
    { isbn: '978-602-0006-05-1', judul: 'Prinsip-Prinsip Ekonomi Mikro', stok: 6, kondisi: 'baik', penerbit: { nama: 'Salemba Empat', kota: 'Jakarta' }, kategoriId: kategoriMap.BIS },
    { isbn: '978-602-0006-06-1', judul: 'Manajemen Keuangan Perusahaan Modern', stok: 5, kondisi: 'baru', penerbit: { nama: 'Erlangga', kota: 'Jakarta' }, kategoriId: kategoriMap.BIS },
    { isbn: '978-602-0006-07-1', judul: 'Strategi Pemasaran Digital', stok: 0, kondisi: 'baik', penerbit: { nama: 'Elex Media Komputindo', kota: 'Jakarta' }, kategoriId: kategoriMap.BIS },
    { isbn: '978-602-0006-08-1', judul: 'Good to Great (Edisi Indonesia)', stok: 3, kondisi: 'baik', penerbit: { nama: 'Gramedia Pustaka Utama', kota: 'Jakarta' }, kategoriId: kategoriMap.BIS },
    { isbn: '978-602-0006-09-1', judul: 'Akuntansi Dasar untuk Bisnis', stok: 8, kondisi: 'baru', penerbit: { nama: 'Salemba Empat', kota: 'Jakarta' }, kategoriId: kategoriMap.BIS },
    { isbn: '978-602-0006-10-1', judul: 'Ekonomi Makro Indonesia', stok: 4, kondisi: 'rusak', penerbit: { nama: 'Rajawali Pers', kota: 'Depok' }, kategoriId: kategoriMap.BIS },

    // 7. PND - Pendidikan (10 buku)
    { isbn: '978-602-0007-01-1', judul: 'Metodologi Penelitian Pendidikan', stok: 9, kondisi: 'baru', penerbit: { nama: 'Alfabeta', kota: 'Bandung' }, kategoriId: kategoriMap.PND },
    { isbn: '978-602-0007-02-1', judul: 'Psikologi Pendidikan Modern', stok: 6, kondisi: 'baik', penerbit: { nama: 'Rajawali Pers', kota: 'Depok' }, kategoriId: kategoriMap.PND },
    { isbn: '978-602-0007-03-1', judul: 'Strategi Pembelajaran Abad 21', stok: 7, kondisi: 'baru', penerbit: { nama: 'Remaja Rosdakarya', kota: 'Bandung' }, kategoriId: kategoriMap.PND },
    { isbn: '978-602-0007-04-1', judul: 'Evaluasi Hasil Belajar', stok: 5, kondisi: 'baik', penerbit: { nama: 'Pustaka Pelajar', kota: 'Yogyakarta' }, kategoriId: kategoriMap.PND },
    { isbn: '978-602-0007-05-1', judul: 'Pengembangan Kurikulum Merdeka', stok: 8, kondisi: 'baru', penerbit: { nama: 'Bumi Aksara', kota: 'Jakarta' }, kategoriId: kategoriMap.PND },
    { isbn: '978-602-0007-06-1', judul: 'Manajemen Kelas Efektif', stok: 4, kondisi: 'baik', penerbit: { nama: 'Kencana', kota: 'Jakarta' }, kategoriId: kategoriMap.PND },
    { isbn: '978-602-0007-07-1', judul: 'Teknologi Pendidikan & Media Ajar', stok: 0, kondisi: 'baik', penerbit: { nama: 'Rajawali Pers', kota: 'Depok' }, kategoriId: kategoriMap.PND },
    { isbn: '978-602-0007-08-1', judul: 'Pedagogik Kritis dan Literasi', stok: 5, kondisi: 'baru', penerbit: { nama: 'Kanisius', kota: 'Yogyakarta' }, kategoriId: kategoriMap.PND },
    { isbn: '978-602-0007-09-1', judul: 'Bimbingan dan Konseling Sekolah', stok: 6, kondisi: 'baik', penerbit: { nama: 'Alfabeta', kota: 'Bandung' }, kategoriId: kategoriMap.PND },
    { isbn: '978-602-0007-10-1', judul: 'Desain Instruksional Perguruan Tinggi', stok: 4, kondisi: 'baru', penerbit: { nama: 'Deepublish', kota: 'Yogyakarta' }, kategoriId: kategoriMap.PND },

    // 8. AGM - Agama & Filsafat (10 buku)
    { isbn: '978-602-0008-01-1', judul: 'Dunia Sophie (Sophie’s World)', stok: 8, kondisi: 'baru', penerbit: { nama: 'Mizan', kota: 'Bandung' }, kategoriId: kategoriMap.AGM },
    { isbn: '978-602-0008-02-1', judul: 'Sejarah Filsafat Barat', stok: 5, kondisi: 'baik', penerbit: { nama: 'Pustaka Pelajar', kota: 'Yogyakarta' }, kategoriId: kategoriMap.AGM },
    { isbn: '978-602-0008-03-1', judul: 'Etika Nikomakea', stok: 4, kondisi: 'baik', penerbit: { nama: 'Basabasi', kota: 'Yogyakarta' }, kategoriId: kategoriMap.AGM },
    { isbn: '978-602-0008-04-1', judul: 'Madilog: Materialisme Dialektika Logika', stok: 6, kondisi: 'baru', penerbit: { nama: 'Narasi', kota: 'Yogyakarta' }, kategoriId: kategoriMap.AGM },
    { isbn: '978-602-0008-05-1', judul: 'Pengantar Ilmu Logika', stok: 7, kondisi: 'baik', penerbit: { nama: 'Gramedia Pustaka Utama', kota: 'Jakarta' }, kategoriId: kategoriMap.AGM },
    { isbn: '978-602-0008-06-1', judul: 'Filsafat Ilmu: Sebuah Pengantar Populer', stok: 5, kondisi: 'baru', penerbit: { nama: 'Pustaka Sinar Harapan', kota: 'Jakarta' }, kategoriId: kategoriMap.AGM },
    { isbn: '978-602-0008-07-1', judul: 'Meditations (Edisi Bahasa Indonesia)', stok: 0, kondisi: 'baik', penerbit: { nama: 'Kompas', kota: 'Jakarta' }, kategoriId: kategoriMap.AGM },
    { isbn: '978-602-0008-08-1', judul: 'Dialog Peradaban dan Toleransi', stok: 6, kondisi: 'baru', penerbit: { nama: 'Mizan', kota: 'Bandung' }, kategoriId: kategoriMap.AGM },
    { isbn: '978-602-0008-09-1', judul: 'Republik karya Plato', stok: 3, kondisi: 'baik', penerbit: { nama: 'Narasi', kota: 'Yogyakarta' }, kategoriId: kategoriMap.AGM },
    { isbn: '978-602-0008-10-1', judul: 'Sejarah Pemikiran Etika Modern', stok: 4, kondisi: 'baru', penerbit: { nama: 'Kanisius', kota: 'Yogyakarta' }, kategoriId: kategoriMap.AGM },

    // 9. SAS - Sastra & Bahasa (10 buku)
    { isbn: '978-602-0009-01-1', judul: 'Hujan Bulan Juni', stok: 9, kondisi: 'baru', penerbit: { nama: 'Gramedia Pustaka Utama', kota: 'Jakarta' }, kategoriId: kategoriMap.SAS },
    { isbn: '978-602-0009-02-1', judul: 'Aku Ini Binatang Jalang', stok: 6, kondisi: 'baik', penerbit: { nama: 'Gramedia Pustaka Utama', kota: 'Jakarta' }, kategoriId: kategoriMap.SAS },
    { isbn: '978-602-0009-03-1', judul: 'Tata Bahasa Baku Bahasa Indonesia', stok: 7, kondisi: 'baru', penerbit: { nama: 'Balai Pustaka', kota: 'Jakarta' }, kategoriId: kategoriMap.SAS },
    { isbn: '978-602-0009-04-1', judul: 'Kamus Besar Bahasa Indonesia (Ringkas)', stok: 5, kondisi: 'baik', penerbit: { nama: 'Balai Pustaka', kota: 'Jakarta' }, kategoriId: kategoriMap.SAS },
    { isbn: '978-602-0009-05-1', judul: 'Pengantar Linguistik Umum', stok: 4, kondisi: 'baik', penerbit: { nama: 'Rineka Cipta', kota: 'Jakarta' }, kategoriId: kategoriMap.SAS },
    { isbn: '978-602-0009-06-1', judul: 'Teori Kesusastraan Indonesia', stok: 6, kondisi: 'baru', penerbit: { nama: 'UGM Press', kota: 'Yogyakarta' }, kategoriId: kategoriMap.SAS },
    { isbn: '978-602-0009-07-1', judul: 'Melihat Api Bekerja', stok: 0, kondisi: 'baik', penerbit: { nama: 'Gramedia Pustaka Utama', kota: 'Jakarta' }, kategoriId: kategoriMap.SAS },
    { isbn: '978-602-0009-08-1', judul: 'Sitti Nurbaya: Kasih Tak Sampai', stok: 3, kondisi: 'rusak', penerbit: { nama: 'Balai Pustaka', kota: 'Jakarta' }, kategoriId: kategoriMap.SAS },
    { isbn: '978-602-0009-09-1', judul: 'Menulis Kreatif & Esai Sastra', stok: 8, kondisi: 'baru', penerbit: { nama: 'Pustaka Jaya', kota: 'Bandung' }, kategoriId: kategoriMap.SAS },
    { isbn: '978-602-0009-10-1', judul: 'English Grammar in Use (Referensi Bahasa)', stok: 5, kondisi: 'baik', penerbit: { nama: 'Erlangga', kota: 'Jakarta' }, kategoriId: kategoriMap.SAS },

    // 10. SEN - Seni & Desain (10 buku)
    { isbn: '978-602-0010-01-1', judul: 'Prinsip Desain UI/UX Modern', stok: 10, kondisi: 'baru', penerbit: { nama: 'Informatika', kota: 'Bandung' }, kategoriId: kategoriMap.SEN },
    { isbn: '978-602-0010-02-1', judul: 'Tipografi dalam Desain Grafis', stok: 6, kondisi: 'baik', penerbit: { nama: 'Gramedia Pustaka Utama', kota: 'Jakarta' }, kategoriId: kategoriMap.SEN },
    { isbn: '978-602-0010-03-1', judul: 'Teori Warna dan Komposisi Visual', stok: 7, kondisi: 'baru', penerbit: { nama: 'ITB Press', kota: 'Bandung' }, kategoriId: kategoriMap.SEN },
    { isbn: '978-602-0010-04-1', judul: 'Sejarah Seni Rupa Indonesia', stok: 4, kondisi: 'baik', penerbit: { nama: 'Kepustakaan Populer Gramedia', kota: 'Jakarta' }, kategoriId: kategoriMap.SEN },
    { isbn: '978-602-0010-05-1', judul: 'Dasar-Dasar Fotografi Digital', stok: 5, kondisi: 'baik', penerbit: { nama: 'Elex Media Komputindo', kota: 'Jakarta' }, kategoriId: kategoriMap.SEN },
    { isbn: '978-602-0010-06-1', judul: 'Ilustrasi Karakter & Konsep Visual', stok: 6, kondisi: 'baru', penerbit: { nama: 'Penerbit Andi', kota: 'Yogyakarta' }, kategoriId: kategoriMap.SEN },
    { isbn: '978-602-0010-07-1', judul: 'Arsitektur Vernakular Nusantara', stok: 0, kondisi: 'baik', penerbit: { nama: 'Kanisius', kota: 'Yogyakarta' }, kategoriId: kategoriMap.SEN },
    { isbn: '978-602-0010-08-1', judul: 'Sinematografi & Penyuntingan Film', stok: 4, kondisi: 'baru', penerbit: { nama: 'IKJ Press', kota: 'Jakarta' }, kategoriId: kategoriMap.SEN },
    { isbn: '978-602-0010-09-1', judul: 'Desain Produk & Ergonomi', stok: 5, kondisi: 'baik', penerbit: { nama: 'ITB Press', kota: 'Bandung' }, kategoriId: kategoriMap.SEN },
    { isbn: '978-602-0010-10-1', judul: 'Seni Batik dan Motif Tradisional', stok: 7, kondisi: 'baru', penerbit: { nama: 'UGM Press', kota: 'Yogyakarta' }, kategoriId: kategoriMap.SEN },
  ];
}

async function ensureDefaultCatalog() {
  const bukuCount = await Buku.countDocuments();
  if (bukuCount > 0) return;

  await Kategori.bulkWrite(
    seedKategori.map((item) => ({
      updateOne: {
        filter: { kode: item.kode },
        update: { $setOnInsert: item },
        upsert: true,
      },
    })),
    { ordered: false }
  );

  const allKategori = await Kategori.find({
    kode: { $in: seedKategori.map((k) => k.kode) },
  });
  const kategoriMap = {};
  for (const kat of allKategori) {
    kategoriMap[kat.kode] = kat._id;
  }

  const seedBuku = buildSeedBuku(kategoriMap);
  await Buku.bulkWrite(
    seedBuku.map((item) => ({
      updateOne: {
        filter: { isbn: item.isbn },
        update: { $setOnInsert: item },
        upsert: true,
      },
    })),
    { ordered: false }
  );
  console.log(`+ Auto-seed awal selesai: ${allKategori.length} kategori & ${seedBuku.length} buku`);
}

async function runSeed() {
  if (!MONGODB_URI) {
    console.error('MONGODB_URI tidak ditemukan di .env!');
    process.exit(1);
  }
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Terhubung ke MongoDB untuk seeding...');

    await ensureDefaultUsers();

    const kategoriMap = {};
    for (const item of seedKategori) {
      let kat = await Kategori.findOne({ kode: item.kode });
      if (!kat) {
        kat = await Kategori.create(item);
        console.log(`+ Kategori dibuat: [${kat.kode}] ${kat.nama}`);
      } else {
        console.log(`= Kategori sudah ada: [${kat.kode}] ${kat.nama}`);
      }
      kategoriMap[item.kode] = kat._id;
    }

    const seedBuku = buildSeedBuku(kategoriMap);
    let createdCount = 0;
    let skippedCount = 0;

    for (const item of seedBuku) {
      const exists = await Buku.findOne({ isbn: item.isbn });
      if (!exists) {
        await Buku.create(item);
        createdCount += 1;
        console.log(`+ Buku dibuat: ${item.isbn} - ${item.judul}`);
      } else {
        skippedCount += 1;
      }
    }

    console.log(`Seeding selesai! (${createdCount} buku baru dibuat, ${skippedCount} buku sudah ada)`);
  } catch (err) {
    console.error('Gagal melakukan seed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  runSeed();
}

module.exports = {
  seedKategori,
  buildSeedBuku,
  ensureDefaultCatalog,
};
