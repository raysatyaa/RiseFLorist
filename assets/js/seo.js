/* Data terstruktur & meta dinamis. Hanya memakai data yang benar-benar terisi. */
(function () {
  "use strict";
  const RF = (window.RF = window.RF || {});
  RF.filled = (v) => !!v && !/YOUR|XXXX/i.test(v);
  RF.root = document.documentElement.dataset.root || "";
  const base = () => (RF.filled(SITE_CONFIG.domain) ? SITE_CONFIG.domain.replace(/\/$/, "") : location.origin + location.pathname.replace(/(articles\/)?[^/]*$/, "").replace(/\/$/, ""));

  RF.ld = function (id, data) {
    let s = document.getElementById(id);
    if (!s) { s = document.createElement("script"); s.type = "application/ld+json"; s.id = id; document.head.appendChild(s); }
    s.textContent = JSON.stringify(data);
  };

  const florist = { "@context": "https://schema.org", "@type": "Florist", name: "Rise Florist", slogan: SITE_CONFIG.tagline, url: base() + "/", image: base() + "/assets/images/hero/og-image.jpg" };
  if (RF.filled(SITE_CONFIG.whatsapp)) florist.telephone = "+" + SITE_CONFIG.whatsapp;
  if (RF.filled(SITE_CONFIG.instagram)) florist.sameAs = [SITE_CONFIG.instagram];
  if (RF.filled(SITE_CONFIG.address)) {
    florist.address = { "@type": "PostalAddress", streetAddress: SITE_CONFIG.address, addressCountry: "ID" };
    if (RF.filled(SITE_CONFIG.city)) florist.address.addressLocality = SITE_CONFIG.city;
    if (RF.filled(SITE_CONFIG.province)) florist.address.addressRegion = SITE_CONFIG.province;
    RF.ld("ld-florist", florist);
  }

  /* Tambahkan nama kota ke judul bila sudah diisi di config.js */
  if (RF.filled(SITE_CONFIG.city) && !document.title.includes(SITE_CONFIG.city)) document.title += " | Florist " + SITE_CONFIG.city;

  RF.productSEO = function (p) {
    const url = base() + "/product.html?id=" + p.id, title = p.name + (p.price ? " — " + RF.money(p.price) : "") + " | Rise Florist";
    const desc = p.description.slice(0, 155);
    document.title = title;
    const set = (sel, attr, val) => { const el = document.querySelector(sel); if (el) el.setAttribute(attr, val); };
    set('meta[name="description"]', "content", desc);
    set('link[rel="canonical"]', "href", url);
    set('meta[property="og:title"]', "content", title);
    set('meta[property="og:description"]', "content", desc);
    set('meta[property="og:url"]', "content", url);
    set('meta[name="twitter:title"]', "content", title);
    set('meta[name="twitter:description"]', "content", desc);
    if (p.images[0]) { set('meta[property="og:image"]', "content", base() + "/assets/images/" + p.images[0] + ".webp"); set('meta[name="twitter:image"]', "content", base() + "/assets/images/" + p.images[0] + ".webp"); }
    const data = { "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.description, sku: p.id, brand: { "@type": "Brand", name: "Rise Florist" } };
    if (p.images.length) data.image = p.images.map((i) => base() + "/assets/images/" + i + ".webp");
    if (p.price) data.offers = { "@type": "Offer", price: p.salePrice || p.price, priceCurrency: "IDR", availability: "https://schema.org/PreOrder", url: url };
    if (p.price && p.images.length) RF.ld("ld-product", data);
    RF.ld("ld-crumb", { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [["Home", "/"], ["Shop", "/shop.html"], [p.name, "/product.html?id=" + p.id]].map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c[0], item: base() + c[1] })) });
  };
})();
