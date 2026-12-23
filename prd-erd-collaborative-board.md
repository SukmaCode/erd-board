# Product Requirements Document (PRD): ERD Collaborative Board

## 1. Identitas & Ringkasan Dokumen

| Atribut | Detail |
| --- | --- |
| **Nama Produk** | ERD Collaborative Board (Interactive Architecture & Database Designer) |
| **Versi Dokumen** | v1.0 (MVP untuk Tugas Full-Stack GDGoC) |
| **Tanggal Dokumen** | 22 Desember 2026 |
| **Arsitektur** | Decoupled — Backend Laravel REST API (tanpa Inertia.js) + Frontend React SPA (Vite) |
| **Target Deployment** | Frontend di Vercel · Backend & MySQL/MariaDB di Railway atau VPS |
| **Status Saat Ini** | Tahap implementasi inti (environment, repo, Laravel + Sanctum, migrasi & model, serta setup awal React + Vite sudah siap) |

**Ringkasan Eksekutif:**\
ERD Collaborative Board adalah aplikasi web berbasis kanvas interaktif untuk merancang skema database relasional secara visual, mengelola riwayat perubahan (*version snapshot*), berkolaborasi berbasis peran (*owner*, *editor*, *viewer*), membagikan diagram publik secara *read-only*, serta menghasilkan skrip SQL DDL (`CREATE TABLE` dan `FOREIGN KEY`) secara otomatis. Proyek ini secara khusus mendemonstrasikan kekuatan pemisahan tanggung jawab antara frontend React yang kaya *state* visual (`@xyflow/react` + Zustand) dan backend Laravel sebagai penyedia REST API berbasis token (Sanctum).

---

## 2. Masalah, Solusi & Tujuan

### Pernyataan Masalah

Saat merancang database untuk tugas kuliah atau proyek tim, mahasiswa umumnya berpindah-pindah antara alat gambar statis, catatan teks, dan editor SQL manual. Proses ini menimbulkan tiga hambatan utama:

1. Diagram visual cepat tidak sinkron dengan skrip SQL yang benar-benar dijalankan.
2. Sulit melacak perubahan struktur tabel dari versi awal hingga final tanpa menimpa desain sebelumnya.
3. Proyek CRUD biasa kurang menonjolkan keunggulan arsitektur *decoupled* Laravel API + React SPA.

### Solusi

Menyediakan satu *workspace* visual di browser di mana pengguna dapat membuat tabel dengan *inline editing*, menghubungkan relasi antar kolom dengan *drag-and-drop*, menyimpan *checkpoint* versi ke backend Laravel, mengundang tim dengan kontrol akses terstruktur, serta mengekspor skema SQL siap pakai dalam satu klik.

### Indikator Keberhasilan (Target MVP)

* **Kelengkapan alur inti:** Pengguna dapat menyelesaikan alur *register/login → buat board → tambah/edit tabel dan relasi → auto-save → simpan & restore snapshot → export file `.sql`* tanpa error pemblokir.
* **Kesiapan demo publik:** Minimal 1 board demo (`E-Commerce Core Schema`, 5 tabel, 4 relasi, 2 snapshot) dan 3 akun role (*owner*, *editor*, *viewer*) dapat dijalankan langsung di URL *production*.
* **Performa interaktif:** Respons *drag-and-drop* node tetap mulus di desktop (target sekitar 60 FPS pada skema hingga 25 tabel) dan waktu respons endpoint API rata-rata di bawah \~500 ms pada jaringan stabil.
* **Isolasi keamanan:** Seluruh endpoint privat menolak permintaan tanpa token valid (HTTP `401`) atau di luar hak akses role (HTTP `403`).

---

## 3. Target Pengguna & Hak Akses (RBAC)

### Persona Utama

* **Mahasiswa / Developer Proyek Tim (`Owner`):** Membuat rancangan database awal, mengatur dialek SQL target, mengundang anggota tim, dan membagikan tautan demo.
* **Anggota Tim Teknis (`Editor`):** Memodifikasi struktur tabel dan relasi di kanvas, menyimpan *checkpoint* versi, serta mengekspor SQL.
* **Dosen / Mentor / Reviewer (`Viewer`):** Memeriksa struktur ERD, membandingkan *snapshot* versi, dan mengunduh skrip SQL tanpa risiko mengubah diagram.
* **Pengunjung Eksternal (`Public Guest`):** Membuka diagram melalui tautan `share_token` unik secara *read-only* tanpa perlu registrasi.

