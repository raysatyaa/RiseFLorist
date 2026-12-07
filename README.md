# RISE FLORIST — Website Toko Bunga Online

Website statis (HTML, CSS, JavaScript murni). Tanpa backend, siap untuk GitHub Pages.
Untuk melihat cepat di komputer: ekstrak ZIP lalu klik dua kali `index.html`.

## WAJIB diisi sebelum publikasi
Buka `assets/js/config.js` dengan Notepad / VS Code.

| Kunci | Isi |
|---|---|
| `whatsapp` | Nomor admin format `628…` (tanpa +, spasi, atau 0 di depan) |
| `instagram` | Link profil Instagram |
| `address`, `city`, `province` | Alamat toko |
| `hours` | Jam operasional |
| `mapsUrl`, `email` | Opsional |
| `domain` | Alamat website final, tanpa `/` di akhir |
| `freeDeliveryAreas` | Area gratis ongkir (sekarang: Haurgeulis, Cipancuh) |

Selama nomor WhatsApp belum diisi, pesan tidak otomatis terkirim ke toko.

## 1. Mengganti nomor WhatsApp
Ubah satu baris di `config.js`: `whatsapp: "6281234567890",` (contoh). Semua tombol ikut berubah.

## 2. Mengganti harga dan produk
Semua ada di `assets/js/products.js`.
- Ubah harga: `price: 200000` (angka tanpa titik). Ukuran "Sesuai foto" memakai `SIZE_PHOTO(200000)`, samakan angkanya.
- Diskon: `salePrice: 180000`. Paket: `normalPrice`.
- Harga belum pasti: `price: null`.
- Produk baru: salin satu blok `{ ... }` di `PRODUCTS`, beri `id` unik.
- Terlaris: `bestSeller: true` (hanya jika memang benar). Judul beranda otomatis menjadi "Best Sellers".
- Paket bundling: `BUNDLES` dan `CUSTOM_BUNDLES`. Tambahan paket: `ADDONS`.
- Opsi custom bouquet: `BUILDER`. Ulasan asli: `TESTIMONIALS` di `config.js`.
- Produk "Made to order": daftar `MTO`. Jika sudah ada foto dan harga, hapus namanya dari `MTO` dan buat blok baru di `PRODUCTS`.

## 3. Mengganti gambar
Foto ada di `assets/images/products/` dan `bundles/`. Tiap foto punya dua file:
`nama.webp` (960×1200) dan `nama-sm.webp` (480×600), rasio 4:5.
Ubah ke WebP dengan https://squoosh.app, lalu tulis di produk: `images: ["products/nama-1", "products/nama-2"]`
(urutan = sudut foto). Gambar yang hilang otomatis diganti placeholder.
Foto beranda, About, Wedding, dan artikel tertulis di file HTML masing-masing.
Gambar pratinjau saat link dibagikan: `assets/images/hero/og-image.jpg` (1200×630).

## 4. Mengganti informasi bisnis
Data kontak: `config.js`. Teks seperti About, FAQ, dan footer: edit langsung di file HTML
(footer ada di setiap halaman; gunakan "Find in Files" di VS Code).
Gratis ongkir juga tertulis di teks HTML, jadi bila area berubah cari kata `Cipancuh`.

## 5. Struktur folder
```
index, shop, product, bundles, wedding, custom-bouquet, about, contact, faq, checkout, 404 (.html)
articles/            index + 6 artikel
assets/css/          style.css, components.css, responsive.css
assets/js/           config, products, app, cart, checkout, custom-bouquet, seo
assets/images/       foto WebP
assets/icons/        favicon dan ikon aplikasi
sitemap.xml, robots.txt, site.webmanifest, .nojekyll
```

## 6. Deploy ke GitHub Pages (gratis)
1. Buat akun di github.com, lalu **New repository** (mis. `rise-florist`), pilih **Public**.
2. **Add file → Upload files**, seret **isi** folder `rise-florist` (index.html harus di bagian paling atas repo), lalu **Commit**.
3. **Settings → Pages → Source: Deploy from a branch → main / (root) → Save**.
4. Tunggu beberapa menit. Alamatnya: `https://USERNAME.github.io/rise-florist/`
5. Ganti semua `https://YOUR-DOMAIN.com` (di semua HTML, `sitemap.xml`, `robots.txt`, `config.js`)
   dengan alamat tersebut memakai "Replace in Files" di VS Code, lalu unggah ulang.
6. Domain sendiri (opsional): Settings → Pages → Custom domain, aktifkan **Enforce HTTPS**.

## 7. Checklist SEO sebelum publikasi
- [ ] Nomor WhatsApp, alamat, jam, kota, Instagram terisi
- [ ] `YOUR-DOMAIN.com` sudah diganti di semua file
- [ ] Daftarkan di Google Search Console, kirim `sitemap.xml`
- [ ] Buat Google Business Profile (sangat penting untuk pencarian "florist terdekat")
- [ ] Tambahkan nama kota ke `<title>` dan meta description beranda, shop, contact
      (mis. "Toko Bunga …", "Florist …", "Buket Bunga …", "Hand Bouquet …")
- [ ] Produk baru: tambahkan `product.html?id=ID` ke `sitemap.xml`
- [ ] Uji di https://search.google.com/test/rich-results dan PageSpeed Insights
- [ ] robots.txt hanya dibaca Google bila ada di akar domain (pakai custom domain atau repo `USERNAME.github.io`)

## Catatan teknis
- Data terstruktur Florist baru muncul setelah alamat diisi. Rating/ulasan palsu sengaja tidak dibuat.
- Halaman produk dirender dengan JavaScript dari `products.js`.
- CSS/JS sengaja tidak di-minify agar mudah Anda edit; minify opsional.
- Keranjang dan wishlist tersimpan di browser pengunjung (localStorage).
