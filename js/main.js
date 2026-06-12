/* Luxe Beauty Studio — main.js
   Mobile nav, sticky header, active nav highlight,
   scroll reveal, and booking form validation. */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ===== Smooth scroll to sections ===== */
  function scrollToSection(target) {
    const header = document.getElementById("header");
    const headerH = header ? header.offsetHeight : 80;
    const top = target.getBoundingClientRect().top + window.scrollY - headerH - 12;

    window.scrollTo({
      top: Math.max(0, top),
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (e) {
      const id = link.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      scrollToSection(target);
      history.pushState(null, "", id);
    });
  });

  /* ===== Mobile navigation ===== */
  const navToggle = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("nav-menu");

  function closeMenu() {
    navMenu.classList.remove("open");
    navToggle.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  }

  navToggle.addEventListener("click", function () {
    const isOpen = navMenu.classList.toggle("open");
    navToggle.classList.toggle("open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  // Close when a nav link is clicked
  navMenu.addEventListener("click", function (e) {
    const link = e.target.closest(".nav__link");
    if (!link) return;
    closeMenu();
  });

  // Close on click outside the header
  document.addEventListener("click", function (e) {
    if (navMenu.classList.contains("open") && !e.target.closest(".header")) {
      closeMenu();
    }
  });

  /* ===== Scroll-linked UI (header shadow + progress bar) =====
     Single rAF-throttled handler so scrolling stays smooth. */
  const header = document.getElementById("header");
  const progressBar = document.getElementById("scroll-progress");
  let scrollTicking = false;

  function onScrollFrame() {
    scrollTicking = false;
    const y = window.scrollY;

    header.classList.toggle("scrolled", y > 20);

    if (progressBar) {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docH > 0 ? Math.min(y / docH, 1) : 0;
      progressBar.style.transform = "scaleX(" + pct + ")";
    }
  }

  window.addEventListener(
    "scroll",
    function () {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(onScrollFrame);
      }
    },
    { passive: true }
  );

  onScrollFrame();

  /* ===== Active nav link on scroll ===== */
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".nav__link");

  const sectionObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        navLinks.forEach(function (link) {
          link.classList.toggle(
            "active",
            link.getAttribute("href") === "#" + id
          );
        });
      });
    },
    { rootMargin: "-40% 0px -55% 0px" }
  );

  sections.forEach(function (section) {
    sectionObserver.observe(section);
  });

  /* ===== Scroll reveal (with stagger delays) ===== */
  const revealEls = document.querySelectorAll(".reveal");

  revealEls.forEach(function (el) {
    const delay = el.getAttribute("data-delay");
    if (delay) el.style.setProperty("--reveal-delay", delay + "ms");
  });

  if (prefersReducedMotion) {
    revealEls.forEach(function (el) {
      el.classList.add("visible");
    });
  } else {
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ===== Animated stat counters ===== */
  const statNumbers = document.querySelectorAll(".stats__number[data-count]");

  function animateCounter(el) {
    const target = parseInt(el.getAttribute("data-count"), 10);
    const duration = 1800;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * eased);
      if (progress < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  if (prefersReducedMotion) {
    statNumbers.forEach(function (el) {
      el.textContent = el.getAttribute("data-count");
    });
  } else {
    const statsObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    statNumbers.forEach(function (el) {
      statsObserver.observe(el);
    });
  }

  /* ===== Sparkle burst on form success ===== */
  function triggerSparkleBurst() {
    if (prefersReducedMotion) return;

    const container = document.getElementById("sparkle-burst");
    const colors = ["#9E4A5A", "#C4707F", "#C9A87C", "#141012"];
    const count = 24;

    for (let i = 0; i < count; i++) {
      const particle = document.createElement("span");
      particle.className = "sparkle-burst__particle";
      const angle = (Math.PI * 2 * i) / count;
      const dist = 80 + Math.random() * 120;
      particle.style.left = "50%";
      particle.style.top = "50%";
      particle.style.setProperty("--tx", Math.cos(angle) * dist + "px");
      particle.style.setProperty("--ty", Math.sin(angle) * dist + "px");
      particle.style.background = colors[i % colors.length];
      particle.style.width = 4 + Math.random() * 6 + "px";
      particle.style.height = particle.style.width;
      container.appendChild(particle);

      setTimeout(function () {
        particle.remove();
      }, 1000);
    }
  }

  /* ===== Booking form validation ===== */
  const form = document.getElementById("booking-form");
  const successMsg = document.getElementById("form-success");

  function setError(fieldId, message) {
    const field = document.getElementById(fieldId);
    const errorEl = form.querySelector('[data-error-for="' + fieldId + '"]');
    field.classList.toggle("invalid", Boolean(message));
    if (errorEl) errorEl.textContent = message || "";
  }

  function validate() {
    let valid = true;

    const name = form.name.value.trim();
    if (!name) {
      setError("name", "Please enter your name.");
      valid = false;
    } else {
      setError("name", "");
    }

    const email = form.email.value.trim();
    if (!email) {
      setError("email", "Please enter your email.");
      valid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("email", "Please enter a valid email address.");
      valid = false;
    } else {
      setError("email", "");
    }

    const phone = form.phone.value.trim();
    if (phone && !/^[\d\s()+\-.]{7,}$/.test(phone)) {
      setError("phone", "Please enter a valid phone number.");
      valid = false;
    } else {
      setError("phone", "");
    }

    if (!form.service.value) {
      setError("service", "Please choose a service.");
      valid = false;
    } else {
      setError("service", "");
    }

    const dateValue = form.date.value;
    if (!dateValue) {
      setError("date", "Please pick a preferred date.");
      valid = false;
    } else {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const chosen = new Date(dateValue + "T00:00:00");
      if (chosen < today) {
        setError("date", "Please choose today or a future date.");
        valid = false;
      } else {
        setError("date", "");
      }
    }

    return valid;
  }

  // Don't allow picking past dates in the date picker
  const dateInput = document.getElementById("date");
  const now = new Date();
  dateInput.min =
    now.getFullYear() +
    "-" +
    String(now.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(now.getDate()).padStart(2, "0");

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    successMsg.hidden = true;

    if (!validate()) {
      const firstInvalid = form.querySelector(".invalid");
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    // No backend — show confirmation and reset
    form.reset();
    successMsg.hidden = false;
    triggerSparkleBurst();
    successMsg.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  // Clear a field's error as the user fixes it
  form.addEventListener("input", function (e) {
    if (e.target.id) setError(e.target.id, "");
  });
})();
