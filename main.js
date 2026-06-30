(function () {
  "use strict";

  var data = window.__BRAND__ || {};

  var $ = function (sel, scope) { return (scope || document).querySelector(sel); };
  var $$ = function (sel, scope) { return Array.from((scope || document).querySelectorAll(sel)); };
  var escHTML = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  };

  function safe(fn, name) {
    try { fn(); } catch (e) { console.warn("[" + name + "]", e); }
  }

  /* ── NAV ── */
  function initNav() {
    var nav = $("#nav");
    var toggle = $(".nav-toggle");
    var links = $(".nav-links");
    if (!nav) return;

    window.addEventListener("scroll", function () {
      nav.classList.toggle("is-scrolled", window.scrollY > 40);
    }, { passive: true });

    if (toggle && links) {
      toggle.addEventListener("click", function () {
        var open = links.classList.toggle("is-open");
        toggle.classList.toggle("is-open", open);
        toggle.setAttribute("aria-expanded", open);
        document.body.style.overflow = open ? "hidden" : "";
      });

      $$("a", links).forEach(function (a) {
        a.addEventListener("click", function () {
          links.classList.remove("is-open");
          toggle.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
          document.body.style.overflow = "";
        });
      });
    }
  }

  /* ── SMOOTH SCROLL ── */
  function initSmoothScroll() {
    document.addEventListener("click", function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute("href");
      if (!id || id === "#") return;
      var el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      var navOffset = 80;
      window.scrollTo({
        top: el.getBoundingClientRect().top + window.scrollY - navOffset,
        behavior: "smooth"
      });
    });
  }

  /* ── REVEALS ── */
  function initReveals() {
    var items = $$(".reveal");
    if (!items.length) return;

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -4% 0px" });

    items.forEach(function (el) { io.observe(el); });

    setTimeout(function () {
      items.forEach(function (el) {
        if (!el.classList.contains("is-visible") && el.getBoundingClientRect().top < window.innerHeight) {
          el.classList.add("is-visible");
        }
      });
    }, 6000);
  }

  /* ── TESTIMONIALS ── */
  function mountTestimonials() {
    var target = $("[data-testimonials]");
    if (!target || target.children.length > 0 || !data.testimonials) return;

    target.innerHTML = data.testimonials.map(function (t) {
      var stars = "";
      for (var i = 0; i < t.stars; i++) {
        stars += '<svg viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14l-5-4.87 6.91-1.01L12 2z"/></svg>';
      }
      return '<div class="testimonial-card reveal">' +
        '<div class="testimonial-stars">' + stars + '</div>' +
        '<p class="testimonial-text">"' + escHTML(t.text) + '"</p>' +
        '<div class="testimonial-author">' +
          '<strong>' + escHTML(t.name) + '</strong>' +
          '<span>' + escHTML(t.treatment) + '</span>' +
        '</div>' +
      '</div>';
    }).join("");
  }

  /* ── FAQ ── */
  function mountFAQ() {
    var target = $("[data-faq]");
    if (!target || target.children.length > 0 || !data.faqs) return;

    target.innerHTML = data.faqs.map(function (faq) {
      return '<div class="faq-item">' +
        '<button class="faq-q" aria-expanded="false">' +
          '<span>' + escHTML(faq.q) + '</span>' +
          '<span class="faq-q-icon"></span>' +
        '</button>' +
        '<div class="faq-a">' +
          '<div class="faq-a-inner">' + escHTML(faq.a) + '</div>' +
        '</div>' +
      '</div>';
    }).join("");
  }

  function initFAQ() {
    var items = $$(".faq-item");
    items.forEach(function (item) {
      var btn = $(".faq-q", item);
      var answer = $(".faq-a", item);
      if (!btn || !answer) return;

      btn.addEventListener("click", function () {
        var isOpen = item.classList.contains("is-open");

        items.forEach(function (other) {
          other.classList.remove("is-open");
          var otherA = $(".faq-a", other);
          var otherBtn = $(".faq-q", other);
          if (otherA) otherA.style.maxHeight = "0";
          if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
        });

        if (!isOpen) {
          item.classList.add("is-open");
          answer.style.maxHeight = answer.scrollHeight + "px";
          btn.setAttribute("aria-expanded", "true");
        }
      });
    });
  }

  /* ── BEFORE/AFTER SLIDER ── */
  function initBA() {
    $$("[data-ba]").forEach(function (slider) {
      var before = $(".ba-before", slider);
      var handle = $(".ba-handle", slider);
      if (!before || !handle) return;

      var isDragging = false;

      function setPosition(x) {
        var rect = slider.getBoundingClientRect();
        var pct = Math.max(0, Math.min(100, ((x - rect.left) / rect.width) * 100));
        before.style.clipPath = "inset(0 " + (100 - pct) + "% 0 0)";
        handle.style.left = pct + "%";
      }

      slider.addEventListener("mousedown", function (e) {
        e.preventDefault();
        isDragging = true;
        setPosition(e.clientX);
      });
      window.addEventListener("mousemove", function (e) {
        if (isDragging) {
          e.preventDefault();
          setPosition(e.clientX);
        }
      });
      window.addEventListener("mouseup", function () { isDragging = false; });

      slider.addEventListener("touchstart", function (e) {
        isDragging = true;
        setPosition(e.touches[0].clientX);
      }, { passive: true });
      slider.addEventListener("touchmove", function (e) {
        if (isDragging) setPosition(e.touches[0].clientX);
      }, { passive: true });
      slider.addEventListener("touchend", function () { isDragging = false; });
    });
  }

  /* ── BOOKING CALENDAR ── */
  function initBooking() {
    var daysContainer = $("#booking-days");
    var monthLabel = $("#booking-month-label");
    var prevBtn = $("#booking-prev");
    var nextBtn = $("#booking-next");
    var slotsWrap = $("#booking-slots");
    var formWrap = $("#booking-form-wrap");
    var form = $("#booking-form");
    var successWrap = $("#booking-success");
    if (!daysContainer || !monthLabel) return;

    var MONTHS = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
    var today = new Date();
    var currentMonth = today.getMonth();
    var currentYear = today.getFullYear();
    var selectedDate = null;
    var selectedSlot = null;

    function render() {
      var first = new Date(currentYear, currentMonth, 1);
      var lastDay = new Date(currentYear, currentMonth + 1, 0).getDate();
      var startDay = (first.getDay() + 6) % 7;

      monthLabel.textContent = MONTHS[currentMonth] + " " + currentYear;
      prevBtn.disabled = (currentMonth === today.getMonth() && currentYear === today.getFullYear());

      var html = "";
      for (var i = 0; i < startDay; i++) html += '<button disabled></button>';
      for (var d = 1; d <= lastDay; d++) {
        var date = new Date(currentYear, currentMonth, d);
        var isPast = date < new Date(today.getFullYear(), today.getMonth(), today.getDate());
        var isSunday = date.getDay() === 0;
        var isToday = d === today.getDate() && currentMonth === today.getMonth() && currentYear === today.getFullYear();
        var isSelected = selectedDate && d === selectedDate.getDate() && currentMonth === selectedDate.getMonth() && currentYear === selectedDate.getFullYear();
        var cls = [];
        if (isToday) cls.push("is-today");
        if (isSelected) cls.push("is-selected");
        if (isPast || isSunday) {
          html += '<button disabled class="' + cls.join(" ") + '">' + d + '</button>';
        } else {
          html += '<button data-day="' + d + '" class="' + cls.join(" ") + '">' + d + '</button>';
        }
      }
      daysContainer.innerHTML = html;
    }

    prevBtn.addEventListener("click", function () {
      currentMonth--;
      if (currentMonth < 0) { currentMonth = 11; currentYear--; }
      render();
    });
    nextBtn.addEventListener("click", function () {
      currentMonth++;
      if (currentMonth > 11) { currentMonth = 0; currentYear++; }
      render();
    });

    daysContainer.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-day]");
      if (!btn) return;
      selectedDate = new Date(currentYear, currentMonth, parseInt(btn.dataset.day));
      render();
      if (slotsWrap) slotsWrap.hidden = false;
      if (formWrap) formWrap.hidden = true;
    });

    if (slotsWrap) {
      slotsWrap.addEventListener("click", function (e) {
        var btn = e.target.closest(".slot:not(:disabled)");
        if (!btn) return;
        selectedSlot = btn.dataset.time;
        $$(".slot", slotsWrap).forEach(function (s) { s.classList.remove("is-selected"); });
        btn.classList.add("is-selected");
        if (formWrap) formWrap.hidden = false;
      });
    }

    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var inputs = $$(".booking-input", form);
        var name = inputs[0] ? inputs[0].value.trim() : "";
        var phone = inputs[1] ? inputs[1].value.trim() : "";
        if (!name || !phone) return;

        var dateStr = selectedDate ? selectedDate.getDate() + "/" + (selectedDate.getMonth()+1) + "/" + selectedDate.getFullYear() : "";
        var msg = "Hola Dra. Lucero, soy " + name + ". Quiero agendar una cita para el " + dateStr + " a las " + (selectedSlot || "") + ". Mi telefono es " + phone + ".";
        var waUrl = "https://wa.me/" + (data.whatsapp || "51931562638") + "?text=" + encodeURIComponent(msg);
        window.open(waUrl, "_blank");

        if (slotsWrap) slotsWrap.hidden = true;
        if (formWrap) formWrap.hidden = true;
        if (successWrap) successWrap.hidden = false;
      });
    }

    render();
  }

  /* ── GSAP SCROLL ANIMATIONS ── */
  function initGSAP() {
    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
  }

  /* ── HERO ENTRANCE (CSS-driven) ── */
  function initHeroEntrance() {
    var heroText = $(".hero-text");
    var heroImg = $(".hero-img-card");
    if (heroText) heroText.classList.add("hero-animate-in");
    if (heroImg) setTimeout(function () { heroImg.classList.add("hero-animate-in"); }, 300);
  }

  /* ── BOOT ── */
  function boot() {
    safe(mountTestimonials, "mountTestimonials");
    safe(mountFAQ, "mountFAQ");

    safe(initNav, "initNav");
    safe(initSmoothScroll, "initSmoothScroll");
    safe(initReveals, "initReveals");
    safe(initBA, "initBA");
    safe(initFAQ, "initFAQ");
    safe(initBooking, "initBooking");
    safe(initGSAP, "initGSAP");
    safe(initHeroEntrance, "initHeroEntrance");

    document.documentElement.classList.add("is-ready");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
