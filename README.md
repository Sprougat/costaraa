# Costara — Dashboard Pengeluaran Masyarakat Indonesia

## Rafaldo Al Maqdis (2311102099)

**[Buka dashboard di Vercel](https://costaraa.vercel.app/)** · [Kode sumber di GitHub](https://github.com/Sprougat/costaraa)

*Indonesia Spending Intelligence · Proyek individu mata kuliah Visualisasi Data*

## Tujuan dashboard

Costara membantu mahasiswa, lulusan baru, dan pekerja yang berencana merantau membandingkan rata-rata pengeluaran bulanan per orang di provinsi asal dan tujuan. Pengguna dapat melihat seberapa besar selisih pengeluaran kedua wilayah, kategori mana yang paling banyak menyumbang selisih tersebut, dan bagaimana pengeluaran berubah dari tahun ke tahun.

Misalnya, mahasiswa asal Jawa Tengah yang mempertimbangkan kuliah di DKI Jakarta dapat memilih kedua provinsi pada bagian **Perbandingan Antarwilayah**. Grafik batang memperlihatkan selisih pengeluaran makanan dan bukan makanan pada tahun yang sama. Grafik garis menunjukkan apakah pola perbedaannya bertahan dari tahun ke tahun.

> **Batas penggunaan** — Angka BPS menggambarkan rata-rata pengeluaran penduduk. Untuk menyusun anggaran pribadi, calon perantau tetap perlu mencari informasi tentang sewa tempat tinggal, transportasi, dan kebutuhan hariannya.

## Sumber dan deskripsi dataset

[Badan Pusat Statistik (BPS)](https://www.bps.go.id/) menyediakan tabel statis **945**, *Rata-Rata Pengeluaran per Kapita Sebulan Untuk Makanan dan Bukan Makanan di Daerah Perkotaan dan Perdesaan Menurut Provinsi (rupiah), 2011–2025*.

Costara mengambil data melalui [Web API BPS](https://webapi.bps.go.id/). Jika layanan BPS tidak dapat diakses, dashboard menggunakan [salinan data BPS dalam repositori](data/expenditure-fallback.json) dan menampilkan status **Cadangan**.

| Aspek | Keterangan |
| --- | --- |
| Cakupan wilayah | 38 provinsi dan satu baris agregat nasional per tahun, mencakup perkotaan dan perdesaan |
| Periode data cadangan | 2011–2025, diambil pada 15 Desember 2026 |
| Jumlah observasi | 585 kombinasi wilayah dan tahun, termasuk 56 kombinasi dengan data yang belum lengkap |
| Variabel | Wilayah, tahun, pengeluaran makanan, pengeluaran bukan makanan, serta total pengeluaran resmi |
| Satuan | Rupiah nominal per kapita per bulan, tanpa penyesuaian inflasi |

Nilai yang belum tersedia ditampilkan sebagai tanda **—** pada tabel dan celah pada grafik garis. Costara mempertahankan nilai kosong tersebut saat mengekspor data ke CSV. Peringkat antarprovinsi hanya mencakup provinsi dengan data lengkap. Angka nasional digunakan sebagai pembanding.

## Visualisasi data

Costara menggunakan **Chart.js** untuk menampilkan lima grafik interaktif dengan tiga jenis visualisasi. Arahkan kursor atau sentuh batang, titik, atau irisan grafik untuk melihat nilai lengkap.

| Judul grafik | Jenis visualisasi | Informasi yang ditampilkan |
| --- | --- | --- |
| Perbandingan Pengeluaran Antarprovinsi | **Bar Chart** · batang horizontal | Membandingkan pengeluaran total, makanan, atau bukan makanan antarprovinsi pada satu tahun. Pengguna dapat mengurutkan nilai dan menampilkan 10 provinsi atau seluruh provinsi dengan data lengkap. |
| Tren Pengeluaran Tahunan | **Line Chart** · garis | Menunjukkan perubahan total pengeluaran serta kedua komponennya dari tahun ke tahun untuk satu provinsi atau Indonesia. Titik yang diperbesar menandai tahun pilihan. |
| Komposisi Pengeluaran | **Pie Chart** · lingkaran | Memperlihatkan persentase pengeluaran makanan dan bukan makanan di wilayah dan tahun pilihan. Nominal rupiah tersedia di bawah grafik. |
| Pengeluaran Asal dan Tujuan | **Bar Chart** · batang berkelompok | Menyandingkan pengeluaran makanan, bukan makanan, dan total di dua provinsi pada tahun yang sama agar selisih tiap kategori mudah terlihat. |
| Tren Perbandingan Antarprovinsi | **Line Chart** · dua garis | Membandingkan perkembangan total pengeluaran provinsi asal dan tujuan sepanjang periode pengamatan. |

## Dokumentasi tampilan dashboard

<!-- Ganti empat PNG di folder screenshots/ dengan tangkapan layar asli dari aplikasi yang berjalan. Pertahankan nama berkas, ekstensi, dan huruf kecil agar gambar langsung tampil di GitHub. -->

### 1. Ringkasan pengeluaran di desktop

![Dashboard Costara di desktop dengan filter wilayah, tahun, dan empat kartu ringkasan](screenshots/desktop.png)

### 2. Tren, komposisi, dan peringkat pengeluaran

![Grafik garis tren tahunan, diagram lingkaran komposisi, dan grafik batang perbandingan antarprovinsi](screenshots/visualisasi.png)

### 3. Perbandingan provinsi asal dan tujuan

![Grafik batang berkelompok dan grafik garis yang membandingkan dua provinsi](screenshots/perbandingan.png)

### 4. Tampilan di smartphone

<img src="screenshots/mobile.png" alt="Ringkasan dan grafik Costara pada layar smartphone" width="340">

## Menggunakan dashboard

1. Buka [Costara](https://costaraa.vercel.app/). Tampilan awal menunjukkan data nasional pada tahun terbaru yang tersedia.
2. Pilih **wilayah** dan **tahun** untuk melihat total pengeluaran, pengeluaran makanan, pengeluaran bukan makanan, dan perubahan tahunan.
3. Pada grafik perbandingan antarprovinsi, pilih kategori dan urutan peringkat. Gunakan legenda grafik untuk menampilkan atau menyembunyikan seri data.
4. Pilih provinsi asal dan tujuan. Tukar kedua wilayah untuk melihat perubahan arah selisih. Pilihan ini tetap terpisah dari filter wilayah pada ringkasan.
5. Gunakan pencarian pada tabel untuk menemukan wilayah. Tombol **Reset** memulihkan filter global, peringkat, dan pencarian tabel.
6. Pilih **Unduh Data** untuk menyimpan seluruh tahun dan wilayah sebagai CSV, terlepas dari filter yang aktif. Bagian **Tentang Data** memuat tahun statistik dan waktu pengambilan data dalam WIB.

## Teknologi

| Komponen | Teknologi dan fungsi |
| --- | --- |
| Antarmuka | HTML5, CSS Grid, Flexbox, dan JavaScript untuk tata letak responsif, filter, tabel, serta ekspor CSV |
| Visualisasi | Chart.js 4.5.1 untuk grafik batang, garis, dan lingkaran |
| Pengolahan data | Node.js 24, Cheerio 1.1.2, dan Vercel Functions untuk mengambil, membaca, serta memvalidasi data BPS |
| Publikasi | [GitHub](https://github.com/Sprougat/costaraa) untuk kode sumber dan [Vercel](https://costaraa.vercel.app/) untuk akses publik |

## Catatan teknis

<details>
<summary><strong>Perhitungan dan kualitas data</strong></summary>

### Rumus

- Porsi kategori = nilai kategori ÷ (makanan + bukan makanan) × 100%. Kedua komponen harus tersedia dan jumlahnya positif.
- Perubahan tahunan = (total tahun terpilih − total satu tahun sebelumnya) ÷ total satu tahun sebelumnya × 100%. Perhitungan membutuhkan tahun sebelumnya yang berurutan dan bernilai positif.
- Selisih wilayah = total tujuan − total asal. Persentase relatif = selisih ÷ total asal × 100% jika total asal positif. Arah selisih dijelaskan dengan kata lebih tinggi atau lebih rendah.
- Kenaikan nominal tidak otomatis menunjukkan peningkatan kesejahteraan.

Total yang ditampilkan mengikuti publikasi BPS. Jika selisih antara jumlah kedua komponen dan total resmi melebihi Rp1, sistem menandainya untuk diperiksa. Contohnya, untuk Nusa Tenggara Barat tahun 2012, pengeluaran makanan sebesar Rp291.176 dan bukan makanan Rp234.901, sedangkan total resmi tercatat Rp484.661. Persentase pada diagram lingkaran menggunakan jumlah kedua komponen agar proporsinya tetap konsisten.

Data yang belum lengkap antara lain terdapat pada Kalimantan Utara sebelum 2015 dan Papua Tengah sebelum 2024. Sistem tidak mengisi nilai yang hilang dengan perkiraan.

</details>

<details>
<summary><strong>Alur pengambilan data dan struktur proyek</strong></summary>

Templat permintaan GET [Web API BPS](https://webapi.bps.go.id/) yang digunakan di server

```text
https://webapi.bps.go.id/v1/api/view/domain/0000/model/statictable/lang/ind/id/945/key/${BPS_API_KEY}
```

Browser memanggil `GET /api/expenditure` sekali saat memuat halaman. Fungsi hanya menghubungi tabel 945, dengan batas waktu 10 detik. Cheerio membaca HTML, menguraikan sel gabungan, memetakan tahun dan kategori, serta membuang catatan kaki. Server memeriksa status, bentuk tabel, nama wilayah, tahun, duplikasi, angka, kelengkapan, dan konsistensi. Hanya JSON hasil normalisasi dikirim ke browser. Filter memakai data di memori.

Respons BPS yang berhasil menggunakan `s-maxage=86400` dengan target penyimpanan 24 jam di [cache Vercel](https://vercel.com/docs/caching/cache-control-headers). Setelah masa cache berakhir, permintaan baru dapat mengambil tahun tambahan jika struktur tabel kompatibel. Tidak ada tugas terjadwal. Respons cadangan dan kegagalan memakai `no-store`. Jika kedua sumber gagal, API mengembalikan 503 dan halaman menawarkan tombol coba lagi.

### Struktur proyek

| Lokasi | Fungsi |
| --- | --- |
| `public/index.html`, `public/css/`, `public/assets/` | Struktur halaman, gaya responsif, dan SVG |
| `public/js/app.js` | Filter, status, tabel, navigasi, dan CSV |
| `public/js/stats.js`, `public/js/charts.js` | Rumus, interpretasi, dan lima grafik |
| `api/expenditure.js` | Fungsi GET, cache, dan pemilihan cadangan |
| `lib/` | Permintaan BPS, penguraian HTML, dan validasi |
| `data/expenditure-fallback.json` | Salinan data resmi yang disertakan dalam fungsi |
| `scripts/prepare-fallback.js` | Pembaruan cadangan secara manual |
| `scripts/build.js` | Penyalinan Chart.js dari npm dan pembuatan metadata URL |
| `test/`, `screenshots/` | Uji otomatis dan tempat tangkapan layar |
| `vercel.json` | Konfigurasi build, folder publik, dan berkas fungsi |

</details>

<details>
<summary><strong>Instalasi lokal, pengujian otomatis, dan pembaruan cadangan</strong></summary>

Gunakan Node.js 24.x dan npm. Untuk menyiapkan salinan lokal melalui PowerShell, jalankan perintah berikut.

```powershell
git clone https://github.com/Sprougat/costaraa.git
Set-Location -LiteralPath costaraa
npm ci
if (-not (Test-Path -LiteralPath .env.local)) { Copy-Item -LiteralPath .env.example -Destination .env.local }
```

### Konfigurasi API key

Buka `.env.local` secara privat. Isi nilai setelah tanda sama dengan menggunakan kunci dari BPS. Jangan menyalin URL lengkap.

```dotenv
BPS_API_KEY=
```

Simpan kunci hanya di `.env.local` atau Vercel Environment Variables. File `.env.example` harus tetap kosong nilainya. Hindari mencantumkan kunci di tangkapan layar, keluaran terminal, atau commit. Jika kunci terlanjur diketahui pihak lain, ganti melalui BPS dan perbarui kedua lingkungan.

### Menjalankan dan memeriksa

```powershell
npm run build
npm test
npx vercel dev --local --listen 3000
```

Buka [dashboard lokal](http://localhost:3000) dan [endpoint data](http://localhost:3000/api/expenditure). Hentikan server dengan Ctrl+C. Gunakan [Vercel CLI](https://vercel.com/docs/cli/dev) untuk menjalankan halaman dan fungsi bersama. Jika versi CLI belum mendukung `--local`, gunakan `npx vercel@latest dev --local --listen 3000`. Membuka HTML langsung atau menggunakan server statis saja tidak menjalankan fungsi.

Build menyalin Chart.js dan lisensi ke `public/vendor/`. Folder itu diabaikan Git dan dibuat ulang saat deployment. Uji otomatis menggunakan Node Test Runner dan snapshot lokal sehingga tidak memerlukan kunci aktif.

### Memperbarui data cadangan

Gunakan kunci aktif lalu jalankan dari akar proyek.

```powershell
npm run prepare-fallback
npm test
```

Skrip mengambil data asli, memvalidasinya, dan mengganti JSON setelah penulisan berhasil. Tinjau catatan kualitas dan perubahan data sebelum commit. Bila BPS merevisi angka historis, periksa sumber sebelum menyesuaikan angka pembanding pada pengujian. Cadangan saat deployment hanya berubah setelah JSON baru disertakan pada deployment berikutnya.

</details>

<details>
<summary><strong>Konfigurasi deployment dan pemecahan masalah</strong></summary>

| Pengaturan Vercel | Nilai |
| --- | --- |
| Repositori | [Sprougat/costaraa](https://github.com/Sprougat/costaraa) |
| Framework Preset | Other |
| Root Directory | `./` |
| Node.js | 24.x |
| Build Command | `npm run build` |
| Output Directory | `public` |
| `SITE_URL` | `https://costaraa.vercel.app` |
| `BPS_API_KEY` | Kunci privat dari BPS yang disimpan melalui Environment Variables |

Folder `api/` berada di akar proyek. Konfigurasi `vercel.json` menyertakan data cadangan dalam fungsi. Setelah variabel lingkungan berubah, lakukan deployment ulang agar konfigurasi baru digunakan.

### Pemecahan masalah

| Gejala | Pemeriksaan |
| --- | --- |
| Status Cadangan walaupun internet aktif | Periksa nama dan isi `BPS_API_KEY` tanpa mencetak nilainya. Mulai ulang server lokal atau jalankan deployment ulang sesudah mengubah variabel. |
| BPS tidak dapat dijangkau | Cek koneksi dan akses ke BPS. Data cadangan tetap memakai waktu lamanya. Coba muat ulang setelah layanan pulih. |
| Format tabel berubah | Periksa hierarki judul, kategori, dan tahun tabel 945. Sesuaikan parser dan pengujian sebelum membuat ulang cadangan. Jangan menimpa data dengan angka rekaan. |
| HTTP 503 | Periksa apakah JSON ada, lolos `npm test`, dan masuk dalam `includeFiles`. Pulihkan dari Git atau ambil ulang dari BPS dengan kunci valid. |
| Grafik kosong | Cek ketersediaan data. Bila Chart.js gagal dimuat, jalankan `npm ci` dan `npm run build`, lalu periksa respons `/vendor/chart.umd.min.js`. |
| API mengembalikan HTML atau 404 | Gunakan Vercel CLI dari akar proyek dan pastikan folder akar deployment bukan `public/`. |

</details>

<details>
<summary><strong>Panduan pengujian desktop dan smartphone</strong></summary>

Buka [dashboard publik](https://costaraa.vercel.app/) di browser desktop dan smartphone tanpa masuk ke akun Vercel. Gunakan pemeriksaan berikut untuk membandingkan hasil pada kedua perangkat.

| Pengujian | Hasil yang diharapkan |
| --- | --- |
| Pilih Indonesia, tahun 2025 | Total pengeluaran Rp1.569.088 per kapita per bulan dengan kenaikan 4,57% dari 2024. |
| Pilih DKI Jakarta, tahun 2025 | Pengeluaran makanan Rp1.153.404, bukan makanan Rp1.809.008, dan total Rp2.962.412. |
| Ubah tahun, kategori, dan urutan | Angka, judul, label, serta urutan batang mengikuti pilihan pengguna. |
| Sorot atau sentuh grafik | Nilai pada batang, titik, dan irisan dapat dibaca. Kedua persentase pada grafik lingkaran berjumlah sekitar 100% setelah pembulatan. |
| Tukar provinsi asal dan tujuan | Arah selisih berbalik untuk dua provinsi dengan total berbeda. Saat kedua provinsi sama, selisihnya nol. |
| Ubah orientasi layar smartphone | Kartu dan grafik tetap terbaca tanpa saling menutupi. Tabel dapat digeser secara horizontal. |
| Unduh CSV | Berkas berisi semua wilayah dan tahun. Nilai yang kosong tetap kosong. |

</details>

---

**Sumber data** · Badan Pusat Statistik Republik Indonesia, tabel statis 945. Costara mengolah dan menyajikan kembali data tersebut untuk keperluan akademik.