### Matriks Izin Akses

| Aksi / Fitur | Owner | Editor | Viewer | Public Guest (via `share_token`) |
| --- | :---: | :---: | :---: | :---: |
| Melihat kanvas & daftar *snapshot* | Ya | Ya | Ya | Ya (hanya kanvas aktif jika `is_public = true`) |
| Mengedit node/edge & *auto-save* | Ya | Ya | Tidak | Tidak |
| Membuat & me-*restore* *snapshot* versi | Ya | Ya | Tidak | Tidak |
| Export SQL (`Copy` / `Download .sql`) | Ya | Ya | Ya | Ya (opsional *read-only*) |
| Mengubah metadata board & dialek SQL | Ya | Tidak | Tidak | Tidak |
| Mengelola kolaborator (`invite`/ubah role/hapus) | Ya | Tidak | Tidak | Tidak |
| Mengaktifkan/mereset link publik (`share_token`) | Ya | Tidak | Tidak | Tidak |
| Menghapus (`soft delete`) board | Ya | Tidak | Tidak | Tidak |

---

## 4. Cakupan Produk (Scope)

### Termasuk dalam MVP (Prioritas P0 — Wajib untuk Demo GDGoC)

* Autentikasi API berbasis Sanctum Personal Access Token (`register`, `login`, `logout`, `me`).
* Dashboard daftar board (board milik sendiri & yang dibagikan), buat/edit/hapus (*soft delete*) board.
* Kanvas ERD interaktif (`@xyflow/react`) dengan `CustomTableNode` (*inline edit* tabel, warna header, kolom, tipe data, panjang/`DECIMAL` seperti `12,2`, `PK`, `FK`, `Nullable`, `Unique`, `Auto Increment`, `Default`).
* Pembuatan garis relasi antar kolom (*edge*) lengkap dengan pengaturan kardinalitas (`1:1`, `1:N`), `ON DELETE`, dan `ON UPDATE`.
* Penyimpanan kanvas otomatis dengan *debounce* 1–2 detik + indikator status simpan + tombol simpan manual.
* Manajemen *Version History* (`board_snapshots`): simpan *checkpoint* manual dengan label/catatan, lihat daftar versi, dan *restore* ke kanvas aktif.
* *One-Click SQL Generator* di sisi klien (MySQL sebagai default, plus dukungan dialek PostgreSQL dan SQLite), lengkap dengan pratinjau kode, tombol *Copy*, dan *Download `.sql`*.
* Manajemen kolaborator (undang berdasarkan email terdaftar, ubah role `viewer`/`editor`, hapus akses).
* Tautan publik *read-only* berbasis `share_token` dengan opsi aktif/nonaktif dan *regenerate token*.

### Peningkatan Opsional (Prioritas P1 — Jika Waktu Tersisa)

* Fitur **Undo / Redo** lokal di kanvas menggunakan *history stack* Zustand.
* *Auto-layout* tabel otomatis (mis. dengan `dagre` atau `elkjs`).
* Filter & pencarian board berdasarkan judul di Dashboard.
* Pratinjau visual *read-only* pada snapshot lama sebelum menekan tombol *Restore*.
* *Endpoint* pemulihan board yang sudah di-*soft delete* (`trash` & `restore`).

### Di Luar Cakupan MVP (Out-of-Scope / V2)

* Kolaborasi *multi-cursor real-time* lewat WebSocket (Laravel Reverb) — ditunda agar fokus pada stabilitas alur utama.
* Fitur *reverse engineering* (impor file `.sql` ke diagram visual).
* Manajemen komentar/diskusi per tabel langsung di kanvas.
* Aplikasi mobile native atau pengeditan kanvas kompleks di layar ponsel (untuk mobile, fokus pada keterbacaan *read-only*).
* Eksekusi migrasi otomatis ke database eksternal pengguna.

---

## 5. Kebutuhan Fungsional (Functional Requirements)

