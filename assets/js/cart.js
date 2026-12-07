/* Keranjang: localStorage, drawer, dan format harga */
(function () {
  "use strict";
  const RF = (window.RF = window.RF || {});
  const KEY = "riseflorist_cart_v1";

  RF.store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* mode privat */ } }
  };
  RF.esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  RF.money = (n) => new Intl.NumberFormat(SITE_CONFIG.currencyLocale, { style: "currency", currency: SITE_CONFIG.currency, maximumFractionDigits: 0 }).format(n).replace(/ /g, "");
  RF.ASK = "Harga dikonfirmasi via WhatsApp";
  RF.find = (id) => PRODUCTS.concat(ALL_BUNDLES).find((p) => p.id === id);

  const valid = (i) => i && i.qty > 0 && (i.kind === "custom" ? i.custom : RF.find(i.id));
  const load = () => { const v = RF.store.get(KEY, []); return Array.isArray(v) ? v.filter(valid) : []; };
  let items = load();

  /* Harga selalu dihitung ulang dari katalog, bukan dari localStorage */
  function unit(item) {
    if (item.kind === "custom") return { price: null, pending: true };
    const p = RF.find(item.id);
    const size = p.sizes.find((s) => s.name === item.size) || p.sizes[0];
    let price = size.price;
    if (price != null && p.salePrice != null && size.price === p.price) price = p.salePrice;
    let pending = price == null;
    (item.addons || []).forEach((n) => {
      const a = ADDONS.find((x) => x.name === n);
      if (a && a.price != null && price != null) price += a.price; else pending = true;
    });
    if (item.color && item.color !== p.colors[0] && /request/i.test(item.color)) pending = true;
    return { price: price, pending: pending };
  }
  function describe(item) {
    if (item.kind === "custom") {
      const c = item.custom;
      return [["Bunga", c.flower], ["Warna", c.color], ["Ukuran", c.size], ["Wrapping", c.wrapping], ["Greeting card", c.card ? "Ya" : "Tidak"], ["Pesan khusus", c.message]]
        .filter((x) => x[1]).map((x) => x[0] + ": " + x[1]);
    }
    const p = RF.find(item.id), out = [];
    if (!p.isBundle && item.size) out.push("Ukuran: " + item.size);
    if (item.color) out.push("Warna: " + item.color);
    Object.keys(item.variant || {}).forEach((k) => out.push(k + ": " + item.variant[k]));
    if (item.addons && item.addons.length) out.push("Tambahan: " + item.addons.join(", "));
    if (item.note) out.push("Tulisan/catatan: " + item.note);
    return out;
  }
  const info = (item) => item.kind === "custom"
    ? { name: "Custom Bouquet — " + item.custom.flower, image: "" }
    : { name: RF.find(item.id).name, image: RF.find(item.id).images[0] || "" };

  const keyOf = (i) => JSON.stringify([i.kind, i.id, i.size, i.color, i.variant, i.addons, i.note, i.custom]);

  const Cart = (RF.cart = {
    items: () => items,
    unit, describe, info,
    count: () => items.reduce((n, i) => n + i.qty, 0),
    totals() {
      let total = 0, pending = false;
      items.forEach((i) => { const u = unit(i); if (u.price != null) total += u.price * i.qty; if (u.pending) pending = true; });
      return { total, pending };
    },
    totalText() {
      const t = Cart.totals();
      if (!t.total && t.pending) return "Dikonfirmasi via WhatsApp";
      return RF.money(t.total) + (t.pending ? " + konfirmasi" : "");
    },
    add(item, replaceKey) {
      item.qty = Math.min(99, Math.max(1, item.qty || 1));
      item.key = keyOf(item);
      if (replaceKey) {
        const at = items.findIndex((i) => i.key === replaceKey);
        if (at > -1) items.splice(at, 1);
        const same = items.find((i) => i.key === item.key);
        if (same) same.qty = Math.min(99, same.qty + item.qty); else items.splice(at < 0 ? items.length : at, 0, item);
      } else {
        const same = items.find((i) => i.key === item.key);
        if (same) same.qty = Math.min(99, same.qty + item.qty); else items.push(item);
      }
      save();
    },
    qty(key, d) { const i = items.find((x) => x.key === key); if (!i) return; i.qty = Math.min(99, Math.max(1, i.qty + d)); save(); },
    remove(key) { items = items.filter((i) => i.key !== key); save(); },
    clear() { items = []; save(); }
  });

  function save() { RF.store.set(KEY, items); render(); document.dispatchEvent(new CustomEvent("cart:change")); }

  function render() {
    document.querySelectorAll("[data-cart-count]").forEach((el) => { el.textContent = Cart.count(); el.hidden = !Cart.count(); });
    const body = document.querySelector("[data-cart-body]"), foot = document.querySelector("[data-cart-foot]");
    if (!body) return;
    const focused = document.activeElement && body.contains(document.activeElement) ? [document.activeElement.dataset.act, document.activeElement.closest("[data-key]").dataset.key] : null;
    if (!items.length) {
      body.innerHTML = '<div class="empty">' + RF.icon("bag") + '<h3>Keranjang masih kosong</h3><p>Pilih rangkaian yang paling mewakili rasa Anda.</p><a class="btn" href="' + RF.root + 'shop.html">Explore Collection</a></div>';
      foot.hidden = true; return;
    }
    body.innerHTML = items.map((i) => {
      const u = unit(i), n = info(i);
      return '<article class="line" data-key="' + RF.esc(i.key) + '">' + RF.thumb(n.image, n.name) +
        '<div class="line__main"><h3>' + RF.esc(n.name) + '</h3><ul>' + describe(i).map((d) => "<li>" + RF.esc(d) + "</li>").join("") + "</ul>" +
        '<p class="line__price">' + (u.price != null ? RF.money(u.price * i.qty) + (u.pending ? " <small>+ konfirmasi</small>" : "") : "<small>" + RF.ASK + "</small>") + "</p>" +
        '<div class="line__tools"><div class="stepper"><button type="button" data-act="dec" aria-label="Kurangi jumlah">' + RF.icon("minus") + "</button><output>" + i.qty + '</output><button type="button" data-act="inc" aria-label="Tambah jumlah">' + RF.icon("plus") + "</button></div>" +
        '<button type="button" class="link" data-act="edit">Ubah</button><button type="button" class="link" data-act="remove">Hapus</button></div></div></article>';
    }).join("");
    foot.hidden = false;
    foot.querySelector("[data-cart-sub]").textContent = Cart.totalText();
    foot.querySelector("[data-cart-total]").textContent = Cart.totalText();
    if (focused) { const row = [...body.querySelectorAll("[data-key]")].find((r) => r.dataset.key === focused[1]); if (row) { const b = row.querySelector('[data-act="' + focused[0] + '"]'); if (b) b.focus(); } }
  }
  RF.renderCart = render;

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-cart-body] [data-act]");
    if (b) {
      const key = b.closest("[data-key]").dataset.key, act = b.dataset.act, item = items.find((i) => i.key === key);
      if (act === "inc") Cart.qty(key, 1);
      if (act === "dec") Cart.qty(key, -1);
      if (act === "remove") Cart.remove(key);
      if (act === "edit" && item) {
        if (item.kind === "custom") location.href = RF.root + "custom-bouquet.html?edit=" + encodeURIComponent(key);
        else { RF.close("cart-drawer"); RF.openOptions(item.id, item); }
      }
    }
    const clear = e.target.closest("[data-cart-clear]");
    if (clear) {
      if (clear.dataset.sure) { Cart.clear(); delete clear.dataset.sure; clear.textContent = "Kosongkan keranjang"; }
      else { clear.dataset.sure = "1"; clear.textContent = "Ketuk lagi untuk mengosongkan"; setTimeout(() => { delete clear.dataset.sure; clear.textContent = "Kosongkan keranjang"; }, 3000); }
    }
  });
  window.addEventListener("storage", (e) => { if (e.key === KEY) { items = load(); render(); document.dispatchEvent(new CustomEvent("cart:change")); } });
})();
