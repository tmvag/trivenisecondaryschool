import { programs, slides, notices } from "./data.js";

// Render academic programs wherever the program list is requested.
const programCards = document.getElementById("programCards");
if (programCards) {
  programCards.innerHTML = programs.map((program, index) => `
    <article class="card">
      <div class="number">${String(index + 1).padStart(2, "0")}</div>
      <h3>${program.title}</h3>
      <small>${program.classes}</small>
      <p>${program.description}</p>
    </article>
  `).join("");
}

// Render notices on the home page and the dedicated notices page.
const noticeList = document.getElementById("noticeList");
if (noticeList) {
  noticeList.innerHTML = notices.length
    ? notices.map((notice) => `
      <article class="notice">
        <div><strong>${notice.title}</strong><small>${notice.date || ""}</small></div>
        <span class="tag">${notice.category || "Notice"}</span>
      </article>
    `).join("")
    : '<div class="notice"><div><strong>No notices published yet</strong><small>New official school announcements will appear here.</small></div></div>';
}

// Home-page background slider. It is only initialised on the home page.
const hero = document.querySelector(".hero-home");
if (hero && slides.length) {
  let currentSlide = 0;
  const count = document.getElementById("slideCount");
  const showSlide = (index) => {
    currentSlide = (index + slides.length) % slides.length;
    hero.style.setProperty("--slide-image", `url("${slides[currentSlide].image}")`);
    if (count) count.textContent = `${String(currentSlide + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
  };
  document.getElementById("previousSlide")?.addEventListener("click", () => showSlide(currentSlide - 1));
  document.getElementById("nextSlide")?.addEventListener("click", () => showSlide(currentSlide + 1));
  showSlide(0);
  window.setInterval(() => showSlide(currentSlide + 1), 5000);
}

// Responsive navigation.
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
menuToggle?.addEventListener("click", () => {
  const open = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.textContent = open ? "×" : "☰";
});
mainNav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
  mainNav.classList.remove("open");
  menuToggle?.setAttribute("aria-expanded", "false");
  if (menuToggle) menuToggle.textContent = "☰";
}));

const year = document.getElementById("currentYear");
if (year) year.textContent = new Date().getFullYear();