| ID | Modul | Deskripsi Kebutuhan | Prioritas | Kriteria Penerimaan (Acceptance Criteria) |
| --- | --- | --- | --- | --- |
| **FR-01** | Auth | Registrasi, login, logout, dan cek profil pengguna menggunakan Laravel Sanctum Personal Access Token. | P0 | Login valid mengembalikan token dan objek user; token tersimpan di sisi klien dan dikirim lewat header `Authorization: Bearer {token}`; respons `401` otomatis menghapus token dan mengarahkan ke `/login`; logout menghapus token aktif di tabel `personal_access_tokens`. |
| **FR-02** | Board | CRUD metadata board (`title`, `description`, `dialect`: `mysql`/`postgresql`/`sqlite`) dan daftar board yang dapat diakses user. | P0 | Endpoint `GET /api/boards` hanya mengembalikan metadata ringan tanpa `nodes_json` dan `edges_json`; menampilkan label role user (`owner`/`editor`/`viewer`) di tiap kartu; penghapusan menggunakan `softDeletes()`. |
| **FR-03** | Kanvas | Manipulasi `tableNode`: tambah tabel baru, ubah nama/warna header, geser posisi, duplikasi/hapus tabel, serta CRUD kolom beserta atributnya. | P0 | Setiap perubahan kolom langsung terlihat di kartu tabel tanpa reload; validasi mencegah nama tabel/kolom kosong atau duplikat di tabel yang sama; penghapusan tabel/kolom otomatis membersihkan *edge* terkait agar tidak tersisa relasi yatim (*orphan edge*). |
| **FR-04** | Relasi | Hubungkan kolom sumber (*PK/Unique*) ke kolom tujuan (*FK*) untuk membentuk *edge* relasi `smoothstep`. | P0 | Pengguna dapat mengedit `cardinality` (`1:1`, `1:N`), `onDelete` (`CASCADE`, `RESTRICT`, `SET NULL`, `NO ACTION`), dan `onUpdate` di sidebar properti; atribut `isForeign` pada kolom target dapat disinkronkan atau ditandai jelas. |
| **FR-05** | Persistensi | *Auto-save* kondisi `nodes_json`, `edges_json`, dan `viewport_json` ke tabel `boards`. | P0 | Perubahan kanvas memicu request `PUT /api/boards/{board}/canvas` dengan *debounce* sekitar 1–2 detik; indikator status menampilkan `Belum disimpan`, `Menyimpan...`, `Tersimpan`, atau `Gagal menyimpan`; `viewer` tidak dapat memicu penyimpanan (`403`). |
| **FR-06** | Versioning | Simpan *checkpoint* manual dan *restore* ke versi sebelumnya melalui `board_snapshots`. | P0 | Nomor `version_number` dihitung berurutan secara aman di dalam `DB::transaction()` menggunakan `lockForUpdate()`; *snapshot* bersifat *immutable* (`created_at` saja); aksi *restore* menyalin `nodes_json` dan `edges_json` dari *snapshot* ke kanvas aktif di tabel `boards` dan memperbarui UI kanvas. |
| **FR-07** | Export SQL | Konversi `nodes_json` dan `edges_json` menjadi skrip SQL DDL di frontend sesuai dialek board. | P0 | Menghasilkan blok `CREATE TABLE` dengan tipe data, `AUTO_INCREMENT`/`SERIAL`/identity, `NOT NULL`/`NULL`, `UNIQUE`, `DEFAULT`, `PRIMARY KEY`, serta constraint `FOREIGN KEY` (melalui `ALTER TABLE` untuk dialek MySQL/PostgreSQL atau inline untuk SQLite agar terhindar dari masalah urutan tabel); nama tabel/kolom di-*escape* sesuai dialek; mendukung *Copy to Clipboard* dan unduh file `{slug-title}.sql`. |
| **FR-08** | Kolaborasi | Undang kolaborator berdasarkan email user terdaftar, ubah role (`viewer`/`editor`), dan cabut akses. | P0 | Hanya `owner` yang dapat mengelola kolaborator; sistem menolak undangan ke email yang tidak terdaftar (`422`), duplikasi user yang sudah menjadi kolaborator (`422`), atau menambahkan `owner` sendiri sebagai kolaborator. |
| **FR-09** | Public Share | Kelola status `is_public` dan `share_token`, serta sediakan halaman publik *read-only*. | P0 | Ketika `is_public = true`, endpoint `GET /api/boards/share/{share_token}` mengembalikan data kanvas tanpa login; ketika `is_public = false` atau token tidak cocok, API mengembalikan `404`; tombol *Regenerate Link* mengganti token lama sehingga tautan sebelumnya langsung tidak berlaku. |
| **FR-10** | Seed Demo | Sediakan data contoh awal (`EcommerceBoardSeeder`) agar aplikasi langsung kaya isi saat demo. | P0 | Board `E-Commerce Core Schema` memuat 5 tabel (`users`, `categories`, `products`, `orders`, `order_items`), 4 relasi `1:N`, 2 snapshot (`v1`, `v2`), 3 akun role demo, dan `share_token` `demo-ecommerce-erd-public`. |

