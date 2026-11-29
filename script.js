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

// Viewer: three slides (previous, current, next) in a track that follows your finger
const track = box.querySelector(".track");
const DUR = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 280;
let animating = false;
const mod = n => (n + visible.length) % visible.length;

function fill(slide, i) {
  const w = visible[mod(i)];
  slide.firstElementChild.src = w.src;
  slide.firstElementChild.alt = w.title;
}
function caption() {
  const w = visible[current];
  document.getElementById("lb-cap").textContent = `${w.title}, ${w.year}. ${w.medium}`;
}
function show(i) {
  current = mod(i);
  const [prev, cur, next] = track.children;
  fill(prev, current - 1); fill(cur, current); fill(next, current + 1);
  track.style.transition = "none";
  track.style.transform = "translateX(-100%)";
  caption();
}
function settle(percent) {
  track.getBoundingClientRect(); // lock in the current position before animating
  track.style.transition = DUR ? `transform ${DUR}ms ease-out` : "none";
  track.style.transform = `translateX(${percent}%)`;
}
function go(dir) {
  if (animating || visible.length < 2) return;
  animating = true;
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    track.removeEventListener("transitionend", finish);
    current = mod(current + dir);
    // Rotate the slides so the image on screen never reloads (no flicker)
    if (dir > 0) { track.appendChild(track.firstElementChild); fill(track.lastElementChild, current + 1); }
    else { track.insertBefore(track.lastElementChild, track.firstElementChild); fill(track.firstElementChild, current - 1); }
    track.style.transition = "none";
    track.style.transform = "translateX(-100%)";
    caption();
    animating = false;
  };
  track.addEventListener("transitionend", finish);
  settle(dir > 0 ? -200 : 0);
  if (DUR) setTimeout(finish, DUR + 80); else finish();
}

document.getElementById("lb-close").onclick = () => box.close();
document.getElementById("lb-prev").onclick = () => go(-1);
document.getElementById("lb-next").onclick = () => go(1);
// Click anywhere outside the image, caption and buttons to close
box.addEventListener("click", e => {
  if (!e.target.closest("img, button, #lb-cap")) box.close();
});
box.addEventListener("keydown", e => {
  if (e.key === "ArrowLeft") go(-1);
  if (e.key === "ArrowRight") go(1);
});

// Drag to move between works (touch devices)
let startX = 0, startY = 0, startT = 0, dragX = 0, mode = null;
box.addEventListener("touchstart", e => {
  if (animating || visible.length < 2 || e.touches.length > 1) { mode = "ignore"; return; }
  startX = e.touches[0].clientX; startY = e.touches[0].clientY;
  startT = Date.now(); dragX = 0; mode = null;
}, { passive: true });
box.addEventListener("touchmove", e => {
  if (mode === "ignore") return;
  dragX = e.touches[0].clientX - startX;
  const dy = e.touches[0].clientY - startY;
  if (!mode && (Math.abs(dragX) > 8 || Math.abs(dy) > 8)) mode = Math.abs(dragX) > Math.abs(dy) ? "drag" : "ignore";
  if (mode === "drag") {
    track.style.transition = "none";
    track.style.transform = `translateX(calc(-100% + ${dragX}px))`;
  }
}, { passive: true });
function release() {
  if (mode !== "drag") { mode = null; return; }
  mode = null;
  const fast = Math.abs(dragX) / Math.max(Date.now() - startT, 1) > 0.4;
  if (Math.abs(dragX) > box.clientWidth * 0.2 || (fast && Math.abs(dragX) > 30)) {
    go(dragX < 0 ? 1 : -1);
  } else {
    animating = true;            // snap back to the current work
    settle(-100);
    setTimeout(() => { animating = false; }, DUR);
  }
}
box.addEventListener("touchend", release);
box.addEventListener("touchcancel", release);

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
