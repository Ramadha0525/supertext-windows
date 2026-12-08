# Supertext Desktop

Aplikasi desktop Windows untuk membuka [app.getsupertext.com](https://app.getsupertext.com/) dengan frame dan kontrol navigasi khusus.

## Jalankan paket portable

1. Ekstrak `release/Supertext-Windows-x64.zip`.
2. Buka `Supertext-Portable/Supertext.exe`.

Perlu koneksi internet. Sesi login dan data situs disimpan di profil Electron lokal pada komputer ini.

## Jalankan dari source

Persyaratan: Windows 10 atau lebih baru, Node.js 20.19+ atau 22.12+, dan npm.

```powershell
npm install
npm start
```

## Lanjutkan di GitHub Codespaces

Buat Codespace dari repository ini. Dev container akan memasang Node.js 22 dan menjalankan `npm install` secara otomatis. Codespaces dapat digunakan untuk mengedit dan menguji source, tetapi aplikasi desktop Windows perlu dijalankan di komputer Windows.

## Buat installer Windows

```powershell
npm run dist
```

Installer NSIS dibuat di folder `release`. Build ini tidak ditandatangani dengan sertifikat code-signing, sehingga Windows dapat menampilkan peringatan SmartScreen.
