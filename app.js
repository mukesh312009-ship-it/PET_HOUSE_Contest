/* PetHouse – vanilla JS single-page app with small reusable view components. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const main = $("#main");
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const memory = {};
const store = {
  get(k) { try { const v = JSON.parse(localStorage.getItem(k)); return Array.isArray(v) ? v : (memory[k] || []); } catch { return memory[k] || []; } },
  set(k, v) { memory[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch { toast("Storage is unavailable; changes last only for this visit."); } }
};
const favs = () => store.get("ph_favs");
const apps = () => store.get("ph_apps");
const pet = id => PETS.find(p => p.id === Number(id));
const age = m => m < 12 ? `${m} months` : `${Math.floor(m / 12)} yr${m >= 24 ? "s" : ""}`;
const ageGroup = m => m < 12 ? "Baby" : m < 36 ? "Young" : m < 84 ? "Adult" : "Senior";
const STAGES = ["Submitted", "Under Review", "Home Visit", "Approved"];
const fmt = d => new Date(d).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });

function toast(msg) {
  const t = document.createElement("div"); t.className = "toast"; t.textContent = msg;
  $("#toasts").append(t); setTimeout(() => t.remove(), 3500);
}

/* ---------- Components ---------- */
const img = (file, alt, w = 960, extra = 'loading="lazy"') => `<img src="${media(file, w)}" alt="${esc(alt)}" ${extra}>`;
const heart = p => { const on = favs().includes(p.id); return `<button type="button" class="heart" data-fav="${p.id}" aria-pressed="${on}" aria-label="Favorite ${p.name}">${on ? "♥" : "♡"}</button>`; };
const PetCard = (p, note = "") => `<article class="card pet">
  <div class="pic">${img(p.photos[0], `${p.name}, a ${p.breed}`, 500)}${heart(p)}</div>
  <div class="body">${note}<h3>${p.name}</h3><p>${p.breed}</p>
  <p class="meta"><span>${age(p.months)}</span><span>${p.gender}</span><span>📍 ${p.city}</span></p>
  <a class="btn btn-green block" href="#/pet/${p.id}">View Details<span class="sr"> for ${p.name}</span></a></div></article>`;
const Empty = (title, text, action) => `<div class="empty card"><div class="big" aria-hidden="true">🐕</div><h2>${title}</h2><p>${text}</p>${action}</div>`;
const Head = (title, sub) => `<div class="page-head"><div class="wrap"><h1>${title}</h1><p>${sub}</p></div></div>`;
const browseBtn = `<a class="btn btn-coral" href="#/explore">Explore Pets</a>`;

/* ---------- Pages ---------- */
function Home() {
  main.innerHTML = `
  <section class="wrap hero">
    <div><p class="eyebrow">Adopt, don't shop</p><h1>A Little Love Can <em>Change a Life.</em></h1>
      <p class="lead">Meet dogs, cats, rabbits and birds waiting for a home that fits them, and you.</p>
      <div class="row"><a class="btn btn-coral" href="#/explore">Explore Pets</a><a class="btn btn-line" href="#/apply">Adopt Now</a></div></div>
    <div class="hero-pic">${img(PETS[0].photos[0], "Golden Retriever looking for a home", 960, 'fetchpriority="high"')}
      <a class="float card" href="#/pet/1"><strong>Meet Buddy</strong><span>Golden Retriever · 2 yrs</span></a></div>
  </section>
  <section class="stats" aria-label="Adoption statistics (sample figures)"><div class="wrap grid4">
    ${[[1240,"Pets adopted"],[86,"Partner shelters"],[18,"Cities"],[PETS.length,"Friends waiting now"]].map(([n,l]) => `<div><strong data-count="${n}">${n}</strong><span>${l}</span></div>`).join("")}</div></section>
  <section class="wrap sec"><div class="sec-head"><h2>Featured friends</h2><a href="#/explore">See all pets →</a></div>
    <div class="grid">${[PETS[1], PETS[3], PETS[5], PETS[2]].map(p => PetCard(p)).join("")}</div></section>
  <section class="wrap"><div class="match-band"><div><h2>Not sure who suits you?</h2><p>Answer four quick questions and Smart Pet Match ranks our pets for your life.</p></div><a class="btn btn-coral" href="#/match">Take the quiz</a></div></section>
  <section class="wrap sec"><h2>How it works</h2><ol class="steps">
    ${[["Browse","Search and save the pets who catch your heart."],["Apply","Tell us about your home in a short form."],["Meet","We arrange a visit and a home check."],["Welcome home","Sign the papers and start your life together."]].map(([t,d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join("")}</ol></section>
  <section class="wrap sec"><h2>Happy tails</h2><p class="muted">Illustrative sample stories</p><div class="grid">
    ${[["Our flat finally sounds like a home. The home visit was friendly and useful.","Asha & family"],["The match quiz pointed us to a calm senior dog. She was exactly right.","Rohan"],["I could see where my application stood at every step.","Meera"]].map(([q,a]) => `<figure class="card quote"><blockquote>“${q}”</blockquote><figcaption>— ${a}</figcaption></figure>`).join("")}</div></section>`;
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) $$("[data-count]").forEach(el => {
    const end = +el.dataset.count, t0 = performance.now();
    const tick = t => { const k = Math.min((t - t0) / 1000, 1); el.textContent = Math.round(end * k).toLocaleString(); if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  });
}

