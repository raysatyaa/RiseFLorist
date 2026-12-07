/* =====================================================================
   RISE FLORIST — DATABASE KATALOG (satu sumber data untuk semua halaman)
   - price: angka rupiah, atau null = "Harga dikonfirmasi via WhatsApp"
   - salePrice: angka harga diskon, atau null
   - images: nama file di assets/images/ tanpa ".webp"
             (sediakan juga versi kecil "-sm.webp"). Angle 1,2,3 = urutan array.
   - bestSeller: ubah ke true HANYA untuk produk yang memang terlaris
   ===================================================================== */
const CATEGORIES = [
  { id: "hand-bouquet", name: "Hand Bouquet", desc: "Buket tangan untuk menyampaikan rasa.", image: "products/pink-1" },
  { id: "wedding", name: "Wedding Flowers", desc: "Rangkaian untuk hari yang hanya sekali.", image: "" },
  { id: "money-bouquet", name: "Money Bouquet", desc: "Hadiah berkesan dalam rangkaian cantik.", image: "" },
  { id: "flower-board", name: "Flower Board", desc: "Papan ucapan untuk suka maupun duka.", image: "" },
  { id: "bloom-box", name: "Bloom Box", desc: "Bunga tertata dalam kotak elegan.", image: "bundles/birthday-box-2" },
  { id: "corporate", name: "Grand Opening", desc: "Ucapan selamat untuk usaha dan instansi.", image: "products/opening-2" },
  { id: "gifts", name: "Gift & Hampers", desc: "Bunga berpadu cokelat, kue, dan hadiah.", image: "products/cokelat-1" },
  { id: "custom", name: "Custom Arrangement", desc: "Rancang sendiri sesuai cerita Anda.", image: "products/biru-3", href: "custom-bouquet.html" }
];

const SIZE_PHOTO = (price) => [
  { name: "Sesuai foto", price: price },
  { name: "Lebih besar (request)", price: null }
];
const COLORS_PHOTO = ["Sesuai foto", "Merah", "Putih", "Pink", "Ungu", "Pastel", "Request lain"];
const AVAIL = "Pre-order — ketersediaan dikonfirmasi via WhatsApp";
const LEAD = "Dikonfirmasi saat pemesanan";

/* ---------- Produk dengan foto ---------- */
const PRODUCTS = [
  { id: "pink-blossom-bouquet", name: "Pink Blossom Bouquet", category: "hand-bouquet", material: "Bunga artificial",
    price: 175000, salePrice: null, label: "Favorit", featured: true, bestSeller: false, popular: 9, created: 5,
    images: ["products/pink-1", "products/pink-2", "products/pink-3"],
    description: "Mawar dan lily artificial bernuansa pink dengan aksen putih krem, dibalut wrapping blush dan pita satin putih. Tidak layu, sehingga bisa disimpan sebagai kenang-kenangan.",
    occasions: ["Birthday", "Anniversary", "Graduation"], sizes: SIZE_PHOTO(175000), colors: COLORS_PHOTO },
  { id: "fresh-lily-prism-bouquet", name: "Fresh Lily Prism Bouquet", category: "hand-bouquet", material: "Bunga asli",
    price: 200000, salePrice: null, label: "Fresh", featured: true, bestSeller: false, popular: 8, created: 6,
    images: ["products/lily-fresh-1", "products/lily-fresh-2"],
    description: "Lily segar dengan kuncup yang menjulang, mawar krem, dan krisan warna-warni dalam wrapping holografik. Ceria untuk ulang tahun maupun ucapan selamat.",
    occasions: ["Birthday", "Graduation", "Congratulations"], sizes: SIZE_PHOTO(200000), colors: COLORS_PHOTO },
  { id: "grand-lily-bouquet", name: "Grand Lily Premium Bouquet", category: "hand-bouquet", material: "Bunga asli",
    price: 350000, salePrice: null, label: "Premium", featured: true, bestSeller: false, popular: 10, created: 7,
    images: ["products/lily-premium-3", "products/lily-premium-2", "products/lily-premium-1"],
    description: "Rangkaian besar berisi lily, mawar pink, dan krisan ungu-putih dengan wrapping berlapis bergaris tepi. Pilihan untuk momen yang ingin dirayakan sepenuh hati.",
    occasions: ["Anniversary", "Birthday", "Wedding"], sizes: SIZE_PHOTO(350000), colors: COLORS_PHOTO },
  { id: "rose-chocolate-bouquet", name: "Red Rose & Chocolate Bouquet", category: "gifts", material: "Bunga asli + cokelat",
    price: 320000, salePrice: null, label: "Romantis", featured: true, bestSeller: false, popular: 9, created: 4,
    images: ["products/cokelat-1", "products/cokelat-2"],
    description: "Mawar merah segar di tengah krisan putih, dilengkapi cokelat batang dan kartu ucapan. Perpaduan manis untuk orang tersayang.",
    occasions: ["Anniversary", "Birthday"], sizes: SIZE_PHOTO(320000), colors: ["Sesuai foto", "Request lain"] },
  { id: "azure-butterfly-giant-bouquet", name: "Azure Butterfly Giant Bouquet", category: "hand-bouquet", material: "Bunga artificial",
    price: 699000, salePrice: null, label: "Statement", featured: true, bestSeller: false, popular: 7, created: 9,
    images: ["products/biru-3", "products/biru-2", "products/biru-1"],
    description: "Buket berukuran besar bernuansa biru: lily, mawar, dan daisy artificial dengan hiasan kupu-kupu serta pita menjuntai. Dibuat untuk kejutan yang tak terlupakan.",
    occasions: ["Birthday", "Anniversary", "Graduation"], sizes: SIZE_PHOTO(699000), colors: ["Sesuai foto", "Request lain"] },
  { id: "grand-opening-bloom-stand", name: "Congratulations Bloom Stand", category: "corporate", material: "Bunga artificial",
    price: 275000, salePrice: null, label: "Grand Opening", featured: true, bestSeller: false, popular: 6, created: 8,
    images: ["products/opening-2", "products/opening-1"],
    description: "Rangkaian ucapan selamat dengan anggrek, lily, dan mawar beserta papan nama yang teksnya disesuaikan. Cocok untuk pembukaan usaha.",
    occasions: ["Grand Opening", "Congratulations"], sizes: SIZE_PHOTO(275000), colors: ["Sesuai foto", "Request lain"] }
];

