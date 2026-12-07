/* Custom Bouquet Builder dengan pratinjau ilustrasi langsung */
(function () {
  "use strict";
  const RF = window.RF, root = document.getElementById("builder");
  if (!root) return;
  const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];
  const esc = RF.esc, form = $("form");
  const editKey = new URLSearchParams(location.search).get("edit");
  const editing = RF.cart.items().find((i) => i.key === editKey && i.kind === "custom");
  const state = { flower: "Rose", color: "Red", size: "Medium", wrapping: "Korean Wrapping", card: true, message: "" };
  let customColor = "", step = 0;
  try { Object.assign(state, JSON.parse(sessionStorage.getItem("riseflorist_builder") || "{}")); } catch (e) { /* abaikan */ }
  if (editing) Object.assign(state, editing.custom);
  if (state.color.startsWith("Custom Color")) { customColor = state.color.split("— ")[1] || ""; state.color = "Custom Color"; }

  const chip = (name, value, swatch) => '<label class="choice"><input type="radio" name="' + name + '" value="' + esc(value) + '"' + (state[name] === value ? " checked" : "") + "><span>" + (swatch ? '<i style="background:' + swatch + '"></i>' : "") + esc(value) + "</span></label>";
  $("#c-flower").innerHTML = BUILDER.flowers.map((f) => chip("flower", f)).join("");
  $("#c-color").innerHTML = BUILDER.colors.map((c) => chip("color", c[0], c[1])).join("");
  $("#c-size").innerHTML = BUILDER.sizes.map((s) => chip("size", s[0])).join("");
  $("#c-wrapping").innerHTML = BUILDER.wrappings.map((w) => chip("wrapping", w[0], w[1])).join("");
  form.elements.card.checked = state.card; form.elements.message.value = state.message; form.elements.customColor.value = customColor;

  /* ----- Ilustrasi ----- */
  const ring = (n, fn) => Array.from({ length: n }, (_, i) => fn((360 / n) * i, i)).join("");
  const petal = (rx, ry, off, fill, a) => '<ellipse cx="0" cy="' + -off + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '" stroke="rgba(53,11,25,.22)" stroke-width=".8" transform="rotate(' + a + ')"/>';
  const SHAPES = {
    "Rose": (c) => '<circle r="21" fill="' + c + '" stroke="rgba(53,11,25,.25)"/>' + ring(5, (a) => petal(11, 8, 12, c, a)) + '<path d="M-9 1c0-11 17-13 18-2 1 9-12 12-14 4-1-6 8-9 9-3 .500 3-3 4-4 2" fill="none" stroke="rgba(53,11,25,.45)" stroke-width="1.500" stroke-linecap="round"/>',
    "Tulip": (c) => '<path d="M-16-12C-18 12-9 22 0 22S18 12 16-12L8-2 0-20-8-2Z" fill="' + c + '" stroke="rgba(53,11,25,.3)"/><path d="M0-20C-7-8-7 10 0 22" fill="none" stroke="rgba(53,11,25,.25)"/>',
    "Lily": (c) => ring(6, (a) => '<path d="M0 0C-10-8-8-22 0-28 8-22 10-8 0 0Z" fill="' + c + '" stroke="rgba(255,255,255,.75)" stroke-width="1.4" transform="rotate(' + a + ')"/>') + ring(5, (a) => '<path d="M0 0V-11" stroke="#8a6a2c" stroke-width="1" transform="rotate(' + (a + 20) + ')"/><circle cy="-12" r="1.800" fill="#8a3a1c" transform="rotate(' + (a + 20) + ')"/>'),
    "Sunflower": (c) => ring(14, (a) => petal(4.500, 12, 15, c, a)) + '<circle r="11" fill="#4a2a16"/><circle r="7" fill="none" stroke="#8a5a2c" stroke-dasharray="2 2"/>',
    "Baby's Breath": (c) => [[0, 0], [-12, -8], [11, -11], [14, 6], [-13, 9], [1, 15], [0, -17]].map((p) => '<path d="M0 8L' + p[0] + " " + p[1] + '" stroke="#6f8062" stroke-width=".8"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="5" fill="' + c + '" stroke="rgba(53,11,25,.25)"/>').join(""),
    "Carnation": (c) => ring(10, (a) => petal(7, 9, 11, c, a)) + ring(7, (a) => petal(5, 6, 6, c, a + 18)) + '<circle r="4" fill="' + c + '" stroke="rgba(53,11,25,.3)"/>'
  };
  function draw() {
    const color = BUILDER.colors.find((c) => c[0] === state.color)[1];
    const wrap = BUILDER.wrappings.find((w) => w[0] === state.wrapping)[1];
    const n = BUILDER.sizes.find((s) => s[0] === state.size)[1];
    const pastel = ["#e8c3b4", "#cdb8d8", "#f3e0a8", "#c3d5c4"], mix = ["Rose", "Lily", "Carnation", "Tulip", "Baby's Breath"];
    let blooms = [], leaves = "";
    for (let i = 0; i < n; i++) {
      const r = Math.sqrt(i / n) * (34 + n * 3.300), a = i * 2.39996;
      blooms.push({ x: 160 + Math.cos(a) * r, y: 140 + Math.sin(a) * r * 0.74, i: i });
    }
    for (let i = 0; i < 11; i++) { const a = -170 + i * 16; leaves += '<path d="M0 0C-13-22-9-50 0-62 9-50 13-22 0 0Z" fill="#6f8062" transform="translate(160 185) rotate(' + (a + 90) + ") translate(0 " + -(30 + n * 2.200) + ')"/>'; }
    const spread = 70 + n * 3.400, sc = 1.18 - n * 0.012;
    const body = blooms.sort((a, b) => a.y - b.y).map((b) => {
      const type = state.flower === "Mixed Flowers" ? mix[b.i % mix.length] : state.flower;
      const fill = state.color === "Pastel" ? pastel[b.i % pastel.length] : color;
      return '<g transform="translate(' + b.x.toFixed(1) + " " + b.y.toFixed(1) + ") rotate(" + ((b.i * 47) % 50 - 25) + ") scale(" + sc.toFixed(2) + ')"><g class="bloom" style="animation-delay:' + b.i * 22 + 'ms">' + SHAPES[type](fill) + "</g></g>";
    }).join("");
    const L = 160 - spread, R = 160 + spread, top = state.wrapping === "Korean Wrapping" ? 70 : 105;
    $("#art").innerHTML = '<svg viewBox="45 45 230 320" role="img" aria-label="Ilustrasi buket ' + esc(state.flower + " warna " + state.color + " ukuran " + state.size) + '">' +
      '<path d="M' + (L - 8) + " " + top + "L160 330L" + (R + 8) + " " + top + 'Q160 40 ' + (L - 8) + " " + top + 'Z" fill="' + wrap + '" opacity=".72"/>' + leaves + body +
      '<path d="M' + L + " 150Q160 235 " + R + ' 150L180 300L196 358Q160 342 124 358L140 300Z" fill="' + wrap + '" stroke="#c6a36a" stroke-width="1"/>' +
      '<path d="M140 292h40v12h-40zM158 300c-30-22-46 8-4 4l-18 46M162 300c30-22 46 8 4 4l20 46" fill="none" stroke="#c6a36a" stroke-width="3" stroke-linejoin="round"/>' +
      (state.card ? '<g transform="translate(222 112) rotate(12)"><rect width="48" height="34" rx="2" fill="#fffdf9" stroke="#c6a36a"/><path d="M8 11h32M8 18h32M8 25h20" stroke="#701b35" stroke-width="1.200"/></g>' : "") + "</svg>";
  }

  function config() {
    return { flower: state.flower, color: state.color === "Custom Color" && customColor ? "Custom Color — " + customColor : state.color, size: state.size, wrapping: state.wrapping, card: state.card, message: state.message.trim() };
  }
  function summary() {
    const c = config();
    $("#sum").innerHTML = [["Bunga", c.flower], ["Warna", c.color], ["Ukuran", c.size], ["Wrapping", c.wrapping], ["Greeting card", c.card ? "Ya" : "Tidak"], ["Pesan khusus", c.message || "-"]].map((r) => "<div><dt>" + r[0] + "</dt><dd>" + esc(r[1]) + "</dd></div>").join("");
    $("#wa-custom").href = RF.waLink("Halo Rise Florist, saya ingin custom bouquet.\n\nBunga: " + c.flower + "\nWarna: " + c.color + "\nUkuran: " + c.size + "\nWrapping: " + c.wrapping + "\nGreeting card: " + (c.card ? "Ya" : "Tidak") + "\nPesan khusus: " + (c.message || "-") + "\n\nMohon informasi harga dan ketersediaannya.");
    $("#caption").textContent = c.size + " · " + c.flower + " · " + c.color;
  }
  const steps = $$(".step");
  function show(i, focus) {
    step = Math.max(0, Math.min(steps.length - 1, i));
    steps.forEach((s, k) => (s.hidden = k !== step));
    $$("[data-go]").forEach((b, k) => { b.classList.toggle("done", k < step); if (k === step) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
    $("#prev").disabled = step === 0;
    $("#next").hidden = step === steps.length - 1;
    $("#bar").style.width = ((step + 1) / steps.length) * 100 + "%";
    if (focus) { const l = steps[step].querySelector("h2"); l.focus({ preventScroll: true }); }
    summary();
  }
  form.addEventListener("input", () => {
    const d = new FormData(form);
    ["flower", "color", "size", "wrapping"].forEach((k) => (state[k] = d.get(k) || state[k]));
    state.card = d.has("card"); state.message = d.get("message") || ""; customColor = (d.get("customColor") || "").trim();
    $("#custom-color").hidden = state.color !== "Custom Color";
    try { sessionStorage.setItem("riseflorist_builder", JSON.stringify(Object.assign({}, state, { color: config().color }))); } catch (e) { /* abaikan */ }
    draw(); summary();
  });
  form.addEventListener("submit", (e) => e.preventDefault());
  $("#prev").addEventListener("click", () => show(step - 1, true));
  $("#next").addEventListener("click", () => show(step + 1, true));
  $$("[data-go]").forEach((b, k) => b.addEventListener("click", () => show(k, true)));
  $("#add-custom").textContent = editing ? "Simpan Perubahan" : "Add to Order";
  $("#add-custom").addEventListener("click", () => {
    const item = { kind: "custom", id: "custom", qty: editing ? editing.qty : 1, custom: config() };
    RF.cart.add(item, editing ? editKey : null);
    RF.open("cart-drawer");
  });
  $("#custom-color").hidden = state.color !== "Custom Color";
  draw(); show(editing ? steps.length - 1 : 0);
})();