---

## 6. Alur Pengguna Utama (User Flows)

### Alur 1: Perancangan Pertama & Export SQL

1. Pengguna login → diarahkan ke **Dashboard**.
2. Klik **Board Baru** → isi judul (mis. *Sistem Perpustakaan*) dan pilih dialek (`mysql`).
3. Aplikasi membuat board kosong dan membuka **Canvas Editor** (`/boards/:id`).
4. Pengguna menekan **Tambah Tabel**, mengedit kolom via sidebar/inline, lalu menarik garis relasi antar handle kolom.
5. Setelah berhenti mengedit sekitar 1–2 detik, frontend mengirim *auto-save* → status berubah ke **Tersimpan**.
6. Pengguna menekan **Export SQL** → memeriksa pratinjau DDL di modal → mengunduh file `.sql`.

### Alur 2: Checkpoint & Restore Versi

1. Setelah menyelesaikan perubahan besar (mis. menambah modul transaksi), `owner` atau `editor` membuka panel **Version History**.
2. Menekan **Simpan Versi Baru**, mengisi label (mis. `v2 - Added Orders & Order Items`) dan catatan opsional.
3. Backend menyimpan *snapshot* baru secara atomik.
4. Bila eksperimen di kanvas tidak sesuai harapan, pengguna memilih versi lama di panel histori → menekan **Restore** → kanvas aktif diperbarui dengan isi snapshot tersebut.

### Alur 3: Kolaborasi Tim & Berbagi Publik

1. `owner` membuka modal **Share & Kolaborator**.
2. Memasukkan email anggota tim terdaftar dan memilih role `editor` atau `viewer` → anggota langsung melihat board tersebut di Dashboard masing-masing.
3. `owner` mengaktifkan **Public Link** → menyalin URL `/share/{share_token}` → penguji/dosen dapat membuka diagram secara *read-only* tanpa login.

---

## 7. Kebutuhan Non-Fungsional (NFR)

* **Performa & Efisiensi Data:**
  * List dashboard wajib memakai *explicit column select* tanpa menarik kolom `JSON` kanvas.
  * Permintaan *auto-save* dibatasi dengan *debounce* 1–2 detik dan diabaikan apabila tidak ada perubahan aktual pada payload (atau kanvas berstatus *read-only*).
* **Keamanan:**
  * Password di-hash menggunakan mekanisme standar Laravel (`Hash::make`).
  * Seluruh aksi board dilindungi oleh `BoardPolicy` pada controller backend — menyembunyikan tombol di React hanya untuk UX, bukan pengganti otorisasi server.
  * Validasi `FormRequest` membatasi ukuran dan bentuk payload JSON (`title` maksimal 150 karakter, `label` snapshot maksimal 100 karakter, `nodes_json` & `edges_json` wajib berupa array valid).
  * Konfigurasi CORS hanya mengizinkan origin lokal Vite (`http://localhost:5173`) dan domain frontend *production* dari environment variable.
  * *Identifier* tabel dan kolom di *SQL Generator* divalidasi dengan pola aman (huruf, angka, *underscore*, diawali huruf atau *underscore*) dan ditandai karakter *quoting* dialek masing-masing (`backtick` untuk MySQL, tanda kutip ganda untuk PostgreSQL/SQLite).
  * Token publik demo (`demo-ecommerce-erd-public`) hanya digunakan untuk seeder lokal/demo; board baru selalu memakai `Board::generateShareToken()` (48 karakter acak).
