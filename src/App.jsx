import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { programs, slides, notices } from "./data.js";
import Home from "./pages/Home.jsx";
import About from "./pages/About.jsx";
import Programs from "./pages/Programs.jsx";
import Principal from "./pages/Principal.jsx";
import Notices from "./pages/Notices.jsx";
import Gallery from "./pages/Gallery.jsx";
import Admissions from "./pages/Admissions.jsx";
import Contact from "./pages/Contact.jsx";

function PageEffects() {
  const { pathname } = useLocation();

  useEffect(() => {
    const programCards = document.getElementById("programCards");
    if (programCards) {
      programCards.innerHTML = programs.map((program, index) => `
        <article class="card">
          <div class="number">${String(index + 1).padStart(2, "0")}</div>
          <h3>${program.title}</h3>
          <small>${program.classes}</small>
          <p>${program.description}</p>
        </article>`).join("");
    }

    const noticeList = document.getElementById("noticeList");
    if (noticeList) {
      noticeList.innerHTML = notices.length ? notices.map(notice => `
        <article class="notice">
          <div><strong>${notice.title}</strong><small>${notice.date || ""}</small></div>
          <span class="tag">${notice.category || "Notice"}</span>
        </article>`).join("") : '<div class="notice"><div><strong>No notices published yet</strong><small>New official school announcements will appear here.</small></div></div>';
    }

    const hero = document.querySelector(".hero-home");
    if (hero && slides.length) {
      let currentSlide = 0;
      const count = document.getElementById("slideCount");
      const showSlide = index => {
        currentSlide = (index + slides.length) % slides.length;
        hero.style.setProperty("--slide-image", `url("${slides[currentSlide].image}")`);
        if (count) count.textContent = `${String(currentSlide + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
      };
      document.getElementById("previousSlide")?.addEventListener("click", () => showSlide(currentSlide - 1));
      document.getElementById("nextSlide")?.addEventListener("click", () => showSlide(currentSlide + 1));
      showSlide(0);
      const timer = window.setInterval(() => showSlide(currentSlide + 1), 5000);
      return () => window.clearInterval(timer);
    }
  }, [pathname]);

  useEffect(() => {
    const toggle = document.getElementById("menuToggle");
    const nav = document.getElementById("mainNav");
    if (!toggle || !nav) return;
    const onToggle = () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? "×" : "☰";
    };
    const close = () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.textContent = "☰";
    };
    toggle.addEventListener("click", onToggle);
    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", close));
    const year = document.getElementById("currentYear");
    if (year) year.textContent = new Date().getFullYear();
    return () => {
      toggle.removeEventListener("click", onToggle);
      nav.querySelectorAll("a").forEach(link => link.removeEventListener("click", close));
    };
  }, [pathname]);

  return null;
}

export default function App() {
  return <BrowserRouter><PageEffects /><Routes>
    <Route path="/" element={<Home />} />
    <Route path="/about" element={<About />} />
    <Route path="/programs" element={<Programs />} />
    <Route path="/principal" element={<Principal />} />
    <Route path="/notices" element={<Notices />} />
    <Route path="/gallery" element={<Gallery />} />
    <Route path="/admissions" element={<Admissions />} />
    <Route path="/contact" element={<Contact />} />
    <Route path="*" element={<Home />} />
  </Routes></BrowserRouter>;
}
