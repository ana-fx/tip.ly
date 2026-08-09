# PRD: Platform Donasi/Tip (Saweria Clone) — "tip.ly"

## Context

Repo `tip.ly` saat ini kosong (baru `git init`, belum ada kode). Tujuannya membangun
platform donasi/tip untuk content creator Indonesia, serupa Saweria, dengan stack:
**Go** (backend/API), **Next.js** (frontend), **PostgreSQL** (database).

Dokumen ini adalah PRD (Product Requirements Document) — disepakati dulu sebelum masuk
ke desain teknis (skema DB, struktur repo, kontrak API, dsb) di tahap berikutnya.

## Problem & Goal

Content creator (streamer, musisi, YouTuber, artist) butuh cara mudah menerima dukungan
finansial langsung dari penggemar, dengan:
- Halaman donasi publik yang bisa dibagikan (link/bio)
- Metode pembayaran lokal yang familiar (QRIS, e-wallet, transfer bank)
- Notifikasi donasi real-time yang bisa ditampilkan saat live streaming
- Cara mencairkan dana yang terkumpul

Target utama adalah **streamer**: setelah daftar, creator otomatis dapat dashboard untuk
kelola halaman & donasi, DAN alert real-time di overlay OBS adalah kebutuhan inti (bukan
opsional) karena itulah yang dipakai saat live streaming.

Goal MVP: creator bisa daftar → otomatis dapat dashboard, punya halaman donasi publik,
menerima pembayaran nyata, melihat riwayat donasi di dashboard, dan menampilkan alert
donasi real-time di overlay OBS saat live.

## Target Users

1. **Creator (penerima donasi)** — streamer/musisi/YouTuber yang mendaftar, mengatur
   halaman & profil, memantau donasi masuk, mencairkan saldo.
2. **Supporter (pendonasi)** — pengunjung anonim/tidak perlu akun, mengisi form donasi
   di halaman publik creator dan membayar.
3. (Opsional, non-MVP) **Admin platform** — memantau transaksi, approve payout, handle
   dispute.

## Core User Flows

### Flow A — Supporter berdonasi
1. Supporter membuka `tip.ly/{username}` (halaman publik creator).
2. Mengisi nama (opsional/bisa anonim), nominal, pesan opsional.
3. Memilih metode bayar (QRIS / e-wallet / VA bank) → redirect/embed ke payment gateway.
4. Setelah bayar sukses, gateway mengirim webhook ke backend → status donasi jadi "paid".
5. Supporter melihat halaman konfirmasi terima kasih.
6. (Jika fitur alert aktif) Creator yang sedang live melihat alert muncul di overlay.

### Flow B — Creator onboarding & kelola halaman
1. Creator daftar (email/password atau OAuth) → verifikasi email.
2. Melengkapi profil: username unik (jadi URL), display name, foto, bio, nominal minimum,
   metode pencairan (rekening bank/e-wallet).
3. Halaman publik otomatis aktif di `tip.ly/{username}`.

### Flow C — Creator memantau & mencairkan dana
1. Creator login → dashboard menampilkan saldo, daftar donasi masuk (nama, nominal, pesan,
   waktu), grafik ringkas.
2. Creator mengajukan penarikan dana ke rekening/e-wallet terdaftar.
3. Status penarikan: pending → diproses → selesai (manual atau via payout API gateway).

### Flow D — (Opsional) Alert overlay untuk live streaming
1. Creator generate URL overlay unik (mis. `tip.ly/overlay/{token}`) untuk ditambahkan
   sebagai Browser Source di OBS.
2. Saat donasi baru masuk & berstatus paid, backend push event (WebSocket/SSE) ke overlay
   tsb → overlay menampilkan animasi + suara notifikasi.

## MVP Feature Scope

**In scope (MVP):**
- Registrasi & login creator (auth dasar) — begitu daftar, otomatis mendapat dashboard
- Halaman profil publik per-creator dengan form donasi
- Integrasi payment gateway (QRIS, e-wallet, VA bank) — proses pembayaran nyata + webhook
- Riwayat & status transaksi donasi
- Dashboard creator: saldo, daftar donasi, pengaturan profil
- **Alert overlay real-time untuk OBS** (Flow D) — URL overlay unik per-creator, push
  event via WebSocket/SSE saat donasi baru masuk, ditampilkan sebagai Browser Source
  saat live streaming. Ini kebutuhan inti karena target utama adalah streamer.
- Pengajuan penarikan dana (withdrawal request), meski proses payout awal boleh manual/semi-manual

**Out of scope untuk MVP (fase berikutnya):**
- Custom goal/target donasi (progress bar)
- Leaderboard top donatur
- Merchandise/produk digital tambahan (seperti fitur "Saweria Store")
- Payout otomatis penuh tanpa review manual
- Aplikasi mobile

## Non-Functional Requirements

- **Keamanan pembayaran**: tidak menyimpan data kartu/rekening sensitif secara langsung;
  gunakan payment gateway pihak ketiga (PCI compliance ditangani mereka). Verifikasi
  signature webhook untuk mencegah pemalsuan notifikasi pembayaran.
- **Reliabilitas transaksi**: status donasi harus konsisten (idempotent webhook handling,
  tidak boleh double-count saat retry).
- **Ketersediaan halaman publik**: halaman donasi harus tetap bisa diakses & load cepat
  meski trafik donasi sedang tinggi (misal saat live streaming ramai).
- **Auditability**: setiap transaksi & penarikan dana harus tercatat dengan jejak yang
  bisa ditelusuri (untuk rekonsiliasi keuangan).

## Success Metrics (indikatif, untuk MVP)

- Creator bisa menyelesaikan onboarding sampai halaman publik aktif dalam < 5 menit.
- Supporter bisa menyelesaikan satu donasi (isi form sampai pembayaran sukses) tanpa error.
- Webhook pembayaran diproses dengan sukses & status ter-update di dashboard secara akurat.

## Keputusan yang Sudah Dikonfirmasi

1. **Payment gateway: Midtrans** (akun sudah tersedia) — dipakai untuk QRIS, e-wallet
   (GoPay/ShopeePay/dll), dan VA bank via Snap/Core API Midtrans, termasuk verifikasi
   signature webhook notifikasi pembayaran.
2. **Alert overlay OBS termasuk MVP** (Flow D) — target utama platform adalah streamer.
3. **Login: email/password + Google OAuth** — Google OAuth dimasukkan karena mudah
   diimplementasikan di Next.js (via Auth.js/NextAuth), tidak menambah kompleksitas
   berarti di sisi backend Go (tetap terbitkan JWT/session yang sama setelah OAuth sukses).
4. **Pencairan dana (withdrawal): manual untuk sementara** — creator mengajukan request,
   admin/pemilik platform yang memproses transfer secara manual. Otomatisasi via Payout
   API (Iris Midtrans) jadi kandidat fase berikutnya, bukan MVP.
5. **Deployment**: di-skip/diabaikan untuk PRD ini, dibahas belakangan saat dibutuhkan.

---
*Setelah PRD ini disepakati, langkah berikutnya adalah membuat rencana teknis: struktur
repo (backend Go + frontend Next.js), skema database Postgres, kontrak API, dan alur
integrasi payment gateway.*