* **Kompatibilitas & Aksesibilitas:**
  * Backend berjalan pada PHP 8.2+ dengan MySQL 8.0+ atau MariaDB 10.6+ yang mendukung tipe kolom `JSON`.
  * Optimal pada browser desktop modern (Chrome, Edge, Firefox) dengan lebar layar minimal \~1024 px untuk editor; halaman Dashboard dan *Public View* tetap rapi pada layar tablet/mobile.
  * Palet editor mengutamakan kontras tinggi agar label kolom, badge `PK`/`FK`, dan garis relasi terbaca jelas saat dipresentasikan melalui proyektor atau *screen share*.
* **Observabilitas & Penanganan Error:**
  * Respons error API mengikuti struktur JSON konsisten (`message` dan `errors`) menggunakan *API Resources* dan handler Laravel.
  * Kegagalan jaringan atau server (5xx) menampilkan notifikasi *toast* jelas di UI tanpa menghapus perubahan lokal pengguna yang belum tersimpan di state Zustand.

---

## 8. Arsitektur Teknis, Database & Kontrak API

### Stack Teknologi

* **Frontend (`frontend/`):** React + Vite, `@xyflow/react`, Zustand, Axios (dengan *interceptor* Bearer Token & redirect `401`), React Router DOM, Tailwind CSS, Lucide React.
* **Backend (`backend/`):** Laravel 11+ (REST API mode), Laravel Sanctum (Personal Access Token), `BoardPolicy`, API Resources, FormRequest validation.
* **Database:** MySQL 8+ / MariaDB 10.6+.
* **Struktur Rute SPA React:**
  * `/login` dan `/register` — Autentikasi (guest route).
  * `/dashboard` — Daftar board & pembuatan board baru (protected).
  * `/boards/:id` — Canvas Editor, Sidebar Properti, Version History, Modal Export SQL, Modal Kolaborator (protected).
  * `/share/:shareToken` — Tampilan *read-only* publik (public).

### Ringkasan Skema Database (Telah Final)

Mengacu pada migrasi dan model Eloquent yang sudah disiapkan:

1. **`users`** (bawaan Laravel) — akun pengguna (`id`, `name`, `email`, `password`, timestamps).
2. **`personal_access_tokens`** (Sanctum) — token autentikasi API Bearer.
3. **`boards`** — metadata board (`owner_id`, `title`, `description`, `dialect`, `share_token`, `is_public`), *working canvas state* (`nodes_json`, `edges_json`, `viewport_json`, `last_edited_by`, `canvas_updated_at`), dan `softDeletes`.
4. **`board_snapshots`** — *checkpoint* histori versi yang *immutable* (`board_id`, `version_number` unik per board, `label`, `notes`, `nodes_json`, `edges_json`, `created_by`, `created_at`).
5. **`board_collaborators`** — relasi hak akses tim (`board_id`, `user_id` unik per board, `role` `viewer`/`editor`, `invited_by`, timestamps).

### Daftar Endpoint REST API

| Method | Endpoint | Auth / Policy | Fungsi Utama |
| --- | --- | --- | --- |
| `POST` | `/api/register` | Publik | Registrasi user baru & terbitkan token Sanctum |
| `POST` | `/api/login` | Publik | Login email/password & terbitkan token Sanctum |
| `POST` | `/api/logout` | `auth:sanctum` | Cabut token aktif saat ini |
| `GET` | `/api/me` | `auth:sanctum` | Ambil profil user yang sedang login |
| `GET` | `/api/boards/share/{share_token}` | Publik | Ambil kanvas *read-only* (hanya jika `is_public = true`) |
| `GET` | `/api/boards` | `auth:sanctum` | Daftar board milik & kolaborasi (tanpa JSON kanvas) |
| `POST` | `/api/boards` | `auth:sanctum` | Buat board baru |
| `GET` | `/api/boards/{board}` | `view` | Detail board, kanvas aktif, dan role user |
| `PATCH` | `/api/boards/{board}` | `update` (owner) | Ubah `title`, `description`, dan `dialect` |
| `DELETE` | `/api/boards/{board}` | `delete` (owner) | *Soft delete* board |
| `PUT` | `/api/boards/{board}/canvas` | `editCanvas` (owner/editor) | *Auto-save* `nodes_json`, `edges_json`, `viewport_json` |
| `GET` | `/api/boards/{board}/versions` | `view` | Daftar *snapshot* versi (tanpa JSON berat) |
| `POST` | `/api/boards/{board}/versions` | `createSnapshot` (owner/editor) | Buat *checkpoint* versi baru secara atomik |
| `GET` | `/api/boards/{board}/versions/{version}` | `view` | Detail isi *snapshot* tertentu |
| `POST` | `/api/boards/{board}/versions/{version}/restore` | `restoreSnapshot` (owner/editor) | Salin JSON *snapshot* ke kanvas aktif `boards` |
| `GET` | `/api/boards/{board}/collaborators` | `view` | Lihat daftar kolaborator board |
| `POST` | `/api/boards/{board}/collaborators` | `manageCollaborators` (owner) | Tambah kolaborator via email + role |
| `PATCH` | `/api/boards/{board}/collaborators/{collaborator}` | `manageCollaborators` (owner) | Ubah role `viewer`/`editor` |
| `DELETE` | `/api/boards/{board}/collaborators/{collaborator}` | `manageCollaborators` (owner) | Hapus kolaborator dari board |
| `PATCH` | `/api/boards/{board}/share` | `manageShareLink` (owner) | Aktifkan/matikan `is_public` atau *regenerate* `share_token` |

