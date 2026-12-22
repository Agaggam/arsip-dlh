# Dokumen Analisis dan Perancangan Sistem — E-Arsip DLH

**Instansi:** Dinas Lingkungan Hidup Kota Batu  
**Platform:** Laravel 12 (PHP 8.2+) — Monolith Web Application (Blade + Tailwind CSS + Alpine.js)

---

## 1. Analisis Kebutuhan Fungsional

| Kode | Fitur | Deskripsi Singkat |
|---|---|---|
| **FS-001** | Login & Session | Autentikasi email & password dengan pembatasan percobaan (*rate limiting*) serta pengecekan status akun (`approved`). |
| **FS-002** | Register & OTP | Pendaftaran akun baru berstatus `pending` dengan pengiriman kode OTP 6 digit ke email untuk verifikasi. |
| **FS-003** | Forgot Password | Pengiriman tautan reset password melalui email bagi akun yang sudah terverifikasi. |
| **FS-004** | Manajemen Arsip Digital | Unggah berkas ke penyimpanan privat (`storage/app/private/archives`), pencarian/filter multi-kriteria, preview bertoken, download, soft-delete, dan export PDF/Excel. |
| **FS-005** | Manajemen Pengguna | Pengelolaan user oleh Admin/Super Admin: tambah user, approve/reject status, ubah role, dan ubah departemen. |
| **FS-006** | Universal Trash Bin | Pengelolaan data terhapus sementara (*soft-delete*) untuk entitas Arsip, Usulan Harga, dan Pengawasan dengan retensi otomatis 30 hari. |
| **FS-007** | Manajemen Kategori Arsip | CRUD kategori arsip per departemen serta fitur migrasi massal arsip antar kategori. |
| **FS-008** | Backup & Restore Database | Pembuatan file backup `.sql`, unduh, hapus backup, dan pemulihan database dengan konfirmasi password Super Admin. |
| **FS-009** | Kepegawaian, Usulan Harga & Pengawasan | Pengelolaan data kepegawaian (import/export Excel & PDF), usulan standar harga SSH/SBU, dan data pengawasan pelaku usaha. |
| **FS-010** | Activity Log & Audit Trail | Pencatatan otomatis aktivitas pengguna (login, logout, CRUD) melalui `LogActivityJob` dan ekspor laporan log. |

## 2. Analisis Kebutuhan Non-Fungsional
- **Keamanan:**
  - Proteksi CSRF pada seluruh form POST/PATCH/DELETE.
  - Middleware berlapis: `auth`, `role:super_admin,admin`, `status` (hanya user berstatus `approved` yang dapat mengakses dashboard/fitur).
  - Berkas arsip disimpan pada disk privat (`local`), bukan `public/`, dan diakses melalui `hash_token` pada preview.
  - Verifikasi password ulang pada aksi sensitif (hapus kategori, migrasi kategori, restore database).
  - *Rate limiting* pada login, kirim ulang OTP, upload arsip (`throttle:10,1`), dan backup/restore (`throttle:5,5`).
- **Kinerja & Ketersediaan:** Pencatatan log aktivitas dilakukan via job (`LogActivityJob`) dan pembersihan trash/log lawas dijadwalkan via Artisan Console (`PurgeExpiredTrashCommand`, `ArchiveActivityLogs`).
- **Usability:** Antarmuka responsif (desktop & mobile) menggunakan Tailwind CSS, Flowbite, dan Alpine.js.

## 3. Arsitektur Aplikasi
Aplikasi menggunakan pola **MVC (Model–View–Controller)** Laravel 12:
- **Routing (`routes/web.php`, `routes/auth.php`):** Memisahkan rute publik, rute admin (`/admin/*`), rute bersama (`/admin/survey-harga`, `/admin/pengawasan`), dan rute user biasa (`/dashboard`, `/arsip`).
- **Controllers (`app/Http/Controllers/`):**
  - `Admin/`: `DashboardController`, `UserController`, `DepartmentController`, `CategoryController`, `ArchiveController` (di root Controllers), `UniversalTrashController`, `ActivityLogController`, `BackupController`, `PegawaiController`, `SurveyHargaController`, `PengawasanController`.
  - `Auth/`: `AuthenticatedSessionController`, `RegisteredUserController`, `OtpVerificationController`, `PasswordResetLinkController`, `NewPasswordController`, `PortalTamanSsoController`.
- **Services & Exports (`app/Services/`, `app/Exports/`):** `PegawaiExcelService`, `ArchiveExport`, `PegawaiExport`, `PengawasanExport`, `SurveyHargaExport`, `ActivityLogsExport`.
- **Views (`resources/views/`):** Blade templates dengan komponen reusable (`x-table`, `x-search-input`, `x-confirm-modal`, `x-modal`, `x-toast`).

## 4. Matriks Hak Akses (RBAC)

| Modul / Fitur | Super Admin | Admin Departemen | User Biasa |
|---|:---:|:---:|:---:|
| Dashboard Admin | ✓ | ✓ | ✗ |
| Dashboard User & Arsip User | ✗ | ✗ | ✓ |
| Manajemen Departemen | ✓ | ✗ | ✗ |
| Manajemen Kategori & Arsip | ✓ (Semua Bidang) | ✓ (Bidang Sendiri) | ✗ |
| Manajemen Pengguna | ✓ (Penuh) | ✓ (Approval bidang sendiri) | ✗ |
| Universal Trash Bin | ✓ | ✓ | ✗ |
| Activity Logs & Backup/Restore DB | ✓ | ✗ | ✗ |
| Usulan Harga & Pengawasan | ✓ | ✓ | ✓ |
| Profil & Ubah Email (OTP) | ✓ | ✓ | ✓ |