const filters = { q: "", type: "", age: "", gender: "", sort: "featured" };
function Explore() {
  const select = (key, label, opts) => `<label>${label}<select name="${key}">${opts.map(([v, t]) => `<option value="${v}" ${filters[key] === v ? "selected" : ""}>${t}</option>`).join("")}</select></label>`;
  const same = a => a.map(x => [x, x]);
  main.innerHTML = Head("Explore Pets", "Search, filter and find your match.") + `<div class="wrap sec">
    <form class="filters card" id="filters" role="search">
      <label class="wide">Search name or breed<input type="search" name="q" value="${esc(filters.q)}" placeholder="e.g. Luna or Beagle"></label>
      ${select("type", "Animal", [["", "All animals"], ...same(["Dog","Cat","Rabbit","Bird"])])}
      ${select("age", "Age", [["", "Any age"], ["Baby","Under 1 year"], ["Young","1–2 years"], ["Adult","3–6 years"], ["Senior","7+ years"]])}
      ${select("gender", "Gender", [["", "Any"], ...same(["Female","Male"])])}
      ${select("sort", "Sort by", [["featured","Featured"],["name","Name A–Z"],["young","Youngest first"],["old","Oldest first"]])}
      <button type="button" class="btn btn-line sm" data-reset>Reset</button>
    </form><p id="resultCount" role="status"></p><div id="results"></div></div>`;
  const draw = () => {
    const q = filters.q.trim().toLowerCase();
    const list = PETS.filter(p => (!q || `${p.name} ${p.breed}`.toLowerCase().includes(q)) && (!filters.type || p.type === filters.type) && (!filters.age || ageGroup(p.months) === filters.age) && (!filters.gender || p.gender === filters.gender));
    const sorters = { name: (a, b) => a.name.localeCompare(b.name), young: (a, b) => a.months - b.months, old: (a, b) => b.months - a.months };
    if (sorters[filters.sort]) list.sort(sorters[filters.sort]);
    $("#resultCount").textContent = `${list.length} pet${list.length === 1 ? "" : "s"} found`;
    $("#results").innerHTML = list.length ? `<div class="grid">${list.map(p => PetCard(p)).join("")}</div>` : Empty("No pets match yet", "Try a different search or clear your filters.", `<button class="btn btn-coral" data-reset>Clear filters</button>`);
  };
  const form = $("#filters");
  form.addEventListener("input", e => { filters[e.target.name] = e.target.value; draw(); });
  form.addEventListener("submit", e => e.preventDefault());
  draw();
}

