# IG Comment Insight — Alat Riset Komentar Instagram

Aplikasi web MVP (Minimum Viable Product) untuk _content creator_ yang mengubah daftar komentar Instagram (melalui file `.csv` hasil ekspor **IG Comment Exporter** atau _copy-paste_ manual) menjadi insight audiens dan **5 ide konten baru** siap produksi menggunakan **Google Gemini 3.5 Flash Lite**.

## Fitur Utama

- **Pengaturan API Key Lokal**: Simpan Gemini API Key langsung di `localStorage` browser lengkap dengan indikator status aktif/belum diatur.
- **2 Mode Input Komentar**:
  - **Upload CSV**: _Drag-and-drop_ file `.csv` dengan deteksi otomatis kolom komentar (`comment`, `text`, `content`, `komentar`, dll.) menggunakan PapaParse + dropdown pemilih kolom manual.
  - **Paste Manual**: Tempel banyak komentar sekaligus (satu komentar per baris) + tombol **"Coba Data Contoh"** (15 komentar dummy Bahasa Indonesia).
- **Pembersihan Spam Otomatis (Client-Side)**: Menyaring baris kosong, komentar duplikat, komentar hanya emoji/tanda baca, hanya `@mention`, serta komentar kurang dari 3 kata, lengkap dengan statistik sebelum/sesudah pembersihan.
- **Dasbor Hasil AI & Tombol Salin**: Menampilkan Ringkasan Sentimen, Pertanyaan Penonton, Keluhan/Masalah, Permintaan Topik, serta 5 Ide Konten Baru (Judul maks. 8 kata, Hook 3 detik pertama, dan Alasan) dengan tombol **Salin** (`Tersalin!`) di setiap kartu.
- **Riwayat Riset (`localStorage`)**: Menyimpan hasil analisis beserta topik dan tanggal secara otomatis untuk dibuka kembali atau dihapus kapan saja.

## Cara Menjalankan

```bash
npm install
npm run dev
```

Untuk memeriksa TypeScript dan membangun versi produksi:

```bash
npm run build
```
