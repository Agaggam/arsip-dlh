describe('TC-ARSIP-DLH-001: Pengujian E2E Sistem Informasi Arsip DLH', () => {
    const superAdminEmail = 'superadmin@gmail.com';
    const superAdminPassword = 'superadmin123';
    const testCategoryName = 'Kategori E2E Test';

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

    it('1. (FS-001 Login - Negatif): Input email/password salah menampilkan pesan error dan tetap di /login', () => {
        cy.visit('/login');
        cy.get('h1').should('contain.text', 'Masuk');

        cy.get('input[name="email"]').should('be.visible').and('be.enabled').type('salah@example.com');
        cy.get('input[name="password"]').should('be.visible').and('be.enabled').type('passwordsalah');
        cy.get('button[type="submit"]').contains('Masuk ke Akun').click();

        cy.url().should('include', '/login');
        cy.get('ul.text-red-600, .text-red-600').should('be.visible').and('not.be.empty');
    });

    it('2. (FS-001 Login - Positif): Login sebagai Super Admin dengan kredensial valid berhasil masuk ke dashboard', () => {
        loginAsSuperAdmin();

        cy.contains('Dashboard Super Admin').should('be.visible');
        cy.contains('Total Pengguna').should('be.visible');
        cy.contains('Total Arsip').should('be.visible');
        cy.contains('Total Unduhan').should('be.visible');
        cy.contains('Tempat Sampah').should('be.visible');
    });

    it('3. (FS-007 Manajemen Kategori - Tambah): Super Admin menambahkan kategori baru bernama "Kategori E2E Test" dan memverifikasi tampil di daftar', () => {
        loginAsSuperAdmin();

        cy.contains('button', 'Master Data').click();
        cy.get('nav a[href*="/admin/categories"]:visible').contains('Kategori Arsip').click();
        cy.url().should('include', '/admin/categories');

        cy.contains('button', 'Tambah Kategori').click();
        cy.contains('Buat Kategori Baru').should('be.visible');

        cy.get('input#name[name="name"]').should('be.visible').type(testCategoryName);
        cy.get('textarea#description[name="description"]')
            .should('be.visible')
            .type('Kategori sementara untuk pengujian E2E Cypress');
        cy.get('button[type="submit"]').contains('Simpan Kategori').click();

        cy.url().should('include', '/admin/categories');
        cy.get('input[name="search"][placeholder="Cari nama kategori..."]').clear().type(testCategoryName);
        cy.get('button[type="submit"]').contains('Cari').click();

        cy.get('table tbody').should('contain.text', testCategoryName);
    });

    it('4. (FS-007 Manajemen Kategori - Hapus): Super Admin menghapus "Kategori E2E Test" dan memverifikasi hilang dari daftar', () => {
        loginAsSuperAdmin();

        cy.contains('button', 'Master Data').click();
        cy.get('nav a[href*="/admin/categories"]:visible').contains('Kategori Arsip').click();
        cy.url().should('include', '/admin/categories');

        cy.get('input[name="search"][placeholder="Cari nama kategori..."]').clear().type(testCategoryName);
        cy.get('button[type="submit"]').contains('Cari').click();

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

    it('5. (FS-004 Manajemen Arsip Digital - Pencarian): Super Admin mencari arsip di Arsip Digital dan memverifikasi hasil tabel sesuai pencarian', () => {
        loginAsSuperAdmin();

        cy.get('nav a[href*="/admin/archives"]:visible').contains('Data Arsip').click();
        cy.url().should('include', '/admin/archives');
        cy.contains('Daftar Arsip Aktif').should('be.visible');

        cy.get('table tbody tr').first().find('.text-sm.font-bold').invoke('text').then((rawTitle) => {
            const keyword = rawTitle.replace('[File Hilang]', '').trim().split(/\s+/)[0];

            cy.get('input[name="search"][placeholder="Cari judul arsip..."]').clear().type(keyword);
            cy.get('button[type="submit"]').contains('Cari').click();

            cy.url().should('include', `search=${encodeURIComponent(keyword)}`);
            cy.get('table tbody tr').should('have.length.at.least', 1);
            cy.get('table tbody').should('contain.text', keyword);
        });
    });

    it('6. (FS-005 Manajemen Pengguna - Pencarian & Verifikasi Status): Super Admin mencari pengguna dan memverifikasi baris beserta status akunnya tampil', () => {
        loginAsSuperAdmin();

        cy.contains('button', 'Pengaturan').click();
        cy.get('nav a[href*="/admin/users"]:visible').contains('Manajemen User').click();
        cy.url().should('include', '/admin/users');
        cy.contains('Daftar Pengguna Sistem').should('be.visible');

        cy.get('input[name="search"][placeholder="Cari nama atau email..."]').clear().type(superAdminEmail);
        cy.get('button[type="submit"]').contains('Cari').click();

        cy.url().should('include', 'search=');
        cy.contains('table tbody tr', superAdminEmail).within(() => {
            cy.contains(superAdminEmail).should('be.visible');
            cy.contains(/approved/i).should('be.visible');
        });
    });
});
