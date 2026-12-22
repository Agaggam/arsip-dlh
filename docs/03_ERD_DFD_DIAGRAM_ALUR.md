# ERD, DFD & Diagram Alur Sistem — E-Arsip DLH

Dokumen ini menyajikan perancangan basis data (*Entity Relationship Diagram*), aliran data (*Data Flow Diagram*), dan diagram alur proses utama aplikasi **E-Arsip DLH**.

---

## 1. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    ROLES ||--o{ USERS : "memiliki"
    DEPARTMENTS ||--o{ USERS : "menaungi"
    DEPARTMENTS ||--o{ CATEGORIES : "memiliki"
    DEPARTMENTS ||--o{ ARCHIVES : "memiliki"
    CATEGORIES ||--o{ ARCHIVES : "mengelompokkan"
    USERS ||--o{ ARCHIVES : "mengunggah"
    USERS ||--o{ ACTIVITY_LOGS : "melakukan"

    ROLES {
        bigint id PK
        string name "super_admin | admin | user"
    }

    DEPARTMENTS {
        bigint id PK
        string name
        boolean is_system
    }

    USERS {
        bigint id PK
        string name
        string email UK
        string password
        bigint role_id FK
        bigint department_id FK
        string status "pending | approved | rejected"
        string email_otp_code
        timestamp email_otp_expires_at
        timestamp email_verified_at
    }

    CATEGORIES {
        bigint id PK
        string name
        text description
        bigint department_id FK
    }

    ARCHIVES {
        bigint id PK
        string title
        text description
        string file_path
        string file_type
        string file_size
        string hash_token
        bigint category_id FK
        bigint department_id FK
        bigint user_id FK
        integer downloads_count
        string delete_reason
        timestamp deleted_at
    }

    PEGAWAIS {
        bigint id PK
        string nama
        string nik "nullable"
        string nip
        string jabatan
        string unit_kerja
    }

    SURVEY_HARGAS {
        bigint id PK
        string nama_barang
        string spesifikasi
        string satuan
        decimal harga
        timestamp deleted_at
    }

    PENGWASANS {
        bigint id PK
        string batch_id
        string nama_usaha
        string jenis_usaha
        string kecamatan
        timestamp deleted_at
    }

    ACTIVITY_LOGS {
        bigint id PK
        string log_name
        text description
        bigint causer_id FK
        string causer_type
        json properties
    }
```

---

## 2. Data Flow Diagram (DFD)

### A. DFD Level 0 (Context Diagram)
```mermaid
flowchart LR
    SA[Super Admin] -->|Kelola Master, User, Arsip, Backup| SYS((Sistem E-Arsip DLH))
    AD[Admin Departemen] -->|Kelola Arsip, Kategori, Approval Bidang| SYS
    US[User Biasa] -->|Lihat/Unduh Arsip, Input Usulan & Pengawasan| SYS
    SYS -->|Dokumen PDF/Excel, Statistik, Notifikasi| SA
    SYS -->|Rekap Arsip & Laporan Bidang| AD
    SYS -->|File Arsip & Status Akun| US
    SYS -->|Email OTP & Reset Password| SMTP[SMTP Mail Server]
```

### B. DFD Level 1 (Proses Utama)
```mermaid
flowchart TD
    U[Pengguna] --> P1[1.0 Autentikasi & Verifikasi OTP]
    P1 <--> D1[(Tabel users & roles)]

    U --> P2[2.0 Manajemen Master Data & Kategori]
    P2 <--> D2[(Tabel departments, categories, pegawais)]

    U --> P3[3.0 Manajemen Arsip Digital]
    P3 <--> D3[(Tabel archives & Storage Privat)]

    U --> P4[4.0 Usulan Harga & Pengawasan]
    P4 <--> D4[(Tabel survey_hargas & pengawasans)]

    U --> P5[5.0 Universal Trash, Log & Backup DB]
    P5 <--> D5[(Tabel activity_logs & File Backup .sql)]
```

---

## 3. Diagram Alur Sistem (System Flowchart)

### A. Alur Autentikasi, Registrasi & Kontrol Akses
```mermaid
flowchart TD
    Start([Mulai]) --> Login{Sudah punya akun?}
    Login -->|Belum| Reg[Buka /register & isi form]
    Reg --> OTP[Kirim OTP 6 digit ke Email]
    OTP --> VerifOTP[Verifikasi OTP di /verify-otp]
    VerifOTP --> Pending[Status akun: pending]
    Pending --> AdminApprove{Admin / Super Admin Approve?}
    AdminApprove -->|Rejected| Tolak[Akses ditolak di CheckStatus]
    AdminApprove -->|Approved| LoginForm

    Login -->|Sudah| LoginForm[Login di /login]
    LoginForm --> AuthCheck{Kredensial & Status Approved?}
    AuthCheck -->|Tidak| LoginError[Tampil error & tetap di /login]
    AuthCheck -->|Ya| RoleCheck{Cek Role}
    RoleCheck -->|super_admin / admin| AdminDash[/admin/dashboard]
    RoleCheck -->|user| UserDash[/dashboard]
```

### B. Alur Pengelolaan Arsip & Universal Trash Bin
```mermaid
flowchart LR
    Upload[Unggah Arsip] --> PrivateDisk[Simpan di storage/app/private/archives]
    PrivateDisk --> List[Tampil di Daftar Arsip]
    List --> Action{Aksi}
    Action -->|Preview| TokenPreview[Validasi hash_token & tampilkan]
    Action -->|Download| DownloadFile[Catat hit & unduh berkas]
    Action -->|Hapus| SoftDelete[Soft-delete ke Universal Trash Bin]
    SoftDelete --> Retention{Umur <= 30 hari?}
    Retention -->|Ya - Restore| List
    Retention -->|Ya - Force Delete / > 30 hari| Purge[Hapus permanen DB & file fisik]
```