> **Catatan implementasi routing:** Daftarkan `GET /api/boards/share/{share_token}` **sebelum** rute dinamis `GET /api/boards/{board}` di `routes/api.php` agar segmen `share` tidak salah dibaca sebagai parameter ID board.

---

## 9. Spesifikasi Layar & Arahan UI/UX

Gaya visual menggunakan pendekatan **minimalis geometris kontras tinggi** (mis. aksen gelap `#0a0e27` / `#171717` pada kanvas terang bersih `#f8fafc`–`#ffffff`) sehingga selaras dengan warna header tabel pada `EcommerceBoardSeeder`.

| Layar | Elemen Utama |
| --- | --- |
| **Login & Register** | Form email/password minimalis, validasi inline per field, dan tautan pintas informasi akun demo (khusus lingkungan demo/non-sensitif bila diinginkan). |
| **Dashboard** | Header navigasi + profil, tombol **Board Baru**, grid kartu board yang memuat judul, badge dialek (`MySQL`/`PostgreSQL`/`SQLite`), badge role (`Owner`/`Editor`/`Viewer`), waktu terakhir diedit, serta menu edit/hapus sesuai role. |
| **Canvas Editor** | **Topbar:** judul board, indikator status simpan, tombol *Tambah Tabel*, *Version History*, *Share*, *Export SQL*. **Kanvas Tengah:** React Flow dengan *background dot grid*, *MiniMap*, dan kontrol zoom/fit-view. **Sidebar Kanan (Kontekstual):** form properti tabel/kolom saat node dipilih, form relasi saat edge dipilih, atau drawer *Version History*. |
| **Modal Export SQL** | Pemilih dialek (`mysql`, `postgresql`, `sqlite`), area pratinjau kode *monospace* dengan tombol **Copy** dan **Download `.sql`**, serta daftar peringatan singkat jika ada tabel tanpa Primary Key atau nama duplikat. |
| **Public Read-Only View** | Kanvas interaktif untuk *pan* dan *zoom* saja (drag node dan koneksi dinonaktifkan), badge **Read-Only**, serta tombol *Export SQL* dan *Fit View*. |

---

## 10. Risiko Teknis & Strategi Mitigasi

