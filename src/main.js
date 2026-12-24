import { school, programs, slides, notices } from "./data.js";

// School name and introduction
document.querySelectorAll('[data-school="name"]').forEach((item) => item.textContent = school.name);
document.querySelectorAll('[data-school="about"]').forEach((item) => item.textContent = school.about);
document.title = school.name + " | त्रिवेणी माध्यमिक विद्यालय";

// Build the academic program cards from src/data.js
const programCards = document.getElementById("programCards");
programCards.innerHTML = programs.map((program, index) => `
  <article class="program-card">
    <div class="program-number">${String(index + 1).padStart(2, "0")}</div>
    <h3>${program.title}</h3>
    <small>${program.classes}</small>
    <p>${program.description}</p>
  </article>
`).join("");

// Build notices from src/data.js
const noticeList = document.getElementById("noticeList");
if (notices.length) {
  noticeList.innerHTML = notices.map((notice) => `
    <article class="notice-item">
      <div><strong>${notice.title}</strong><small>${notice.date || ""}</small></div>
      <span class="notice-tag">${notice.category || "Notice"}</span>
    </article>
  `).join("");
} else {
  noticeList.innerHTML = '<div class="notice-item"><div><strong>No notices published yet</strong><small>New school announcements will appear here.</small></div></div>';
}

// Simple image slider: changes automatically every five seconds.
let currentSlide = 0;
const heroImage = document.getElementById("heroImage");
const slideCount = document.getElementById("slideCount");
function showSlide(index) {
  currentSlide = (index + slides.length) % slides.length;
  heroImage.style.backgroundImage = `url("${slides[currentSlide].image}")`;
  slideCount.textContent = `${String(currentSlide + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
}
document.getElementById("previousSlide").addEventListener("click", () => showSlide(currentSlide - 1));
document.getElementById("nextSlide").addEventListener("click", () => showSlide(currentSlide + 1));
showSlide(0);
setInterval(() => showSlide(currentSlide + 1), 5000);

// Mobile navigation
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.textContent = isOpen ? "×" : "☰";
});
mainNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
  mainNav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.textContent = "☰";
}));

document.getElementById("currentYear").textContent = new Date().getFullYear();
