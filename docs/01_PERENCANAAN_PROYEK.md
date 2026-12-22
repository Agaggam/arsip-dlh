# Dokumen Perencanaan Proyek — Sistem Informasi Manajemen Arsip Digital (E-Arsip DLH)

**Instansi:** Dinas Lingkungan Hidup Kota Batu  
**Nama Aplikasi:** Sistem Informasi Manajemen Arsip Digital (E-Arsip DLH)  
**Repositori:** `https://github.com/Agaggam/arsip-dlh.git`

---

## 1. Latar Belakang
Dinas Lingkungan Hidup (DLH) Kota Batu mengelola berbagai dokumen penting lintas bidang, data kepegawaian, usulan standar harga (SSH/SBU), serta laporan pengawasan pelaku usaha. Pengelolaan dokumen secara manual atau tersebar di berbagai folder lokal berisiko menyebabkan duplikasi data, kesulitan pencarian, keterbatasan kontrol akses, serta kehilangan arsip. Oleh karena itu, dibutuhkan sistem informasi terpusat berbasis web yang aman, terstruktur, dan mudah diaudit.

## 2. Tujuan Proyek
1. Menyediakan repositori arsip digital terpusat berdasarkan departemen/bidang dan kategori.
2. Menerapkan kontrol akses berbasis peran (*Role-Based Access Control* / RBAC) serta mekanisme persetujuan (*approval*) akun pengguna.
3. Mendigitalisasi pengelolaan data kepegawaian, usulan harga (SSH/SBU), dan pengawasan pelaku usaha beserta ekspor laporan resmi (PDF & Excel).
4. Menyediakan jejak audit (*activity log*), pemulihan data terhapus (*Universal Trash Bin* dengan retensi 30 hari), serta fitur *backup & restore* database.

## 3. Ruang Lingkup Sistem
### Modul Inti
- **Autentikasi & Keamanan Akun:** Login, Registrasi dengan verifikasi OTP email, Lupa Password, Profil & ubah email ber-OTP.
- **Dashboard & Statistik:** Ringkasan jumlah arsip, pengguna, unduhan, tempat sampah, grafik tren arsip, dan aktivitas terkini.
- **Manajemen Master Data:** Departemen/Bidang, Kategori Arsip (termasuk migrasi arsip antar kategori), dan Data Kepegawaian (CRUD, *bulk entry*, import/export Excel & PDF).
- **Manajemen Arsip Digital:** Unggah arsip privat, pratinjau aman berbasis token (`hash_token`), unduh, edit, soft-delete, dan ekspor rekapitulasi PDF/Excel.
- **Modul Administrasi Lanjutan:**
  - Usulan Harga (SSH/SBU) + ekspor PDF/Excel.
  - Pengawasan Pelaku Usaha + ekspor PDF/Excel.
  - Universal Trash Bin (Arsip, Usulan Harga, Pengawasan) dengan *restore* & *force delete*.
  - Manajemen Pengguna (Approval `pending`/`approved`/`rejected`, ubah role & departemen).
  - Log Aktivitas (*Activity Log* + ekspor Excel).
  - Backup & Restore Database (`.sql` dengan *rate-limiting* dan verifikasi password).
  - Integrasi Portal Taman Kota (SSO untuk Super Admin).

## 4. Pemangku Kepentingan (Stakeholder) & Peran
| Peran | Hak Akses Utama |
|---|---|
| **Super Admin** | Kontrol penuh seluruh modul, manajemen departemen, manajemen user, log aktivitas, backup/restore database, SSO Portal Taman. |
| **Admin Departemen** | Mengelola kategori, arsip, pengguna (lingkup departemennya), kepegawaian, usulan harga, pengawasan, dan trash bin. |
| **User Biasa** | Melihat dan mengunduh arsip yang diizinkan, mengakses modul Usulan Harga dan Pengawasan, serta mengelola profil pribadi. |

## 5. Tahapan Pelaksanaan Proyek
1. **Tahap Analisis Kebutuhan:** Identifikasi alur kearsipan DLH, struktur bidang/departemen, dan kebutuhan pelaporan PDF/Excel.
2. **Tahap Perancangan Sistem:** Desain skema database MySQL, struktur RBAC (`super_admin`, `admin`, `user`), dan antarmuka responsif berbasis Blade + Tailwind CSS.
3. **Tahap Implementasi:** Pengembangan modul inti Laravel 12, penyimpanan arsip privat, verifikasi OTP, serta integrasi export/import.
4. **Tahap Pengujian:** Pengujian Unit/Feature (PHPUnit) dan pengujian End-to-End (Cypress) untuk alur utama aplikasi.
5. **Tahap Deployment & Serah Terima:** Konfigurasi environment produksi (`.env`), migrasi database, penyusunan panduan pengguna (*User Manual*) dan SOP.

## 6. Kebutuhan Infrastruktur Minimum
- **Server / OS:** Linux Ubuntu Server 22.04 / 24.04 LTS
- **Web Server:** Apache 2.4 atau Nginx dengan PHP-FPM 8.2+
- **Database:** MySQL 8.0+ / MariaDB 10.6+
- **Storage:** Minimal 20 GB SSD (menyesuaikan pertumbuhan berkas arsip dan file backup `.sql`)
- **Layanan Pendukung:** SMTP Server (untuk pengiriman email OTP dan reset password)
