# 🏷️ Plugin SLiMS - Label Mixcode Color (v2.0.0)

Plugin portabel (*plug-and-play*) untuk [SLiMS 9 Bulian](https://slims.web.id/web/) untuk mencetak label punggung buku dengan **pita warna klasifikasi DDC (000–900)**, **Barcode 1D (Code 128)** atau **QR Code 2D**, serta **identitas nama dan sub-nama perpustakaan (opsional)**.

Dikembangkan lebih lanjut oleh **MANSAPA Iqra' Labs** dari karya awal [Drajat Hasan (`drajathasan/label_mixcode_color_slims`)](https://github.com/drajathasan/label_mixcode_color_slims).

---

## 🖼️ Pratinjau Plugin

### 1. Menu Utama
![Menu Utama](docs/preview-menu-utama.jpg "Menu Utama")

### 2. Pengaturan Label
![Pengaturan Label](docs/preview-pengaturan-label.jpg "Pengaturan Label")

### 3. Pemilihan Warna
![Pemilihan Warna](docs/preview-pemilihan-warna.jpg "Pemilihan Warna")

---

## ✨ Fitur Utama

1. **Identitas Nama & Sub-nama Perpustakaan**
   - Mengisi **Nama Perpustakaan** kustom langsung pada pengaturan (otomatis memakai `$sysconf['library_name']` bawaan SLiMS bila dikosongkan).
   - Mendukung **Sub-nama Perpustakaan (opsional)** di baris kedua pita label yang otomatis disembunyikan apabila dikosongkan.
   - Tombol cepat **Isi dari SLiMS** dan **Reset ke bawaan** dengan pratinjau langsung pita kepala label.
2. **3 Pola Tata Letak Label + Judul Koleksi Vertikal**
   - **Label kanan**: Nomor panggil di sisi kiri, judul vertikal (terbalik 180° menghadap nomor panggil) dan barcode/QR di sisi kanan.
   - **Label kiri**: Barcode/QR dan judul vertikal di sisi kiri, nomor panggil di sisi kanan.
   - **Label dua sisi**: Barcode/QR ganda di sisi kiri dan kanan, nomor panggil di tengah.
3. **Barcode 1D (Code 128) & QR Code 2D**
   - Beralih antara Barcode 1D (`JsBarcode`) dan QR Code 2D (`QRCode.js`) dengan kalibrasi ukuran kotak label (`em`), area kode (`px`), margin, dan ukuran huruf nomor panggil.
4. **Warna Pita Klasifikasi DDC (000–900)**
   - Pemilihan warna per kelas DDC (`0XX`–`9XX`) lengkap dengan kode Hex, pemeriksaan kontras teks otomatis, simulasi rak buku 10 kelas DDC, dan 4 palet cepat (*Standar DDC*, *Pastel*, *Monokrom*, *Putih polos*).
5. **Studio Kalibrasi Presisi & Cetak Ringan**
   - Antarmuka 5 tab (**Utama**, **Label kanan**, **Label kiri**, **Label dua sisi**, **Warna DDC**) dengan pratinjau langsung (*zoom* 80% / 100% / 120%) dan pintasan simpan `Ctrl+S` / `Cmd+S`.
   - Pengaturan grid kolom (`1–4 kolom`), *page break* per halaman, margin `@page` (`mm` / `cm`), serta opsi *autoprint*.
   - Halaman hasil cetak menggunakan CSS inline ringan tanpa memuat bundel CSS besar.
6. **Keamanan & Portabilitas**
   - Tanpa modifikasi file inti SLiMS (*plug-and-play*).
   - Validasi hak akses modul `bibliography` (`r`/`w`), perlindungan token CSRF khusus (`lbc_csrf` & `csrf_token`), *prepared statements* MySQLi/PDO, sanitasi output HTML, serta kompatibel dengan PHP 7.4 – 8.3+.

---

## 🛠️ Cara Instalasi

1. Salin folder plugin ini ke direktori `plugins/` pada instalasi SLiMS Anda:
   ```text
   plugins/
   └── label_mixcode_color/
       ├── label_mixcode_color_slims.plugin.php
       ├── index.php
       ├── helpers.php
       ├── action/
       ├── assets/
       ├── docs/
       ├── pages/
       ├── template/
       ├── LICENSE
       └── README.md
   ```
2. Masuk ke Admin SLiMS, buka menu **Sistem → Plugin**.
3. Cari **Label Mixcode Color Slims**, lalu ubah statusnya menjadi **Aktif (On)**.
4. *(Jika memindahkan database dari Windows/lokal ke hosting Linux/cPanel)*: nonaktifkan lalu aktifkan kembali plugin satu kali di **Sistem → Plugin** agar path plugin di database diperbarui.

---

## 🚀 Panduan Penggunaan

1. Buka menu **Bibliografi → Label Mixcode Color**.
2. Centang eksemplar buku pada tabel, lalu klik **Tambahkan ke Antrean Cetak**.
3. Klik **Ubah Pengaturan Barcode / Label** untuk mengatur nama/sub-nama perpustakaan, pola posisi label, tipe Barcode/QR, dimensi kotak, dan warna DDC.
4. Klik **Cetak Barcode untuk Data Terpilih** untuk membuka pratinjau cetak dan mencetak label.

---

## 📋 Persyaratan Sistem

- SLiMS 9 Bulian (v9.3 ke atas)
- PHP 7.4 – PHP 8.3+ (ekstensi `mysqli`, `pdo_mysql`, dan `mbstring`)
- Folder `files/` pada SLiMS dalam kondisi dapat ditulis (*writable*) untuk menyimpan berkas hasil cetak HTML sementara

---

## ✍️ Authors

- **Drajat Hasan** (Penulis awal [`label_mixcode_color_slims`](https://github.com/drajathasan/label_mixcode_color_slims))
- **MANSAPA Iqra' Labs** (Pembaruan v2.0.0: identitas nama & sub-nama perpustakaan, flip judul Label Kanan, pembaruan antarmuka studio & cetak ringan, penguatan keamanan & portabilitas)

## 📄 Lisensi

Dirilis di bawah lisensi [GNU General Public License v3.0 (GPL-3.0)](LICENSE), selaras dengan lisensi SLiMS.
