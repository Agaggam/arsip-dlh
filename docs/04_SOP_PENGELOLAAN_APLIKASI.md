# Dokumen SOP Penggunaan & Pengelolaan Aplikasi — E-Arsip DLH

**Instansi:** Dinas Lingkungan Hidup Kota Batu  
**Sasaran Pengguna:** Super Admin, Admin Departemen, dan User Pegawai

---

## 1. SOP Registrasi, Verifikasi & Persetujuan Akun
1. **Pendaftaran User Baru:**
   - Pengguna mengakses halaman `/register` dan mengisi Nama Lengkap, Email aktif, serta Password.
   - Sistem mengirimkan kode OTP 6 digit ke email pengguna (berlaku 10 menit).
   - Pengguna memasukkan kode OTP pada halaman `/verify-otp`.
2. **Persetujuan (*Approval*) oleh Admin/Super Admin:**
   - Akun yang baru terverifikasi OTP berstatus `pending` dan belum dapat masuk ke dashboard.
   - Super Admin atau Admin Departemen membuka menu **Pengaturan → Manajemen User** (`/admin/users`).
   - Admin memeriksa kesesuaian identitas, menetapkan **Departemen/Bidang**, lalu menekan tombol **Approve** (atau **Reject** jika tidak sah).

---

## 2. SOP Pengelolaan Kategori & Arsip Digital
1. **Penambahan & Migrasi Kategori:**
   - Buka **Master Data → Kategori Arsip** (`/admin/categories`).
   - Gunakan tombol **Tambah Kategori** untuk membuat kategori baru sesuai bidang.
   - Jika kategori akan digabung/dihapus, gunakan panel **Migrasi Arsip Antar Kategori** terlebih dahulu agar dokumen tidak ikut terhapus.
   - Penghapusan kategori wajib disertai konfirmasi password akun admin.
2. **Unggah & Pengelolaan Arsip:**
   - Buka menu **Data Arsip** (`/admin/archives`) dan klik **+ Unggah Baru**.
   - Isi judul, kategori, tanggal arsip, dan pilih berkas dokumen.
   - Gunakan kolom pencarian, filter departemen/kategori/tipe/bulan/tahun, serta rentang tanggal untuk menemukan arsip.
   - Gunakan tombol **PDF Rekap** atau ekspor Excel untuk pelaporan berkala.

---

## 3. SOP Pengelolaan Universal Trash Bin (Retensi 30 Hari)
1. Data yang dihapus (*soft-delete*) pada modul **Arsip**, **Usulan Harga**, dan **Pengawasan** akan masuk ke menu **Pengaturan → Tong Sampah** (`/admin/trash`).
2. Data disimpan sementara selama **30 hari** sejak tanggal penghapusan:
   - **Restore:** Klik tombol pulihkan untuk mengembalikan data ke daftar aktif.
   - **Force Delete:** Klik hapus permanen jika data benar-benar tidak diperlukan lagi.
3. Setelah melewati 30 hari, perintah terjadwal (`PurgeExpiredTrashCommand`) membersihkan data dan berkas fisik secara otomatis.

---

## 4. SOP Backup & Restore Database
1. **Backup Berkala (Wajib sebelum pembaruan sistem/data massal):**
   - Super Admin membuka **Pengaturan → Backup Database** (`/admin/backup`).
   - Klik **Buat Backup Baru** (dibatasi maksimal 5 kali per 5 menit untuk keamanan).
   - Unduh file `.sql` terbaru dan simpan salinannya di penyimpanan eksternal/cloud instansi.
2. **Restore Database (Hanya saat darurat/insiden data):**
   - Pastikan seluruh pengguna tidak sedang melakukan transaksi data.
   - Pada panel **Restore Database**, unggah file `.sql` yang valid, masukkan **Password Super Admin**, lalu konfirmasi pemulihan.
   - *Catatan:* Proses restore akan menimpa seluruh data database saat ini.

---

## 5. SOP Kepegawaian, Usulan Harga & Pengawasan
- **Data Kepegawaian (`/admin/kepegawaian`):** Gunakan template Excel resmi sebelum melakukan **Import Excel** agar format kolom sesuai.
- **Usulan Harga SSH/SBU (`/admin/survey-harga`) & Pengawasan (`/admin/pengawasan`):** Dapat diakses oleh Admin dan User untuk penginputan data serta pencetakan Berita Acara/Rekap PDF dan Excel.

---

## 6. SOP Pemeliharaan & Penanganan Insiden Teknis
1. **Pemantauan Aktivitas:** Super Admin meninjau menu **Pengaturan → Aktivitas Log** (`/admin/activity-logs`) secara berkala untuk mendeteksi aktivitas mencurigakan.
2. **Penanganan Error / Gangguan:**
   - Catat waktu kejadian, akun pengguna, dan tangkapan layar error.
   - Periksa log aplikasi di `storage/logs/laravel.log` dan pastikan layanan MySQL serta web server berjalan normal.
   - Hubungi Tim Teknis/Rekanan dengan menyertakan informasi dari log tersebut.