/* ---------- Made to order (belum ada foto & harga) ----------
   Untuk menampilkannya sebagai kartu bergambar: isi images dan price,
   lalu pindahkan ke array PRODUCTS di atas.                          */
const MTO = {
  "hand-bouquet": ["Rose Bouquet", "Korean Style Bouquet", "Baby's Breath Bouquet", "Sunflower Bouquet", "Lily Bouquet", "Mixed Flower Bouquet", "Premium Rose Bouquet", "Graduation Bouquet", "Birthday Bouquet", "Anniversary Bouquet"],
  "wedding": ["Bridal Bouquet", "Bridesmaid Bouquet", "Wedding Hand Bouquet", "Rustic Wedding Bouquet", "White Rose Bouquet", "Premium Wedding Bouquet", "Corsage", "Wedding Car Decoration", "Flower Decoration", "Wedding Flower Board"],
  "flower-board": ["Papan Happy Wedding", "Papan Congratulations", "Papan Grand Opening", "Papan Happy Birthday", "Papan Duka Cita", "Papan Ucapan Perusahaan", "Custom Flower Board"],
  "bloom-box": ["Rose Bloom Box", "Luxury Flower Box", "Heart Shape Bloom Box", "Premium Gift Box", "Mini Bloom Box"],
  "money-bouquet": ["Simple Money Bouquet", "Luxury Money Bouquet", "Graduation Money Bouquet", "Custom Money Bouquet"],
  "corporate": ["Standing Flower", "Grand Opening Flower Board", "Corporate Flower Arrangement", "Table Flower", "Office Decoration"],
  "gifts": ["Flower and Chocolate", "Flower and Doll", "Flower and Snack", "Premium Gift Hampers", "Custom Gift Box"]
};
const slugify = (s) => s.toLowerCase().replace(/'/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
Object.keys(MTO).forEach((cat) => MTO[cat].forEach((name) => {
  const money = cat === "money-bouquet";
  PRODUCTS.push({
    id: slugify(name), name: name, category: cat, material: "Dibuat sesuai pesanan",
    price: null, salePrice: null, label: "Made to order", featured: false, bestSeller: false, popular: 1, created: 1, images: [],
    description: name + " dibuat berdasarkan permintaan Anda. Sampaikan warna, ukuran, " + (money ? "nominal uang, " : "") + "dan tulisan yang diinginkan; harga serta jadwal pengerjaan dikonfirmasi melalui WhatsApp.",
    occasions: [], sizes: [{ name: "Small", price: null }, { name: "Medium", price: null }, { name: "Large", price: null }, { name: "Premium", price: null }],
    colors: ["Rekomendasi florist", "Merah", "Putih", "Pink", "Ungu", "Kuning", "Pastel", "Request lain"]
  });
}));

/* ---------- Paket bundling ---------- */
const ADDONS = [
  { name: "Greeting Card tambahan", price: null },
  { name: "Cokelat", price: null },
  { name: "Boneka", price: null },
  { name: "Balon", price: null },
  { name: "Snack", price: null },
  { name: "Premium Wrapping", price: null }
];

const BUNDLES = [
  { id: "birthday-box", name: "Birthday Bloom Box & Mini Cake", price: 199000, normalPrice: null, label: "Mulai dari sini",
    images: ["bundles/birthday-box-2", "bundles/birthday-box-1", "bundles/birthday-box-3"], material: "Bunga asli + kue",
    description: "Bunga segar dan mini cake berbentuk hati dalam satu kotak transparan berpita. Ringkas, manis, dan siap diberikan.",
    contents: ["Rangkaian bunga segar", "Mini cake dengan tulisan custom", "Gift box transparan dengan pita"],
    variations: [{ label: "Warna kotak & pita", options: ["Sesuai foto", "Request lain"] }],
    cakeText: true, occasions: ["Birthday", "Anniversary"], popular: 10, created: 10 },
  { id: "birthday-satin-noir", name: "Satin Noir Birthday Set", price: 250000, normalPrice: null, label: "Elegan",
    images: ["bundles/birthday-satin-2", "bundles/birthday-satin-1"], material: "Bunga satin + kue",
    description: "Buket mawar satin hitam bertabur mutiara dipadukan kue ulang tahun dengan pesan tulisan tangan.",
    contents: ["Buket mawar satin", "Birthday cake dengan tulisan custom", "Papan pesan di alas kue"],
    variations: [{ label: "Warna mawar satin", options: ["Hitam (sesuai foto)", "Request lain"] }],
    cakeText: true, occasions: ["Birthday", "Anniversary"], popular: 8, created: 11 },
  { id: "birthday-celebration", name: "Blooming Birthday Celebration", price: 350000, normalPrice: null, label: "Lengkap",
    images: ["bundles/birthday-bloom-2", "bundles/birthday-bloom-1"], material: "Bunga artificial + kue",
    description: "Buket pink penuh warna bersama kue ulang tahun berhias pita. Satu paket untuk perayaan yang meriah.",
    contents: ["Flower bouquet", "Birthday cake dengan tulisan custom"],
    variations: [{ label: "Warna bunga", options: ["Sesuai foto", "Pastel", "Merah", "Request lain"] }],
    cakeText: true, occasions: ["Birthday"], popular: 9, created: 12 }
];

/* Paket yang dirancang bersama pelanggan (harga via WhatsApp) */
const CUSTOM_BUNDLES = [
  { id: "romantic-surprise", name: "Romantic Surprise", contents: ["1 Hand Bouquet", "1 Greeting Card", "1 Premium Wrapping"],
    description: "Kejutan sederhana yang terasa istimewa.", occasions: ["Anniversary"] },
  { id: "graduation-celebration", name: "Graduation Celebration", contents: ["1 Graduation Bouquet", "1 Money Bouquet (opsional)", "1 Custom Greeting Card"],
    description: "Merayakan perjuangan yang akhirnya sampai.", occasions: ["Graduation"] },
  { id: "wedding-special", name: "Wedding Special", contents: ["1 Bridal Bouquet", "2 Bridesmaid Bouquets", "1 Corsage Set"],
    description: "Rangkaian serasi untuk pengantin dan pendamping.", occasions: ["Wedding"] },
  { id: "luxury-celebration", name: "Luxury Celebration", contents: ["1 Premium Bouquet", "1 Luxury Bloom Box", "1 Premium Greeting Card", "Premium Packaging"],
    description: "Pengalaman hadiah paling lengkap dari kami.", occasions: ["Anniversary", "Birthday"] }
];
CUSTOM_BUNDLES.forEach((b) => Object.assign(b, { price: null, normalPrice: null, label: "Rancang bersama", images: [], material: "Sesuai pesanan",
  variations: [{ label: "Tema warna", options: ["Rekomendasi florist", "Merah", "Putih", "Pink", "Pastel", "Request lain"] }], popular: 2, created: 2 }));

/* Normalisasi paket agar bisa diperlakukan seperti produk */
const ALL_BUNDLES = BUNDLES.concat(CUSTOM_BUNDLES).map((b) => Object.assign(b, {
  isBundle: true, category: "gifts", salePrice: null, availability: AVAIL, leadTime: LEAD,
  sizes: [{ name: "Standar paket", price: b.price }], colors: []
}));
PRODUCTS.forEach((p) => { p.availability = p.availability || AVAIL; p.leadTime = p.leadTime || LEAD; });

/* ---------- Custom Bouquet Builder (price: null = konfirmasi WA) ---------- */
const BUILDER = {
  flowers: ["Rose", "Tulip", "Lily", "Sunflower", "Baby's Breath", "Carnation", "Mixed Flowers"],
  colors: [["Red", "#9d1830"], ["White", "#f6f1e7"], ["Pink", "#d98a98"], ["Purple", "#7c5a92"], ["Yellow", "#e2ad2f"], ["Pastel", "#e8c3b4"], ["Custom Color", "#8a9c8b"]],
  sizes: [["Small", 5], ["Medium", 9], ["Large", 14], ["Premium", 21]],
  wrappings: [["Korean Wrapping", "#f3dfda"], ["Classic Wrapping", "#c8a983"], ["Luxury Wrapping", "#4c0f22"], ["Custom Wrapping", "#b9c2bd"]]
};
