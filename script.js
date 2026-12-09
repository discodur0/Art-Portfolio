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
  resetZoom();
}
function settle(percent) {
  track.getBoundingClientRect(); // lock in the current position before animating
  track.style.transition = DUR ? `transform ${DUR}ms ease-out` : "none";
  track.style.transform = `translateX(${percent}%)`;
}
function go(dir) {
  if (animating || visible.length < 2) return;
  if (zoom !== 1) resetZoom();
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
    resetZoom();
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

// Touch gestures: drag to change work, pinch or double-tap to zoom, drag to pan while zoomed
const stage = box.querySelector(".stage");
const MAX_ZOOM = 4;
let zoom = 1, panX = 0, panY = 0;
let mode = null, startX = 0, startY = 0, startT = 0, dragX = 0, dragY = 0;
let pinch = null, panStart = null, lastTap = 0;
const zoomImg = () => track.children[1].firstElementChild;
const dist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
const mid = t => ({ x: (t[0].clientX + t[1].clientX) / 2, y: (t[0].clientY + t[1].clientY) / 2 });

function resetStage() {
  stage.style.transition = "none";
  stage.style.transform = "";
  stage.style.opacity = "";
}
box.addEventListener("close", resetStage);

function applyZoom(animate) {
  const img = zoomImg();
  img.style.transition = animate ? "transform .2s ease-out" : "none";
  img.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom})`;
}
function resetZoom() {
  zoom = 1; panX = panY = 0;
  track.querySelectorAll("img").forEach(i => { i.style.transition = "none"; i.style.transform = ""; });
}
function clampPan() {
  const img = zoomImg();
  const limX = Math.max(0, (img.offsetWidth * zoom - stage.clientWidth) / 2);
  const limY = Math.max(0, (img.offsetHeight * zoom - stage.clientHeight) / 2);
  panX = Math.min(limX, Math.max(-limX, panX));
  panY = Math.min(limY, Math.max(-limY, panY));
}
// Zoom to z, keeping the screen point (px, py) fixed
function zoomAt(z, px, py) {
  const r = zoomImg().getBoundingClientRect();
  const ox = r.left + r.width / 2 - panX, oy = r.top + r.height / 2 - panY;
  panX = px - ox - z * (px - ox - panX) / zoom;
  panY = py - oy - z * (py - oy - panY) / zoom;
  zoom = z;
  clampPan();
  applyZoom(true);
}

box.addEventListener("touchstart", e => {
  if (e.target.closest("button") || animating || e.touches.length > 2) { mode = "ignore"; return; }
  if (e.touches.length === 2) {
    if (mode === "drag" || mode === "dismiss") { track.style.transition = "none"; track.style.transform = "translateX(-100%)"; resetStage(); }
    const r = zoomImg().getBoundingClientRect(), c = mid(e.touches);
    pinch = { d: dist(e.touches), z: zoom, px: panX, py: panY, cx: c.x, cy: c.y,
              ox: r.left + r.width / 2 - panX, oy: r.top + r.height / 2 - panY };
    mode = "pinch";
    return;
  }
  startX = e.touches[0].clientX; startY = e.touches[0].clientY;
  startT = Date.now(); dragX = 0; mode = null;
  panStart = { x: panX, y: panY };
}, { passive: true });

box.addEventListener("touchmove", e => {
  if (mode === "pinch" && e.touches.length === 2) {
    const c = mid(e.touches);
    zoom = Math.min(MAX_ZOOM, Math.max(0.7, pinch.z * dist(e.touches) / pinch.d));
    panX = c.x - pinch.ox - zoom * (pinch.cx - pinch.ox - pinch.px) / pinch.z;
    panY = c.y - pinch.oy - zoom * (pinch.cy - pinch.oy - pinch.py) / pinch.z;
    clampPan();
    applyZoom(false);
    return;
  }
  if (mode === "ignore" || e.touches.length !== 1) return;
  const dx = e.touches[0].clientX - startX, dy = e.touches[0].clientY - startY;
  if (zoom > 1) {                                   // zoomed in: move the image around
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) mode = "pan";
    panX = panStart.x + dx; panY = panStart.y + dy;
    clampPan();
    applyZoom(false);
    return;
  }
  dragX = dx; dragY = dy;                           // not zoomed: sideways = next/previous, vertical = close
  if (!mode && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
    if (Math.abs(dy) > Math.abs(dx)) mode = "dismiss";
    else mode = visible.length > 1 ? "drag" : "ignore";
  }
  if (mode === "drag") {
    track.style.transition = "none";
    track.style.transform = `translateX(calc(-100% + ${dx}px))`;
  } else if (mode === "dismiss") {
    stage.style.transition = "none";
    stage.style.transform = `translateY(${dy}px)`;
    stage.style.opacity = 1 - Math.min(Math.abs(dy) / (box.clientHeight * 0.6), 0.7);
  }
}, { passive: true });

function endTouch(e) {
  if (e.touches.length > 0) { if (mode === "pinch") mode = "ignore"; return; } // wait for all fingers to lift
  const was = mode;
  mode = null;
  if (was === "pinch") {
    if (zoom < 1.05) { zoom = 1; panX = panY = 0; } else clampPan();
    applyZoom(true);
  } else if (was === "drag") {
    const fast = Math.abs(dragX) / Math.max(Date.now() - startT, 1) > 0.4;
    if (Math.abs(dragX) > box.clientWidth * 0.2 || (fast && Math.abs(dragX) > 30)) {
      go(dragX < 0 ? 1 : -1);
    } else {
      animating = true;                             // snap back to the current work
      settle(-100);
      setTimeout(() => { animating = false; }, DUR);
    }
  } else if (was === "dismiss") {
    const fast = Math.abs(dragY) / Math.max(Date.now() - startT, 1) > 0.5;
    if (Math.abs(dragY) > box.clientHeight * 0.2 || (fast && Math.abs(dragY) > 40)) {
      animating = true;                             // slide off screen, then close
      stage.style.transition = DUR ? `transform ${DUR}ms ease-in, opacity ${DUR}ms ease-in` : "none";
      stage.style.transform = `translateY(${dragY < 0 ? -box.clientHeight : box.clientHeight}px)`;
      stage.style.opacity = 0;
      setTimeout(() => { box.close(); animating = false; }, DUR);
    } else {                                        // not far enough: spring back
      stage.style.transition = "transform .2s ease-out, opacity .2s ease-out";
      stage.style.transform = "";
      stage.style.opacity = "";
    }
  } else if (was === null && e.type === "touchend" && e.target.closest("img")) {
    const now = Date.now();                         // double-tap toggles zoom
    if (now - lastTap < 300) {
      if (zoom > 1) { zoom = 1; panX = panY = 0; applyZoom(true); }
      else zoomAt(2.5, e.changedTouches[0].clientX, e.changedTouches[0].clientY);
      lastTap = 0;
    } else lastTap = now;
  }
}
box.addEventListener("touchend", endTouch);
box.addEventListener("touchcancel", endTouch);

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
