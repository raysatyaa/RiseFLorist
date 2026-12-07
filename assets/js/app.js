/* UI utama: ikon, kartu produk, quick view, wishlist, dan render per halaman */
(function () {
  "use strict";
  const RF = window.RF;
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => [...(c || document).querySelectorAll(s)];
  const esc = RF.esc, root = RF.root;

  const P = {
    bag: '<path d="M6 7h12l1 14H5L6 7Z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/>', heart: '<path d="M12 20s-8-4.6-8-10.4A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8 2.600C20 15.400 12 20 12 20Z"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.600 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>', arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.500-3.500"/>', sliders: '<path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    flower: '<circle cx="12" cy="12" r="2.500"/><path d="M12 9.500C9 7 10 3 12 3s3 4 0 6.500ZM14.500 12c2.500-3 6.500-2 6.500 0s-4 3-6.500 0ZM12 14.500c3 2.500 2 6.500 0 6.500s-3-4 0-6.500ZM9.500 12C7 15 3 14 3 12s4-3 6.500 0Z"/>'
  };
  RF.icon = (n) => '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + P[n] + "</svg>";

  RF.thumb = (img, alt, cls) => img
    ? '<img class="' + (cls || "thumb") + '" src="' + root + "assets/images/" + img + '-sm.webp" alt="' + esc(alt) + '" width="480" height="600" loading="lazy">'
    : '<span class="' + (cls || "thumb") + ' noimg" role="img" aria-label="' + esc(alt) + ' (foto menyusul)">' + RF.icon("flower") + "</span>";
  const photo = (img, alt, sizes, eager) => '<img src="' + root + "assets/images/" + img + '.webp" srcset="' + root + "assets/images/" + img + "-sm.webp 480w, " + root + "assets/images/" + img + '.webp 960w" sizes="' + sizes + '" alt="' + esc(alt) + '" width="960" height="1200" ' + (eager ? 'fetchpriority="high"' : 'loading="lazy"') + ' decoding="async">';

  /* Fallback gambar rusak */
  document.addEventListener("error", (e) => {
    const t = e.target;
    if (t.tagName === "IMG" && !t.dataset.fb) { t.dataset.fb = 1; t.removeAttribute("srcset"); t.src = root + "assets/images/placeholder.svg"; }
  }, true);

  /* ---------- Wishlist ---------- */
  const WKEY = "riseflorist_wishlist_v1";
  const wl = () => { const v = RF.store.get(WKEY, []); return Array.isArray(v) ? v.filter((id) => RF.find(id)) : []; };
  function syncWish() {
    const list = wl();
    $$("[data-wish]").forEach((b) => { const on = list.includes(b.dataset.wish); b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", (on ? "Hapus dari" : "Simpan ke") + " wishlist"); });
    $$("[data-wish-count]").forEach((e) => { e.textContent = list.length; e.hidden = !list.length; });
  }

  /* ---------- Toast & dialog ---------- */
  let toastTimer;
  RF.toast = function (msg, action) {
    let t = $(".toast"); if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); }
    ($("dialog[open]") || document.body).appendChild(t);
    t.innerHTML = "<span>" + esc(msg) + "</span>" + (action ? '<button type="button" data-open="cart-drawer">Lihat</button>' : "");
    requestAnimationFrame(() => t.classList.add("show"));
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 2800);
  };
  RF.open = function (id) {
    const d = document.getElementById(id); if (!d || d.open) return;
    $$("dialog[open]").forEach((x) => x.close());
    if (id === "cart-drawer") RF.renderCart();
    d.showModal(); document.documentElement.classList.add("locked");
  };
  RF.close = (id) => { const d = document.getElementById(id); if (d && d.open) d.close(); };
  $$("dialog").forEach((d) => {
    d.addEventListener("close", () => { if (!$("dialog[open]")) document.documentElement.classList.remove("locked"); });
    d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  });

  /* ---------- Harga & kartu ---------- */
  function priceHTML(p) {
    if (p.price == null) return '<span class="ask">' + RF.ASK + "</span>";
    const normal = p.salePrice != null ? p.price : p.normalPrice;
    return (normal ? "<s>" + RF.money(normal) + "</s> " : "") + "<b>" + RF.money(p.salePrice != null ? p.salePrice : p.price) + "</b>";
  }
  const href = (p) => root + "product.html?id=" + p.id;
  const wishBtn = (p) => '<button type="button" class="wish" data-wish="' + p.id + '" aria-pressed="false" aria-label="Simpan ke wishlist">' + RF.icon("heart") + "</button>";

  function card(p) {
    const slides = p.images.map((im, i) => '<a href="' + href(p) + '" ' + (i ? 'tabindex="-1" aria-hidden="true"' : "") + ">" + photo(im, p.name + " — " + p.material + ", sudut " + (i + 1), "(min-width:1100px) 25vw, (min-width:700px) 33vw, 50vw") + "</a>").join("");
    return '<article class="card reveal"><div class="card__media"><div class="swipe" data-swipe>' + slides + "</div>" +
      (p.images.length > 1 ? '<div class="dots" aria-hidden="true">' + p.images.map((_, i) => "<i" + (i ? "" : ' class="on"') + "></i>").join("") + "</div>" : "") +
      '<span class="tag">' + esc(p.bestSeller ? "Best Seller" : p.label) + "</span>" + wishBtn(p) +
      '<button type="button" class="quick" data-quick="' + p.id + '">' + RF.icon("eye") + "<span>Quick view</span></button></div>" +
      '<div class="card__body"><p class="card__meta">' + esc(p.material) + '</p><h3><a href="' + href(p) + '">' + esc(p.name) + '</a></h3><p class="price">' + priceHTML(p) + "</p>" +
      '<div class="card__actions"><a class="btn btn--ghost btn--sm" href="' + href(p) + '">View Detail</a><button type="button" class="btn btn--sm" data-add="' + p.id + '">Add to Order</button></div></div></article>';
  }
  const row = (p) => '<li class="mto"><a href="' + href(p) + '"><span>' + esc(p.name) + "</span><small>" + RF.ASK + "</small></a>" + wishBtn(p) + '<button type="button" class="round" data-add="' + p.id + '" aria-label="Tambah ' + esc(p.name) + ' ke pesanan">' + RF.icon("plus") + "</button></li>";

  /* ---------- Form opsi (quick view, detail, ubah keranjang) ---------- */
  const radios = (name, label, opts, sel) => '<fieldset class="opts"><legend>' + esc(label) + "</legend>" + opts.map((o) => '<label class="chip"><input type="radio" name="' + esc(name) + '" value="' + esc(o) + '"' + (o === sel ? " checked" : "") + "><span>" + esc(o) + "</span></label>").join("") + "</fieldset>";
  function optionsForm(p, item) {
    item = item || {};
    let h = '<form class="options" data-options="' + p.id + '"' + (item.key ? ' data-replace="' + esc(item.key) + '"' : "") + ">";
    if (!p.isBundle) h += radios("size", "Pilihan ukuran", p.sizes.map((s) => s.name), item.size || p.sizes[0].name) + radios("color", "Pilihan warna", p.colors, item.color || p.colors[0]);
    else {
      p.variations.forEach((v) => { h += radios("v:" + v.label, v.label, v.options, (item.variant || {})[v.label] || v.options[0]); });
      h += '<fieldset class="opts"><legend>Tambahkan ke paket</legend>' + ADDONS.map((a) => '<label class="chip"><input type="checkbox" name="addon" value="' + esc(a.name) + '"' + ((item.addons || []).includes(a.name) ? " checked" : "") + "><span>" + esc(a.name) + (a.price != null ? " +" + RF.money(a.price) : "") + "</span></label>").join("") + '<p class="hint">Harga tambahan dikonfirmasi via WhatsApp.</p></fieldset>';
    }
    h += '<label class="field">' + (p.cakeText ? "Tulisan di kue / catatan" : "Catatan untuk florist (opsional)") + '<textarea name="note" rows="2" maxlength="200" placeholder="Contoh: Happy Birthday, Sayang">' + esc(item.note || "") + "</textarea></label>";
    h += '<div class="buy"><div class="stepper"><button type="button" data-step="-1" aria-label="Kurangi jumlah">' + RF.icon("minus") + '</button><input name="qty" inputmode="numeric" aria-label="Jumlah" value="' + (item.qty || 1) + '"><button type="button" data-step="1" aria-label="Tambah jumlah">' + RF.icon("plus") + "</button></div>" +
      '<button type="submit" class="btn">' + (item.key ? "Simpan Perubahan" : p.isBundle ? "Order Package" : "Add to Order") + ' · <span data-live></span></button></div></form>';
    return h;
  }
  function readForm(f) {
    const d = new FormData(f), p = RF.find(f.dataset.options);
    const item = { kind: "item", id: p.id, qty: parseInt(d.get("qty"), 10) || 1, note: (d.get("note") || "").trim() };
    if (!p.isBundle) { item.size = d.get("size"); item.color = d.get("color"); }
    else { item.variant = {}; p.variations.forEach((v) => (item.variant[v.label] = d.get("v:" + v.label))); item.addons = d.getAll("addon"); }
    return item;
  }
  function live(f) {
    const item = readForm(f), u = RF.cart.unit(item), el = $("[data-live]", f);
    el.textContent = u.price != null ? RF.money(u.price * item.qty) + (u.pending ? "+" : "") : "Harga via WA";
  }
  RF.openOptions = function (id, item) {
    const p = RF.find(id), box = $("#sheet [data-sheet-body]"); if (!p || !box) return;
    box.innerHTML = '<div class="quickview">' + gallery(p, "q") + '<div class="quickview__info"><p class="card__meta">' + esc(p.material) + "</p><h2>" + esc(p.name) + '</h2><p class="price price--lg">' + priceHTML(p) + "</p><p>" + esc(p.description) + "</p>" + optionsForm(p, item) + '<a class="link" href="' + href(p) + '">Lihat detail lengkap</a></div></div>';
    RF.open("sheet"); $("#sheet .sheet__scroll").scrollTop = 0; live($("form", box)); bindSwipes(box); syncWish();
  };

  /* ---------- Galeri multi-angle ---------- */
  function gallery(p, kind) {
    if (!p.images.length) return '<div class="gallery"><div class="gallery__empty">' + RF.icon("flower") + "<p>Foto menyusul.<br>Minta contoh hasil via WhatsApp.</p></div></div>";
    const n = p.images.length;
    return '<div class="gallery"><div class="gallery__stage"><div class="swipe" data-swipe>' + p.images.map((im, i) => '<button type="button" data-zoom="' + im + '" aria-label="Perbesar foto ' + (i + 1) + '">' + photo(im, p.name + " sudut " + (i + 1), "(min-width:900px) 45vw, 100vw", i === 0 && kind !== "q") + "</button>").join("") + "</div>" +
      (n > 1 ? '<button type="button" class="nav nav--l" data-slide="-1" aria-label="Foto sebelumnya">' + RF.icon("left") + '</button><button type="button" class="nav nav--r" data-slide="1" aria-label="Foto berikutnya">' + RF.icon("right") + '</button><span class="gallery__count"><b data-index>1</b> / ' + n + " sudut</span>" : "") + "</div>" +
      (n > 1 ? '<div class="thumbs">' + p.images.map((im, i) => '<button type="button" data-thumb="' + i + '"' + (i ? "" : ' class="on"') + ' aria-label="Sudut ' + (i + 1) + '">' + RF.thumb(im, "Sudut " + (i + 1)) + "</button>").join("") + "</div>" : "") + "</div>";
  }
  function bindSwipes(scope) {
    $$("[data-swipe]", scope).forEach((t) => {
      if (t.dataset.bound) return; t.dataset.bound = 1;
      const wrap = t.closest(".card__media, .gallery");
      t.addEventListener("scroll", () => {
        const i = Math.round(t.scrollLeft / (t.clientWidth || 1));
        $$(".dots i", wrap).forEach((d, k) => d.classList.toggle("on", k === i));
        $$("[data-thumb]", wrap).forEach((d, k) => d.classList.toggle("on", k === i));
        const idx = $("[data-index]", wrap); if (idx) idx.textContent = i + 1;
      }, { passive: true });
    });
  }
  const slideTo = (wrap, i) => { const t = $("[data-swipe]", wrap), n = t.children.length; t.scrollTo({ left: ((i + n) % n) * t.clientWidth, behavior: "smooth" }); };

  function flyToCart(from) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !from.animate) return;
    const to = $$("[data-cart-btn]").find((b) => b.offsetParent); if (!to) return;
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), dot = document.createElement("i");
    dot.className = "fly"; dot.style.left = a.left + a.width / 2 + "px"; dot.style.top = a.top + "px"; document.body.appendChild(dot);
    dot.animate([{ transform: "translate(0,0) scale(1)" }, { transform: "translate(" + (b.left - a.left - a.width / 2 + b.width / 2) + "px," + (b.top - a.top + b.height / 2) + "px) scale(.4)" }], { duration: 650, easing: "cubic-bezier(.5,-.2,.4,1)" }).onfinish = () => dot.remove();
  }

  /* ---------- Event global ---------- */
  document.addEventListener("click", (e) => {
    const t = e.target.closest("button, a"); if (!t) return;
    const d = t.dataset;
    if (d.open) { e.preventDefault(); RF.open(d.open); }
    if (t.hasAttribute("data-close")) t.closest("dialog").close();
    if (d.quick) RF.openOptions(d.quick);
    if (d.add) {
      const p = RF.find(d.add);
      if (p.isBundle || !p.images.length) RF.openOptions(p.id);
      else { flyToCart(t); RF.cart.add({ kind: "item", id: p.id, qty: 1, size: p.sizes[0].name, color: p.colors[0], note: "" }); RF.toast(p.name + " ditambahkan", true); }
    }
    if (d.customize) RF.openOptions(d.customize);
    if (d.wish) {
      const list = wl(), at = list.indexOf(d.wish);
      if (at > -1) list.splice(at, 1); else list.push(d.wish);
      RF.store.set(WKEY, list); syncWish(); RF.toast(at > -1 ? "Dihapus dari wishlist" : "Disimpan ke wishlist");
      document.dispatchEvent(new CustomEvent("wish:change"));
    }
    if (d.step) { const f = t.closest("form"), q = f.elements.qty; q.value = Math.min(99, Math.max(1, (parseInt(q.value, 10) || 1) + +d.step)); live(f); }
    if (d.slide) { const w = t.closest(".gallery"), s = $("[data-swipe]", w); slideTo(w, Math.round(s.scrollLeft / s.clientWidth) + +d.slide); }
    if (d.thumb !== undefined) slideTo(t.closest(".gallery"), +d.thumb);
    if (d.zoom) {
      const lb = $("#lightbox"); const img = $("img", lb);
      img.src = root + "assets/images/" + d.zoom + ".webp"; img.alt = ($("img", t) || {}).alt || "Foto rangkaian Rise Florist"; img.classList.remove("zoomed");
      if ($("#sheet[open]")) RF.close("sheet");
      RF.open("lightbox");
    }
    if (t.closest("#lightbox") && t.classList.contains("lb__img")) $("img", t).classList.toggle("zoomed");
    if (d.scroll) { const rail = document.getElementById(d.target); rail.scrollBy({ left: +d.scroll * rail.clientWidth * 0.8, behavior: "smooth" }); }
  });
  document.addEventListener("change", (e) => { const f = e.target.closest("form[data-options]"); if (f) live(f); });
  document.addEventListener("submit", (e) => {
    const f = e.target.closest("form[data-options]"); if (!f) return;
    e.preventDefault();
    const replace = f.dataset.replace;
    RF.cart.add(readForm(f), replace);
    if (f.closest("#sheet")) RF.close("sheet");
    if (replace) RF.open("cart-drawer"); else RF.toast(RF.find(f.dataset.options).name + " ditambahkan", true);
  });

  /* ---------- Data bisnis dari config ---------- */
  function business() {
    const C = SITE_CONFIG, unknown = "Segera diinformasikan";
    const val = { address: C.address, hours: C.hours, city: [C.city, C.province].filter(RF.filled).join(", "), phone: RF.filled(C.whatsapp) ? "+" + C.whatsapp : "", email: C.email };
    $$("[data-biz]").forEach((el) => { el.textContent = RF.filled(val[el.dataset.biz]) ? val[el.dataset.biz] : unknown; });
    $$("[data-wa]").forEach((a) => { a.href = RF.waLink(a.dataset.wa); a.target = "_blank"; a.rel = "noopener"; });
    $$("[data-ig]").forEach((a) => { if (RF.filled(C.instagram)) { a.href = C.instagram; a.target = "_blank"; a.rel = "noopener"; } else { a.href = "#"; a.addEventListener("click", (e) => { e.preventDefault(); RF.toast("Akun Instagram belum diatur"); }); } });
    $$("[data-maps]").forEach((a) => { if (C.mapsUrl) { a.href = C.mapsUrl; a.hidden = false; } });
  }
  RF.waLink = (text) => "https://wa.me/" + (RF.filled(SITE_CONFIG.whatsapp) ? SITE_CONFIG.whatsapp.replace(/\D/g, "") : "") + "?text=" + encodeURIComponent(text || "Halo Rise Florist, saya ingin bertanya.");

  /* ---------- Halaman ---------- */
  const shopItems = () => PRODUCTS.concat(ALL_BUNDLES);
  const pages = {
    home() {
      const best = PRODUCTS.filter((p) => p.bestSeller);
      if (best.length) $("[data-best-title]").textContent = "Best Sellers";
      $("#best-rail").innerHTML = (best.length ? best : PRODUCTS.filter((p) => p.featured)).map(card).join("");
      $("#collections").innerHTML = CATEGORIES.map((c) => '<a class="coll reveal' + (c.image ? "" : " coll--text") + '" href="' + (c.href || (c.id === "wedding" ? "wedding.html" : "shop.html?cat=" + c.id)) + '">' + (c.image ? photo(c.image, "Koleksi " + c.name + " Rise Florist", "(min-width:900px) 25vw, 50vw") : "") + "<div><h3>" + esc(c.name) + "</h3><p>" + esc(c.desc) + "</p><span>Explore " + RF.icon("arrow") + "</span></div></a>").join("");
      const moods = ["Birthday", "Anniversary", "Graduation", "Grand Opening", "Wedding"];
      const pick = (m) => {
        const list = shopItems().filter((p) => p.images.length && (p.occasions || []).includes(m)).sort((a, b) => b.popular - a.popular);
        $("#mood-rail").innerHTML = list.map((p) => '<a class="mini" href="' + href(p) + '">' + RF.thumb(p.images[0], p.name) + "<span>" + esc(p.name) + '</span><span class="price">' + priceHTML(p) + "</span></a>").join("");
        $("#mood-rail").scrollLeft = 0;
        $$("[data-mood]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.mood === m));
      };
      $("#moods").innerHTML = moods.map((m) => '<button type="button" class="pill" data-mood="' + m + '">' + m + "</button>").join("");
      $("#moods").addEventListener("click", (e) => { const b = e.target.closest("[data-mood]"); if (b) pick(b.dataset.mood); });
      pick("Birthday");
      const box = $("#testimonials");
      if (TESTIMONIALS.length) box.innerHTML = TESTIMONIALS.map((t) => '<blockquote class="quote"><p>“' + esc(t.text) + '”</p><footer>' + esc(t.name) + (t.occasion ? " · " + esc(t.occasion) : "") + "</footer></blockquote>").join("");
    },
    shop() {
      const q = new URLSearchParams(location.search);
      const state = { q: q.get("q") || "", cat: q.get("cat") || "all", sort: q.get("sort") || "popular", min: q.get("min") || "", max: q.get("max") || "", wish: q.get("wishlist") === "1" };
      const form = $("#filters"), search = $("#search");
      $("#cats").innerHTML = [{ id: "all", name: "Semua" }].concat(CATEGORIES.filter((c) => c.id !== "custom"), [{ id: "bundle", name: "Bundling" }]).map((c) => '<button type="button" class="pill" data-cat="' + c.id + '">' + esc(c.name) + "</button>").join("");
      const sync = () => { search.value = state.q; form.elements.sort.value = state.sort; if (!form.elements.sort.value) form.elements.sort.value = state.sort = "popular"; form.elements.min.value = state.min; form.elements.max.value = state.max; };
      function draw() {
        const term = state.q.trim().toLowerCase(), min = parseInt(state.min, 10), max = parseInt(state.max, 10), saved = wl();
        const eff = (p) => (p.salePrice != null ? p.salePrice : p.price);
        let list = shopItems().filter((p) => {
          const cat = CATEGORIES.find((c) => c.id === p.category);
          if (state.cat === "bundle" && !p.isBundle) return false;
          if (state.cat !== "all" && state.cat !== "bundle" && p.category !== state.cat) return false;
          if (state.wish && !saved.includes(p.id)) return false;
          if (term && !(p.name + " " + p.description + " " + (cat ? cat.name : "") + " " + (p.occasions || []).join(" ")).toLowerCase().includes(term)) return false;
          if (!isNaN(min) && !(eff(p) != null && eff(p) >= min)) return false;
          if (!isNaN(max) && !(eff(p) != null && eff(p) <= max)) return false;
          return true;
        });
        const nul = (p, v) => (eff(p) == null ? v : eff(p));
        const by = { cheap: (a, b) => nul(a, 1e12) - nul(b, 1e12), expensive: (a, b) => nul(b, -1) - nul(a, -1), newest: (a, b) => b.created - a.created, popular: (a, b) => b.popular - a.popular };
        list.sort(by[state.sort]);
        const withPhoto = list.filter((p) => p.images.length), mto = list.filter((p) => !p.images.length);
        $("#grid").innerHTML = withPhoto.map(card).join("");
        $("#mto-wrap").hidden = !mto.length; $("#mto").innerHTML = mto.map(row).join("");
        $("#count").textContent = list.length + " pilihan" + (state.wish ? " di wishlist" : "") + (!isNaN(min) || !isNaN(max) ? " · produk tanpa harga disembunyikan" : "");
        $("#nores").hidden = !!list.length;
        $$("[data-cat]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.cat === state.cat));
        $("#wish-toggle").setAttribute("aria-pressed", state.wish);
        const n = new URLSearchParams();
        if (state.q) n.set("q", state.q); if (state.cat !== "all") n.set("cat", state.cat); if (state.sort !== "popular") n.set("sort", state.sort);
        if (state.min) n.set("min", state.min); if (state.max) n.set("max", state.max); if (state.wish) n.set("wishlist", "1");
        try { history.replaceState(null, "", location.pathname + (n.toString() ? "?" + n : "")); } catch (e) { /* file:// */ }
        bindSwipes($("#grid")); syncWish(); reveal();
      }
      let timer;
      search.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(() => { state.q = search.value; draw(); }, 180); });
      $("#cats").addEventListener("click", (e) => { const b = e.target.closest("[data-cat]"); if (b) { state.cat = b.dataset.cat; draw(); } });
      form.addEventListener("input", () => { state.sort = form.elements.sort.value; state.min = form.elements.min.value; state.max = form.elements.max.value; draw(); });
      form.addEventListener("submit", (e) => e.preventDefault());
      $("#filter-toggle").addEventListener("click", (e) => { const open = form.classList.toggle("open"); e.currentTarget.setAttribute("aria-expanded", open); });
      $$("[data-range]").forEach((b) => b.addEventListener("click", () => { const r = b.dataset.range.split("-"); state.min = r[0]; state.max = r[1]; sync(); draw(); }));
      $("#wish-toggle").addEventListener("click", () => { state.wish = !state.wish; draw(); });
      $$("[data-reset]").forEach((b) => b.addEventListener("click", () => { Object.assign(state, { q: "", cat: "all", sort: "popular", min: "", max: "", wish: false }); sync(); draw(); }));
      document.addEventListener("wish:change", () => { if (state.wish) draw(); });
      sync(); draw();
      if (location.hash === "#search") search.focus();
    },
    product() {
      const p = RF.find(new URLSearchParams(location.search).get("id")), box = $("#pdp");
      if (!p) {
        box.innerHTML = '<div class="empty"><h1>Produk tidak ditemukan</h1><p>Rangkaian ini mungkin sudah tidak tersedia.</p><a class="btn" href="shop.html">Kembali ke Shop</a></div>';
        const m = $('meta[name="robots"]'); if (m) m.content = "noindex";
        return;
      }
      const cat = CATEGORIES.find((c) => c.id === p.category);
      $("#crumb-current").textContent = p.name;
      box.innerHTML = '<div class="pdp">' + gallery(p) + '<div class="pdp__info"><p class="card__meta">' + esc(cat.name) + " · " + esc(p.material) + "</p><h1>" + esc(p.name) + '</h1><p class="price price--lg">' + priceHTML(p) + "</p><p>" + esc(p.description) + "</p>" +
        (p.contents ? '<h2 class="h-sm">Isi paket</h2><ul class="ticks">' + p.contents.map((c) => "<li>" + esc(c) + "</li>").join("") + "</ul>" : "") + optionsForm(p) +
        '<dl class="facts"><div><dt>Ketersediaan</dt><dd>' + esc(p.availability) + "</dd></div><div><dt>Estimasi pengerjaan</dt><dd>" + esc(p.leadTime) + "</dd></div><div><dt>Kode</dt><dd>" + esc(p.id) + "</dd></div></dl>" +
        '<div class="row"><button type="button" class="btn btn--ghost" data-wish="' + p.id + '">' + RF.icon("heart") + ' Wishlist</button><a class="btn btn--ghost" data-wa="' + esc("Halo Rise Florist, saya ingin bertanya tentang " + p.name + ".") + '">Tanya via WhatsApp</a></div></div></div>';
      const rel = shopItems().filter((x) => x.id !== p.id && x.images.length).sort((a, b) => (b.category === p.category) - (a.category === p.category) || b.popular - a.popular).slice(0, 4);
      $("#related").innerHTML = rel.map(card).join("");
      live($("form[data-options]", box)); RF.productSEO(p);
    },
    bundles() {
      const block = (b) => '<article class="bundle reveal" id="' + b.id + '">' + gallery(b, "q") + '<div class="bundle__info"><span class="tag tag--inline">' + esc(b.label) + "</span><h2>" + esc(b.name) + "</h2><p>" + esc(b.description) + '</p><p class="price price--lg">' + priceHTML(b) + '</p><ul class="ticks">' + b.contents.map((c) => "<li>" + esc(c) + "</li>").join("") + "</ul><p class=\"hint\">Variasi: " + b.variations.map((v) => esc(v.label.toLowerCase() + " (" + v.options.join(", ") + ")")).join("; ") + '</p><div class="row"><button type="button" class="btn btn--ghost" data-customize="' + b.id + '">Customize Package</button><button type="button" class="btn" data-order="' + b.id + '">Order Package</button></div></div></article>';
      $("#bundle-list").innerHTML = BUNDLES.map(block).join("");
      $("#bundle-custom").innerHTML = CUSTOM_BUNDLES.map((b, i) => '<article class="plan reveal" id="' + b.id + '"><span class="plan__no">0' + (i + 1) + "</span><h3>" + esc(b.name) + "</h3><p>" + esc(b.description) + '</p><ul class="ticks">' + b.contents.map((c) => "<li>" + esc(c) + "</li>").join("") + '</ul><p class="ask">' + RF.ASK + '</p><div class="row"><button type="button" class="btn btn--ghost btn--sm" data-customize="' + b.id + '">Customize Package</button><button type="button" class="btn btn--sm" data-order="' + b.id + '">Order Package</button></div></article>').join("");
      document.addEventListener("click", (e) => {
        const b = e.target.closest("[data-order]"); if (!b) return;
        const p = RF.find(b.dataset.order), variant = {};
        p.variations.forEach((v) => (variant[v.label] = v.options[0]));
        RF.cart.add({ kind: "item", id: p.id, qty: 1, variant: variant, addons: [], note: "" });
        RF.open("cart-drawer");
      });
    },
    wedding() {
      $("#wedding-list").innerHTML = PRODUCTS.filter((p) => p.category === "wedding").map(row).join("");
    },
    faq() {
      const s = $("#faq-search");
      s.addEventListener("input", () => {
        const t = s.value.toLowerCase(); let n = 0;
        $$(".faq details").forEach((d) => { const ok = d.textContent.toLowerCase().includes(t); d.hidden = !ok; if (ok) n++; });
        $("#faq-none").hidden = !!n;
      });
    },
    contact() {
      $("#contact-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const d = new FormData(e.target);
        const url = RF.waLink("Halo Rise Florist, saya " + d.get("name") + ".\nKeperluan: " + d.get("topic") + "\n\n" + d.get("message"));
        if (!RF.filled(SITE_CONFIG.whatsapp)) RF.toast("Nomor WhatsApp admin belum diatur");
        const w = window.open(url, "_blank"); if (w) w.opener = null; else location.href = url;
      });
    }
  };

  /* ---------- Reveal on scroll ---------- */
  const io = "IntersectionObserver" in window ? new IntersectionObserver((en) => en.forEach((x) => { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }), { rootMargin: "0px 0px -5% 0px" }) : null;
  function reveal() { $$(".reveal:not(.in)").forEach((el) => (io ? io.observe(el) : el.classList.add("in"))); }

  const page = document.body.dataset.page;
  if (pages[page]) pages[page]();
  business(); bindSwipes(document); syncWish(); RF.renderCart(); reveal();
  const header = $(".header");
  const onScroll = () => header && header.classList.toggle("scrolled", scrollY > 12);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
})();