function Details(id) {
  const p = pet(id); if (!p) return NotFound();
  const video = VIDEOS[p.type];
  main.innerHTML = `<div class="wrap sec"><a href="#/explore">← Back to all pets</a>
  <div class="detail"><div>
      <div class="main-pic">${img(p.photos[0], `${p.name}, photo 1`, 960, 'id="mainPic"')}</div>
      <div class="thumbs">${p.photos.map((f, i) => `<button type="button" data-photo="${i}" aria-label="Show photo ${i + 1}" aria-current="${i === 0}">${img(f, "", 250)}</button>`).join("")}</div>
      <p class="muted small">Representative breed photos for this demo.</p></div>
    <div><div class="row between"><h1>${p.name}</h1>${heart(p)}</div><p class="lead">${p.breed}</p>
      <p class="meta"><span>${age(p.months)}</span><span>${p.gender}</span><span>📍 ${p.city}</span></p>
      <p>${p.story}</p><h2>Personality</h2><p class="meta">${p.traits.map(t => `<span>${t}</span>`).join("")}</p>
      <a class="btn btn-coral block lg" href="#/apply/${p.id}">Adopt This Pet</a></div></div>
  <div class="grid info">
    ${[["Health", p.health], ["Vaccinations (sample record)", p.vaccines], ["Care requirements", p.care]].map(([t, l]) => `<section class="card pad"><h2>${t}</h2><ul>${l.map(x => `<li>${x}</li>`).join("")}</ul></section>`).join("")}</div>
  <section class="sec"><h2>Watch</h2>
    <video controls playsinline preload="metadata" poster="${media(p.photos[0])}" aria-label="${video ? `Sample ${p.type.toLowerCase()} video` : `Video for ${p.name}`}">
      ${video ? `<source src="${media(video).split("?")[0]}" type="video/webm">` : `<source src="assets/${p.type.toLowerCase()}.webm" type="video/webm">`}
      Your browser does not support HTML video.</video>
    <p class="muted small">${video ? `Illustrative clip, not ${p.name}.` : "No bird footage yet: this is a short title card."}</p></section></div>`;
  $$("[data-photo]").forEach(b => b.onclick = () => {
    const i = +b.dataset.photo, m = $("#mainPic");
    m.classList.remove("broken"); m.src = media(p.photos[i]); m.alt = `${p.name}, photo ${i + 1}`;
    $$("[data-photo]").forEach(x => x.setAttribute("aria-current", x === b));
  });
}

