const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const D = window.SITE_DATA;
const im = k => k.includes("/") ? k : `img/${k}.webp`, th = p => /^img\/[\w-]+\.webp$/.test(p) ? p.replace("img/", "img/t") : p;
const rub = n => typeof n === "number" ? n.toLocaleString("ru-RU").replace(/\s/g, " ") + " ₽" : n;
const esc = v => String(v ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"})[c]);
/* смета: строка «название — 150000», без суммы строка показывается как есть */
const est = t => String(t || "").split("\n").map(x => x.trim()).filter(Boolean).map(x => { const m = x.match(/^(.*?)\s*[—–=-]\s*([\d\s]+)\s*(?:₽|руб\.?)?$/); return m && m[1] ? [m[1], +m[2].replace(/\s/g, "")] : [x, ""]; });

/* ---------- меню ---------- */
const bg = $(".burger"), mn = $("#mnav");
bg.onclick = () => { mn.hidden = !mn.hidden; bg.setAttribute("aria-expanded", !mn.hidden); };
mn.onclick = e => { if (e.target.closest("a")) { mn.hidden = true; bg.setAttribute("aria-expanded", false); } };

/* ---------- было / стало ---------- */
const BA = D.ba.map(b => [b.a, b.b, b.n, b.s, b.p]);
const ba = $("#ba"), bar = $("#bar");
const setBar = v => ba.style.setProperty("--p", v + "%");
bar.oninput = () => setBar(bar.value);
function baShow(i) {
  const b = BA[i]; $(".before", ba).src = im(b[0]); $(".after", ba).src = im(b[1]); $(".before", ba).alt = "Балкон до работ, " + b[2]; $(".after", ba).alt = "Балкон после работ, " + b[2];
  $("#bacap").innerHTML = `<b>${esc(b[2])}</b>${esc(b[3])}<em>${esc(b[4])}</em>`; $$("#bath button").forEach((x, j) => x.setAttribute("aria-pressed", i === j)); bar.value = 46; setBar(46);
}
$("#bath").innerHTML = BA.map((b, i) => `<button type="button" data-i="${i}" aria-label="${esc(b[2])}"><img src="${esc(th(b[1]))}" alt=""></button>`).join("");
$("#bath").onclick = e => { const b = e.target.closest("button"); if (b) baShow(+b.dataset.i); };
baShow(0);

/* ---------- тепловизор ---------- */
const IR = [[0,[16,8,56]],[.18,[58,16,124]],[.36,[142,24,140]],[.54,[214,52,76]],[.7,[244,110,32]],[.86,[255,178,54]],[1,[255,232,140]]];
const col = t => { t = Math.max(0, Math.min(1, t)); let i = 1; while (i < IR.length - 1 && IR[i][0] < t) i++; const [a, A] = IR[i-1], [b, B] = IR[i], k = (t - a) / (b - a); return `rgb(${A.map((x, j) => Math.round(x + (B[j] - x) * k)).join()})`; };
const S = {g:0, i:0, h:0};
const V = {
 "000":["Как сдал застройщик","Холодный алюминий и голый бетон. Зимой здесь почти как на улице, поэтому на балконе живут коробки и стремянка."],
 "010":["Так делать нельзя","Утеплили, а рамы оставили холодными. Плесень и разрушение отделки придут за два-три года, деньги окажутся выброшены на ветер."],
 "001":["Пол греет улицу","Тёплый пол без тёплого остекления не спасёт: через холодные рамы тепло уходит быстрее, чем набирается."],
 "011":["Так делать нельзя","Даже с тёплым полом холодные рамы испортят отделку: по углам пойдёт плесень. Начинать нужно с остекления."],
 "100":["Правильное начало","Стоит тёплое остекление. Теперь балкон можно утеплять и отделывать, ничего не отсыреет."],
 "101":["Остался один шаг","Остекление держит тепло, но бетон вокруг холодный. Утеплите стены, пол и потолок, и тёплому полу станет легче."],
 "110":["Уже комната","Егор утеплил балкон и пишет: температура выравнивается с комнатной за полчаса, и это не включая тёплый пол."],
 "111":["Комната с тёплым полом","Кабинет, кухня, место для кофе. Три кухни на балконах мы уже сделали, вывели туда все коммуникации."]
};
const stops = (id, a, b) => { $("#" + id).style.fill = col(a * .62 + b * .38 + .03); };
function thermo() {
  const {g, i, h} = S, base = g ? .44 : .17, ins = i ? (g ? .26 : .16) : 0;
  const wall = base + ins;
  stops("gA", .74 + (g && i ? .1 : 0), g ? .7 : .44);
  stops("gC", wall + .14, wall - .06); stops("gB", wall + .12, wall - .1);
  stops("gF", wall + .1 + h * .16, wall - .08 + h * .14); stops("gP", wall - .02, wall - .1 + h * .08); stops("gG", g ? .4 : .04, g ? .48 : .12);
  $("#leak").style.opacity = g ? (i ? .06 : .3) : .95; $("#heat").style.opacity = h; $("#heat").style.stroke = col(g ? .98 : .68);
  $("#mold").style.opacity = !g && i ? 1 : 0;
  const t = Math.min(.96, wall + h * .14 + (g && i ? .1 : 0)); $("#pt").style.bottom = t * 100 + "%";
  const v = V["" + g + i + h]; $("#verd b").textContent = v[0]; $("#verd p").textContent = v[1]; $("#verd").className = "verd " + (!g && i ? "no" : g && i ? "yes" : "");
  $("#tgo").dataset.ask = [g ? "тёплое остекление" : i || h ? "" : "консультация, балкон от застройщика", i ? "утепление и отделка" : "", h ? "тёплый пол" : ""].filter(Boolean).join(", ");
}
$$(".seg").forEach(s => s.onclick = e => { const b = e.target.closest("button"); if (!b) return; S[s.dataset.k] = +b.dataset.v; $$("button", s).forEach(x => x.setAttribute("aria-pressed", x === b)); thermo(); });
thermo();

/* ---------- услуги ---------- */
const SV = D.sv.map(s => [s.img, s.t, s.s, s.p]);
$("#sgrid").innerHTML = SV.map((s, i) => `<button type="button" class="sv" data-i="${i}"><img src="${esc(im(s[0]))}" alt="" loading="lazy"><span class="svb"><b>${esc(s[1])}</b><span>${esc(s[2])}</span>${s[3] ? `<em>${esc(s[3])}</em>` : ""}</span></button>`).join("");
$("#sgrid").onclick = e => { const b = e.target.closest(".sv"); if (b) ask(SV[b.dataset.i][1]); };

/* ---------- объекты ---------- */
const O = D.obj.map(o => ({t: o.t, n: o.n, m: o.m, p: o.img, e: est(o.e), d: o.d}));
const FT = [["","Все"],["k","Под ключ"],["o","Остекление"],["f","Отделка"],["p","Пол и потолок"]], TN = Object.fromEntries(FT);
const sum = o => o.e.reduce((a, x) => a + (+x[1] || 0), 0);
let ft = "", on = 12;
function objs() {
  const L = O.filter(o => !ft || o.t === ft);
  $("#flt").innerHTML = FT.map(f => `<button type="button" data-f="${f[0]}" aria-pressed="${f[0] === ft}">${f[1]} <small>${f[0] ? O.filter(o => o.t === f[0]).length : O.length}</small></button>`).join("");
  $("#ogrid").innerHTML = L.slice(0, on).map(o => `<button type="button" class="oc" data-o="${O.indexOf(o)}"><span class="op"><img src="${esc(im(o.p[0]))}" alt="Балкон: ${esc(o.n)}" loading="lazy"><i>${TN[o.t]}</i></span><b>${esc(o.n)}</b><small>${esc(o.m)}</small>${sum(o) ? `<em>${rub(sum(o))}</em>` : ""}</button>`).join("");
  $("#omore").parentNode.hidden = L.length <= on;
}
$("#flt").onclick = e => { const b = e.target.closest("button"); if (b) { ft = b.dataset.f; on = 12; objs(); } };
$("#omore").onclick = () => { on = 99; objs(); }; objs();

/* ---------- стекло ---------- */
const GL = D.glass.map(g => [g.n, g.img, g.loc, g.d]);
let gi = 0; function glass() { const g = GL[gi]; $("#gtabs").innerHTML = GL.map((x, i) => `<button type="button" data-i="${i}" aria-pressed="${i === gi}">${esc(x[0])}</button>`).join(""); $("#gimg").src = im(g[1]); $("#gimg").alt = g[0] + " стекло, " + g[2]; $("#gcap").textContent = g[2]; $("#gdesc").textContent = g[3]; }
$("#gtabs").onclick = e => { const b = e.target.closest("button"); if (b) { gi = +b.dataset.i; glass(); } }; glass();

/* ---------- отделка ---------- */
const M = {}; D.mats.forEach(m => (M[m.g] ||= []).push([m.img, m.n]));
let mk = Object.keys(M)[0];
function mats() { $("#mtabs").innerHTML = Object.keys(M).map(k => `<button type="button" data-k="${esc(k)}" aria-pressed="${k === mk}">${esc(k)}</button>`).join(""); $("#mgrid").innerHTML = M[mk].map(m => `<button type="button" class="mc" data-k="${esc(m[0])}" data-n="${esc(m[1])}"><img src="${esc(im(m[0]))}" alt="${esc(m[1])}" loading="lazy"><span>${esc(m[1])}</span></button>`).join(""); }
$("#mtabs").onclick = e => { const b = e.target.closest("button"); if (b) { mk = b.dataset.k; mats(); } };
$("#mgrid").onclick = e => { const b = e.target.closest(".mc"); if (b) open({n:b.dataset.n, loc:mk, p:[b.dataset.k], d:"Фото с нашего объекта. Покажем образцы и посчитаем на ваш балкон."}); }; mats();

/* ---------- отзывы, вопросы ---------- */
const R = D.reviews.map(r => [r.n, r.date, r.q, r.big === "yes" ? "big" : ""]);
$("#rgrid").innerHTML = R.map(r => `<figure class="rc ${r[3] || ""}"><blockquote>${esc(r[2])}</blockquote><figcaption><b>${esc(r[0])}</b>${esc(r[1])}</figcaption></figure>`).join("");
const Q = D.faq.map(q => [q.q, q.a]);
$("#fl").innerHTML = Q.map((q, i) => `<details ${i ? "" : "open"}><summary>${esc(q[0])}</summary><p>${esc(q[1])}</p></details>`).join("");

/* ---------- окно объекта ---------- */
const dlg = $("#dlg"); let cur = "";
function open(o) {
  cur = o.e ? "Похожий балкон: " + o.n : o.n; $("#dn").textContent = o.n; $("#dloc").textContent = o.loc || `${TN[o.t]}, ${o.m}`;
  $("#dest").innerHTML = o.e ? `<table><tbody>${o.e.map(x => `<tr><td>${esc(x[0])}</td><td>${esc(rub(x[1]))}</td></tr>`).join("")}</tbody>${o.e.length > 1 && sum(o) ? `<tfoot><tr><td>Итого</td><td>${rub(sum(o))}</td></tr></tfoot>` : ""}</table>` : "";
  $("#dd").innerHTML = o.d ? `<p>${esc(o.d)}</p>` : ""; $("#dask").textContent = o.e ? "Хочу похожий балкон" : "Хочу так же";
  $("#dimg").src = im(o.p[0]); $("#dimg").alt = o.n; $("#dth").innerHTML = o.p.length > 1 ? o.p.map((k, j) => `<button type="button" aria-pressed="${!j}" data-k="${esc(k)}"><img src="${esc(im(k))}" alt="Фото ${j + 1}"></button>`).join("") : "";
  dlg.showModal(); dlg.scrollTop = 0;
}
$("#ogrid").onclick = e => { const b = e.target.closest(".oc"); if (b) open(O[b.dataset.o]); };
$("#dth").onclick = e => { const b = e.target.closest("button"); if (!b) return; $("#dimg").src = im(b.dataset.k); $$("#dth button").forEach(x => x.setAttribute("aria-pressed", x === b)); };
$(".x", dlg).onclick = () => dlg.close(); dlg.onclick = e => { if (e.target === dlg) dlg.close(); };
$("#dask").onclick = () => { dlg.close(); ask(cur); };

/* ---------- заявка ---------- */
const LEAD_URL = "https://script.google.com/macros/s/AKfycbxlpxvVp136AxQzu0PWzqBoAJn08wlnVcMmzV68NcSEks66-9xJRxKxSIAfJzwZNMfjjg/exec";
const form = $("#form"), sent = $("#sent"), failed = $("#failed"), sendBtn = form.querySelector('[type="submit"]');
function ask(t) { form.elements.kind.value = t; sent.hidden = failed.hidden = true; $("#lead").scrollIntoView({behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"}); form.elements.kind.classList.add("hit"); setTimeout(() => form.elements.kind.classList.remove("hit"), 1600); }
document.addEventListener("click", e => { const a = e.target.closest("[data-ask]"); if (a) { e.preventDefault(); ask(a.dataset.ask); } });
form.addEventListener("input", e => { if (e.target.setCustomValidity) e.target.setCustomValidity(""); sent.hidden = failed.hidden = true; });
form.addEventListener("submit", async e => {
  e.preventDefault(); if (sendBtn.disabled) return;
  const f = form.elements;
  if (f.name.value.trim().length < 2) f.name.setCustomValidity("Укажите имя.");
  if (!/^(?:[78]\d{10}|\d{10})$/.test(f.phone.value.replace(/\D/g, ""))) f.phone.setCustomValidity("Проверьте номер телефона.");
  if (!form.reportValidity()) return;
  const comment = f.comment.value.trim().replace(/\s*\n\s*/g, "; ");
  const details = ["Сайт Балкон мечты", f.kind.value.trim(), f.addr.value.trim() && "адрес: " + f.addr.value.trim(), f.how.value, comment].filter(Boolean).join(", ");
  const payload = {site: location.hostname, name: f.name.value.trim(), phone: f.phone.value.replace(/\D/g, "").length === 10 ? "+7 " + f.phone.value.trim() : f.phone.value.trim(), details, comment, website: f.website.value};
  sendBtn.disabled = true; sendBtn.textContent = "Отправляем…"; sent.hidden = failed.hidden = true;
  try {
    const r = await fetch(LEAD_URL, {method: "POST", headers: {"Content-Type": "text/plain;charset=utf-8"}, body: JSON.stringify(payload), signal: AbortSignal.timeout(20000)});
    if (!r.ok || (await r.json()).ok !== true) throw new Error("lead");
    form.reset(); sent.hidden = false; if (window.goal) goal("lead");
  } catch { failed.hidden = false; }
  finally { sendBtn.textContent = "Отправить заявку"; sendBtn.disabled = false; }
});


/* ---------- отзыв с сайта: приходит Дмитрию как заявка, на сайте не публикуется ---------- */
{
  const rvd = $("#rvd"), rvf = $("#rvf"), ok = $("#rvok"), bad = $("#rvbad"), btn = rvf.querySelector('[type="submit"]');
  $("#rvopen").onclick = () => { ok.hidden = bad.hidden = true; rvd.showModal(); };
  $(".x", rvd).onclick = () => rvd.close(); rvd.onclick = e => { if (e.target === rvd) rvd.close(); };
  rvf.addEventListener("input", e => { if (e.target.setCustomValidity) e.target.setCustomValidity(""); ok.hidden = bad.hidden = true; });
  rvf.addEventListener("submit", async e => {
    e.preventDefault(); if (btn.disabled) return;
    const f = rvf.elements, digits = f.phone.value.replace(/\D/g, "");
    if (f.name.value.trim().length < 2) f.name.setCustomValidity("Укажите имя.");
    if (!/^(?:[78]\d{10}|\d{10})$/.test(digits)) f.phone.setCustomValidity("Проверьте номер телефона.");
    if (f.text.value.trim().length < 10) f.text.setCustomValidity("Напишите отзыв хотя бы в пару слов.");
    if (!rvf.reportValidity()) return;
    const text = f.text.value.trim().replace(/\s*\n\s*/g, " / ");
    // скрипт заявок режет каждое поле до 500 знаков, поэтому длинный отзыв делим на два поля
    const head = ["ОТЗЫВ с сайта Балкон мечты, оценка " + f.rate.value + " из 5", f.what.value.trim() && "что делали: " + f.what.value.trim(), f.addr.value.trim() && "адрес: " + f.addr.value.trim()].filter(Boolean).join(", ");
    const cut = Math.max(0, 480 - head.length), first = text.slice(0, cut), rest = text.slice(cut);
    const payload = {site: location.hostname, name: f.name.value.trim(), phone: digits.length === 10 ? "+7 " + f.phone.value.trim() : f.phone.value.trim(), details: head + ". Текст: " + first + (rest ? "…" : ""), comment: rest ? "…" + rest : "", website: f.website.value};
    btn.disabled = true; btn.textContent = "Отправляем…"; ok.hidden = bad.hidden = true;
    try {
      const r = await fetch(LEAD_URL, {method: "POST", headers: {"Content-Type": "text/plain;charset=utf-8"}, body: JSON.stringify(payload), signal: AbortSignal.timeout(20000)});
      if (!r.ok || (await r.json()).ok !== true) throw new Error("review");
      rvf.reset(); ok.hidden = false; if (window.goal) goal("review");
    } catch { bad.hidden = false; }
    finally { btn.textContent = "Отправить отзыв"; btn.disabled = false; }
  });
}

/* ---------- калькулятор остекления ---------- */
{
  const rate = +String(D.calc?.[0]?.rate || "20000").replace(/\D/g, "") || 20000, cf = $("#cfm"), cres = $("#cres");
  $$(".rate").forEach(x => x.textContent = rub(rate));
  const num = v => parseFloat(String(v).replace(",", ".").replace(/[^\d.]/g, "")) || 0;
  const m2 = n => n.toLocaleString("ru-RU", {maximumFractionDigits: 2});
  const calc = () => {
    const w = num(cf.elements.w.value), h = num(cf.elements.h.value), a = Math.round(w * h * 100) / 100;
    cres.innerHTML = a > 0 && a < 200 ? `<span>${m2(w)} × ${m2(h)} м = ${m2(a)} м²</span><b>${rub(Math.round(a * rate / 100) * 100)}</b><small>остекление под ключ${cf.elements.fin.checked ? ", отделку посчитаем на замере" : ""}</small>` : `<span>Введите длину и высоту остекления</span>`;
    return a > 0 && a < 200 ? {w, h, a} : null;
  };
  cf.oninput = calc; calc();
  cf.onsubmit = e => {
    e.preventDefault(); const r = calc();
    ask([r ? `Тёплое остекление ${m2(r.w)} × ${m2(r.h)} м (${m2(r.a)} м², около ${rub(Math.round(r.a * rate / 100) * 100)})` : "Тёплое остекление, нужен замер", cf.elements.fin.checked ? "и отделка" : ""].filter(Boolean).join(" "));
  };
}
