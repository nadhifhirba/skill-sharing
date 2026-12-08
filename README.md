# Skill Sharing

Kelas kreatif di Jakarta, dijual sebagai tiket: satu kelas, satu kursi bernomor, satu
tiket dengan stub yang disobek di pintu.

![Beranda Skill Sharing: tiket kelas dengan kursi bernomor dan barcode](public/readme/hero.png)

## Yang bisa dilakukan

- **Jelajah** semua kelas, cari lewat kata kunci, saring per kategori, urutkan menurut
  tanggal atau harga.
- **Buka kelas** lewat formulir yang disusun seperti blanko tiket: judul, mentor, jadwal,
  jumlah kursi, harga, tag.
- **Pesan kursi** di halaman kelas. Nomor kursi diambil dari urutan pemesanan, tiketnya
  terbit saat itu juga dengan kode dan barcode sendiri.
- **Tiket saya** menyimpan semua tiket yang dipegang, lengkap dengan total nilai tiket.

## Jalankan

```bash
npm install
npm run dev
```

Buka http://localhost:3000. Untuk build produksi: `npm run build && npm start`.

## Status

Prototipe. Data kelas di-seed dari `src/lib/seed.ts`; kelas yang kamu buat dan tiket yang
kamu pesan disimpan di `localStorage`. Pemesanan hanya mengubah state lokal — belum ada
pembayaran, email konfirmasi, atau dasbor penyelenggara.

## Desain

Identitasnya satu benda: tiket kelas yang disobek. Kertas krem, tinta hitam, satu aksen
teal, tipografi didone untuk judul, serif untuk teks, mono untuk data tiket (kode, nomor
kursi, harga). Stub kanan dipisahkan garis perforasi, lengkap dengan nomor kursi dan
barcode yang dihitung dari id kelas, jadi tiket yang sama selalu bergambar sama.

Aturan yang dijaga: tanpa gradien, tanpa bayangan, tanpa kartu bersudut bulat; setiap
tombol punya keadaan hover, focus-visible, aktif, dan nonaktif; satu `h1` per halaman;
nol luapan horizontal pada 390 px.