const rules = {
  name: v => v.length < 2 ? "Enter your full name." : "",
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Enter a valid email, like name@example.com.",
  phone: v => /^\+?[\d\s()-]+$/.test(v) && /^\d{10,15}$/.test(v.replace(/\D/g, "")) ? "" : "Enter a valid phone number with 10–15 digits.",
  address: v => v.length < 10 ? "Enter your full address (at least 10 characters)." : "",
  living: v => v ? "" : "Choose your living environment.",
  experience: v => v ? "" : "Choose your pet experience.",
  reason: v => v.length < 20 ? "Tell us a bit more (at least 20 characters)." : ""
};
function Apply(id) {
  const chosen = pet(id);
  const field = (n, label, control) => `<div class="field"><label for="f-${n}">${label} <span aria-hidden="true">*</span></label>${control(`id="f-${n}" name="${n}" required aria-describedby="e-${n}"`)}<p class="error" id="e-${n}"></p></div>`;
  const input = (type, auto) => a => `<input type="${type}" autocomplete="${auto}" ${a}>`;
  const sel = opts => a => `<select ${a}><option value="">Select…</option>${opts.map(o => `<option>${o}</option>`).join("")}</select>`;
  main.innerHTML = Head("Adoption Application", chosen ? `You're applying to adopt ${chosen.name}.` : "Choose a pet and tell us about your home.") + `<div class="wrap sec narrow">
  <form class="card pad" id="applyForm" novalidate>
    <div class="field"><label for="f-pet">Pet *</label><select id="f-pet" name="pet" aria-describedby="e-pet"><option value="">Select a pet…</option>${PETS.map(p => `<option value="${p.id}" ${chosen?.id === p.id ? "selected" : ""}>${p.name} – ${p.breed}</option>`).join("")}</select><p class="error" id="e-pet"></p></div>
    <div class="two">${field("name", "Full name", input("text", "name"))}${field("email", "Email", input("email", "email"))}</div>
    ${field("phone", "Phone", input("tel", "tel"))}
    ${field("address", "Address", a => `<textarea rows="2" autocomplete="street-address" ${a}></textarea>`)}
    <div class="two">${field("living", "Living environment", sel(["Apartment", "House without garden", "House with garden", "Farm or rural home"]))}${field("experience", "Previous pet experience", sel(["First-time owner", "Had pets before", "Currently have pets"]))}</div>
    ${field("reason", "Why do you want to adopt?", a => `<textarea rows="4" ${a}></textarea>`)}
    <p class="muted small">Demo only: details are saved in this browser and sent nowhere.</p>
    <button class="btn btn-coral block lg">Submit application</button></form></div>`;
  const form = $("#applyForm");
  const check = el => {
    const v = el.value.trim();
    let msg = el.name === "pet" ? (v ? "" : "Choose a pet.") : rules[el.name](v);
    if (el.name === "pet" && v && apps().some(a => a.petId === +v && !["Cancelled", "Approved"].includes(a.status))) msg = "You already have an open application for this pet.";
    $(`#e-${el.name}`).textContent = msg; el.setAttribute("aria-invalid", !!msg); return !msg;
  };
  const controls = $$("input,select,textarea", form);
  controls.forEach(el => { el.addEventListener("blur", () => el.value && check(el)); el.addEventListener("input", () => el.getAttribute("aria-invalid") === "true" && check(el)); });
  form.onsubmit = e => {
    e.preventDefault();
    const bad = controls.filter(el => !check(el));
    if (bad.length) { bad[0].focus(); return toast("Please fix the highlighted fields."); }
    const d = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()]));
    const btn = $("button", form); btn.disabled = true; btn.innerHTML = `<span class="spin"></span> Submitting…`;
    setTimeout(() => {
      const now = Date.now();
      store.set("ph_apps", [{ ...d, id: "PH-" + now.toString(36).toUpperCase(), petId: +d.pet, status: STAGES[0], history: [{ status: STAGES[0], at: now }] }, ...apps()]);
      toast(`Application for ${pet(d.pet).name} submitted!`);
      if (form.isConnected) location.hash = "#/applications";
    }, 800);
  };
}

function Applications() {
  const list = apps(), saved = favs().map(pet).filter(Boolean);
  const tracker = a => `<ol class="track" aria-label="Status: ${a.status}">${STAGES.map((s, i) => `<li class="${i <= STAGES.indexOf(a.status) ? "done" : ""}">${s}</li>`).join("")}</ol>`;
  main.innerHTML = Head("My Applications", "Your dashboard: saved pets, applications and progress.") + `<div class="wrap sec">
    <h2>Applications</h2>${list.length ? list.map(a => { const p = pet(a.petId); return `<article class="card pad app">
      <div class="row between"><div class="row">${img(p.photos[0], p.name, 250, 'class="avatar"')}<div><h3>${p.name}</h3><p class="muted">${a.id} · ${esc(a.name)}</p></div></div><span class="badge ${a.status === "Cancelled" ? "off" : ""}">${a.status}</span></div>
      ${a.status === "Cancelled" ? "" : tracker(a)}
      <details><summary>History and details</summary><ul>${a.history.map(h => `<li>${h.status} — ${fmt(h.at)}</li>`).join("")}</ul>
        <p class="muted">${esc(a.email)} · ${esc(a.phone)}<br>${esc(a.address)}<br>${esc(a.living)} · ${esc(a.experience)}<br>${esc(a.reason)}</p></details>
      <div class="row"><a class="btn btn-line sm" href="#/pet/${p.id}">View pet</a>
      ${!["Approved", "Cancelled"].includes(a.status) ? `<button class="btn btn-green sm" data-advance="${a.id}">Simulate next step (demo)</button><button class="btn btn-danger sm" data-cancel="${a.id}">Cancel application</button>` : ""}</div></article>`; }).join("") : Empty("No applications yet", "When you apply, you can track it here.", browseBtn)}
    <h2 class="gap">Saved pets</h2>${saved.length ? `<div class="grid">${saved.map(p => PetCard(p)).join("")}</div>` : Empty("Nothing saved", "Tap a heart to keep a pet here.", browseBtn)}</div>`;
}

