const gallery = document.getElementById("gallery");
const filters = document.getElementById("filters");
const box = document.getElementById("lightbox");
let visible = [];
let current = 0;

document.getElementById("site-name").textContent = SITE.name;
document.querySelector(".tagline").textContent = SITE.tagline;
document.getElementById("year").textContent = new Date().getFullYear();
document.title = `${SITE.name} — Artist Portfolio`;

function render(category) {
  visible = WORKS.filter(w => category === "All" || w.category === category);
  gallery.innerHTML = "";
  visible.forEach((w, i) => {
    const fig = document.createElement("figure");
    fig.className = "work";
    fig.innerHTML = `
      <button type="button" aria-label="View ${w.title}">
        <img src="${w.image}" alt="${w.alt || w.title}" loading="lazy">
      </button>
      <figcaption>${w.title}<br><span class="meta">${w.year}, ${w.medium}</span></figcaption>`;
    fig.querySelector("button").addEventListener("click", () => open(i));
    gallery.appendChild(fig);
  });
}

function buildFilters() {
  const cats = ["All", ...new Set(WORKS.map(w => w.category))];
  cats.forEach((c, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = c;
    b.setAttribute("aria-pressed", i === 0);
    b.addEventListener("click", () => {
      filters.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b));
      render(c);
    });
    filters.appendChild(b);
  });
}

function show(i) {
  current = (i + visible.length) % visible.length;
  const w = visible[current];
  document.getElementById("lb-img").src = w.image;
  document.getElementById("lb-img").alt = w.alt || w.title;
  document.getElementById("lb-cap").textContent = `${w.title}, ${w.year}. ${w.medium}`;
}
function open(i) { show(i); box.showModal(); }

document.getElementById("lb-close").onclick = () => box.close();
document.getElementById("lb-prev").onclick = () => show(current - 1);
document.getElementById("lb-next").onclick = () => show(current + 1);
box.addEventListener("keydown", e => {
  if (e.key === "ArrowLeft") show(current - 1);
  if (e.key === "ArrowRight") show(current + 1);
});

buildFilters();
render("All");
