/* Checkout: validasi, ringkasan, dan pesan WhatsApp */
(function () {
  "use strict";
  const RF = window.RF, form = document.getElementById("checkout");
  if (!form) return;
  const $ = (s) => document.querySelector(s);
  const DRAFT = "riseflorist_draft";

  function items() {
    const list = RF.cart.items(), box = $("#order-lines");
    $("#co-empty").hidden = !!list.length; $("#co-main").hidden = !list.length;
    box.innerHTML = list.map((i) => {
      const n = RF.cart.info(i), u = RF.cart.unit(i);
      return '<li class="line">' + RF.thumb(n.image, n.name) + '<div class="line__main"><h3>' + RF.esc(n.name) + " × " + i.qty + "</h3><ul>" + RF.cart.describe(i).map((d) => "<li>" + RF.esc(d) + "</li>").join("") + '</ul><p class="line__price">' + (u.price != null ? RF.money(u.price * i.qty) + (u.pending ? " <small>+ konfirmasi</small>" : "") : "<small>" + RF.ASK + "</small>") + "</p></div></li>";
    }).join("");
    $("#order-total").textContent = RF.cart.totalText();
    $("#review").hidden = true;
  }
  document.addEventListener("cart:change", items);

  const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
  form.elements.date.min = today();

  const areaSel = form.elements.area;
  const FREE = SITE_CONFIG.freeDeliveryAreas;
  areaSel.innerHTML = '<option value="">Pilih area…</option>' + FREE.map((a) => '<option value="' + RF.esc(a) + '">' + RF.esc(a) + " — Gratis ongkir</option>").join("") + '<option value="Lainnya">Area lain — ongkir dikonfirmasi</option>';
  const isFree = () => FREE.includes(areaSel.value);
  function ongkir() {
    const delivery = form.elements.method.value === "Delivery";
    $("#ship-fee").textContent = !delivery ? "Ambil sendiri" : isFree() ? "Gratis" : areaSel.value ? "Dikonfirmasi via WhatsApp" : "Pilih area";
    $("#ship-fee").classList.toggle("free", delivery && isFree());
  }

  function method() {
    const delivery = form.elements.method.value === "Delivery";
    document.getElementById("delivery-fields").hidden = !delivery;
    ["address", "district", "area"].forEach((n) => (form.elements[n].required = delivery));
    document.getElementById("date-label").textContent = delivery ? "Tanggal pengiriman" : "Tanggal pengambilan";
    document.getElementById("time-label").textContent = delivery ? "Jam pengiriman" : "Jam pengambilan";
    ongkir();
  }

  /* Draf disimpan hanya selama tab terbuka */
  try {
    const d = JSON.parse(sessionStorage.getItem(DRAFT) || "{}");
    Object.keys(d).forEach((k) => { if (form.elements[k]) form.elements[k].value = d[k]; });
  } catch (e) { /* abaikan */ }
  method();

  const data = () => Object.fromEntries(new FormData(form));
  form.addEventListener("input", (e) => {
    try { sessionStorage.setItem(DRAFT, JSON.stringify(data())); } catch (x) { /* abaikan */ }
    if (e.target.getAttribute("aria-invalid")) check(e.target);
    $("#review").hidden = true;
  });
  form.addEventListener("change", method);
  document.getElementById("same").addEventListener("click", () => {
    form.elements.rname.value = form.elements.name.value; form.elements.rphone.value = form.elements.phone.value;
    form.dispatchEvent(new Event("input"));
    [form.elements.rname, form.elements.rphone].forEach(check);
  });

  function message(el) {
    const v = el.value.trim();
    if (el.required && !v) return "Wajib diisi.";
    if (v && (el.name === "phone" || el.name === "rphone") && !/^(\+?62|0)8\d{7,12}$/.test(v.replace(/[\s-]/g, ""))) return "Gunakan nomor HP Indonesia, contoh 08xxxxxxxxxx.";
    if (v && el.type === "email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) return "Format email belum benar.";
    if (v && el.name === "date" && v < today()) return "Pilih tanggal hari ini atau setelahnya.";
    return "";
  }
  function check(el) {
    const field = el.closest(".field"); if (!field) return true;
    const err = message(el);
    let s = field.querySelector(".err");
    if (!s) { s = document.createElement("span"); s.className = "err"; s.id = "err-" + el.name; field.appendChild(s); }
    s.textContent = err;
    if (err) { el.setAttribute("aria-invalid", "true"); el.setAttribute("aria-describedby", s.id); } else { el.removeAttribute("aria-invalid"); el.removeAttribute("aria-describedby"); }
    return !err;
  }
  form.addEventListener("focusout", (e) => { if (e.target.matches("input,textarea,select") && e.target.value) check(e.target); });

  function compose() {
    const d = data(), delivery = d.method === "Delivery";
    const v = (x) => (x && x.trim()) || "-";
    const lines = RF.cart.items().map((i, k) => {
      const u = RF.cart.unit(i), detail = RF.cart.describe(i);
      return (k + 1) + ". " + RF.cart.info(i).name + "\n   Variasi: " + (detail.join("; ") || "-") + "\n   Qty: " + i.qty + "\n   Harga: " + (u.price != null ? RF.money(u.price * i.qty) + (u.pending ? " (+ biaya tambahan dikonfirmasi)" : "") : RF.ASK);
    }).join("\n");
    const date = d.date ? new Date(d.date + "T00:00:00").toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "-";
    return [
      "Halo Rise Florist, saya ingin melakukan pemesanan.", "", "DETAIL PEMESANAN", "",
      "Nama Pemesan: " + v(d.name), "Nomor WhatsApp: " + v(d.phone), d.email ? "Email: " + d.email : null, "",
      "DAFTAR PRODUK:", lines, "", "TOTAL: " + RF.cart.totalText() + (delivery && !FREE.includes(d.area) ? " (belum termasuk ongkos kirim)" : ""),
      delivery ? "ONGKOS KIRIM: " + (FREE.includes(d.area) ? "GRATIS (area " + d.area + ")" : "Mohon dikonfirmasi") : null, "",
      "INFORMASI PENGIRIMAN", "",
      "Nama Penerima: " + v(d.rname), "Nomor Penerima: " + v(d.rphone), "Tanggal: " + date, "Jam: " + v(d.time),
      "Alamat: " + (delivery ? v(d.address) + ", " + v(d.district) : "Ambil sendiri"), delivery ? "Area: " + (d.area === "Lainnya" ? "Di luar area gratis ongkir" : d.area) : null,
      "Metode: " + (delivery ? "Delivery" : "Self Pickup"), "",
      "KEPERLUAN: " + v(d.purpose), "", "PESAN KARTU:", v(d.card), "", "CATATAN:", v(d.notes), "",
      "Mohon informasi ketersediaan produk dan konfirmasi pesanan. Terima kasih."
    ].filter((x) => x !== null).join("\n");
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!RF.cart.items().length) return;
    const bad = [...form.querySelectorAll("input:not([type=radio]),textarea,select")].filter((el) => !el.closest("[hidden]") && !check(el));
    if (bad.length) { bad[0].focus(); bad[0].scrollIntoView({ block: "center", behavior: "smooth" }); RF.toast("Lengkapi " + bad.length + " isian yang ditandai"); return; }
    const text = compose();
    $("#preview").textContent = text;
    $("#send").href = RF.waLink(text);
    $("#wa-warning").hidden = RF.filled(SITE_CONFIG.whatsapp);
    $("#review").hidden = false;
    $("#review").scrollIntoView({ behavior: "smooth" });
    $("#review h2").focus({ preventScroll: true });
  });
  $("#copy").addEventListener("click", () => {
    const t = $("#preview").textContent;
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => RF.toast("Pesan disalin")).catch(() => {
      const r = document.createRange(); r.selectNodeContents($("#preview")); getSelection().removeAllRanges(); getSelection().addRange(r); RF.toast("Teks dipilih, silakan salin");
    });
  });
  items();
})();
