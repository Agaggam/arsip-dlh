describe('TC-ARSIP-DLH-8FITUR: Pengujian E2E 8 Fitur Utama Sistem Informasi Arsip DLH', () => {
    const superAdminEmail = 'superadmin@gmail.com';
    const superAdminPassword = 'superadmin123';
    const testCategoryName = 'Kategori E2E 8Fitur';

    const loginAsSuperAdmin = () => {
        cy.visit('/login');
        cy.get('input[name="email"]').should('be.visible').and('be.enabled').type(superAdminEmail);
        cy.get('input[name="password"]').should('be.visible').and('be.enabled').type(superAdminPassword);
        cy.get('button[type="submit"]').contains('Masuk ke Akun').click();
        cy.url().should('include', '/admin/dashboard');
    };

    beforeEach(() => {
        cy.viewport(1440, 900);
    });

    it('1. (FS-001 Login): Login sebagai Super Admin dengan kredensial valid berhasil masuk ke /admin/dashboard dan menampilkan kartu statistik utama', () => {
        loginAsSuperAdmin();

        cy.contains('Dashboard Super Admin').should('be.visible');
        cy.contains('Total Pengguna').should('be.visible');
        cy.contains('Total Arsip').should('be.visible');
        cy.contains('Total Unduhan').should('be.visible');
        cy.contains('Tempat Sampah').should('be.visible');
    });

    it('2. (FS-002 Register): Membuka /register, memastikan form registrasi tampil lengkap, menguji validasi pengiriman form dan memverifikasi respons sistem', () => {
        cy.visit('/register');
        cy.get('h1').should('contain.text', 'Daftar Akun');

        cy.get('form[action*="/register"]').within(() => {
            cy.get('input[name="name"]').should('be.visible').and('be.enabled').type('Penguji E2E');
            cy.get('input[name="email"]').should('be.visible').and('be.enabled').type(superAdminEmail);
            cy.get('input[name="password"]').should('be.visible').and('be.enabled').type('PasswordE2E123!');
            cy.get('input[name="password_confirmation"]').should('be.visible').and('be.enabled').type('PasswordE2E123!');
            cy.get('button[type="submit"]').contains('Daftar Sekarang').should('be.visible').and('be.enabled').click();
        });

        cy.url().should('include', '/register');
        cy.get('form[action*="/register"] ul li').should('be.visible').and('not.be.empty');
    });

    it('3. (FS-003 Forgot Password): Membuka /forgot-password, memasukkan email terdaftar, mengirim tautan reset password, dan memverifikasi respons tanpa error 500', () => {
        cy.visit('/forgot-password');
        cy.get('h1').should('contain.text', 'Reset Password');

        cy.get('form[action*="/forgot-password"]').within(() => {
            cy.get('input[name="email"]').should('be.visible').and('be.enabled').type(superAdminEmail);
            cy.get('button[type="submit"]').contains('Send Reset Link').should('be.visible').and('be.enabled').click();
        });

        cy.url().should('include', '/forgot-password');
        cy.get('body').should('not.contain.text', '500').and('not.contain.text', 'Server Error');
        cy.get('form[action*="/forgot-password"] ul li, div[class*="text-green"]').should('be.visible').and('not.be.empty');
    });

    it('4. (FS-004 Manajemen Arsip Digital): Membuka Data Arsip, mengambil kata kunci dinamis dari arsip pertama, melakukan pencarian, dan memverifikasi hasil tabel', () => {
        loginAsSuperAdmin();

        cy.get('nav a[href*="/admin/archives"]:visible').contains('Data Arsip').click();
        cy.url().should('include', '/admin/archives');
        cy.contains('Daftar Arsip Aktif').should('be.visible');

        cy.get('table tbody tr')
            .first()
            .find('td')
            .first()
            .find('div > div')
            .eq(1)
            .children()
            .first()
            .invoke('text')
            .then((rawTitle) => {
                const keyword = rawTitle.replace('[File Hilang]', '').trim().split(/\s+/)[0];

                cy.get('input[name="search"][placeholder="Cari judul arsip..."]')
                    .should('be.visible')
                    .clear()
                    .type(keyword);
                cy.get('button[type="submit"]').contains('Cari').click();

                cy.url().should('include', `search=${encodeURIComponent(keyword)}`);
                cy.get('table tbody tr').should('have.length.at.least', 1);
                cy.get('table tbody').should('contain.text', keyword);
            });
    });

    it('5. (FS-005 Manajemen Pengguna): Membuka Manajemen User, mencari superadmin@gmail.com, dan memverifikasi baris pengguna beserta status Approved tampil', () => {
        loginAsSuperAdmin();

        cy.contains('button', 'Pengaturan').click();
        cy.get('nav a[href*="/admin/users"]:visible').contains('Manajemen User').click();
        cy.url().should('include', '/admin/users');
        cy.contains('Daftar Pengguna Sistem').should('be.visible');

        cy.get('input[name="search"][placeholder="Cari nama atau email..."]')
            .should('be.visible')
            .clear()
            .type(superAdminEmail);
        cy.get('button[type="submit"]').contains('Cari').click();

        cy.url().should('include', 'search=');
        cy.contains('table tbody tr', superAdminEmail).within(() => {
            cy.contains(superAdminEmail).should('be.visible');
            cy.contains(/approved/i).should('be.visible');
        });
    });

    it('6. (FS-006 Universal Trash Bin): Membuka Tempat Sampah, memverifikasi daftar dan tab/filter entitas sampah tampil serta dapat diakses tanpa error', () => {
        loginAsSuperAdmin();

        cy.contains('button', 'Pengaturan').click();
        cy.get('nav a[href*="/admin/trash"]:visible').contains('Tong Sampah').click();
        cy.url().should('include', '/admin/trash');
        cy.get('h1').should('contain.text', 'Tong Sampah');

        cy.get('table').should('be.visible');
        cy.get('input[name="search"][placeholder="Cari data terhapus..."]').should('be.visible');

        cy.get('a[href*="type=survey"]').contains('Usulan Harga').click();
        cy.url().should('include', 'type=survey');
        cy.get('table thead').should('contain.text', 'NAMA BARANG');

        cy.get('a[href*="type=pengawasan"]').contains('Pengawasan').click();
        cy.url().should('include', 'type=pengawasan');
        cy.get('table thead').should('contain.text', 'NAMA USAHA');

        cy.get('a[href*="type=archive"]').contains('Arsip Terhapus').click();
        cy.url().should('include', 'type=archive');
        cy.get('table thead').should('contain.text', 'JUDUL ARSIP');
    });

    it('7. (FS-007 Manajemen Kategori Arsip): Menambahkan kategori uji "Kategori E2E 8Fitur", memverifikasi muncul di tabel, lalu menghapusnya kembali', () => {
        loginAsSuperAdmin();

        cy.contains('button', 'Master Data').click();
        cy.get('nav a[href*="/admin/categories"]:visible').contains('Kategori Arsip').click();
        cy.url().should('include', '/admin/categories');

        cy.contains('button', 'Tambah Kategori').click();
        cy.contains('Buat Kategori Baru').should('be.visible');

        cy.get('input#name[name="name"]').should('be.visible').type(testCategoryName);
        cy.get('textarea#description[name="description"]')
            .should('be.visible')
            .type('Kategori sementara untuk pengujian E2E 8 fitur');
        cy.get('button[type="submit"]').contains('Simpan Kategori').click();

        cy.url().should('include', '/admin/categories');
        cy.get('input[name="search"][placeholder="Cari nama kategori..."]').clear().type(testCategoryName);
        cy.get('button[type="submit"]').contains('Cari').click();
        cy.get('table tbody').should('contain.text', testCategoryName);

        cy.contains('table tbody tr', testCategoryName)
            .should('be.visible')
            .find('button[title="Hapus Kategori"]')
            .click();

        cy.contains(`Hapus kategori ${testCategoryName}?`).should('be.visible');
        cy.get('input[name="password"][placeholder="Ketik password untuk verifikasi..."]')
            .should('be.visible')
            .click()
            .type(superAdminPassword);
        cy.get('button[type="submit"]').contains('Ya, Lanjutkan').click();

        cy.url().should('include', '/admin/categories');
        cy.get('input[name="search"][placeholder="Cari nama kategori..."]').clear().type(testCategoryName);
        cy.get('button[type="submit"]').contains('Cari').click();
        cy.get('table tbody').should('not.contain.text', testCategoryName);
    });

    it('8. (FS-008 Backup & Restore Database): Membuka halaman Backup & Restore Database, memverifikasi tombol buat backup serta form upload restore .sql tampil dan aktif', () => {
        loginAsSuperAdmin();

        cy.contains('button', 'Pengaturan').click();
        cy.get('nav a[href*="/admin/backup"]:visible').contains('Backup Database').click();
        cy.url().should('include', '/admin/backup');

        cy.contains('Backup & Restore Database').should('be.visible');
        cy.get('form[action*="/admin/backup"] button[type="submit"]')
            .contains('Buat Backup Baru')
            .should('be.visible')
            .and('be.enabled');

        cy.get('form[action*="/admin/backup/restore"]').within(() => {
            cy.get('input[type="file"][name="backup_file"][accept=".sql"]').should('exist').and('be.enabled');
            cy.get('input[type="password"][name="restore_password"]').should('be.visible').and('be.enabled');
            cy.get('button[type="submit"]')
                .contains('Pulihkan Database (Restore)')
                .should('be.visible')
                .and('be.enabled');
        });

        cy.contains('Daftar File Backup').should('be.visible');
        cy.get('table').should('be.visible');
    });
});