| Risiko | Dampak | Mitigasi |
| --- | --- | --- |
| Bentrok `version_number` saat dua klik/request membuat *snapshot* bersamaan | Gagal menyimpan versi akibat *unique constraint* | Bungkus proses di `DB::transaction()` dan kunci baris board dengan `lockForUpdate()` sebelum membaca `max('version_number')`. |
| *Edge* menunjuk kolom yang sudah dihapus atau diganti | Garis relasi putus di UI dan menghasilkan SQL `FOREIGN KEY` tidak valid | Sinkronkan pembersihan *edge* di Zustand saat kolom/tabel dihapus; tambahkan validasi di `sqlGenerator.js` untuk melewati & memberi peringatan pada relasi tidak lengkap. |
| Error `FOREIGN KEY` saat skrip SQL dijalankan karena urutan tabel | File `.sql` gagal diimpor ke MySQL/PostgreSQL | Untuk MySQL & PostgreSQL, pisahkan semua `CREATE TABLE` terlebih dahulu baru diikuti blok `ALTER TABLE ... ADD CONSTRAINT ... FOREIGN KEY` di bagian bawah. |
| Error CORS atau 401 saat deploy lintas domain (Vercel ↔ Railway/VPS) | Aplikasi gagal login atau memuat data di *production* | Gunakan Sanctum *Bearer Token* (tanpa cookie lintas domain), daftarkan origin *production* di `config/cors.php` lewat env `FRONTEND_URL`, dan pastikan `vercel.json` memuat *SPA fallback rewrite* ke `index.html`. |
| *Auto-save* membanjiri API saat user menggeser banyak node | Beban server meningkat dan *race condition* antar respons lama/baru | Terapkan *debounce* 1–2 detik dan gunakan `AbortController` atau *request counter* agar respons lama tidak menimpa status simpan terbaru. |
| `owner`/`editor` menimpa perubahan `editor` lain secara bersamaan | Perubahan salah satu editor tertimpa (*last-write-wins*) | Pada skala MVP, tampilkan timestamp `canvas_updated_at` dan nama `last_edited_by`, serta sediakan tombol *Refresh* dan dorongan membuat *snapshot* sebelum edit besar. |

---

## 11. Roadmap Eksekusi

| Fase | Fokus Utama | Deliverable | Status |
| --- | --- | --- | --- |
| **Fase 1 — Fondasi** | Setup environment, repo GitHub, Laravel + Sanctum, MySQL `.env`, CORS, migrasi, Model, dan init React + Vite | Fondasi monorepo siap | **Selesai** |
| **Fase 2 — Backend API & Seeder** | Buat FormRequest, API Resources, `AuthController`, `BoardController`, `SnapshotController`, `CollaboratorController`, `routes/api.php`, lalu jalankan `EcommerceBoardSeeder` | Endpoint REST API + verifikasi Postman/Thunder Client | Tahap berikutnya |
| **Fase 3 — Inti Frontend & Kanvas** | Instance Axios + interceptor `401`, store Zustand, rute React Router, `CustomTableNode`, sidebar properti tabel/edge, dan *auto-save* debounced | Kanvas interaktif terhubung ke API | Berikutnya |
| **Fase 4 — Fitur Unggulan & Kolaborasi** | Utility `sqlGenerator.js`, Modal Export SQL, panel Version History + Restore, modal Kolaborator & *Share Link*, serta halaman *Public View* | Alur MVP lengkap (FR-01 s.d. FR-09) | Berikutnya |
| **Fase 5 — Deploy & Dokumentasi** | Deploy React (Vercel + `vercel.json`) & Laravel API + DB (Railway/VPS), uji end-to-end lintas domain, susun `README.md` lengkap | Aplikasi live & siap demo | Finalisasi |

---

## 12. Kriteria Siap Demo (Definition of Done)

Proyek siap diajukan/didemokan pada kegiatan GDGoC apabila seluruh poin berikut terpenuhi:

1. Repositori GitHub rapi (folder `backend/` dan `frontend/` terpisah jelas) dengan `README.md` berisi arsitektur, cara setup lokal, tabel endpoint API, dan akun demo (`owner@erdboard.test`, `editor@erdboard.test`, `viewer@erdboard.test`).
2. Aplikasi berjalan *live* di dua host terpisah (Vercel untuk React SPA dan Railway/VPS untuk Laravel API + database) tanpa error CORS maupun error 404 saat me-refresh rute seperti `/boards/1`.
3. Pengujian peran menunjukkan `viewer` dan pengguna luar tidak dapat mengubah kanvas melalui antarmuka maupun request API langsung (mendapat HTTP `403`).
4. Skrip `.sql` hasil tombol **Export SQL** dari board `E-Commerce Core Schema` dapat langsung dijalankan tanpa error sintaks pada MySQL/MariaDB.
5. Fitur *Restore Snapshot* berhasil mengembalikan skema dari `v2` (5 tabel) ke `v1` (3 tabel) dan kembali menyimpan *checkpoint* baru dengan benar.