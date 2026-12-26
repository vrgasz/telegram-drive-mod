# Telegram Drive — Modifikasi Pribadi

Modifikasi pribadi dari [caamer20/Telegram-Drive](https://github.com/caamer20/Telegram-Drive),
berlisensi **GPL-3.0** (lihat `LICENSE`). Atribusi dan lisensi asli dipertahankan.
Bukan aplikasi resmi Telegram dan bukan rilis resmi pembuat aslinya.

## Perubahan dari versi asli

1. **Iklan/sponsor hilang total** (sisi tampilan saja)
   - `app/src/services/supporterVisibility.ts` — `shouldShowSponsorContent`,
     `shouldOfferNewSupporterPurchase`, dan `shouldShowSupporterPrompt` selalu
     mengembalikan `false`, sehingga banner Android, banner desktop, gerbang
     iklan setelah login, dan prompt upsell lisensi tidak pernah tampil.
   - `app/src/services/sponsorLinks.ts` — pembuka tautan sponsor dinetralkan
     (selalu `false`, URL iklan dihapus dari kode).
   - Verifikasi pembayaran/lisensi pendukung di server **tidak diubah** dan
     tidak diakali.

2. **Pengelompokan kategori di daftar file mobile**
   - `app/src/services/fileCategories.ts` (baru) — kategorisasi dari mime type
     + ekstensi: Foto, Video, Audio, Dokumen, APK, Lainnya.
   - `app/src/components/mobile/MobileDashboard.tsx` — baris chip filter
     Semua/Foto/Video/Audio/Dokumen/APK/Lainnya dengan jumlah file di atas
     daftar file. Kategori hanya menyaring tampilan daftar yang sudah dimuat;
     file tidak dipindah atau digandakan. File di Pesan Tersimpan tampil di
     tab kategorinya (foto di tab Foto, video di tab Video, dst).
     "Pilih semua" mengikuti kategori yang sedang aktif.

3. **Tombol "Folder baru"** di header daftar file mobile, memakai handler
   buat folder yang sudah ada (folder = channel Telegram privat).

4. **Opsi simpan di mana saat upload**
   - Tombol Upload membuka pilihan tujuan: **Pesan Tersimpan** atau folder
     channel yang ada. Tujuan yang sedang aktif ditandai centang.
   - `app/src/hooks/useFileUpload.ts` — `handleManualUpload(destination?)`:
     `null` = Pesan Tersimpan, angka = folder channel tujuan, tanpa argumen =
     folder yang sedang aktif (perilaku lama, termasuk desktop).
   - Catatan: upload file hasil share dari aplikasi lain (cached shared
     files) masih masuk ke folder yang sedang aktif.

Label UI baru memakai Bahasa Indonesia langsung (belum lewat sistem i18n).

## Verifikasi yang sudah dilakukan

- `npm ci` lalu `npm run build` (TypeScript `tsc` + Vite) di `app/` — **lolos**
  (Node v24.22.1).
- Uji logika kategori (8 kasus: jpg, MP4, audio mime, pdf, apk, zip, image
  mime, docx) — semua benar.
- URL sponsor lama tidak ditemukan lagi di `app/src` maupun bundle `dist`.

## Batasnya (jujur)

- **APK Android belum dihasilkan.** Build Android proyek Tauri ini butuh Rust
  + Android NDK + target Rust Android, yang tidak tersedia di lingkungan
  pembuatan modifikasi ini, dan proyeknya besar (±800 crate). Frontend
  ter-embed di library native APK, jadi APK ori juga tidak bisa di-patch
  tampilannya. Source ini siap build di mesin yang toolchain-nya lengkap.
- Belum dites di HP pengguna; yang terverifikasi hanya build frontend dan
  logika kategori.

## Cara build

Frontend saja:

```bash
cd app
npm ci
npm run build
```

Android (di mesin dengan Rust, Android SDK + NDK, dan JDK):

```bash
# Prasyarat: Node 22.20+/24.12+, Rust stable (rustup), Tauri 2 prerequisites,
# Android SDK/NDK, target Rust Android (aarch64-linux-android untuk HP arm64)
rustup target add aarch64-linux-android
cd app
npm ci
npx tauri android init   # sekali saja, membuat proyek Android lokal
npx tauri android build --apk --target aarch64
```

APK hasil build perlu ditandatangani dengan keystore sendiri sebelum
diinstal; tanda tangan yang berbeda dari versi ori berarti versi ori harus
di-uninstall dulu (data aplikasi terhapus, login ulang). Lihat juga
`Docs/ANDROID_SIDELOAD_RELEASE.md` untuk catatan rilis Android aslinya.

## Build lewat GitHub Actions (sudah berhasil)

Repo: https://github.com/vrgasz/telegram-drive-mod
Workflow `.github/workflows/build-android.yml` membangun APK arm64 di
server GitHub (Node 22, Rust 1.93.1, JDK 17, Android SDK/NDK) dan
mempublikasikannya ke release `android-mod-latest`:
https://github.com/vrgasz/telegram-drive-mod/releases/download/android-mod-latest/TelegramDrive-Mod.apk

Build pertama yang berhasil: run 51951205391 (26 Des 2026), APK 56 MB,
hanya lib/arm64-v8a.

Catatan penting:
- Modul `app/src-tauri/src/jni_cache.rs` ditulis sendiri karena modul
  aslinya tidak dipublikasikan upstream. Proyek Android hasil
  `tauri android init` juga polos, tanpa kustomisasi Kotlin privat
  pembuat aslinya (mis. metode statis MainActivity untuk autentikasi
  perangkat, share-sheet, transfer latar). Fitur yang bergantung pada
  kustomisasi itu bisa gagal di runtime; fungsi inti file/Pesan
  Tersimpan diharapkan jalan, tapi belum dites di HP.
- APK ditandatangani keystore debug yang dibuat baru di runner
  (secret keystore belum diisi), jadi tanda tangannya berbeda dari APK
  ori/versi HP dan dari build berikutnya: uninstall dulu sebelum
  instal. Isi secret ANDROID_KEYSTORE_BASE64 dkk. agar tanda tangan
  stabil antar-build.
