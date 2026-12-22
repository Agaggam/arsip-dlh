# Informasi Aplikasi & Kesiapan Deploy — E-Arsip DLH

Dokumen ini berisi ringkasan isian formulir **Informasi Umum, Teknis, Dokumentasi, dan Repository** untuk aplikasi **Sistem Informasi Manajemen Arsip Digital (E-Arsip DLH)** berdasarkan kondisi aktual kode sumber proyek.

---

## 1. Informasi Umum Aplikasi

| Field | Isian |
|---|---|
| **Nama Aplikasi** | Sistem Informasi Manajemen Arsip Digital (E-Arsip DLH) |
| **Nama Dinas** | Dinas Lingkungan Hidup Kota Batu |
| **Deskripsi Singkat** | Aplikasi berbasis web untuk mengelola arsip digital dan administrasi internal, mencakup data kepegawaian, usulan harga (SSH/SBU), dan pengawasan pelaku usaha, dilengkapi hak akses berbasis peran (RBAC), log aktivitas, tempat sampah universal (*soft-delete*), serta backup dan restore database. |
| **Jenis Aplikasi (Internal / Public)** | Internal (berbasis web, dengan beberapa halaman publik informatif: `/`, `/about`, `/panduan`, `/bantuan`, `/kebijakan-privasi`) |

---

## 2. Kontak Person

> *Silakan lengkapi bagian ini sesuai PIC resmi dari DLH Kota Batu dan tim pengembang.*

### Admin Dinas
| Field | Isian |
|---|---|
| **Admin Dinas** | `[Isi jabatan/unit admin dinas]` |
| **Nama** | `[Isi nama Admin Dinas]` |
| **Nomor HP** | `[Isi nomor WhatsApp/HP aktif]` |

### Tim Teknis / Rekanan
| Field | Isian |
|---|---|
| **Nama** | `[Isi nama developer / tim teknis]` |
| **Nomor HP** | `[Isi nomor WhatsApp/HP aktif]` |

---

## 3. Informasi Teknis

| Field | Isian / Rekomendasi |
|---|---|
| **Nama Domain** | `[Isi domain/subdomain produksi, misal: arsip-dlh.batukota.go.id]` *(Lokal dev: `arsip-dlh.test` / `127.0.0.1:8000`)* |
| **Webserver** | Apache 2.4 / Nginx (dengan PHP-FPM 8.2+) |
| **Bahasa Pemrograman** | PHP 8.2 (Laravel 12) |
| **Modul Tambahan** | Blade, Tailwind CSS, Alpine.js, Flowbite, Axios, Vite, Laravel Breeze, Laravel DomPDF (`barryvdh/laravel-dompdf`), Maatwebsite Laravel Excel (`maatwebsite/excel`), Chart.js |
| **Database** | MySQL (kompatibel SQLite untuk pengujian) |
| **Ukuran Disk** | Minimal 20 GB (direkomendasikan SSD; menyesuaikan pertumbuhan berkas arsip dan file backup `.sql`) |
| **Sistem Operasi** | Linux (Ubuntu Server 22.04 / 24.04 LTS) *(Lokal dev: Windows / Laragon)* |

---

## 4. Dokumentasi yang Disertakan

| Field | Status / Isian |
|---|---|
| **Dokumen Perencanaan Proyek** | Tersedia ([01_PERENCANAAN_PROYEK.md](01_PERENCANAAN_PROYEK.md)) |
| **Dokumen Analisis dan Perancangan Sistem** | Tersedia ([02_ANALISIS_DAN_PERANCANGAN_SISTEM.md](02_ANALISIS_DAN_PERANCANGAN_SISTEM.md)) |
| **ERD / DFD / Diagram Alur Sistem** | Tersedia ([03_ERD_DFD_DIAGRAM_ALUR.md](03_ERD_DFD_DIAGRAM_ALUR.md)) |
| **Dokumen API (API Spec / Postman Collection)** | Tidak ada (aplikasi web monolith berbasis Blade tanpa REST API eksternal) |
| **Dokumen Manual Penggunaan (User Guide)** | User Manual E-Arsip (Google Drive) |
| **Dokumen SOP Penggunaan / Pengelolaan Aplikasi** | Tersedia ([04_SOP_PENGELOLAAN_APLIKASI.md](04_SOP_PENGELOLAAN_APLIKASI.md)) |

---

## 5. Kode Sumber & Repository

| Field | Isian |
|---|---|
| **Link Repository Git** | `https://github.com/Agaggam/arsip-dlh.git` |
| **Branch Utama Untuk Deploy** | `main` *(Pastikan perubahan terbaru sudah di-merge ke `main` sebelum proses deploy)* |
| **File Konfigurasi (`.env`, `docker-compose.yml`, dll)** | `https://github.com/Agaggam/arsip-dlh/blob/main/.env.example` |

---

## Lampiran: Ringkasan Entitas Database (ERD) & Alur Sistem

### A. Entitas Utama Database (`app/Models/`)
1. `roles` — Peran pengguna (`super_admin`, `admin`, `user`)
2. `departments` — Bidang/departemen di DLH (`Sekretariat`, `Tata Lingkungan`, `Pengelolaan Sampah`, dll.)
3. `users` — Data akun pengguna, status persetujuan (`pending`, `approved`, `rejected`), verifikasi email OTP
4. `categories` — Kategori arsip per departemen
5. `archives` — Dokumen arsip digital (mendukung *soft-delete* dan penyimpanan privat)
6. `pegawais` — Data kepegawaian dinas
7. `survey_hargas` — Data usulan standar harga (SSH/SBU) (mendukung *soft-delete*)
8. `pengawasans` — Data pengawasan pelaku usaha (mendukung *soft-delete*)
9. `activity_logs` — Catatan audit aktivitas pengguna

### B. Alur Sistem Ringkas
```mermaid
flowchart LR
    A[Pengguna / Admin] --> B{Autentikasi & Status}
    B -->|Belum Login / Pending| C[Halaman Publik / Login / Verifikasi OTP]
    B -->|Approved: User| D[Dashboard User & Unduh/Preview Arsip]
    B -->|Approved: Admin / Super Admin| E[Dashboard Admin]
    E --> F[Manajemen Arsip & Kategori]
    E --> G[Kepegawaian, Usulan Harga & Pengawasan]
    E --> H[Manajemen User, Trash Bin, Activity Log & Backup DB]
```