function Favorites() {
  const list = favs().map(pet).filter(Boolean);
  main.innerHTML = Head("Favorites", "The friends you're thinking about.") + `<div class="wrap sec">${list.length ? `<div class="grid">${list.map(p => PetCard(p)).join("")}</div>` : Empty("No favorites yet", "Tap the heart on any pet to save them.", browseBtn)}</div>`;
}

const QUIZ = [
  ["home", "Where do you live?", [["apartment", "Apartment"], ["house", "House with space"]]],
  ["energy", "How active are you?", [["1", "Relaxed"], ["2", "Balanced"], ["3", "Very active"]]],
  ["kids", "Any young children at home?", [["yes", "Yes"], ["no", "No"]]],
  ["type", "Preferred animal?", [["any", "Surprise me"], ["Dog", "Dog"], ["Cat", "Cat"], ["Rabbit", "Rabbit"], ["Bird", "Bird"]]]
];
const score = (p, a) => (a.home === "house" || p.apartment ? 35 : 0) + (35 - Math.abs(p.energy - a.energy) * 15) + (a.kids === "no" || p.kids ? 30 : 0);
function Match() {
  const answers = {}; let step = 0;
  main.innerHTML = Head("Smart Pet Match", "Four questions, three suggestions.") + `<div class="wrap sec"><div id="quiz" aria-live="polite"></div></div>`;
  const box = $("#quiz");
  const draw = () => {
    if (step === QUIZ.length) {
      box.innerHTML = `<div class="loading"><span class="spin"></span> Finding your matches…</div>`;
      return setTimeout(() => {
        if (!box.isConnected) return;
        const top = PETS.filter(p => answers.type === "any" || p.type === answers.type).sort((a, b) => score(b, answers) - score(a, answers)).slice(0, 3);
        box.innerHTML = `<h2>Your top matches</h2><div class="grid">${top.map(p => PetCard(p, `<span class="badge">${score(p, answers)}% match</span>`)).join("")}</div><p class="muted">Scores are a simple guide. A meet-and-greet tells you much more.</p><button class="btn btn-line" id="again">Retake quiz</button>`;
        $("#again").onclick = () => { step = 0; draw(); };
      }, 700);
    }
    const [key, q, opts] = QUIZ[step];
    box.innerHTML = `<div class="card pad narrow"><p class="muted">Question ${step + 1} of ${QUIZ.length}</p><progress max="${QUIZ.length}" value="${step}">${step}</progress><h2>${q}</h2>
      <div class="options">${opts.map(([v, t]) => `<button class="btn btn-line block" data-answer="${v}">${t}</button>`).join("")}</div>${step ? `<button class="link" id="back">← Previous question</button>` : ""}</div>`;
    $$("[data-answer]", box).forEach(b => b.onclick = () => { answers[key] = b.dataset.answer; step++; draw(); });
    if (step) $("#back").onclick = () => { step--; draw(); };
  };
  draw();
}

function About() {
  const files = [...new Set([...PETS.flatMap(p => p.photos), ...Object.values(VIDEOS)])];
  main.innerHTML = Head("About Us", "We believe every animal deserves a home that fits.") + `<div class="wrap sec">
    <div class="detail"><div class="main-pic">${img(PETS[3].photos[0], "A Beagle waiting for adoption")}</div>
      <div><h2>Our story</h2><p>PetHouse is a demonstration adoption platform imagining a kinder, clearer way to connect shelter animals with families.</p><p>Good matches last. That is why we focus on lifestyle fit, honest care information and a transparent application.</p>${browseBtn}</div></div>
    <div class="grid sec">${[["Welfare first","Pets go home when it is right for them."],["Honest information","Health, temperament and care needs, up front."],["Lifelong support","Guidance doesn't stop at adoption day."]].map(([t, d]) => `<div class="card pad"><h3>${t}</h3><p>${d}</p></div>`).join("")}</div>
    <details class="card pad" id="credits"><summary>Photo and video credits</summary><p>From Wikimedia Commons. Each page lists the author and licence.</p><ul>${files.map(f => `<li><a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(f.replace(/ /g, "_"))}" target="_blank" rel="noopener">${esc(f)}</a></li>`).join("")}</ul></details></div>`;
}
function NotFound() { main.innerHTML = Head("Page not found", "Let's get you back.") + `<div class="wrap sec">${Empty("Nothing here", "That trail went cold.", browseBtn)}</div>`; }

