# Costara — Indonesia Spending Intelligence

*Understand Costs. Plan Your Future.*

Dashboard Pengeluaran Masyarakat Indonesia · Proyek akademik Visualisasi Data

## Tujuan dashboard

Costara membantu pembaca memahami rata-rata pengeluaran per orang per bulan di Indonesia. Mahasiswa, lulusan baru, dan pekerja yang mempertimbangkan pindah provinsi dapat melihat perbedaan pola konsumsi, menelusuri perubahan dari tahun ke tahun, dan membandingkan wilayah asal dengan tujuan.

## Link aplikasi dan repositori

- Aplikasi publik **belum diterbitkan**. Alamat yang direncanakan `https://costara.vercel.app` masih perlu dikonfirmasi.
- Repositori GitHub **belum diunggah**. Tambahkan tautan repositori dan ganti alamat aplikasi dengan URL produksi yang sudah diuji sebelum pengumpulan.

## Sumber dataset

[Badan Pusat Statistik (BPS)](https://www.bps.go.id/) menyediakan tabel statis **945**, *Rata-Rata Pengeluaran per Kapita Sebulan Untuk Makanan dan Bukan Makanan di Daerah Perkotaan dan Perdesaan Menurut Provinsi (rupiah), 2011–2025*.

Cadangan awal diambil pada **15 Desember 2026**. Isinya mencakup 38 provinsi dan satu agregat Indonesia selama 2011–2025, dengan 585 kombinasi wilayah dan tahun. Setiap baris memuat pengeluaran makanan, bukan makanan, dan total resmi dalam **rupiah nominal per kapita per bulan**. Daftar wilayah dan tahun selalu dibentuk dari tabel yang berhasil dibaca.

Templat permintaan GET [Web API BPS](https://webapi.bps.go.id/) yang digunakan di server

```text
https://webapi.bps.go.id/v1/api/view/domain/0000/model/statictable/lang/ind/id/945/key/${BPS_API_KEY}
```

### Cara membaca data

- Perkotaan dan perdesaan tercakup bersama. Angka ini tidak disesuaikan dengan inflasi.
- Acuan nasional selalu berasal dari baris Indonesia. Peringkat hanya memuat provinsi yang ketiga angkanya lengkap.
- Nilai kosong tetap `null`. Tabel menampilkan tanda —, grafik garis menyisakan celah, dan CSV membiarkan sel kosong. Tidak ada interpolasi.
- Pada cadangan awal, 56 pasangan wilayah dan tahun belum lengkap. Contohnya Kalimantan Utara sebelum 2015 serta Papua Tengah sebelum 2024.
- Total resmi dipertahankan. Selisih komponen terhadap total di atas Rp1 ditandai untuk diperiksa. Contohnya NTB 2012 memiliki angka makanan Rp291.176 dan bukan makanan Rp234.901, dengan total publikasi Rp484.661.
- Angka ini tidak mengukur biaya hidup minimum, anggaran pribadi, biaya khusus mahasiswa atau Gen Z, penghasilan, upah minimum, sewa, atau daya beli riil. Selisih antarwilayah tidak menjamin penghematan atau biaya tambahan bagi orang yang pindah.

## Visualisasi data

Seluruh grafik menggunakan Chart.js. Arahkan penunjuk atau sentuh titik, batang, dan irisan untuk membaca nilai lengkap. Gunakan tombol legenda untuk menyembunyikan atau memunculkan seri grafik. Setiap panel memuat ringkasan berdasarkan data yang sedang ditampilkan.

| Panel | Jenis | Variabel, tujuan, dan interaksi |
| --- | --- | --- |
| Tren Pengeluaran Tahunan | Garis | Total, makanan, dan bukan makanan per tahun untuk wilayah pilihan. Titik tahun terpilih diperbesar dan rentang historis tetap terlihat. |
| Komposisi Pengeluaran | Lingkaran (pie) | Porsi makanan dan bukan makanan pada wilayah serta tahun terpilih. Daftar di bawah grafik memuat nominal dan persentase. |
| Perbandingan Pengeluaran Antarprovinsi | Batang horizontal | Bandingkan provinsi berdasarkan satu dari tiga kategori. Urutkan dari tertinggi atau terendah dan tampilkan 10 atau semua provinsi. Sumbu mulai dari nol. Pembanding nasional tercantum di atas grafik. |
| Pengeluaran Asal dan Tujuan | Batang berkelompok | Tiga kategori untuk dua provinsi pada tahun yang sama. Uraian memuat selisih total dan perbandingan dengan Indonesia bila tersedia. |
| Tren Perbandingan Antarprovinsi | Dua garis | Bandingkan total kedua provinsi sepanjang periode. Uraian memakai tahun pertama dan terakhir saat keduanya memiliki data. |

### Rumus

- Porsi kategori = nilai kategori ÷ (makanan + bukan makanan) × 100%. Kedua komponen harus tersedia dan jumlahnya positif.
- Perubahan tahunan = (total tahun terpilih − total satu tahun sebelumnya) ÷ total satu tahun sebelumnya × 100%. Perhitungan membutuhkan tahun sebelumnya yang berurutan dan bernilai positif.
- Selisih wilayah = total tujuan − total asal. Persentase relatif = selisih ÷ total asal × 100% jika total asal positif. Arah selisih dijelaskan dengan kata lebih tinggi atau lebih rendah.
- Kenaikan nominal tidak otomatis menunjukkan peningkatan kesejahteraan.

## Fitur dashboard

1. Tampilan awal menggunakan Indonesia dan tahun statistik terbaru. **Reset** memulihkan filter global, peringkat, dan pencarian tabel. Pilihan asal dan tujuan tetap independen.
2. Empat kartu menampilkan total, makanan, bukan makanan, dan perubahan tahunan. Pemilih tahun di ringkasan, perbandingan, dan tabel selalu tersinkron.
3. Pilih dua provinsi atau tukar asal dan tujuan. Pilihan awal menggunakan Jawa Tengah dan DKI Jakarta bila tersedia.
4. Tabel mengikuti wilayah terpilih. Hapus teks pencarian untuk melihat semua wilayah. Urutkan berdasarkan nama atau nilai dan geser tabel di layar kecil.
5. **Unduh Data** menyimpan semua tahun dan wilayah dalam CSV UTF-8 dengan pemisah koma, terlepas dari filter aktif.
6. Bagian **Tentang Data** memisahkan tahun statistik, waktu pengambilan dari API, dan waktu pembuatan cadangan. Waktu ditampilkan dalam WIB.

## Teknologi dan alur data

HTML5, CSS Grid dan Flexbox, JavaScript ES Modules, Plus Jakarta Sans, ikon SVG, Chart.js 4.5.1, Node.js 24, Cheerio 1.1.2 dan [Vercel Functions](https://vercel.com/docs/functions/runtimes/node-js).

Browser memanggil `GET /api/expenditure` sekali saat memuat halaman. Fungsi hanya menghubungi tabel 945, dengan batas waktu 10 detik. Cheerio membaca HTML, menguraikan sel gabungan, memetakan tahun dan kategori, serta membuang catatan kaki. Server memeriksa status, bentuk tabel, nama wilayah, tahun, duplikasi, angka, kelengkapan, dan konsistensi. Hanya JSON hasil normalisasi dikirim ke browser. Filter memakai data di memori.

Respons BPS yang berhasil menggunakan `s-maxage=86400` dengan target penyimpanan 24 jam di [cache Vercel](https://vercel.com/docs/caching/cache-control-headers). Setelah masa cache berakhir, permintaan baru dapat mengambil tahun tambahan jika struktur tabel kompatibel. Tidak ada tugas terjadwal. Respons cadangan dan kegagalan memakai `no-store`. Jika kedua sumber gagal, API mengembalikan 503 dan halaman menawarkan tombol coba lagi.

## Struktur proyek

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

## Cara menjalankan proyek

Gunakan Node.js 24.x dan npm. Buka terminal di folder proyek yang berisi `package.json`. Contoh PowerShell berikut hanya membuat file konfigurasi jika belum ada.

```powershell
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

## Deployment

### GitHub

Buat repositori kosong bernama `costara` di GitHub. Buka PowerShell **tepat di dalam folder proyek**. Inisialisasi repositori khusus untuk folder ini jika belum ada. Langkah berikut mencegah penggunaan repositori induk yang tidak disengaja.

```powershell
if (-not (Test-Path -LiteralPath .git)) { git init -b main . }
git rev-parse --show-toplevel
git check-ignore -v .env.local
```

Pastikan akar yang tercetak adalah folder proyek ini dan `.env.local` diabaikan. Jika yang tercetak adalah akar drive atau folder lain, berhenti dan periksa lokasi terminal. Jangan menambahkan seluruh drive sebagai direktori tepercaya.

```powershell
git add .gitignore .env.example package.json package-lock.json vercel.json README.md api lib data public scripts test screenshots
git diff --cached --name-only
```

Pastikan daftar tidak berisi berkas rahasia. Ganti `NAMA_PENGGUNA` di bawah dengan akun GitHub pemilik.

```powershell
git commit -m "Tambahkan dashboard Costara berbasis data BPS"
git remote add origin https://github.com/NAMA_PENGGUNA/costara.git
git push -u origin main
```

### Vercel

1. Pilih **Add New → Project** di Vercel, kemudian impor repositori `costara`.
2. Gunakan preset **Other**, akar proyek `./`, Node.js 24.x, perintah build `npm run build`, dan output `public`. Biarkan folder `api/` di akar proyek. `vercel.json` menyertakan snapshot dalam fungsi.
3. Masukkan `BPS_API_KEY` di **Environment Variables** untuk Production serta Preview bila diperlukan. Jangan unggah `.env.local`.
4. Jalankan **Deploy**. Buka URL produksi di jendela privat. Pastikan akses publik tidak memerlukan login dan cek `/api/expenditure`, statistik, grafik, serta status sumber.
5. Setelah domain dikonfirmasi, tambahkan variabel Production `SITE_URL` berisi alamat lengkap HTTPS tanpa jalur tambahan. Jalankan deployment ulang. Build mengisi tautan kanonis, `robots.txt`, dan `sitemap.xml`. Periksa ketiganya di domain tersebut.
6. Perbarui bagian **Link aplikasi dan repositori**, tambahkan tautan GitHub di footer halaman setelah tersedia, sertakan tangkapan layar, kemudian commit dan push pembaruan.

## Pemecahan masalah

| Gejala | Pemeriksaan |
| --- | --- |
| Status Cadangan walaupun internet aktif | Periksa nama dan isi `BPS_API_KEY` tanpa mencetak nilainya. Mulai ulang server lokal atau jalankan deployment ulang sesudah mengubah variabel. |
| BPS tidak dapat dijangkau | Cek koneksi dan akses ke BPS. Data cadangan tetap memakai waktu lamanya. Coba muat ulang setelah layanan pulih. |
| Format tabel berubah | Periksa hierarki judul, kategori, dan tahun tabel 945. Sesuaikan parser dan pengujian sebelum membuat ulang cadangan. Jangan menimpa data dengan angka rekaan. |
| HTTP 503 | Periksa apakah JSON ada, lolos `npm test`, dan masuk dalam `includeFiles`. Pulihkan dari Git atau ambil ulang dari BPS dengan kunci valid. |
| Grafik kosong | Cek ketersediaan data. Bila Chart.js gagal dimuat, jalankan `npm ci` dan `npm run build`, lalu periksa respons `/vendor/chart.umd.min.js`. |
| API mengembalikan HTML atau 404 | Gunakan Vercel CLI dari akar proyek dan pastikan folder akar deployment bukan `public/`. |

## Checklist pengujian manual

### Fungsi dan data

- [ ] Dashboard membuka Indonesia pada tahun terbaru dan menampilkan sumber beserta empat kartu statistik.
- [ ] Untuk DKI Jakarta 2025, cocokkan makanan Rp1.153.404, bukan makanan Rp1.809.008, dan total Rp2.962.412.
- [ ] Untuk Indonesia 2025, cocokkan total Rp1.569.088 dan kenaikan 4,57% dari 2024.
- [ ] Ubah tahun dan provinsi, gunakan Reset, lalu pastikan tidak ada permintaan data baru saat mengganti filter.
- [ ] Periksa batang horizontal, pengurutan, kategori, pilihan 10 atau semua, dan pengecualian agregat nasional.
- [ ] Periksa rentang tahun grafik garis, legenda, tooltip, dan celah observasi. Coba Papua Tengah 2023 dan 2024.
- [ ] Periksa nominal dan persentase grafik lingkaran terhadap rumus komposisi.
- [ ] Tukar wilayah, pilih provinsi yang sama, dan periksa selisih, persentase terhadap asal, acuan nasional, serta kedua tren.
- [ ] Cocokkan semua uraian dengan grafik, tabel, dan CSV. Pastikan data kosong tetap kosong dan tidak ada angka buatan.

### Tampilan dan aksesibilitas

- [ ] Periksa desktop, tablet, dan ponsel dalam orientasi tegak dan mendatar.
- [ ] Periksa menu, fokus keyboard, legenda, kontras, pengurangan animasi, dan keterbacaan label.
- [ ] Pastikan kartu tidak bertumpuk, grafik tidak terpotong, dan hanya tabel yang perlu digeser horizontal.

### API dan keamanan

- [ ] Verifikasi sumber `bps` dengan kunci valid. Periksa konsol serta jaringan browser tanpa membagikan kredensial.
- [ ] Uji lokal dengan kunci kosong dan mulai ulang server. Periksa pemberitahuan cadangan dan waktu aslinya. Kembalikan konfigurasi setelah pengujian.
- [ ] Di salinan uji tanpa kunci dan tanpa cadangan, periksa pesan kegagalan serta tombol coba lagi.
- [ ] Pastikan `.env.local` dan kunci tidak muncul pada GitHub, aset publik, respons JSON, atau tangkapan layar.

### Pengumpulan

- [ ] Tautan GitHub dapat dibuka dosen dan alamat produksi dapat dibuka tanpa login.
- [ ] README sudah memuat kedua tautan yang benar dan penjelasan seluruh visualisasi.
- [ ] Tangkapan layar desktop dan ponsel sudah disertakan.

## Screenshot

| Perangkat | Berkas yang perlu diambil pemilik |
| --- | --- |
| Desktop | `screenshots/desktop.png` |
| Ponsel | `screenshots/mobile.png` |

Setelah mengambil gambar asli, tambahkan `![Dashboard desktop](screenshots/desktop.png)` dan `![Dashboard ponsel](screenshots/mobile.png)` di bagian ini.

## Penggantian logo

Ganti `public/assets/logo.svg` dan `public/assets/favicon.svg` dengan SVG final bernama sama. Pertahankan rasio lebar dan tinggi sekitar 150 × 40 untuk logo dan bentuk persegi untuk favicon. Periksa kembali tampilan header di layar sempit.

## Atribusi data

Sumber statistik resmi adalah **Badan Pusat Statistik Republik Indonesia**, tabel statis 945. Costara mengolah dan menyajikan ulang data tersebut untuk proyek akademik Visualisasi Data.
