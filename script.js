const sections = [...document.querySelectorAll(".view")];
const views = sections.map(s => s.id);
const gallery = document.getElementById("gallery");
const box = document.getElementById("lightbox");
const chevron = '<svg class="chev" viewBox="0 0 12 12" width="10" height="10" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
let visible = [];
let current = 0;

// Site details
document.title = SITE.tabTitle || SITE.name;
document.getElementById("site-name").textContent = SITE.name;
document.getElementById("owner").textContent = SITE.name;
document.getElementById("year").textContent = new Date().getFullYear();
document.getElementById("bs").href = SITE.bluesky;
document.getElementById("ig").href = SITE.instagram;
document.getElementById("gh").href = SITE.github;

// Navigation: each section.view becomes a link; "Work" gets a dropdown in the header.
function buildNav(nav, withMenu) {
  nav.innerHTML = sections.map(s => {
    if (s.id !== "work" || !withMenu) return `<a href="#${s.id}">${s.dataset.title}</a>`;
    const items = [`<a href="#work">All work</a>`]
      .concat(Object.entries(GALLERIES).map(([slug, g]) => `<a href="#work/${slug}">${g.title}</a>`));
    return `<div class="has-menu">
      <button type="button" class="menu-btn" aria-expanded="false" aria-controls="work-menu">${s.dataset.title}${chevron}</button>
      <div class="menu" id="work-menu" hidden>${items.join("")}</div>
    </div>`;
  }).join("");
}
buildNav(document.querySelector("header .site-nav"), true);
buildNav(document.querySelector("footer .site-nav"), false);

const menuBtn = document.querySelector(".menu-btn");
const menu = document.getElementById("work-menu");
function setMenu(open) {
  menu.hidden = !open;
  menuBtn.setAttribute("aria-expanded", open);
}
menuBtn.addEventListener("click", () => setMenu(menu.hidden));
menu.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("click", e => { if (!e.target.closest(".has-menu")) setMenu(false); });
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && !menu.hidden) { setMenu(false); menuBtn.focus(); }
});

// Gallery
function renderGallery(slug) {
  const slugs = slug === "all" ? Object.keys(GALLERIES) : [slug];
  visible = slugs.flatMap(s => GALLERIES[s].works.map(w => ({ ...w, src: `work/${encodeURIComponent(s)}/${encodeURIComponent(w.file)}` })));
  gallery.innerHTML = "";
  visible.forEach((w, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", `View ${w.title}`);
    b.innerHTML = `<img src="${w.src}" alt="${w.title}" loading="lazy">`;
    b.firstChild.onerror = () => console.warn("Image failed to load:", w.src);
    b.onclick = () => { show(i); box.showModal(); };
    gallery.appendChild(b);
  });
  document.querySelector("#work h1").textContent = slug === "all" ? "Work" : GALLERIES[slug].title;
}

function show(i) {
  current = (i + visible.length) % visible.length;
  const w = visible[current];
  document.getElementById("lb-img").src = w.src;
  document.getElementById("lb-img").alt = w.title;
  document.getElementById("lb-cap").textContent = `${w.title}, ${w.year}. ${w.medium}`;
}
document.getElementById("lb-close").onclick = () => box.close();
document.getElementById("lb-prev").onclick = () => show(current - 1);
document.getElementById("lb-next").onclick = () => show(current + 1);
// Click anywhere outside the image, caption and buttons to close
box.addEventListener("click", e => {
  if (!e.target.closest("img, button, #lb-cap")) box.close();
});
box.addEventListener("keydown", e => {
  if (e.key === "ArrowLeft") show(current - 1);
  if (e.key === "ArrowRight") show(current + 1);
});

// Swipe left/right in the viewer (touch devices)
let touchX = 0, touchY = 0;
box.addEventListener("touchstart", e => {
  touchX = e.changedTouches[0].clientX;
  touchY = e.changedTouches[0].clientY;
}, { passive: true });
box.addEventListener("touchend", e => {
  const dx = e.changedTouches[0].clientX - touchX;
  const dy = e.changedTouches[0].clientY - touchY;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(current + (dx < 0 ? 1 : -1));
}, { passive: true });

// Page switching by hash: #work, #work/paintings, #bio, #contact
function route() {
  const [page, sub] = location.hash.slice(1).split("/");
  const id = views.includes(page) ? page : "work";
  views.forEach(v => document.getElementById(v).hidden = v !== id);
  if (id === "work") renderGallery(GALLERIES[sub] ? sub : "all");
  document.querySelectorAll(".site-nav a, .menu-btn").forEach(a => {
    const on = a.matches(".menu-btn") ? id === "work" : a.getAttribute("href") === "#" + id;
    if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  menu.querySelectorAll("a").forEach(a => {
    const on = id === "work" && a.getAttribute("href") === (GALLERIES[sub] ? `#work/${sub}` : "#work");
    if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  setMenu(false);
  window.scrollTo(0, 0);
}
addEventListener("hashchange", route);
route();

// Contact form (sent through Web3Forms, which emails the message to you)
const form = document.getElementById("contact-form");
const statusEl = document.getElementById("form-status");
document.getElementById("access-key").value = SITE.formKey;
form.addEventListener("submit", async e => {
  e.preventDefault();
  if (!SITE.formKey || SITE.formKey.startsWith("YOUR_")) {
    statusEl.textContent = "The contact form isn’t set up yet. Add your access key in works.js.";
    return;
  }
  const btn = form.querySelector(".submit");
  btn.disabled = true;
  statusEl.textContent = "Sending…";
  try {
    const res = await fetch(form.action, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.message);
    form.reset();
    statusEl.textContent = "Thank you! Your message has been sent.";
  } catch (err) {
    statusEl.textContent = `Sorry, that didn’t send. Please try again or email ${SITE.email}.`;
  } finally {
    btn.disabled = false;
  }
});