/* ---------- Events & router ---------- */
const updateCount = () => $("#favCount").textContent = favs().length;
document.addEventListener("click", e => {
  const t = e.target.closest("[data-fav],[data-reset],[data-cancel],[data-advance]");
  if (!t) return;
  if (t.dataset.fav) {
    const id = +t.dataset.fav, on = !favs().includes(id);
    store.set("ph_favs", on ? [...favs(), id] : favs().filter(x => x !== id));
    toast(`${pet(id).name} ${on ? "added to" : "removed from"} favorites`);
    updateCount();
    const route = location.hash.split("/")[1];
    if (route === "favorites" || route === "applications") { render(false); main.focus({ preventScroll: true }); }
    else $$(`[data-fav="${id}"]`).forEach(b => { b.setAttribute("aria-pressed", on); b.textContent = on ? "♥" : "♡"; });
  } else if ("reset" in t.dataset) {
    Object.assign(filters, { q: "", type: "", age: "", gender: "", sort: "featured" }); Explore(); $("[name=q]").focus();
  } else {
    const cancel = !!t.dataset.cancel, id = t.dataset.cancel || t.dataset.advance;
    if (cancel && !confirm("Cancel this application?")) return;
    store.set("ph_apps", apps().map(a => {
      if (a.id !== id) return a;
      const status = cancel ? "Cancelled" : STAGES[STAGES.indexOf(a.status) + 1] || a.status;
      return { ...a, status, history: [...a.history, { status, at: Date.now() }] };
    }));
    toast(cancel ? "Application cancelled" : "Status updated (demo)"); render(false); main.focus({ preventScroll: true });
  }
});
// Replace any photo that fails to load with a friendly fallback
document.addEventListener("error", e => {
  const el = e.target;
  if (el.tagName === "IMG" && !el.classList.contains("broken")) {
    el.classList.add("broken");
    el.src = "data:image/svg+xml," + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'><rect width='400' height='300' fill='#e8e1d3'/><text x='200' y='180' font-size='90' text-anchor='middle'>🐾</text></svg>");
  }
}, true);

const routes = { "": Home, explore: Explore, pet: Details, apply: Apply, applications: Applications, favorites: Favorites, about: About, match: Match };
function render(scroll = true) {
  const [, page = "", id] = location.hash.split("/");
  (routes[page] || NotFound)(id);
  $$("#menu a").forEach(a => a.getAttribute("href") === `#/${page}` ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  document.title = `${$("h1", main)?.textContent || "PetHouse"} | PetHouse`;
  if (scroll) scrollTo(0, 0);
  updateCount();
}
const burger = $("#burger");
const setMenu = open => { $("#menu").classList.toggle("open", open); burger.setAttribute("aria-expanded", open); burger.setAttribute("aria-label", open ? "Close menu" : "Open menu"); };
burger.onclick = () => setMenu(burger.getAttribute("aria-expanded") !== "true");
$("#menu").addEventListener("click", e => e.target.closest("a") && setMenu(false));
document.addEventListener("keydown", e => { if (e.key === "Escape" && $("#menu").classList.contains("open")) { setMenu(false); burger.focus(); } });
$("#skip").onclick = e => { e.preventDefault(); main.focus(); };
addEventListener("hashchange", () => { render(); main.focus({ preventScroll: true }); });
render();
