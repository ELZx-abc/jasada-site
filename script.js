"use strict";

(() => {
  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const THEME_STORAGE_KEY = "jasada_dashboard_theme_v2";
  const STORAGE_KEY_AUTH = "jasada_site_is_owner";
  const DEFAULT_PIN_HASH = "03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4";
  const IMAGE_BUCKET = "work-images";
  const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
  const SUPPORTED_EXTENSIONS = new Set(["jpg", "jpeg", "png", "webp"]);

  // Apply theme (Dark Monochrome default to match reel aesthetic)
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  document.documentElement.dataset.theme = savedTheme === "light" ? "light" : "dark";

  // Helper: safe element builder
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function formatDate(value) {
    if (!value) return "";
    const parts = String(value).split("-");
    if (parts.length !== 3) return String(value);
    return `${Number(parts[2])}/${Number(parts[1])}/${parts[0]}`;
  }

  async function sha256(value) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
    return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
  }

  // Exact GSAP clip-path elastic slidePill (matching src/motion.ts from the reel)
  function slidePill(pill, target, axis = "vertical", instant = false) {
    if (!pill || !target || !pill.parentElement) return;
    const box = pill.parentElement;
    if (box.offsetWidth === 0 || box.offsetHeight === 0) return;

    const to = {
      l: target.offsetLeft,
      t: target.offsetTop,
      r: Math.max(0, box.offsetWidth - (target.offsetLeft + target.offsetWidth)),
      b: Math.max(0, box.offsetHeight - (target.offsetTop + target.offsetHeight))
    };
    const radius = pill.dataset.radius || (axis === "vertical" ? "11px" : "9px");
    const clip = (e) =>
      `inset(${Math.max(0, e.t)}px ${Math.max(0, e.r)}px ${Math.max(0, e.b)}px ${Math.max(0, e.l)}px round ${radius})`;

    const prev = pill.__edges;
    pill.__edges = to;

    if (!prev || instant || reducedMotion || typeof window.gsap === "undefined") {
      pill.__state = { ...to };
      pill.style.clipPath = clip(to);
      pill.classList.add("is-ready");
      return;
    }

    const st = pill.__state || (pill.__state = { ...prev });
    window.gsap.killTweensOf(st);
    const paint = () => {
      pill.style.clipPath = clip(st);
    };

    let leadProp;
    let trailProp;
    if (axis === "vertical") {
      [leadProp, trailProp] = to.t >= prev.t ? ["b", "t"] : ["t", "b"];
      st.l = to.l;
      st.r = to.r;
    } else {
      [leadProp, trailProp] = to.l >= prev.l ? ["r", "l"] : ["l", "r"];
      st.t = to.t;
      st.b = to.b;
    }

    pill.classList.add("is-ready");
    window.gsap.to(st, {
      [leadProp]: to[leadProp],
      duration: 0.36,
      ease: "power3.out",
      onUpdate: paint
    });
    window.gsap.to(st, {
      [trailProp]: to[trailProp],
      duration: 0.55,
      ease: "power3.out",
      onUpdate: paint
    });
  }

  function showToast(message) {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const item = el("div", "toast-item", message);
    container.append(item);
    if (!reducedMotion && typeof window.gsap !== "undefined") {
      window.gsap.fromTo(item, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.25, ease: "power2.out" });
      window.setTimeout(() => {
        window.gsap.to(item, {
          opacity: 0,
          y: 8,
          duration: 0.22,
          onComplete: () => item.remove()
        });
      }, 2400);
    } else {
      window.setTimeout(() => item.remove(), 2500);
    }
  }

  // Centralized GSAP choreography helpers
  function staggerReveal(targets, { y = 16, x = 0, scale = 0.98, duration = 0.48, stagger = 0.055, delay = 0, ease = "power3.out" } = {}) {
    const list = Array.from(targets || []).filter(Boolean);
    if (!list.length || reducedMotion || typeof window.gsap === "undefined") return;
    window.gsap.killTweensOf(list);
    window.gsap.fromTo(
      list,
      { opacity: 0, y, x, scale },
      { opacity: 1, y: 0, x: 0, scale: 1, duration, stagger, delay, ease, clearProps: "transform" }
    );
  }

  function runTypewriter(targetEl, fullText) {
    if (!targetEl) return;
    if (targetEl.__typeTimer) {
      window.clearInterval(targetEl.__typeTimer);
      targetEl.__typeTimer = null;
    }
    if (reducedMotion || !fullText) {
      targetEl.textContent = fullText || "";
      return;
    }
    const chars = "Segmenter" in Intl
      ? Array.from(new Intl.Segmenter("th", { granularity: "grapheme" }).segment(fullText), (p) => p.segment)
      : Array.from(fullText);
    targetEl.textContent = "";
    const textSpan = document.createElement("span");
    const cursorSpan = el("span", "typing-cursor");
    cursorSpan.setAttribute("aria-hidden", "true");
    targetEl.append(textSpan, cursorSpan);
    let idx = 0;
    targetEl.__typeTimer = window.setInterval(() => {
      textSpan.textContent += chars[idx];
      idx += 1;
      if (idx >= chars.length) {
        window.clearInterval(targetEl.__typeTimer);
        targetEl.__typeTimer = null;
      }
    }, 34);
  }

  function animateModalOpen(dialog) {
    if (!dialog || reducedMotion || typeof window.gsap === "undefined") return;
    const inner = dialog.firstElementChild;
    if (!inner) return;
    window.gsap.killTweensOf(inner);
    window.gsap.fromTo(
      inner,
      { opacity: 0, y: 18, scale: 0.94 },
      { opacity: 1, y: 0, scale: 1, duration: 0.34, ease: "back.out(1.4)", clearProps: "transform" }
    );
  }

  const canHoverFine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  function initGlobalCursor() {
    if (reducedMotion || !canHoverFine || document.getElementById("cursor-ring")) return;
    const aura = el("div", "cursor-aura");
    aura.id = "cursor-aura";
    const ring = el("div", "cursor-ring");
    ring.id = "cursor-ring";
    document.body.append(aura, ring);

    const hasGsap = typeof window.gsap !== "undefined";
    const moveRingX = hasGsap ? window.gsap.quickTo(ring, "left", { duration: 0.16, ease: "power3.out" }) : (v) => { ring.style.left = `${v}px`; };
    const moveRingY = hasGsap ? window.gsap.quickTo(ring, "top", { duration: 0.16, ease: "power3.out" }) : (v) => { ring.style.top = `${v}px`; };
    const moveAuraX = hasGsap ? window.gsap.quickTo(aura, "left", { duration: 0.52, ease: "power2.out" }) : (v) => { aura.style.left = `${v}px`; };
    const moveAuraY = hasGsap ? window.gsap.quickTo(aura, "top", { duration: 0.52, ease: "power2.out" }) : (v) => { aura.style.top = `${v}px`; };

    window.addEventListener("pointermove", (e) => {
      if (e.target instanceof Element && e.target.closest("iframe, .address-map-frame")) {
        ring.classList.remove("is-visible");
        aura.classList.remove("is-visible");
        return;
      }
      aura.classList.add("is-visible");
      ring.classList.add("is-visible");
      moveRingX(e.clientX);
      moveRingY(e.clientY);
      moveAuraX(e.clientX);
      moveAuraY(e.clientY);

      const interactive = e.target instanceof Element
        ? e.target.closest("button, a, .work-list-item, .address-chip, .activity-photo-btn, .hero-chart-dot, .feed-row, .kpi-card, .mono-tag")
        : null;
      ring.classList.toggle("is-hovering", Boolean(interactive));
    }, { passive: true });

    window.addEventListener("pointerdown", () => ring.classList.add("is-pressed"), { passive: true });
    window.addEventListener("pointerup", () => ring.classList.remove("is-pressed"), { passive: true });
    window.addEventListener("blur", () => {
      ring.classList.remove("is-visible");
      aura.classList.remove("is-visible");
    });
    document.addEventListener("pointerout", (e) => {
      const rel = e.relatedTarget;
      if (!rel || (rel instanceof Element && rel.closest("iframe, .address-map-frame"))) {
        ring.classList.remove("is-visible", "is-hovering");
        aura.classList.remove("is-visible");
      }
    });
    document.addEventListener("mouseleave", () => {
      ring.classList.remove("is-visible", "is-hovering");
      aura.classList.remove("is-visible");
    });
  }

  function bindHoverPill(host, itemSelector) {
    if (!host || host.dataset.hoverPillBound || reducedMotion || !canHoverFine) return;
    host.dataset.hoverPillBound = "1";
    let hoverPill = host.querySelector(".hover-pill");
    if (!hoverPill) {
      hoverPill = el("div", "hover-pill");
      hoverPill.dataset.radius = host.classList.contains("segmented-bar") ? "9px" : "11px";
      hoverPill.setAttribute("aria-hidden", "true");
      host.prepend(hoverPill);
    }
    const axis = host.classList.contains("segmented-bar") ? "horizontal" : "vertical";
    host.querySelectorAll(itemSelector).forEach((item) => {
      item.addEventListener("pointerenter", () => {
        if (item.classList.contains("is-active")) {
          hoverPill.classList.remove("is-visible");
          return;
        }
        hoverPill.classList.add("is-visible");
        slidePill(hoverPill, item, axis, !hoverPill.__edges);
      });
    });
    host.addEventListener("pointerleave", () => {
      hoverPill.classList.remove("is-visible");
    });
  }

  function attachPointerEffects(scope = document) {
    if (reducedMotion || !canHoverFine) return;
    scope.querySelectorAll(".card-surface:not(#profile-address-section), .kpi-card, .work-grid-card, .timeline-card, .activity-section-card, .profile-dl-item").forEach((card) => {
      if (card.dataset.spotlightBound) return;
      card.dataset.spotlightBound = "1";
      card.classList.add("has-spotlight");
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--card-px", `${e.clientX - rect.left}px`);
        card.style.setProperty("--card-py", `${e.clientY - rect.top}px`);
      });
    });

    scope.querySelectorAll(".hero-focal-card, .profile-identity-card, .timeline-card, .work-grid-card, .kpi-card").forEach((card) => {
      if (card.dataset.tiltBound) return;
      card.dataset.tiltBound = "1";
      card.classList.add("has-tilt");
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.setProperty("--tilt-x", `${(nx * 5).toFixed(2)}deg`);
        card.style.setProperty("--tilt-y", `${(ny * -5).toFixed(2)}deg`);
      });
      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--tilt-x", "0deg");
        card.style.setProperty("--tilt-y", "0deg");
      });
    });

    scope.querySelectorAll(".address-map-frame, iframe").forEach((frameEl) => {
      if (frameEl.dataset.cursorHideBound) return;
      frameEl.dataset.cursorHideBound = "1";
      const hideCursor = () => {
        document.getElementById("cursor-ring")?.classList.remove("is-visible", "is-hovering");
        document.getElementById("cursor-aura")?.classList.remove("is-visible");
      };
      frameEl.addEventListener("pointerenter", hideCursor);
      frameEl.addEventListener("mouseenter", hideCursor);
    });

    // Magnetic buttons & interactive chips
    if (typeof window.gsap !== "undefined") {
      scope.querySelectorAll(".btn-primary-pill, .btn-secondary-pill, .topbar-avatar-btn, .topbar-icon-btn, .brand-mark").forEach((btn) => {
        if (btn.dataset.magneticBound) return;
        btn.dataset.magneticBound = "1";
        btn.addEventListener("pointermove", (e) => {
          const rect = btn.getBoundingClientRect();
          const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
          const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.24;
          window.gsap.to(btn, { x: dx, y: dy, duration: 0.22, ease: "power2.out" });
        });
        btn.addEventListener("pointerleave", () => {
          window.gsap.to(btn, { x: 0, y: 0, duration: 0.45, ease: "elastic.out(1, 0.45)", clearProps: "transform" });
        });
      });
    }

    // Bind hover ghost pills for sidebar & segmented bars
    bindHoverPill(scope.querySelector?.("#sidebar-pill-host") || document.getElementById("sidebar-pill-host"), ".sidebar-item");
    scope.querySelectorAll(".segmented-bar.pill-host").forEach((bar) => bindHoverPill(bar, ".seg-tab"));
  }

  // State
  let client = null;
  let works = [...DATA.seedWorks];
  let isLoadingWorks = true;
  let activeView = getInitialView();
  let currentWeek = getWeekFromUrl();
  let worksTypeFilter = "all"; // all | slides | standard
  let worksViewMode = "split"; // split | grid
  let worksSortBy = "newest"; // newest | oldest | week
  let worksSearchQuery = "";
  let selectedWorkId = null;
  let journeyFilter = "all"; // all | education | activities

  function getInitialView() {
    const params = new URLSearchParams(window.location.search);
    const qView = params.get("view");
    if (["overview", "works", "profile", "journey"].includes(qView)) return qView;
    const bodyView = document.body.dataset.initialView;
    if (["overview", "works", "profile", "journey"].includes(bodyView)) return bodyView;
    return "overview";
  }

  function getWeekFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const weekParam = params.get("week");
    if (!weekParam || weekParam === "all") return null;
    const num = parseInt(weekParam, 10);
    return (num >= 1 && num <= 15) ? num : null;
  }

  function isOwner() {
    return sessionStorage.getItem(STORAGE_KEY_AUTH) === "true";
  }

  function getWorkWeek(work) {
    if (!work) return null;
    if (typeof work.week === "number" && work.week >= 1 && work.week <= 15) return work.week;
    if (work.week && !isNaN(Number(work.week))) {
      const num = Number(work.week);
      if (num >= 1 && num <= 15) return num;
    }
    const idPrefixWeeks = { e5: 5, d4: 4, c3: 3, a1: 2, b2: 2 };
    if (typeof work.id === "string" && idPrefixWeeks[work.id.slice(0, 2)]) {
      return idPrefixWeeks[work.id.slice(0, 2)];
    }
    if (typeof work.image_path === "string") {
      const m = work.image_path.match(/week(\d+)/i);
      if (m) {
        const n = Number(m[1]);
        if (n >= 1 && n <= 15) return n;
      }
    }
    if (typeof work.description === "string") {
      const match = work.description.match(/^\[(?:สัปดาห์ที่|สัปดาห์|Week)\s*(\d+)\]/i);
      if (match) {
        const num = Number(match[1]);
        if (num >= 1 && num <= 15) return num;
      }
    }
    return null;
  }

  function getWorkSlides(work) {
    if (!work) return null;
    const titleStr = typeof work.title === "string" ? work.title : "";
    if (
      titleStr.includes("Mind Map") ||
      titleStr.includes("ผังสรุปความรู้") ||
      titleStr.includes("แบบทดสอบ") ||
      titleStr.includes("แบบฝึกหัด")
    ) {
      return null;
    }
    if (Array.isArray(work.slides) && work.slides.length > 0) return work.slides;
    if (work.id === "e5000000-0000-0000-0000-000000000001" || titleStr.includes("สรุปหน่วยการเรียนรู้ที่ 5")) {
      return Array.from({ length: 10 }, (_, i) => `imeges/week5/slide-${i + 1}.jpg`);
    }
    if (work.id === "d4000000-0000-0000-0000-000000000001" || titleStr.includes("OOAD Cheat Sheet")) {
      return Array.from({ length: 10 }, (_, i) => `imeges/week4/slide-${i + 1}.jpg`);
    }
    if (work.id === "c3000000-0000-0000-0000-000000000001" || titleStr.includes("Unified Modeling Language (UML)")) {
      return Array.from({ length: 11 }, (_, i) => `imeges/week3/slide-${i + 1}.jpg`);
    }
    if (work.id === "a1000000-0000-0000-0000-000000000001" || titleStr.includes("Creator's Playbook")) {
      return Array.from({ length: 13 }, (_, i) => `imeges/week2/slide-${i + 1}.jpg`);
    }
    if (typeof work.description === "string") {
      const match = work.description.match(/\[slides:\s*([^\]]+)\]/i);
      if (match) {
        const val = match[1].trim();
        if (/^\d+$/.test(val)) {
          const count = parseInt(val, 10);
          const weekNum = getWorkWeek(work);
          return Array.from({ length: count }, (_, i) => `imeges/week${weekNum || 2}/slide-${i + 1}.jpg`);
        }
        return val.split(",").map((s) => s.trim());
      }
    }
    return null;
  }

  function getCleanDescription(description) {
    if (!description) return "";
    return String(description)
      .replace(/^\[(?:สัปดาห์ที่|สัปดาห์|Week)\s*(\d+)\]\s*/i, "")
      .replace(/\[slides:\s*[^\]]+\]\s*/i, "")
      .trim();
  }

  function getWorkImageSrc(path) {
    if (!path) return "";
    if (path.startsWith("imeges/") || path.startsWith("http")) return path;
    if (client) {
      const { data } = client.storage.from(IMAGE_BUCKET).getPublicUrl(path);
      return data?.publicUrl || path;
    }
    return path;
  }

  // =========================================================================
  // Build Persistent Dashboard Shell
  // =========================================================================
  const root = document.getElementById("app-root");
  if (!root) return;

  root.innerHTML = `
    <div class="app-shell">
      <div class="sidebar-backdrop" id="sidebar-backdrop"></div>
      <aside class="sidebar" id="app-sidebar" aria-label="เมนูหลัก">
        <div class="sidebar-brand">
          <a href="index.html" class="brand-link" data-nav-view="overview">
            <span class="brand-mark">JK</span>
            <span class="brand-meta">
              <span class="brand-name">My Profile</span>
              <span class="brand-sub">${DATA.owner.shortName} · ${DATA.owner.level}</span>
            </span>
          </a>
          <button type="button" class="sidebar-close-btn" id="sidebar-close-btn" aria-label="ปิดเมนู">✕</button>
        </div>

        <div class="sidebar-search-wrap">
          <div class="sidebar-search-box">
            <svg class="ui-icon" aria-hidden="true" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>
            <input type="search" id="global-search-input" placeholder="ค้นหางาน, ทักษะ, เมนู..." autocomplete="off" aria-label="ค้นหาข้อมูลในเว็บไซต์">
            <kbd class="kbd-hint">/</kbd>
          </div>
          <div class="search-results-popover" id="search-results-popover" hidden></div>
        </div>

        <nav class="sidebar-nav">
          <div>
            <span class="sidebar-group-label">Main</span>
            <div class="pill-host sidebar-pill-group" id="sidebar-pill-host">
              <div class="slide-pill" id="sidebar-pill" data-radius="11px" aria-hidden="true"></div>
              <button type="button" class="sidebar-item" data-view="overview">
                <svg class="ui-icon" aria-hidden="true" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"></rect><rect x="14" y="3" width="7" height="7" rx="1.5"></rect><rect x="3" y="14" width="7" height="7" rx="1.5"></rect><rect x="14" y="14" width="7" height="7" rx="1.5"></rect></svg>
                <span class="sidebar-item-label">ภาพรวม</span>
              </button>
              <button type="button" class="sidebar-item" data-view="works">
                <svg class="ui-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M3 7.5h7l2 2h9v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><path d="M3 7V5.5a2 2 0 0 1 2-2h4l2 2h5"></path></svg>
                <span class="sidebar-item-label">งานที่ส่ง</span>
                <span class="sidebar-badge tabular-nums" id="sidebar-works-count">${works.length}</span>
              </button>
              <button type="button" class="sidebar-item" data-view="profile">
                <svg class="ui-icon" aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.5"></circle><path d="M5 20c.8-3.4 3.1-5 7-5s6.2 1.6 7 5"></path></svg>
                <span class="sidebar-item-label">ประวัติส่วนตัว</span>
              </button>
              <button type="button" class="sidebar-item" data-view="journey">
                <svg class="ui-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="m2 9 10-5 10 5-10 5z"></path><path d="M6 11v5c3.5 3 8.5 3 12 0v-5"></path></svg>
                <span class="sidebar-item-label">กิจกรรม &amp; การศึกษา</span>
                <span class="sidebar-badge tabular-nums">3</span>
              </button>
            </div>
          </div>

          <div>
            <span class="sidebar-group-label">Workspace</span>
            <div class="sidebar-links-group">
              <button type="button" class="sidebar-action-item" id="sidebar-owner-btn">
                <span class="owner-dot" id="sidebar-owner-dot"></span>
                <span class="sidebar-item-label" id="sidebar-owner-label">เข้าสู่ระบบส่งงาน</span>
              </button>
              <button type="button" class="sidebar-action-item" id="sidebar-theme-btn">
                <svg class="ui-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path></svg>
                <span class="sidebar-item-label" id="sidebar-theme-label">สลับเป็นโหมดสว่าง</span>
              </button>
              <a class="sidebar-action-item" href="${DATA.owner.socials.facebook}" target="_blank" rel="noopener noreferrer">
                <svg class="ui-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M13.4 21v-8.2h2.8l.4-3.2h-3.2v-2c0-.9.3-1.5 1.6-1.5h1.7V3.2c-.3 0-1.3-.2-2.5-.2-2.5 0-4.2 1.5-4.2 4.3v2.3H7.2v3.2H10V21z"></path></svg>
                <span class="sidebar-item-label">Facebook</span>
                <span class="external-arrow">↗</span>
              </a>
              <a class="sidebar-action-item" href="${DATA.owner.socials.instagram}" target="_blank" rel="noopener noreferrer">
                <svg class="ui-icon" aria-hidden="true" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"></rect><circle cx="12" cy="12" r="4"></circle></svg>
                <span class="sidebar-item-label">Instagram</span>
                <span class="external-arrow">↗</span>
              </a>
            </div>
          </div>
        </nav>

        <div class="sidebar-footer">
          <button type="button" class="sidebar-user-card" data-view="profile">
            <img class="sidebar-user-avatar" src="${DATA.owner.welcomePhoto}" alt="${DATA.owner.shortName}">
            <span class="sidebar-user-info">
              <span class="sidebar-user-name">${DATA.owner.shortName}</span>
              <span class="sidebar-user-role"><span class="status-pulse-dot"></span> ${DATA.owner.nickname} · ${DATA.owner.level} IT</span>
            </span>
          </button>
        </div>
      </aside>

      <div class="workspace">
        <header class="topbar">
          <div class="topbar-left">
            <button type="button" class="mobile-menu-btn" id="mobile-menu-btn" aria-label="เปิดเมนู">
              <svg class="ui-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"></path></svg>
            </button>
            <nav class="breadcrumbs" aria-label="ตำแหน่งปัจจุบัน">
              <span class="crumb-root" id="crumb-root">My Profile</span>
              <span aria-hidden="true">›</span>
              <span class="crumb-current" id="crumb-current">ภาพรวม</span>
              <span class="crumb-sub" id="crumb-sub" hidden></span>
            </nav>
          </div>

          <div class="topbar-right">
            <span class="topbar-clock tabular-nums" id="live-clock">--:--</span>
            <button type="button" class="topbar-icon-btn" id="topbar-theme-btn" aria-label="สลับโหมดสี" title="สลับโหมดสี">
              <svg class="ui-icon" aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path></svg>
            </button>
            <button type="button" class="topbar-avatar-btn" data-view="profile" aria-label="ไปที่ประวัติส่วนตัว">
              <img src="${DATA.owner.welcomePhoto}" alt="${DATA.owner.shortName}">
            </button>
            <button type="button" class="btn-primary-pill" id="topbar-primary-cta">+ ส่งงาน</button>
          </div>
        </header>

        <main class="workspace-content" id="workspace-content">
          <section class="dashboard-view" id="view-overview" data-view="overview"></section>
          <section class="dashboard-view" id="view-works" data-view="works"></section>
          <section class="dashboard-view" id="view-profile" data-view="profile"></section>
          <section class="dashboard-view" id="view-journey" data-view="journey"></section>
        </main>

        <footer class="workspace-footer">
          <span>My Profile By - Jasada Kuesakul · ${DATA.owner.school}</span>
          <div class="footer-links">
            <a href="tel:+66994963974">${DATA.owner.phoneDisplay}</a>
            <a href="mailto:${DATA.owner.email}">${DATA.owner.email}</a>
            <a href="${DATA.owner.socials.facebook}" target="_blank" rel="noopener noreferrer">Facebook ↗</a>
            <a href="${DATA.owner.socials.instagram}" target="_blank" rel="noopener noreferrer">Instagram ↗</a>
          </div>
        </footer>
      </div>
    </div>

    <!-- Dialogs -->
    <dialog class="dash-dialog" id="work-dialog" aria-labelledby="dialog-title">
      <form id="work-form">
        <div class="dialog-heading">
          <div>
            <p class="view-eyebrow">จัดการผลงาน</p>
            <h2 id="dialog-title">เพิ่มผลงาน</h2>
          </div>
          <button class="dialog-close" id="close-dialog" type="button" aria-label="ปิดหน้าต่าง">×</button>
        </div>
        <input id="work-id" name="id" type="hidden">
        <label class="form-field" for="work-week">สัปดาห์ที่ส่ง *
          <select id="work-week" name="week" required>
            ${Array.from({ length: 15 }, (_, i) => `<option value="${i + 1}">สัปดาห์ที่ ${i + 1}</option>`).join("")}
          </select>
        </label>
        <label class="form-field" for="work-title">ชื่อผลงาน *
          <input id="work-title" name="title" type="text" maxlength="100" required>
        </label>
        <label class="form-field" for="work-description">รายละเอียดสั้น ๆ
          <textarea id="work-description" name="description" rows="3" maxlength="300"></textarea>
        </label>
        <label class="form-field" for="work-date">วันที่ส่ง
          <input id="work-date" name="date" type="date">
        </label>
        <label class="form-field" for="work-image">รูปผลงาน (ไม่บังคับ)
          <input id="work-image" name="image" type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp">
          <span class="field-help">รองรับ JPG, JPEG, PNG และ WEBP (สูงสุด 5 MB)</span>
        </label>
        <label class="checkbox-field" id="remove-image-row" hidden>
          <input id="remove-image" name="removeImage" type="checkbox">
          ลบรูปที่บันทึกไว้อยู่
        </label>
        <p class="form-error" id="form-error" role="alert"></p>
        <div class="dialog-actions">
          <button class="btn-secondary-pill" id="cancel-dialog" type="button">ยกเลิก</button>
          <button class="btn-primary-pill" type="submit">บันทึกผลงาน</button>
        </div>
      </form>
    </dialog>

    <dialog class="dash-dialog dash-dialog-wide" id="work-detail-dialog" aria-labelledby="work-detail-title">
      <div class="work-detail-content">
        <div class="dialog-heading">
          <div>
            <p class="view-eyebrow">รายละเอียดผลงาน</p>
            <h2 id="work-detail-title"></h2>
          </div>
          <button class="dialog-close" id="close-work-detail" type="button" aria-label="ปิดรายละเอียด">×</button>
        </div>
        <p class="detail-pane-desc" id="work-detail-description" hidden></p>
        <div class="detail-pane-badges" style="margin:10px 0 14px;">
          <span class="work-week-badge" id="work-detail-week" hidden></span>
          <span class="card-meta-muted" id="work-detail-date" hidden></span>
        </div>
        <div id="work-detail-slides-frame" hidden></div>
        <div id="work-detail-image-frame" hidden>
          <img class="lightbox-image" id="work-detail-image" alt="">
        </div>
      </div>
    </dialog>

    <dialog class="dash-dialog" id="login-dialog" aria-labelledby="login-dialog-title">
      <form id="login-form">
        <div class="dialog-heading">
          <div>
            <p class="view-eyebrow">สำหรับเจ้าของเว็บไซต์</p>
            <h2 id="login-dialog-title">เข้าสู่ระบบ</h2>
          </div>
          <button class="dialog-close" id="close-login-dialog" type="button" aria-label="ปิดหน้าต่าง">×</button>
        </div>
        <label class="form-field" for="owner-pin">PIN เจ้าของเว็บไซต์ (4 หลัก)
          <input id="owner-pin" name="pin" type="password" inputmode="numeric" pattern="[0-9]{4}" minlength="4" maxlength="4" autocomplete="current-password" placeholder="••••" required>
          <span class="field-help">กรอกรหัส PIN 4 หลักเพื่อเข้าสู่ระบบจัดการผลงาน</span>
        </label>
        <p class="form-error" id="login-error" role="alert"></p>
        <div class="dialog-actions">
          <button class="btn-secondary-pill" id="cancel-login" type="button">ยกเลิก</button>
          <button class="btn-primary-pill" type="submit">เข้าสู่ระบบ</button>
        </div>
      </form>
    </dialog>

    <dialog class="dash-dialog dash-dialog-wide" id="activity-image-dialog" aria-label="ดูรูปกิจกรรมขนาดใหญ่">
      <div class="dialog-heading">
        <div>
          <p class="view-eyebrow">แกลเลอรีกิจกรรม</p>
          <h2 id="activity-dialog-heading">ภาพกิจกรรม</h2>
        </div>
        <button class="dialog-close" id="activity-image-close" type="button" aria-label="ปิดรูป">×</button>
      </div>
      <img class="lightbox-image" id="activity-dialog-image" alt="">
      <p class="lightbox-caption" id="activity-dialog-caption"></p>
    </dialog>

    <div class="toast-container" id="toast-container" aria-live="polite"></div>
  `;

  // =========================================================================
  // Slide Carousel Builder (Reused in Detail Pane & Modal)
  // =========================================================================
  function buildSlideCarousel(slides, work, isModal = false, initialIndex = 0) {
    const container = el("div", isModal ? "slide-carousel-modal" : "slide-carousel-card");
    let currentIndex = Math.max(0, Math.min(slides.length - 1, initialIndex));
    const total = slides.length;

    const viewport = el("div", "slide-viewport");
    const track = el("div", "slide-track");

    slides.forEach((src, idx) => {
      const slide = el("div", `slide-item ${idx === currentIndex ? "is-active" : ""}`);
      const img = document.createElement("img");
      img.src = src;
      img.alt = `${work.title} - สไลด์ที่ ${idx + 1} จาก ${total}`;
      img.loading = idx === 0 ? "eager" : "lazy";
      img.draggable = false;
      slide.append(img);
      track.append(slide);
    });
    viewport.append(track);

    const counterBadge = el("div", "slide-counter-badge");
    const counterNum = el("span", "slide-counter-num", String(currentIndex + 1));
    counterBadge.append(counterNum, document.createTextNode(` / ${total}`));

    const leftZone = el("button", "slide-zone slide-zone-left");
    leftZone.type = "button";
    leftZone.setAttribute("aria-label", "สไลด์ก่อนหน้า");
    leftZone.innerHTML = '<span class="slide-zone-btn"><svg viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"></path></svg></span>';

    const rightZone = el("button", "slide-zone slide-zone-right");
    rightZone.type = "button";
    rightZone.setAttribute("aria-label", "สไลด์ถัดไป");
    rightZone.innerHTML = '<span class="slide-zone-btn"><svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"></path></svg></span>';

    const pagination = el("div", "slide-pagination");
    const dots = slides.map((_, idx) => {
      const dot = el("button", `slide-dot ${idx === currentIndex ? "is-active" : ""}`);
      dot.type = "button";
      dot.setAttribute("aria-label", `ไปยังสไลด์ที่ ${idx + 1}`);
      dot.addEventListener("click", (e) => {
        e.stopPropagation();
        goTo(idx);
      });
      pagination.append(dot);
      return dot;
    });

    let expandBtn = null;
    if (!isModal) {
      expandBtn = el("button", "slide-expand-btn");
      expandBtn.type = "button";
      expandBtn.setAttribute("aria-label", "เปิดดูสไลด์ขนาดใหญ่");
      expandBtn.title = "ดูขนาดใหญ่เต็มจอ";
      expandBtn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"></path></svg>';
      expandBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        showWorkDetails(work, currentIndex);
      });
    }

    let onSlideChangeCallback = null;

    function goTo(index) {
      if (index < 0) index = total - 1;
      else if (index >= total) index = 0;
      currentIndex = index;
      track.style.transform = `translate3d(-${currentIndex * 100}%, 0, 0)`;
      counterNum.textContent = String(currentIndex + 1);
      track.querySelectorAll(".slide-item").forEach((item, idx) => {
        item.classList.toggle("is-active", idx === currentIndex);
      });
      dots.forEach((dot, idx) => {
        dot.classList.toggle("is-active", idx === currentIndex);
      });
      if (!reducedMotion && typeof window.gsap !== "undefined") {
        window.gsap.fromTo(counterBadge, { scale: 1.18 }, { scale: 1, duration: 0.28, ease: "back.out(2)" });
      }
      if (typeof onSlideChangeCallback === "function") onSlideChangeCallback(currentIndex);
    }

    leftZone.addEventListener("click", (e) => {
      e.stopPropagation();
      goTo(currentIndex - 1);
    });
    rightZone.addEventListener("click", (e) => {
      e.stopPropagation();
      goTo(currentIndex + 1);
    });

    let touchStartX = 0;
    let touchStartY = 0;
    viewport.addEventListener("touchstart", (e) => {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });
    viewport.addEventListener("touchend", (e) => {
      const diffX = e.changedTouches[0].clientX - touchStartX;
      const diffY = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 40) {
        goTo(diffX > 0 ? currentIndex - 1 : currentIndex + 1);
      }
    }, { passive: true });

    // Mouse pointer drag-to-slide inside viewport (using pointer capture so zero listeners leak)
    let mouseDragStartX = 0;
    let isDraggingMouse = false;
    viewport.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      e.preventDefault();
      isDraggingMouse = true;
      mouseDragStartX = e.clientX;
      viewport.classList.add("is-dragging");
      track.style.transition = "none";
      try { viewport.setPointerCapture(e.pointerId); } catch (_) {}
    });
    viewport.addEventListener("pointermove", (e) => {
      if (!isDraggingMouse) return;
      const delta = e.clientX - mouseDragStartX;
      const basePercent = -currentIndex * 100;
      const deltaPercent = (delta / Math.max(1, viewport.offsetWidth)) * 100;
      track.style.transform = `translate3d(${basePercent + deltaPercent}%, 0, 0)`;
    });
    const finishMouseDrag = (e) => {
      if (!isDraggingMouse) return;
      isDraggingMouse = false;
      viewport.classList.remove("is-dragging");
      track.style.transition = "";
      try { viewport.releasePointerCapture(e.pointerId); } catch (_) {}
      const diff = e.clientX - mouseDragStartX;
      if (Math.abs(diff) > 50) {
        goTo(diff > 0 ? currentIndex - 1 : currentIndex + 1);
      } else {
        track.style.transform = `translate3d(-${currentIndex * 100}%, 0, 0)`;
      }
    };
    viewport.addEventListener("pointerup", finishMouseDrag);
    viewport.addEventListener("pointercancel", finishMouseDrag);

    container.setAttribute("tabindex", "0");
    container.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goTo(currentIndex - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goTo(currentIndex + 1);
      }
    });

    container.append(viewport, leftZone, rightZone, counterBadge, pagination);
    if (expandBtn) container.append(expandBtn);

    if (currentIndex > 0) {
      requestAnimationFrame(() => {
        track.style.transform = `translate3d(-${currentIndex * 100}%, 0, 0)`;
      });
    }

    return {
      container,
      goTo,
      getCurrentIndex: () => currentIndex,
      setOnSlideChange: (cb) => { onSlideChangeCallback = cb; }
    };
  }

  // =========================================================================
  // VIEW 1: Overview Renderer (Bento + Animated Counters + SVG Area Chart)
  // =========================================================================
  function renderOverview() {
    const view = document.getElementById("view-overview");
    if (!view) return;

    const totalWorks = works.length;
    const totalSlidesCount = works.reduce((acc, w) => acc + (getWorkSlides(w)?.length || 0), 0);
    const slidesDecksCount = works.filter((w) => (getWorkSlides(w)?.length || 0) > 1).length;
    const standardWorksCount = totalWorks - slidesDecksCount;
    const totalPhotos = DATA.activities.reduce((acc, a) => acc + a.photos.length, 0);
    const activeWeeks = new Set(works.map(getWorkWeek).filter(Boolean));
    const maxWeek = Math.max(6, ...Array.from(activeWeeks, (w) => Number(w) || 0));

    // Weekly series for Area Chart
    const weekPoints = [];
    for (let w = 1; w <= maxWeek; w += 1) {
      const count = works.filter((item) => getWorkWeek(item) === w).length;
      weekPoints.push({ week: w, count });
    }
    const maxCount = Math.max(4, ...weekPoints.map((p) => p.count));
    const chartW = 540;
    const chartH = 110;
    const padX = 10;
    const padY = 12;
    const coords = weekPoints.map((p, i) => {
      const x = padX + (i / Math.max(1, weekPoints.length - 1)) * (chartW - padX * 2);
      const y = chartH - padY - (p.count / maxCount) * (chartH - padY * 2);
      return { ...p, x, y };
    });

    const linePath = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(" ");
    const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${chartH} L ${coords[0].x.toFixed(1)} ${chartH} Z`;

    const recentWorks = [...works]
      .sort((a, b) => (getWorkWeek(b) || 0) - (getWorkWeek(a) || 0))
      .slice(0, 4);

    view.innerHTML = `
      <div class="view-header">
        <div>
          <p class="view-eyebrow">Portfolio Workspace · ${DATA.owner.school}</p>
          <h1 class="view-title">สวัสดีครับ, ${DATA.owner.nickname} — ${DATA.owner.shortName}</h1>
          <p class="view-subtitle">${DATA.owner.level} แผนกวิชา${DATA.owner.department} · ${DATA.owner.goal}</p>
        </div>
        <div class="view-actions">
          <button type="button" class="btn-secondary-pill" data-jump-view="profile">ประวัติส่วนตัว</button>
          <button type="button" class="btn-primary-pill" data-jump-view="works">
            ดูผลงานทั้งหมด
            <span class="tabular-nums">(${totalWorks})</span> ↗
          </button>
        </div>
      </div>

      <div class="overview-bento-top">
        <article class="hero-focal-card">
          <div class="hero-focal-top">
            <div class="hero-identity">
              <img class="hero-avatar" src="${DATA.owner.welcomePhoto}" alt="${DATA.owner.shortName}">
              <div>
                <p class="hero-kicker">Portfolio Summary · ${DATA.owner.level} IT</p>
                <div class="hero-score-row">
                  <span class="hero-big-number tabular-nums" data-count-to="${totalWorks}">0</span>
                  <span class="hero-big-unit">ผลงาน</span>
                  <span class="hero-trend-pill">+${activeWeeks.size} สัปดาห์ที่ส่ง</span>
                </div>
                <p class="hero-typing-line" id="overview-typing-line">${DATA.owner.greeting} ยินดีต้อนรับสู่ My Profile</p>
              </div>
            </div>

            <div class="hero-mini-stats">
              <div>
                <span class="hero-mini-stat-val tabular-nums" data-count-to="${DATA.owner.age}">0</span>
                <span class="hero-mini-stat-label">อายุ (ปี)</span>
              </div>
              <div>
                <span class="hero-mini-stat-val tabular-nums" data-count-to="${totalSlidesCount}">0</span>
                <span class="hero-mini-stat-label">หน้าสไลด์</span>
              </div>
              <div>
                <span class="hero-mini-stat-val tabular-nums" data-count-to="${totalPhotos}">0</span>
                <span class="hero-mini-stat-label">ภาพกิจกรรม</span>
              </div>
            </div>
          </div>

          <div class="hero-chart-box" id="hero-chart-box">
            <div class="hero-chart-header">
              <span>สถิติการส่งงานรายสัปดาห์ (สัปดาห์ที่ 1 – ${maxWeek})</span>
              <span class="mono" id="chart-hover-readout">W1–W${maxWeek} · ${totalWorks} items</span>
            </div>
            <div class="chart-crosshair" id="chart-crosshair" aria-hidden="true"></div>
            <div class="chart-tooltip" id="chart-tooltip" aria-hidden="true"></div>
            <svg class="hero-chart-svg" id="hero-chart-svg" viewBox="0 0 ${chartW} ${chartH}" preserveAspectRatio="none" aria-label="กราฟจำนวนผลงานรายสัปดาห์">
              <defs>
                <linearGradient id="heroChartGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="currentColor" stop-opacity="0.22"></stop>
                  <stop offset="100%" stop-color="currentColor" stop-opacity="0.01"></stop>
                </linearGradient>
              </defs>
              <path d="${areaPath}" fill="url(#heroChartGrad)"></path>
              <path id="hero-chart-line" d="${linePath}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"></path>
              ${coords
                .map(
                  (c) =>
                    `<circle class="hero-chart-dot" data-week="${c.week}" data-count="${c.count}" cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="4" fill="currentColor" opacity="${c.count > 0 ? "1" : "0.35"}" style="cursor:pointer"></circle>`
                )
                .join("")}
            </svg>
            <div class="chart-axis-labels">
              ${weekPoints.map((p) => `<span>W${p.week}</span>`).join("")}
            </div>
          </div>
        </article>

        <article class="card-surface">
          <div class="card-header-row">
            <h2 class="card-title">ทักษะและความสามารถ</h2>
            <span class="card-meta-muted">${DATA.skills.length} ทักษะ</span>
          </div>
          <div class="skill-bars-list">
            ${DATA.skills
              .map(
                (s) => `
              <div class="skill-bar-row">
                <span class="skill-bar-label"><span>${s.icon}</span><span>${s.name}</span></span>
                <div class="skill-bar-track"><div class="skill-bar-fill" data-bar-width="${s.level}%"></div></div>
                <span class="skill-bar-pct tabular-nums">${s.level}%</span>
              </div>
            `
              )
              .join("")}
          </div>
          <div class="hobbies-strip" aria-label="งานอดิเรก">
            ${DATA.hobbies.map((h) => `<span class="mono-tag">${h.icon} ${h.name}</span>`).join("")}
          </div>
        </article>
      </div>

      <div class="overview-kpi-grid">
        <article class="kpi-card kpi-card-featured" id="kpi-featured-card" data-jump-view="works">
          <div class="kpi-card-top">
            <span class="kpi-label">สไลด์นำเสนอ (Decks)</span>
            <span class="feed-badge">${totalSlidesCount} หน้า</span>
          </div>
          <div class="kpi-card-bottom">
            <div>
              <span class="kpi-value tabular-nums" data-count-to="${slidesDecksCount}">0</span>
              <span class="kpi-delta">ชุดสไลด์สรุปบทเรียน</span>
            </div>
            <svg class="kpi-sparkline" viewBox="0 0 80 30" aria-hidden="true">
              <polyline fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" points="2,24 18,20 34,22 50,12 66,14 78,4"></polyline>
            </svg>
          </div>
        </article>

        <article class="kpi-card" data-jump-view="works">
          <div class="kpi-card-top">
            <span class="kpi-label">ผังสรุป &amp; แบบฝึกหัด</span>
            <span class="feed-badge">${activeWeeks.size} สัปดาห์</span>
          </div>
          <div class="kpi-card-bottom">
            <div>
              <span class="kpi-value tabular-nums" data-count-to="${standardWorksCount}">0</span>
              <span class="kpi-delta">Mind Map · Quiz · Exercise</span>
            </div>
            <svg class="kpi-sparkline" viewBox="0 0 80 30" aria-hidden="true">
              <polyline fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" points="2,22 20,16 38,18 54,10 78,6"></polyline>
            </svg>
          </div>
        </article>

        <article class="kpi-card" data-jump-view="journey">
          <div class="kpi-card-top">
            <span class="kpi-label">กิจกรรมและโปรเจคจบ</span>
            <span class="feed-badge">${totalPhotos} รูป</span>
          </div>
          <div class="kpi-card-bottom">
            <div>
              <span class="kpi-value tabular-nums" data-count-to="${DATA.activities.length}">0</span>
              <span class="kpi-delta">ฝึกงาน · เกม · กีฬาสี</span>
            </div>
            <svg class="kpi-sparkline" viewBox="0 0 80 30" aria-hidden="true">
              <polyline fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" points="2,25 22,19 42,14 62,15 78,7"></polyline>
            </svg>
          </div>
        </article>

        <article class="kpi-card" data-jump-view="journey">
          <div class="kpi-card-top">
            <span class="kpi-label">เส้นทางการศึกษา</span>
            <span class="feed-badge">2554–ปัจจุบัน</span>
          </div>
          <div class="kpi-card-bottom">
            <div>
              <span class="kpi-value tabular-nums" data-count-to="${DATA.education.length}">0</span>
              <span class="kpi-delta">อนุบาล ถึง ปวส.1 IT</span>
            </div>
            <svg class="kpi-sparkline" viewBox="0 0 80 30" aria-hidden="true">
              <polyline fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" points="2,26 26,20 52,13 78,5"></polyline>
            </svg>
          </div>
        </article>
      </div>

      <div class="overview-bottom-grid">
        <article class="card-surface">
          <div class="card-header-row">
            <h2 class="card-title">ผลงานที่ส่งล่าสุด</h2>
            <button type="button" class="btn-ghost-pill" data-jump-view="works">เปิดคลังงาน ↗</button>
          </div>
          <div class="feed-list" id="overview-recent-works"></div>
        </article>

        <article class="card-surface">
          <div class="card-header-row">
            <h2 class="card-title">กิจกรรมและประสบการณ์เด่น</h2>
            <button type="button" class="btn-ghost-pill" data-jump-view="journey">ดูทั้งหมด ↗</button>
          </div>
          <div class="feed-list">
            ${DATA.activities
              .map(
                (act) => `
              <button type="button" class="feed-row" data-jump-view="journey">
                <span class="feed-row-main">
                  <img class="feed-thumb" src="${act.photos[0].src}" alt="${act.title}">
                  <span style="min-width:0;">
                    <span class="feed-row-title" style="display:block;">${act.title}</span>
                    <span class="feed-row-sub" style="display:block;">${act.subtitle}</span>
                  </span>
                </span>
                <span class="feed-badge">${act.photos.length} ภาพ</span>
              </button>
            `
              )
              .join("")}
          </div>
        </article>
      </div>
    `;

    // Populate recent works safely via DOM
    const recentContainer = view.querySelector("#overview-recent-works");
    if (recentContainer) {
      recentWorks.forEach((work) => {
        const weekNum = getWorkWeek(work);
        const slides = getWorkSlides(work);
        const btn = el("button", "feed-row");
        btn.type = "button";

        const main = el("span", "feed-row-main");
        const imgSrc = getWorkImageSrc(work.image_path) || DATA.owner.welcomePhoto;
        const thumb = el("img", "feed-thumb");
        thumb.src = imgSrc;
        thumb.alt = work.title;

        const textWrap = el("span");
        textWrap.style.minWidth = "0";
        const t = el("span", "feed-row-title", work.title);
        t.style.display = "block";
        const s = el("span", "feed-row-sub", getCleanDescription(work.description) || formatDate(work.work_date));
        s.style.display = "block";
        textWrap.append(t, s);
        main.append(thumb, textWrap);

        const badge = el(
          "span",
          "feed-badge",
          slides && slides.length > 1 ? `W${weekNum || "-"} · ${slides.length}p` : `W${weekNum || "-"}`
        );
        btn.append(main, badge);
        btn.addEventListener("click", () => {
          selectedWorkId = work.id;
          currentWeek = null;
          switchView("works");
        });
        recentContainer.append(btn);
      });
    }

    // Interactive chart crosshair, floating tooltip, hover & click
    const readout = view.querySelector("#chart-hover-readout");
    const chartBox = view.querySelector("#hero-chart-box");
    const chartSvg = view.querySelector("#hero-chart-svg");
    const crosshair = view.querySelector("#chart-crosshair");
    const tooltip = view.querySelector("#chart-tooltip");
    const dots = Array.from(view.querySelectorAll(".hero-chart-dot"));

    const highlightWeekDot = (wIdx) => {
      const point = coords[wIdx];
      if (!point) return;
      const info = DATA.weekInfo[point.week];
      if (readout) {
        readout.textContent = info ? `W${point.week}: ${point.count} ชิ้นงาน · ${info.title}` : `W${point.week}: ${point.count} ชิ้นงาน`;
      }
      dots.forEach((d, idx) => {
        d.setAttribute("r", idx === wIdx ? "6.5" : "4");
      });
      if (crosshair && tooltip && chartBox) {
        const pctX = (point.x / chartW) * 100;
        crosshair.style.left = `${pctX}%`;
        crosshair.style.opacity = "1";
        tooltip.textContent = `สัปดาห์ที่ ${point.week} · ${point.count} ชิ้นงาน`;
        tooltip.style.left = `${Math.min(90, Math.max(10, pctX))}%`;
        tooltip.style.opacity = "1";
      }
    };

    if (chartSvg && chartBox) {
      chartSvg.addEventListener("pointermove", (e) => {
        const rect = chartSvg.getBoundingClientRect();
        const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width)));
        const idx = Math.round(ratio * Math.max(0, coords.length - 1));
        highlightWeekDot(idx);
      });
      chartBox.addEventListener("pointerleave", () => {
        if (crosshair) crosshair.style.opacity = "0";
        if (tooltip) tooltip.style.opacity = "0";
        dots.forEach((d) => d.setAttribute("r", "4"));
        if (readout) readout.textContent = `W1–W${maxWeek} · ${totalWorks} items`;
      });
    }

    dots.forEach((dot, idx) => {
      dot.addEventListener("pointerenter", () => highlightWeekDot(idx));
      dot.addEventListener("click", () => {
        const w = Number(dot.dataset.week);
        if (w >= 1 && w <= 15) {
          setWeekFilter(w, false);
          switchView("works");
        }
      });
    });

    bindJumpButtons(view);
    attachPointerEffects(view);
  }

  function animateOverviewEnter() {
    const view = document.getElementById("view-overview");
    if (!view) return;

    // Stagger bento, KPI cards, feed rows, and hobby tags
    staggerReveal(view.querySelectorAll(".view-header > *"), { y: 14, stagger: 0.08, duration: 0.45 });
    staggerReveal(view.querySelectorAll(".overview-bento-top > *"), { y: 20, scale: 0.97, stagger: 0.09, duration: 0.52 });
    staggerReveal(view.querySelectorAll(".overview-kpi-grid > .kpi-card"), { y: 18, scale: 0.95, stagger: 0.075, delay: 0.1, duration: 0.48, ease: "back.out(1.25)" });
    staggerReveal(view.querySelectorAll(".overview-bottom-grid > *"), { y: 18, stagger: 0.1, delay: 0.16, duration: 0.48 });
    staggerReveal(view.querySelectorAll(".feed-row"), { x: -12, y: 0, stagger: 0.055, delay: 0.22, duration: 0.38 });
    staggerReveal(view.querySelectorAll(".hobbies-strip .mono-tag"), { y: 8, scale: 0.85, stagger: 0.04, delay: 0.2, duration: 0.36, ease: "back.out(1.8)" });

    // Typewriter greeting
    const typingLine = view.querySelector("#overview-typing-line");
    if (typingLine) {
      runTypewriter(typingLine, `${DATA.owner.greeting} ยินดีต้อนรับสู่ My Profile`);
    }

    // Restart light sweep on featured KPI card
    const featured = view.querySelector("#kpi-featured-card");
    if (featured && !reducedMotion) {
      featured.classList.remove("is-sweeping");
      void featured.offsetWidth;
      featured.classList.add("is-sweeping");
    }

    // Skill bars fill + percentage counter roll
    view.querySelectorAll(".skill-bar-row").forEach((row, idx) => {
      const bar = row.querySelector(".skill-bar-fill[data-bar-width]");
      const pctEl = row.querySelector(".skill-bar-pct");
      const targetPct = parseInt(bar?.dataset.barWidth || "0", 10);
      if (bar) {
        if (reducedMotion || typeof window.gsap === "undefined") {
          bar.style.width = bar.dataset.barWidth;
        } else {
          window.gsap.fromTo(
            bar,
            { width: "0%" },
            { width: bar.dataset.barWidth, duration: 0.85, delay: 0.12 + idx * 0.07, ease: "power3.out" }
          );
        }
      }
      if (pctEl && !reducedMotion && typeof window.gsap !== "undefined" && Number.isFinite(targetPct)) {
        const proxy = { v: 0 };
        window.gsap.to(proxy, {
          v: targetPct,
          duration: 0.85,
          delay: 0.12 + idx * 0.07,
          ease: "power3.out",
          onUpdate: () => { pctEl.textContent = `${Math.round(proxy.v)}%`; }
        });
      }
    });

    // Numeric count-up on hero & KPI numbers
    view.querySelectorAll("[data-count-to]").forEach((node, idx) => {
      const target = Number(node.dataset.countTo);
      if (!Number.isFinite(target)) return;
      if (reducedMotion || typeof window.gsap === "undefined") {
        node.textContent = String(target);
        return;
      }
      const proxy = { val: 0 };
      window.gsap.killTweensOf(proxy);
      window.gsap.to(proxy, {
        val: target,
        duration: 0.95,
        delay: idx * 0.05,
        ease: "power3.out",
        onUpdate: () => {
          node.textContent = String(Math.round(proxy.val));
        }
      });
    });

    // SVG Hero Area Line draw-in + Dots pop-in
    const line = view.querySelector("#hero-chart-line");
    if (line && typeof line.getTotalLength === "function" && !reducedMotion && typeof window.gsap !== "undefined") {
      const len = line.getTotalLength();
      window.gsap.fromTo(
        line,
        { strokeDasharray: len, strokeDashoffset: len },
        { strokeDashoffset: 0, duration: 1.05, ease: "power2.out" }
      );
      window.gsap.fromTo(
        view.querySelectorAll(".hero-chart-dot"),
        { scale: 0, transformOrigin: "center center" },
        { scale: 1, duration: 0.4, stagger: 0.08, delay: 0.25, ease: "back.out(2.4)" }
      );
    }

    // All 4 KPI sparklines draw-in
    if (!reducedMotion && typeof window.gsap !== "undefined") {
      view.querySelectorAll(".kpi-sparkline polyline").forEach((poly, idx) => {
        const len = typeof poly.getTotalLength === "function" ? poly.getTotalLength() : 120;
        window.gsap.fromTo(
          poly,
          { strokeDasharray: len, strokeDashoffset: len },
          { strokeDashoffset: 0, duration: 0.85, delay: 0.2 + idx * 0.1, ease: "power2.out" }
        );
      });
    }
  }

  // =========================================================================
  // VIEW 2: Works (Master-Detail Split View + Grid View + Supabase CRUD)
  // =========================================================================
  function buildWorksShell() {
    const view = document.getElementById("view-works");
    if (!view) return;

    view.innerHTML = `
      <div class="view-header">
        <div>
          <p class="view-eyebrow">สิ่งที่ได้ลงมือทำ · Supabase Sync</p>
          <h1 class="view-title">งานที่ส่ง</h1>
          <p class="view-subtitle" id="works-filter-current">ทั้งหมด (สัปดาห์ 1 - 15)</p>
        </div>
        <div class="view-actions">
          <button class="btn-secondary-pill" id="owner-login-button" type="button">ล็อคอินเพื่อส่งงาน</button>
          <button class="btn-primary-pill" id="add-work-button" type="button" hidden>เพิ่มผลงาน ＋</button>
          <button class="btn-ghost-pill" id="owner-logout-button" type="button" hidden>ออกจากระบบ</button>
        </div>
      </div>

      <div class="works-toolbar">
        <div class="pill-host segmented-bar" id="works-type-pill-host" role="tablist" aria-label="ประเภทผลงาน">
          <div class="slide-pill" id="works-type-pill" data-radius="9px" aria-hidden="true"></div>
          <button type="button" class="seg-tab is-active" data-work-type="all" aria-selected="true">ทั้งหมด <span class="seg-badge tabular-nums" id="count-works-all">${works.length}</span></button>
          <button type="button" class="seg-tab" data-work-type="slides" aria-selected="false">สไลด์นำเสนอ <span class="seg-badge tabular-nums" id="count-works-slides">0</span></button>
          <button type="button" class="seg-tab" data-work-type="standard" aria-selected="false">Mind Map &amp; แบบฝึกหัด <span class="seg-badge tabular-nums" id="count-works-standard">0</span></button>
        </div>

        <div class="pill-host segmented-bar" id="works-mode-pill-host" role="group" aria-label="รูปแบบการแสดงผล">
          <div class="slide-pill" id="works-mode-pill" data-radius="9px" aria-hidden="true"></div>
          <button type="button" class="seg-tab is-active" data-work-mode="split" aria-pressed="true">Split View</button>
          <button type="button" class="seg-tab" data-work-mode="grid" aria-pressed="false">Grid View</button>
        </div>
      </div>

      <div class="works-week-strip" role="tablist" aria-label="ตัวกรองสัปดาห์ที่ส่ง">
        <button type="button" class="week-pill is-active" data-week="all">ทั้งหมด</button>
        ${Array.from({ length: 15 }, (_, i) => `<button type="button" class="week-pill" data-week="${i + 1}">W${i + 1}</button>`).join("")}
      </div>

      <p class="page-status" id="page-status" role="status" aria-live="polite"></p>
      <div id="works-container"></div>
    `;

    // Delegated click handlers inside Works view so controls always respond reliably
    view.addEventListener("click", (event) => {
      const typeBtn = event.target.closest("[data-work-type]");
      if (typeBtn && view.contains(typeBtn)) {
        worksTypeFilter = typeBtn.dataset.workType;
        view.querySelectorAll("[data-work-type]").forEach((b) => {
          const active = b === typeBtn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", String(active));
        });
        slidePill(document.getElementById("works-type-pill"), typeBtn, "horizontal");
        renderWorks();
        return;
      }

      const modeBtn = event.target.closest("[data-work-mode]");
      if (modeBtn && view.contains(modeBtn)) {
        worksViewMode = modeBtn.dataset.workMode;
        view.querySelectorAll("[data-work-mode]").forEach((b) => {
          const active = b === modeBtn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        slidePill(document.getElementById("works-mode-pill"), modeBtn, "horizontal");
        renderWorks();
        return;
      }

      const weekBtn = event.target.closest(".week-pill[data-week]");
      if (weekBtn && view.contains(weekBtn)) {
        const weekVal = weekBtn.dataset.week;
        setWeekFilter(weekVal === "all" ? null : Number(weekVal), true);
      }
    });

    // Wire owner controls
    document.getElementById("owner-login-button").addEventListener("click", openLoginDialog);
    document.getElementById("add-work-button").addEventListener("click", showAddDialog);
    document.getElementById("owner-logout-button").addEventListener("click", () => {
      setOwnerState(false);
      showToast("ออกจากระบบแล้ว");
    });
  }

  function getFilteredWorks() {
    let list = [...works];

    if (currentWeek !== null) {
      list = list.filter((w) => getWorkWeek(w) === currentWeek);
    }

    if (worksTypeFilter === "slides") {
      list = list.filter((w) => Boolean(getWorkSlides(w)?.length > 1));
    } else if (worksTypeFilter === "standard") {
      list = list.filter((w) => !(getWorkSlides(w)?.length > 1));
    }

    if (worksSearchQuery.trim()) {
      const q = worksSearchQuery.trim().toLowerCase();
      list = list.filter((w) => {
        const title = (w.title || "").toLowerCase();
        const desc = getCleanDescription(w.description).toLowerCase();
        const wk = `สัปดาห์ที่ ${getWorkWeek(w) || ""} w${getWorkWeek(w) || ""}`.toLowerCase();
        return title.includes(q) || desc.includes(q) || wk.includes(q);
      });
    }

    list.sort((a, b) => {
      const weekA = getWorkWeek(a) || 0;
      const weekB = getWorkWeek(b) || 0;
      if (worksSortBy === "oldest") {
        if (weekA !== weekB) return weekA - weekB;
      } else {
        if (weekA !== weekB) return weekB - weekA;
      }
      const aSlides = Boolean(getWorkSlides(a)?.length > 1);
      const bSlides = Boolean(getWorkSlides(b)?.length > 1);
      if (aSlides && !bSlides) return -1;
      if (!aSlides && bSlides) return 1;
      return 0;
    });

    return list;
  }

  function syncWorksCountsAndPills() {
    const sidebarCount = document.getElementById("sidebar-works-count");
    if (sidebarCount) sidebarCount.textContent = String(works.length);

    const allBadge = document.getElementById("count-works-all");
    const slidesBadge = document.getElementById("count-works-slides");
    const stdBadge = document.getElementById("count-works-standard");
    const slidesTotal = works.filter((w) => Boolean(getWorkSlides(w)?.length > 1)).length;
    if (allBadge) allBadge.textContent = String(works.length);
    if (slidesBadge) slidesBadge.textContent = String(slidesTotal);
    if (stdBadge) stdBadge.textContent = String(works.length - slidesTotal);

    const filterLabel = document.getElementById("works-filter-current");
    if (filterLabel) {
      if (currentWeek) {
        const info = DATA.weekInfo[currentWeek];
        filterLabel.textContent = info
          ? `สัปดาห์ที่ ${currentWeek}: ${info.title}`
          : `สัปดาห์ที่ ${currentWeek}`;
      } else {
        filterLabel.textContent = "ทั้งหมด (สัปดาห์ 1 - 15)";
      }
    }

    const weeksWithWorks = new Set(works.map(getWorkWeek).filter(Boolean));
    document.querySelectorAll(".week-pill").forEach((pill) => {
      const pw = pill.dataset.week;
      const isActive = (currentWeek === null && pw === "all") || (currentWeek !== null && pw === String(currentWeek));
      pill.classList.toggle("is-active", isActive);
      const num = Number(pw);
      pill.classList.toggle("has-works", Boolean(num && weeksWithWorks.has(num)));
    });
  }

  function setWeekFilter(week, updateHistory = true) {
    currentWeek = (typeof week === "number" && week >= 1 && week <= 15) ? week : null;
    syncWorksCountsAndPills();
    updateBreadcrumbs();
    if (updateHistory) {
      try {
        const url = new URL(window.location.href);
        if (currentWeek) url.searchParams.set("week", String(currentWeek));
        else url.searchParams.delete("week");
        window.history.pushState({ view: activeView, week: currentWeek }, "", url.toString());
      } catch (_) {}
    }
    renderWorks();
  }

  function renderWorkDetailPane(pane, work) {
    pane.replaceChildren();
    if (!work) {
      const empty = el("div", "works-empty-state");
      empty.append(el("h2", "", "เลือกผลงานจากรายการด้านซ้าย"));
      empty.append(el("p", "", "คลิกชื่องานเพื่อดูสไลด์นำเสนอและรายละเอียดแบบเต็ม"));
      pane.append(empty);
      return;
    }

    const weekNum = getWorkWeek(work);
    const slides = getWorkSlides(work);
    const isSlideWork = Boolean(slides && slides.length > 1);

    const header = el("div", "detail-pane-header");
    const headerLeft = el("div");
    headerLeft.style.minWidth = "0";
    headerLeft.style.flex = "1";

    const badges = el("div", "detail-pane-badges");
    if (weekNum) badges.append(el("span", "work-week-badge", `สัปดาห์ที่ ${weekNum}`));
    if (isSlideWork) badges.append(el("span", "feed-badge", `สไลด์นำเสนอ · ${slides.length} หน้า`));
    if (work.work_date) badges.append(el("span", "card-meta-muted mono", formatDate(work.work_date)));
    headerLeft.append(badges);

    headerLeft.append(el("h2", "detail-pane-title", work.title));
    const cleanDesc = getCleanDescription(work.description);
    if (cleanDesc) headerLeft.append(el("p", "detail-pane-desc", cleanDesc));

    header.append(headerLeft);

    if (isOwner()) {
      const ownerActions = el("div", "detail-owner-actions");
      const editBtn = el("button", "btn-secondary-pill", "แก้ไข");
      editBtn.type = "button";
      editBtn.addEventListener("click", () => showEditDialog(work));
      const delBtn = el("button", "btn-danger-pill", "ลบ");
      delBtn.type = "button";
      delBtn.addEventListener("click", () => removeWork(work));
      ownerActions.append(editBtn, delBtn);
      header.append(ownerActions);
    }

    pane.append(header);

    if (isSlideWork) {
      const carousel = buildSlideCarousel(slides, work, false, 0);
      const thumbStrip = el("div", "slide-thumbnails-strip");
      const thumbBtns = slides.map((src, idx) => {
        const tb = el("button", `slide-thumb-btn ${idx === 0 ? "is-active" : ""}`);
        tb.type = "button";
        tb.setAttribute("aria-label", `ดูสไลด์ที่ ${idx + 1}`);
        const tImg = document.createElement("img");
        tImg.src = src;
        tImg.alt = `สไลด์ ${idx + 1}`;
        tImg.loading = "lazy";
        tb.append(tImg);
        tb.addEventListener("click", () => carousel.goTo(idx));
        thumbStrip.append(tb);
        return tb;
      });
      carousel.setOnSlideChange((newIdx) => {
        thumbBtns.forEach((b, i) => b.classList.toggle("is-active", i === newIdx));
      });
      pane.append(carousel.container, thumbStrip);
    } else if (work.image_path) {
      const imgBtn = el("button", "detail-single-image-btn");
      imgBtn.type = "button";
      imgBtn.setAttribute("aria-label", `ขยายรูปผลงาน: ${work.title}`);
      const img = document.createElement("img");
      img.src = getWorkImageSrc(work.image_path);
      img.alt = work.title;
      imgBtn.append(img);
      imgBtn.addEventListener("click", () => showWorkDetails(work));
      pane.append(imgBtn);
    }

    if (!reducedMotion && typeof window.gsap !== "undefined") {
      window.gsap.killTweensOf(pane);
      window.gsap.fromTo(pane, { opacity: 0.25, y: 12 }, { opacity: 1, y: 0, duration: 0.34, ease: "power3.out", clearProps: "transform" });
      staggerReveal(pane.querySelectorAll(".detail-pane-badges > *, .detail-pane-title, .detail-pane-desc"), {
        y: 8,
        stagger: 0.04,
        duration: 0.32
      });
    }
  }

  function renderWorks() {
    const container = document.getElementById("works-container");
    if (!container) return;
    const oldSortPill = document.getElementById("works-sort-pill");
    const prevSortEdges = oldSortPill?.__edges;
    const prevSortState = oldSortPill?.__state;
    container.replaceChildren();
    syncWorksCountsAndPills();

    if (isLoadingWorks) {
      const split = el("div", "works-split-layout");
      const left = el("div", "works-list-pane");
      const scroll = el("div", "works-queue-scroll");
      for (let i = 0; i < 5; i += 1) scroll.append(el("div", "work-skeleton"));
      left.append(scroll);
      const right = el("div", "works-detail-pane");
      right.append(el("div", "work-skeleton"));
      split.append(left, right);
      container.append(split);
      return;
    }

    const filteredWorks = getFilteredWorks();

    if (worksViewMode === "grid") {
      if (filteredWorks.length === 0) {
        const empty = el("div", "card-surface works-empty-state");
        empty.append(el("h2", "", currentWeek ? `ยังไม่มีผลงานในสัปดาห์ที่ ${currentWeek}` : "ไม่พบผลงานที่ตรงเงื่อนไข"));
        empty.append(el("p", "", "ลองเลือกสัปดาห์อื่นหรือล้างคำค้นหาดูนะครับ"));
        container.append(empty);
        return;
      }

      const grid = el("div", "works-grid-layout");
      filteredWorks.forEach((work) => {
        const weekNum = getWorkWeek(work);
        const slides = getWorkSlides(work);
        const isSlideWork = Boolean(slides && slides.length > 1);
        const card = el("article", "work-grid-card");

        const thumbBtn = el("button", "work-grid-thumb");
        thumbBtn.type = "button";
        thumbBtn.setAttribute("aria-label", `ดูรายละเอียด: ${work.title}`);
        const img = document.createElement("img");
        img.src = getWorkImageSrc(work.image_path) || DATA.owner.welcomePhoto;
        img.alt = work.title;
        img.loading = "lazy";
        thumbBtn.append(img);
        thumbBtn.addEventListener("click", () => showWorkDetails(work));

        const body = el("div", "work-grid-body");
        const badgeRow = el("div", "detail-pane-badges");
        if (weekNum) badgeRow.append(el("span", "work-week-badge", `W${weekNum}`));
        if (isSlideWork) badgeRow.append(el("span", "feed-badge", `${slides.length} สไลด์`));
        body.append(badgeRow);

        const title = el("h3", "work-grid-title", work.title);
        title.addEventListener("click", () => showWorkDetails(work));
        body.append(title);

        const desc = getCleanDescription(work.description);
        if (desc) body.append(el("p", "work-grid-desc", desc));

        const footer = el("div", "work-grid-footer");
        footer.append(el("span", "mono", formatDate(work.work_date) || "-"));
        const actionsWrap = el("div");
        actionsWrap.style.display = "flex";
        actionsWrap.style.gap = "6px";
        const inspectBtn = el("button", "btn-ghost-pill", "ดูแบบ Split");
        inspectBtn.type = "button";
        inspectBtn.style.padding = "3px 9px";
        inspectBtn.style.fontSize = "11px";
        inspectBtn.addEventListener("click", () => {
          selectedWorkId = work.id;
          worksViewMode = "split";
          const splitTab = document.querySelector('[data-work-mode="split"]');
          document.querySelectorAll("[data-work-mode]").forEach((b) => b.classList.toggle("is-active", b === splitTab));
          renderWorks();
          if (splitTab) slidePill(document.getElementById("works-mode-pill"), splitTab, "horizontal");
        });
        actionsWrap.append(inspectBtn);

        if (isOwner()) {
          const editBtn = el("button", "btn-secondary-pill", "แก้ไข");
          editBtn.type = "button";
          editBtn.style.padding = "3px 9px";
          editBtn.style.fontSize = "11px";
          editBtn.addEventListener("click", () => showEditDialog(work));
          actionsWrap.append(editBtn);
        }

        footer.append(actionsWrap);
        body.append(footer);
        card.append(thumbBtn, body);
        grid.append(card);
      });
      container.append(grid);
      attachPointerEffects(grid);
      staggerReveal(grid.querySelectorAll(".work-grid-card"), { y: 18, scale: 0.96, stagger: 0.045, duration: 0.42 });
      return;
    }

    // Master-Detail Split View (Reviews layout from the reel)
    if (filteredWorks.length > 0 && !filteredWorks.some((w) => w.id === selectedWorkId)) {
      selectedWorkId = filteredWorks[0].id;
    }

    const splitLayout = el("div", "works-split-layout");
    const listPane = el("div", "works-list-pane");

    const controls = el("div", "works-list-controls");
    const searchInput = el("input", "works-search-input");
    searchInput.type = "search";
    searchInput.placeholder = "ค้นหาในงานที่ส่ง...";
    searchInput.value = worksSearchQuery;
    searchInput.addEventListener("input", () => {
      worksSearchQuery = searchInput.value;
      const cursor = searchInput.selectionStart;
      renderWorks();
      const newInput = document.querySelector(".works-search-input");
      if (newInput) {
        newInput.focus();
        try { newInput.setSelectionRange(cursor, cursor); } catch (_) {}
      }
    });

    const sortRow = el("div", "works-sort-row");
    const sortBar = el("div", "pill-host segmented-bar");
    sortBar.id = "works-sort-pill-host";
    const sortPill = el("div", "slide-pill");
    sortPill.id = "works-sort-pill";
    sortPill.dataset.radius = "8px";
    sortBar.append(sortPill);

    [
      { id: "newest", label: "ล่าสุด" },
      { id: "oldest", label: "เก่าสุด" }
    ].forEach((opt) => {
      const btn = el("button", `seg-tab ${worksSortBy === opt.id ? "is-active" : ""}`, opt.label);
      btn.type = "button";
      btn.style.padding = "4px 10px";
      btn.style.fontSize = "11.5px";
      btn.addEventListener("click", () => {
        worksSortBy = opt.id;
        renderWorks();
      });
      sortBar.append(btn);
    });

    sortRow.append(sortBar, el("span", "works-count-label tabular-nums", `${filteredWorks.length} รายการ`));
    controls.append(searchInput, sortRow);

    const queue = el("div", "works-queue-scroll");
    const detailPane = el("div", "works-detail-pane");

    if (filteredWorks.length === 0) {
      const empty = el("div", "works-empty-state");
      empty.append(el("p", "", currentWeek ? `ยังไม่มีผลงานในสัปดาห์ที่ ${currentWeek}` : "ไม่พบผลงานที่ค้นหา"));
      queue.append(empty);
      renderWorkDetailPane(detailPane, null);
    } else {
      filteredWorks.forEach((work) => {
        const weekNum = getWorkWeek(work);
        const slides = getWorkSlides(work);
        const isSlideWork = Boolean(slides && slides.length > 1);
        const item = el("button", `work-list-item ${work.id === selectedWorkId ? "is-selected" : ""}`);
        item.type = "button";

        const top = el("div", "work-list-item-top");
        top.append(
          el("span", "work-week-badge", weekNum ? `สัปดาห์ที่ ${weekNum}` : "ทั่วไป"),
          el("span", "work-type-pill mono", isSlideWork ? `สไลด์ ${slides.length} หน้า` : formatDate(work.work_date) || "ชิ้นงาน")
        );

        item.append(
          top,
          el("span", "work-list-title", work.title),
          el("span", "work-list-snippet", getCleanDescription(work.description) || "คลิกเพื่อดูรายละเอียด")
        );

        item.addEventListener("click", () => {
          selectedWorkId = work.id;
          queue.querySelectorAll(".work-list-item").forEach((n) => n.classList.remove("is-selected"));
          item.classList.add("is-selected");
          renderWorkDetailPane(detailPane, work);
          if (window.innerWidth <= 900) {
            detailPane.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "nearest" });
          }
        });

        queue.append(item);
      });

      const activeWork = filteredWorks.find((w) => w.id === selectedWorkId) || filteredWorks[0];
      renderWorkDetailPane(detailPane, activeWork);
    }

    listPane.append(controls, queue);
    splitLayout.append(listPane, detailPane);
    container.append(splitLayout);

    requestAnimationFrame(() => {
      const activeSortBtn = sortBar.querySelector(".seg-tab.is-active");
      if (activeSortBtn) {
        if (prevSortEdges) sortPill.__edges = prevSortEdges;
        if (prevSortState) sortPill.__state = prevSortState;
        slidePill(sortPill, activeSortBtn, "horizontal", !prevSortEdges);
      }
      staggerReveal(queue.querySelectorAll(".work-list-item"), { x: -10, y: 6, stagger: 0.035, duration: 0.34 });
    });
  }

  function showWorkDetails(work, initialSlideIndex = 0) {
    const dialog = document.getElementById("work-detail-dialog");
    const titleEl = document.getElementById("work-detail-title");
    const descEl = document.getElementById("work-detail-description");
    const dateEl = document.getElementById("work-detail-date");
    const weekEl = document.getElementById("work-detail-week");
    const slidesFrame = document.getElementById("work-detail-slides-frame");
    const imageFrame = document.getElementById("work-detail-image-frame");
    const imageEl = document.getElementById("work-detail-image");

    titleEl.textContent = work.title;
    const cleanDesc = getCleanDescription(work.description);
    descEl.textContent = cleanDesc;
    descEl.hidden = !cleanDesc;
    dateEl.textContent = work.work_date ? `วันที่ส่ง: ${formatDate(work.work_date)}` : "";
    dateEl.hidden = !work.work_date;

    const weekNum = getWorkWeek(work);
    if (weekNum) {
      weekEl.textContent = `สัปดาห์ที่ ${weekNum}`;
      weekEl.hidden = false;
    } else {
      weekEl.hidden = true;
    }

    const slides = getWorkSlides(work);
    if (slides && slides.length > 1) {
      imageFrame.hidden = true;
      slidesFrame.hidden = false;
      slidesFrame.replaceChildren();
      const modalCarousel = buildSlideCarousel(slides, work, true, initialSlideIndex);
      const thumbStrip = el("div", "slide-thumbnails-strip");
      const thumbBtns = slides.map((src, idx) => {
        const tb = el("button", `slide-thumb-btn ${idx === initialSlideIndex ? "is-active" : ""}`);
        tb.type = "button";
        const tImg = document.createElement("img");
        tImg.src = src;
        tImg.alt = `สไลด์ ${idx + 1}`;
        tb.append(tImg);
        tb.addEventListener("click", () => modalCarousel.goTo(idx));
        thumbStrip.append(tb);
        return tb;
      });
      modalCarousel.setOnSlideChange((newIdx) => {
        thumbBtns.forEach((b, i) => b.classList.toggle("is-active", i === newIdx));
      });
      slidesFrame.append(modalCarousel.container, thumbStrip);
    } else {
      slidesFrame.hidden = true;
      slidesFrame.replaceChildren();
      if (work.image_path) {
        imageEl.src = getWorkImageSrc(work.image_path);
        imageEl.alt = work.title;
        imageFrame.hidden = false;
      } else {
        imageEl.removeAttribute("src");
        imageFrame.hidden = true;
      }
    }

    dialog.showModal();
    animateModalOpen(dialog);
    document.getElementById("close-work-detail").focus();
  }

  // =========================================================================
  // VIEW 3: Profile Renderer (Personal Details + Interactive Flip Chips + Map)
  // =========================================================================
  function renderProfile() {
    const view = document.getElementById("view-profile");
    if (!view) return;
    const o = DATA.owner;
    const basePinUrl = `https://maps.google.com/maps?q=${o.address.lat},${o.address.lng}+(${encodeURIComponent("ที่อยู่บ้าน 206/1 หมู่4 ต.หินตก")})&z=16&ie=UTF8&iwloc=B&output=embed`;

    view.innerHTML = `
      <div class="view-header">
        <div>
          <p class="view-eyebrow">เกี่ยวกับฉัน · Personal Identity</p>
          <h1 class="view-title">ประวัติส่วนตัว</h1>
          <p class="view-subtitle">ข้อมูลแนะนำตัวเบื้องต้น ช่องทางติดต่อ และพิกัดที่พักอาศัย</p>
        </div>
        <div class="view-actions">
          <button type="button" class="btn-secondary-pill" id="copy-address-btn">คัดลอกที่อยู่บ้าน</button>
          <a class="btn-primary-pill" href="https://www.google.com/maps?q=${o.address.lat},${o.address.lng}" target="_blank" rel="noopener noreferrer">เปิดใน Google Maps ↗</a>
        </div>
      </div>

      <div class="profile-bento-grid">
        <aside class="profile-identity-card">
          <div class="profile-photo-wrap">
            <img src="${o.profilePhoto}" alt="${o.shortName} ยืนถือถ้วยรางวัลในสนามกีฬา">
          </div>
          <div>
            <h2 class="profile-quick-name">${o.fullName}</h2>
            <p class="profile-quick-sub">ชื่อเล่น ${o.nickname} · อายุ ${o.age} ปี</p>
          </div>
          <div class="profile-contact-pills">
            <a class="profile-contact-chip" href="${o.phoneHref}">📞 ${o.phoneDisplay}</a>
            <a class="profile-contact-chip" href="mailto:${o.email}">✉️ ${o.email}</a>
          </div>
        </aside>

        <article class="card-surface">
          <div class="card-header-row">
            <h2 class="card-title">ข้อมูลพื้นฐานและเป้าหมาย</h2>
            <span class="feed-badge">${o.level} · ${o.department}</span>
          </div>
          <dl class="profile-dl-grid">
            <div class="profile-dl-item"><dt>ชื่อ-นามสกุล</dt><dd>${o.shortName}</dd></div>
            <div class="profile-dl-item"><dt>ชื่อเล่น / อายุ</dt><dd>${o.nickname} · ${o.age} ปี</dd></div>
            <div class="profile-dl-item"><dt>สถานศึกษา</dt><dd>${o.school}</dd></div>
            <div class="profile-dl-item"><dt>ระดับชั้น / สาขา</dt><dd>${o.level} · ${o.department}</dd></div>
            <div class="profile-dl-item is-wide">
              <dt>ทักษะและความสามารถ</dt>
              <dd><div class="tags-wrap">${DATA.skills.map((s) => `<span class="mono-tag">${s.icon} ${s.name}</span>`).join("")}</div></dd>
            </div>
            <div class="profile-dl-item is-wide">
              <dt>งานอดิเรก</dt>
              <dd><div class="tags-wrap">${DATA.hobbies.map((h) => `<span class="mono-tag">${h.icon} ${h.name}</span>`).join("")}</div></dd>
            </div>
            <div class="profile-dl-item is-wide">
              <dt>เป้าหมาย</dt>
              <dd>${o.goal}</dd>
            </div>
          </dl>
        </article>
      </div>

      <article class="card-surface" id="profile-address-section">
        <div class="card-header-row">
          <div>
            <h2 class="card-title">ที่อยู่บ้านและพิกัดบนแผนที่</h2>
            <span class="card-meta-muted">${o.address.full}</span>
          </div>
          <div class="pill-host segmented-bar" id="map-mode-pill-host" role="group" aria-label="สลับรูปแบบแผนที่">
            <div class="slide-pill" id="map-mode-pill" data-radius="9px" aria-hidden="true"></div>
            <button type="button" class="seg-tab is-active" id="map-mode-road">🗺️ แผนที่</button>
            <button type="button" class="seg-tab" id="map-mode-sat">🛰️ ดาวเทียม</button>
          </div>
        </div>

        <div class="address-grid">
          <div>
            <p class="view-subtitle" style="margin-top:0;">คลิกการ์ดย่อยเพื่อพลิกดูที่อยู่ฉบับเต็ม</p>
            <div class="address-chips-grid">
              ${o.address.chips
                .map(
                  (c) => `
                <button type="button" class="address-chip" aria-pressed="false">
                  <span class="address-chip-inner">
                    <span class="address-chip-face address-chip-front"><span class="chip-key">${c.key}</span><span class="chip-val">${c.val}</span></span>
                    <span class="address-chip-face address-chip-back" aria-hidden="true"><span class="chip-key">ที่อยู่เต็ม</span><span class="chip-val">${o.address.full}</span></span>
                  </span>
                </button>
              `
                )
                .join("")}
            </div>
            <div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap;">
              <a class="btn-secondary-pill" href="https://www.google.com/maps/dir/?api=1&destination=${o.address.lat},${o.address.lng}" target="_blank" rel="noopener noreferrer">นำทางด้วย Google Maps ↗</a>
            </div>
          </div>

          <div class="address-map-frame">
            <iframe
              id="address-map-iframe"
              data-map-src="${basePinUrl}&t=m"
              allowfullscreen
              referrerpolicy="no-referrer-when-downgrade"
              title="แผนที่ปักหมุดที่อยู่บ้าน ${o.address.full}">
            </iframe>
            <div class="map-live-badge">
              <span class="map-live-badge-left">
                <span class="status-pulse-dot" aria-hidden="true"></span>
                <span>ปักหมุดแล้ว · 206/1 หมู่ 4 ต.หินตก</span>
              </span>
              <span class="mono" style="font-size:11px;color:var(--text-muted);">8.2319, 99.8746</span>
            </div>
          </div>
        </div>
      </article>
    `;

    // Wire flip chips
    view.querySelectorAll(".address-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const flipped = chip.classList.toggle("is-flipped");
        chip.setAttribute("aria-pressed", String(flipped));
      });
    });

    // Wire copy address
    const copyBtn = view.querySelector("#copy-address-btn");
    copyBtn?.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(o.address.full);
      } catch (_) {}
      showToast("คัดลอกที่อยู่เรียบร้อยแล้ว ✓");
    });

    // Wire map mode with GSAP slidePill
    const iframe = view.querySelector("#address-map-iframe");
    const roadBtn = view.querySelector("#map-mode-road");
    const satBtn = view.querySelector("#map-mode-sat");
    const mapPill = view.querySelector("#map-mode-pill");
    roadBtn?.addEventListener("click", () => {
      iframe.src = `${basePinUrl}&t=m`;
      roadBtn.classList.add("is-active");
      satBtn.classList.remove("is-active");
      slidePill(mapPill, roadBtn, "horizontal");
    });
    satBtn?.addEventListener("click", () => {
      iframe.src = `${basePinUrl}&t=h`;
      satBtn.classList.add("is-active");
      roadBtn.classList.remove("is-active");
      slidePill(mapPill, satBtn, "horizontal");
    });

    attachPointerEffects(view);
  }

  function ensureProfileMapLoaded() {
    const iframe = document.getElementById("address-map-iframe");
    if (!iframe || iframe.getAttribute("src")) return;
    const targetSrc = iframe.dataset.mapSrc;
    if (targetSrc) iframe.setAttribute("src", targetSrc);
  }

  function animateProfileEnter() {
    const view = document.getElementById("view-profile");
    if (!view) return;
    staggerReveal(view.querySelectorAll(".view-header > *"), { y: 14, stagger: 0.07, duration: 0.42 });
    staggerReveal(view.querySelectorAll(".profile-identity-card"), { x: -18, y: 0, duration: 0.48 });
    staggerReveal(view.querySelectorAll(".profile-bento-grid > .card-surface"), { x: 18, y: 0, duration: 0.48 });
    staggerReveal(view.querySelectorAll(".profile-dl-item"), { y: 12, stagger: 0.045, delay: 0.1, duration: 0.4 });
    staggerReveal(view.querySelectorAll(".tags-wrap .mono-tag"), { y: 6, scale: 0.85, stagger: 0.03, delay: 0.18, duration: 0.34, ease: "back.out(1.7)" });
    staggerReveal(view.querySelectorAll(".address-chip"), { y: 14, scale: 0.94, stagger: 0.05, delay: 0.2, duration: 0.4 });
    window.setTimeout(() => {
      if (activeView === "profile") ensureProfileMapLoaded();
    }, reducedMotion ? 0 : 320);
  }

  // =========================================================================
  // VIEW 4: Journey Renderer (Education Timeline + 3 Activities Galleries)
  // =========================================================================
  function renderJourney() {
    const view = document.getElementById("view-journey");
    if (!view) return;

    view.innerHTML = `
      <div class="view-header">
        <div>
          <p class="view-eyebrow">เส้นทางการเรียน &amp; ประสบการณ์</p>
          <h1 class="view-title">กิจกรรม &amp; การศึกษา</h1>
          <p class="view-subtitle">เรียงลำดับการศึกษาตั้งแต่ระดับอนุบาลถึงปัจจุบัน พร้อมคลังภาพกิจกรรม 3 หมวด</p>
        </div>
        <div class="pill-host segmented-bar" id="journey-pill-host">
          <div class="slide-pill" id="journey-pill" data-radius="9px" aria-hidden="true"></div>
          <button type="button" class="seg-tab ${journeyFilter === "all" ? "is-active" : ""}" data-journey-tab="all">ทั้งหมด</button>
          <button type="button" class="seg-tab ${journeyFilter === "education" ? "is-active" : ""}" data-journey-tab="education">ประวัติการศึกษา (4)</button>
          <button type="button" class="seg-tab ${journeyFilter === "activities" ? "is-active" : ""}" data-journey-tab="activities">กิจกรรม (3)</button>
        </div>
      </div>
      <div id="journey-body"></div>
    `;

    const journeyBody = view.querySelector("#journey-body");
    const renderJourneyBody = () => {
      if (!journeyBody) return;
      const showEdu = journeyFilter === "all" || journeyFilter === "education";
      const showAct = journeyFilter === "all" || journeyFilter === "activities";
      journeyBody.innerHTML = `
        ${showEdu ? `
          <div class="timeline-grid">
            ${DATA.education
              .map(
                (edu) => `
              <article class="timeline-card ${edu.isCurrent ? "is-current" : ""}">
                <span class="timeline-logo-badge"><img src="${edu.logo}" alt="${edu.alt}"></span>
                <p class="timeline-years">${edu.years}</p>
                <h2 class="timeline-stage">${edu.stage}</h2>
                <p class="timeline-detail">${edu.detail}</p>
                <p class="timeline-school">${edu.school}</p>
              </article>
            `
              )
              .join("")}
          </div>
        ` : ""}

        ${showAct ? `
          <div class="activities-stack">
            ${DATA.activities
              .map(
                (act) => `
              <article class="activity-section-card">
                <div class="card-header-row">
                  <div>
                    <p class="view-eyebrow">${act.badge}</p>
                    <h2 class="card-title" style="font-size:1.1rem;">${act.title}</h2>
                    <p class="view-subtitle">${act.subtitle}</p>
                  </div>
                  <span class="feed-badge tabular-nums">${act.photos.length} รูป</span>
                </div>
                <div class="activity-gallery-grid">
                  ${act.photos
                    .map(
                      (p) => `
                    <button type="button" class="activity-photo-btn" data-photo-src="${p.src}" data-photo-caption="${p.caption}" data-activity-title="${act.title}">
                      <img src="${p.src}" alt="${p.alt}" loading="lazy">
                      <span class="activity-photo-caption">${p.caption}</span>
                    </button>
                  `
                    )
                    .join("")}
                </div>
              </article>
            `
              )
              .join("")}
          </div>
        ` : ""}
      `;

      journeyBody.querySelectorAll(".activity-photo-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const dialog = document.getElementById("activity-image-dialog");
          const img = document.getElementById("activity-dialog-image");
          const cap = document.getElementById("activity-dialog-caption");
          const head = document.getElementById("activity-dialog-heading");
          head.textContent = btn.dataset.activityTitle || "ภาพกิจกรรม";
          img.src = btn.dataset.photoSrc;
          img.alt = btn.dataset.photoCaption || "";
          cap.textContent = btn.dataset.photoCaption || "";
          dialog.showModal();
          animateModalOpen(dialog);
        });
      });

      attachPointerEffects(journeyBody);
      animateJourneyBodyEnter(journeyBody);
    };

    function animateJourneyBodyEnter(scope) {
      if (!scope) return;
      staggerReveal(scope.querySelectorAll(".timeline-card"), { y: 18, scale: 0.95, stagger: 0.08, duration: 0.46, ease: "back.out(1.25)" });
      staggerReveal(scope.querySelectorAll(".timeline-logo-badge"), { y: 0, scale: 0.72, stagger: 0.08, delay: 0.12, duration: 0.4, ease: "back.out(1.8)" });
      staggerReveal(scope.querySelectorAll(".activity-section-card"), { y: 20, stagger: 0.1, duration: 0.48 });
      staggerReveal(scope.querySelectorAll(".activity-photo-btn"), { y: 14, scale: 0.95, stagger: 0.035, delay: 0.08, duration: 0.38 });
    }

    renderJourneyBody();

    view.addEventListener("click", (event) => {
      const tabBtn = event.target.closest("[data-journey-tab]");
      if (!tabBtn || !view.contains(tabBtn)) return;
      journeyFilter = tabBtn.dataset.journeyTab;
      view.querySelectorAll("[data-journey-tab]").forEach((b) => {
        const active = b === tabBtn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      slidePill(document.getElementById("journey-pill"), tabBtn, "horizontal");
      renderJourneyBody();
    });
  }

  // =========================================================================
  // View Switching, Breadcrumbs, Sidebar Pill, and Global Search
  // =========================================================================
  const VIEW_LABELS = {
    overview: "ภาพรวม",
    works: "งานที่ส่ง",
    profile: "ประวัติส่วนตัว",
    journey: "กิจกรรม & การศึกษา"
  };

  function updateBreadcrumbs() {
    const cur = document.getElementById("crumb-current");
    const sub = document.getElementById("crumb-sub");
    if (cur) cur.textContent = VIEW_LABELS[activeView] || "ภาพรวม";
    if (sub) {
      if (activeView === "works" && currentWeek) {
        sub.textContent = `› สัปดาห์ที่ ${currentWeek}`;
        sub.hidden = false;
      } else {
        sub.hidden = true;
      }
    }
  }

  function repositionViewPills(viewName, instant = true) {
    if (viewName === "works") {
      const typeActive = document.querySelector("#works-type-pill-host .seg-tab.is-active");
      const modeActive = document.querySelector("#works-mode-pill-host .seg-tab.is-active");
      slidePill(document.getElementById("works-type-pill"), typeActive, "horizontal", instant);
      slidePill(document.getElementById("works-mode-pill"), modeActive, "horizontal", instant);
      const sortActive = document.querySelector("#works-sort-pill-host .seg-tab.is-active");
      if (sortActive) slidePill(document.getElementById("works-sort-pill"), sortActive, "horizontal", instant);
    } else if (viewName === "profile") {
      const mapActive = document.querySelector("#map-mode-pill-host .seg-tab.is-active");
      slidePill(document.getElementById("map-mode-pill"), mapActive, "horizontal", instant);
    } else if (viewName === "journey") {
      const journeyActive = document.querySelector("#journey-pill-host .seg-tab.is-active");
      slidePill(document.getElementById("journey-pill"), journeyActive, "horizontal", instant);
    }
  }

  function switchView(viewName, options = {}) {
    const { instantPill = false, pushHistory = true } = options;
    if (!["overview", "works", "profile", "journey"].includes(viewName)) viewName = "overview";
    activeView = viewName;

    // Close mobile sidebar drawer
    document.getElementById("app-sidebar")?.classList.remove("is-open");
    document.getElementById("sidebar-backdrop")?.classList.remove("is-open");

    // Toggle view visibility
    document.querySelectorAll(".dashboard-view").forEach((sec) => {
      sec.classList.toggle("is-active", sec.dataset.view === viewName);
    });

    // Slide sidebar pill with GSAP clipPath
    const targetBtn = document.querySelector(`#sidebar-pill-host .sidebar-item[data-view="${viewName}"]`);
    document.querySelectorAll("#sidebar-pill-host .sidebar-item").forEach((btn) => {
      btn.classList.toggle("is-active", btn === targetBtn);
    });
    if (targetBtn) {
      slidePill(document.getElementById("sidebar-pill"), targetBtn, "vertical", instantPill);
    }

    updateBreadcrumbs();
    document.title = `My Profile | ${VIEW_LABELS[viewName]}`;

    if (pushHistory) {
      try {
        const url = new URL(window.location.href);
        url.searchParams.set("view", viewName);
        if (viewName !== "works") url.searchParams.delete("week");
        window.history.pushState({ view: viewName, week: currentWeek }, "", url.toString());
      } catch (_) {}
    }

    const activeSection = document.getElementById(`view-${viewName}`);
    if (activeSection && !reducedMotion && typeof window.gsap !== "undefined") {
      window.gsap.killTweensOf(activeSection);
      window.gsap.fromTo(
        activeSection,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.28, ease: "power3.out", clearProps: "transform" }
      );
    }

    requestAnimationFrame(() => {
      repositionViewPills(viewName, true);
      if (viewName === "overview") animateOverviewEnter();
      else if (viewName === "works") {
        attachPointerEffects(document.getElementById("view-works"));
        staggerReveal(document.querySelectorAll("#view-works .view-header > *, #view-works .works-toolbar"), { y: 12, stagger: 0.06, duration: 0.38 });
        staggerReveal(document.querySelectorAll("#view-works .week-pill"), { y: 8, scale: 0.9, stagger: 0.02, duration: 0.3 });
      } else if (viewName === "profile") {
        attachPointerEffects(document.getElementById("view-profile"));
        animateProfileEnter();
      } else if (viewName === "journey") {
        attachPointerEffects(document.getElementById("view-journey"));
        staggerReveal(document.querySelectorAll("#view-journey .timeline-card"), { y: 18, scale: 0.95, stagger: 0.08, duration: 0.45, ease: "back.out(1.25)" });
        staggerReveal(document.querySelectorAll("#view-journey .activity-section-card"), { y: 18, stagger: 0.09, delay: 0.1, duration: 0.45 });
        staggerReveal(document.querySelectorAll("#view-journey .activity-photo-btn"), { y: 12, scale: 0.95, stagger: 0.03, delay: 0.15, duration: 0.36 });
      }
    });
  }

  function bindJumpButtons(scope = document) {
    scope.querySelectorAll("[data-jump-view]").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.jumpView));
    });
  }

  // Sidebar items & buttons (only interactive nav triggers, never section containers)
  document.querySelectorAll("button[data-view], a[data-view]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      switchView(btn.dataset.view);
    });
  });
  document.querySelector(".brand-link[data-nav-view]")?.addEventListener("click", (e) => {
    e.preventDefault();
    switchView("overview");
  });
  document.getElementById("crumb-root")?.addEventListener("click", () => switchView("overview"));

  // Mobile Drawer
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const sidebarCloseBtn = document.getElementById("sidebar-close-btn");
  const sidebarEl = document.getElementById("app-sidebar");
  const backdropEl = document.getElementById("sidebar-backdrop");
  const closeDrawer = () => {
    sidebarEl?.classList.remove("is-open");
    backdropEl?.classList.remove("is-open");
  };
  mobileMenuBtn?.addEventListener("click", () => {
    sidebarEl?.classList.add("is-open");
    backdropEl?.classList.add("is-open");
  });
  sidebarCloseBtn?.addEventListener("click", closeDrawer);
  backdropEl?.addEventListener("click", closeDrawer);

  // Theme Switcher
  function syncThemeUI() {
    const isLight = document.documentElement.dataset.theme === "light";
    const label = document.getElementById("sidebar-theme-label");
    if (label) label.textContent = isLight ? "สลับเป็นโหมดมืด" : "สลับเป็นโหมดสว่าง";
  }
  function toggleTheme() {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    localStorage.setItem(THEME_STORAGE_KEY, next);
    syncThemeUI();
  }
  document.getElementById("sidebar-theme-btn")?.addEventListener("click", toggleTheme);
  document.getElementById("topbar-theme-btn")?.addEventListener("click", toggleTheme);
  syncThemeUI();

  // Live Clock
  function updateClock() {
    const clock = document.getElementById("live-clock");
    if (!clock) return;
    const now = new Date();
    const time = now.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit", hour12: false });
    const day = now.toLocaleDateString("th-TH", { weekday: "short", day: "numeric", month: "short" });
    clock.textContent = `${time} · ${day}`;
  }
  updateClock();
  window.setInterval(updateClock, 20000);

  // Global Sidebar Search
  const globalSearch = document.getElementById("global-search-input");
  const searchPopover = document.getElementById("search-results-popover");
  if (globalSearch && searchPopover) {
    const renderSearchResults = (query) => {
      const q = query.trim().toLowerCase();
      if (!q) {
        searchPopover.hidden = true;
        searchPopover.replaceChildren();
        return;
      }

      const matches = [];
      Object.entries(VIEW_LABELS).forEach(([key, label]) => {
        if (label.toLowerCase().includes(q) || key.includes(q)) {
          matches.push({ type: "หน้าเมนู", title: label, action: () => switchView(key) });
        }
      });

      DATA.skills.forEach((s) => {
        if (s.name.toLowerCase().includes(q) || s.tag.toLowerCase().includes(q)) {
          matches.push({ type: "ทักษะ", title: `${s.icon} ${s.name}`, action: () => switchView("profile") });
        }
      });

      DATA.activities.forEach((a) => {
        if (a.title.toLowerCase().includes(q) || a.subtitle.toLowerCase().includes(q)) {
          matches.push({ type: "กิจกรรม", title: a.title, action: () => switchView("journey") });
        }
      });

      works.forEach((w) => {
        const wk = getWorkWeek(w);
        if ((w.title || "").toLowerCase().includes(q) || (w.description || "").toLowerCase().includes(q)) {
          matches.push({
            type: wk ? `สัปดาห์ที่ ${wk}` : "ผลงาน",
            title: w.title,
            action: () => {
              selectedWorkId = w.id;
              currentWeek = null;
              switchView("works");
              renderWorks();
            }
          });
        }
      });

      searchPopover.replaceChildren();
      if (matches.length === 0) {
        searchPopover.append(el("div", "search-empty-msg", "ไม่พบข้อมูลที่ตรงกับคำค้นหา"));
      } else {
        matches.slice(0, 8).forEach((m) => {
          const btn = el("button", "search-result-btn");
          btn.type = "button";
          btn.append(el("span", "search-result-type", m.type), el("span", "search-result-title", m.title));
          btn.addEventListener("click", () => {
            searchPopover.hidden = true;
            globalSearch.value = "";
            m.action();
          });
          searchPopover.append(btn);
        });
      }
      searchPopover.hidden = false;
    };

    globalSearch.addEventListener("input", () => renderSearchResults(globalSearch.value));
    document.addEventListener("click", (e) => {
      if (!globalSearch.contains(e.target) && !searchPopover.contains(e.target)) {
        searchPopover.hidden = true;
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) {
        e.preventDefault();
        globalSearch.focus();
      } else if (e.key === "Escape") {
        searchPopover.hidden = true;
      }
    });
  }

  // =========================================================================
  // Owner Auth & Supabase Works CRUD (Preserved 100%)
  // =========================================================================
  function setOwnerState(statusBool) {
    if (statusBool) sessionStorage.setItem(STORAGE_KEY_AUTH, "true");
    else sessionStorage.removeItem(STORAGE_KEY_AUTH);
    syncOwnerUI();
    renderWorks();
  }

  function syncOwnerUI() {
    const owner = isOwner();
    const loginBtn = document.getElementById("owner-login-button");
    const addBtn = document.getElementById("add-work-button");
    const logoutBtn = document.getElementById("owner-logout-button");
    const topCta = document.getElementById("topbar-primary-cta");
    const sideDot = document.getElementById("sidebar-owner-dot");
    const sideLabel = document.getElementById("sidebar-owner-label");

    if (loginBtn) loginBtn.hidden = owner;
    if (addBtn) addBtn.hidden = !owner;
    if (logoutBtn) logoutBtn.hidden = !owner;
    if (sideDot) sideDot.classList.toggle("is-online", owner);
    if (sideLabel) sideLabel.textContent = owner ? "โหมดเจ้าของ (เปิดอยู่)" : "เข้าสู่ระบบส่งงาน";
    if (topCta) {
      topCta.textContent = owner ? "+ เพิ่มผลงาน" : "คลังผลงาน ↗";
    }
  }

  document.getElementById("topbar-primary-cta")?.addEventListener("click", () => {
    if (isOwner()) showAddDialog();
    else switchView("works");
  });

  document.getElementById("sidebar-owner-btn")?.addEventListener("click", () => {
    if (isOwner()) {
      switchView("works");
      showAddDialog();
    } else {
      openLoginDialog();
    }
  });

  function openLoginDialog() {
    const loginDialog = document.getElementById("login-dialog");
    document.getElementById("login-error").textContent = "";
    document.getElementById("owner-pin").value = "";
    loginDialog.showModal();
    animateModalOpen(loginDialog);
    document.getElementById("owner-pin").focus();
  }

  function resetWorkForm() {
    const form = document.getElementById("work-form");
    form.reset();
    document.getElementById("work-id").value = "";
    const weekSelect = document.getElementById("work-week");
    if (weekSelect) weekSelect.value = currentWeek ? String(currentWeek) : "1";
    document.getElementById("remove-image-row").hidden = true;
    document.getElementById("form-error").textContent = "";
  }

  function showAddDialog() {
    if (!isOwner()) {
      openLoginDialog();
      return;
    }
    resetWorkForm();
    document.getElementById("dialog-title").textContent = "เพิ่มผลงาน";
    const workDlg = document.getElementById("work-dialog");
    workDlg.showModal();
    animateModalOpen(workDlg);
    document.getElementById("work-title").focus();
  }

  function showEditDialog(work) {
    if (!isOwner()) return;
    resetWorkForm();
    document.getElementById("dialog-title").textContent = "แก้ไขผลงาน";
    document.getElementById("work-id").value = work.id;
    document.getElementById("work-title").value = work.title;
    document.getElementById("work-description").value = getCleanDescription(work.description) || "";
    document.getElementById("work-date").value = work.work_date || "";
    const w = getWorkWeek(work);
    document.getElementById("work-week").value = w ? String(w) : "1";
    document.getElementById("remove-image-row").hidden = !work.image_path;
    const workDlg = document.getElementById("work-dialog");
    workDlg.showModal();
    animateModalOpen(workDlg);
    document.getElementById("work-title").focus();
  }

  function isSupportedImage(file) {
    const ext = file.name.includes(".") ? file.name.split(".").pop().toLowerCase() : "";
    return SUPPORTED_EXTENSIONS.has(ext) && ["image/jpeg", "image/png", "image/webp"].includes(file.type);
  }

  async function uploadImage(file) {
    const ext = file.name.split(".").pop().toLowerCase();
    const path = `works/${crypto.randomUUID()}.${ext}`;
    const { error } = await client.storage.from(IMAGE_BUCKET).upload(path, file, {
      contentType: file.type,
      upsert: false
    });
    if (error) throw error;
    return path;
  }

  async function removeStoredImage(path) {
    if (!path || !client) return;
    const { error } = await client.storage.from(IMAGE_BUCKET).remove([path]);
    if (error) throw error;
  }

  async function loadWorks() {
    const status = document.getElementById("page-status");
    if (status) status.textContent = "";
    const prevSig = works.map((w) => w.id).join(",");
    isLoadingWorks = true;
    renderWorks();

    const appendUniqueSeedWorks = () => {
      DATA.seedWorks.forEach((seed) => {
        const dup = works.some(
          (w) => w.id === seed.id || w.title === seed.title || (seed.image_path && w.image_path === seed.image_path)
        );
        if (!dup) works.push(seed);
      });
    };

    try {
      let rawWorks = null;
      if (client) {
        const withTimeout = (promise, ms = 2200) => {
          let tid;
          const timeoutPromise = new Promise((_, reject) => {
            tid = setTimeout(() => reject(new Error("Network timeout")), ms);
          });
          return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(tid));
        };

        try {
          const { data, error } = await withTimeout(
            client.from("works").select("id, title, description, work_date, image_path, created_at, week").order("created_at", { ascending: false })
          );
          if (error) throw error;
          rawWorks = data;
        } catch (_) {
          try {
            const { data, error } = await withTimeout(
              client.from("works").select("id, title, description, work_date, image_path, created_at").order("created_at", { ascending: false })
            );
            if (!error && data) rawWorks = data;
          } catch (_) {}
        }
      }

      works = (rawWorks || []).map((item) => ({ ...item, week: getWorkWeek(item) }));
      appendUniqueSeedWorks();
    } catch (_) {
      works = [...DATA.seedWorks];
    } finally {
      isLoadingWorks = false;
      const nextSig = works.map((w) => w.id).join(",");
      if (nextSig !== prevSig) {
        renderOverview();
        if (activeView === "overview") animateOverviewEnter();
      }
      renderWorks();
    }
  }

  async function submitWork(event) {
    event.preventDefault();
    const formError = document.getElementById("form-error");
    const status = document.getElementById("page-status");
    formError.textContent = "";

    if (!isOwner()) {
      formError.textContent = "กรุณาเข้าสู่ระบบด้วยรหัส PIN ก่อนบันทึกผลงาน";
      return;
    }
    if (!client) {
      formError.textContent = "ยังไม่ได้เชื่อมต่อ Supabase";
      return;
    }

    const titleInput = document.getElementById("work-title");
    const descInput = document.getElementById("work-description");
    const dateInput = document.getElementById("work-date");
    const weekSelect = document.getElementById("work-week");
    const imageInput = document.getElementById("work-image");
    const removeImageInput = document.getElementById("remove-image");

    const title = titleInput.value.trim();
    if (!title) {
      formError.textContent = "กรุณากรอกชื่อผลงาน";
      titleInput.focus();
      return;
    }

    const selectedImage = imageInput.files[0];
    if (selectedImage && !isSupportedImage(selectedImage)) {
      formError.textContent = "กรุณาเลือกไฟล์ JPG, JPEG, PNG หรือ WEBP";
      return;
    }
    if (selectedImage && selectedImage.size > MAX_IMAGE_SIZE) {
      formError.textContent = "รูปภาพต้องมีขนาดไม่เกิน 5 MB";
      return;
    }

    const id = document.getElementById("work-id").value;
    const existing = works.find((item) => item.id === id);
    const workId = existing ? existing.id : crypto.randomUUID();
    const selectedWeekNum = Number(weekSelect.value) || 1;
    const cleanDesc = descInput.value.trim();
    let uploadedPath = null;

    try {
      if (selectedImage) uploadedPath = await uploadImage(selectedImage);
      const imagePath = uploadedPath || (existing && existing.image_path && !removeImageInput.checked ? existing.image_path : null);

      try {
        const workData = { title, description: cleanDesc, work_date: dateInput.value || null, image_path: imagePath, week: selectedWeekNum };
        const result = existing
          ? await client.from("works").update(workData).eq("id", workId).select("id").single()
          : await client.from("works").insert({ id: workId, ...workData }).select("id").single();
        if (result.error) throw result.error;
      } catch (_) {
        const fallbackDesc = `[สัปดาห์ที่ ${selectedWeekNum}] ${cleanDesc}`.trim();
        const fallbackData = { title, description: fallbackDesc, work_date: dateInput.value || null, image_path: imagePath };
        const result = existing
          ? await client.from("works").update(fallbackData).eq("id", workId).select("id").single()
          : await client.from("works").insert({ id: workId, ...fallbackData }).select("id").single();
        if (result.error) throw result.error;
      }

      if (existing && existing.image_path && existing.image_path !== imagePath) {
        try { await removeStoredImage(existing.image_path); } catch (_) {}
      }

      document.getElementById("work-dialog").close();
      resetWorkForm();
      selectedWorkId = workId;
      await loadWorks();
      showToast("บันทึกผลงานเรียบร้อย ✓");
    } catch (err) {
      if (uploadedPath) {
        try { await removeStoredImage(uploadedPath); } catch (_) {}
      }
      formError.textContent = `บันทึกไม่สำเร็จ: ${err.message}`;
      if (status) status.textContent = formError.textContent;
    }
  }

  async function removeWork(work) {
    if (!isOwner() || !client) return;
    if (!window.confirm(`ยืนยันการลบผลงาน "${work.title}" หรือไม่?`)) return;
    const status = document.getElementById("page-status");

    try {
      const { data, error } = await client.from("works").delete().eq("id", work.id).select("id").single();
      if (error) throw error;
      if (!data) throw new Error("ไม่พบผลงานหรือไม่มีสิทธิ์ลบรายการนี้");
      works = works.filter((w) => w.id !== work.id);
      if (work.image_path) {
        try { await removeStoredImage(work.image_path); } catch (_) {}
      }
      renderOverview();
      renderWorks();
      showToast("ลบผลงานแล้ว");
    } catch (err) {
      if (status) status.textContent = `ลบผลงานไม่สำเร็จ: ${err.message}`;
    }
  }

  // Dialog Event Listeners
  const workDialog = document.getElementById("work-dialog");
  const workDetailDialog = document.getElementById("work-detail-dialog");
  const loginDialog = document.getElementById("login-dialog");
  const activityDialog = document.getElementById("activity-image-dialog");

  document.getElementById("close-dialog")?.addEventListener("click", () => workDialog.close());
  document.getElementById("cancel-dialog")?.addEventListener("click", () => workDialog.close());
  document.getElementById("work-form")?.addEventListener("submit", submitWork);

  document.getElementById("close-work-detail")?.addEventListener("click", () => workDetailDialog.close());
  workDetailDialog?.addEventListener("click", (e) => {
    if (e.target === workDetailDialog) workDetailDialog.close();
  });

  document.getElementById("close-login-dialog")?.addEventListener("click", () => loginDialog.close());
  document.getElementById("cancel-login")?.addEventListener("click", () => loginDialog.close());
  document.getElementById("login-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const pinInput = document.getElementById("owner-pin");
    const loginErr = document.getElementById("login-error");
    loginErr.textContent = "";
    const pin = pinInput.value.trim();
    if (!/^[0-9]{4}$/.test(pin)) {
      loginErr.textContent = "กรุณากรอก PIN เป็นตัวเลข 4 หลัก";
      return;
    }
    const hashed = await sha256(pin);
    const configured = window.SITE_OWNER_PIN_HASH || DEFAULT_PIN_HASH;
    if (hashed === configured) {
      setOwnerState(true);
      loginDialog.close();
      showToast("เข้าสู่ระบบเจ้าของเรียบร้อย ✓");
      await loadWorks();
    } else {
      pinInput.value = "";
      pinInput.focus();
      loginErr.textContent = "รหัส PIN ไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง";
    }
  });

  document.getElementById("activity-image-close")?.addEventListener("click", () => activityDialog.close());
  activityDialog?.addEventListener("click", (e) => {
    if (e.target === activityDialog) activityDialog.close();
  });
  activityDialog?.addEventListener("close", () => {
    document.getElementById("activity-dialog-image")?.removeAttribute("src");
  });

  // Image protection (preserved from original script.js)
  document.addEventListener("dragstart", (e) => {
    if (e.target instanceof HTMLImageElement) e.preventDefault();
  });
  document.addEventListener("contextmenu", (e) => {
    if (e.target instanceof HTMLImageElement) e.preventDefault();
  });

  window.addEventListener("popstate", () => {
    currentWeek = getWeekFromUrl();
    const v = getInitialView();
    switchView(v, { instantPill: false, pushHistory: false });
    renderWorks();
  });

  window.addEventListener("resize", () => {
    const activeSide = document.querySelector("#sidebar-pill-host .sidebar-item.is-active");
    if (activeSide) slidePill(document.getElementById("sidebar-pill"), activeSide, "vertical", true);
    repositionViewPills(activeView, true);
  });

  // =========================================================================
  // Boot Dashboard
  // =========================================================================
  renderOverview();
  buildWorksShell();
  renderProfile();
  renderJourney();
  syncOwnerUI();

  if (
    window.supabase &&
    window.SUPABASE_URL &&
    window.SUPABASE_ANON_KEY &&
    !window.SUPABASE_URL.includes("your-project.supabase.co") &&
    !window.SUPABASE_ANON_KEY.startsWith("sb_publishable_ใส่คีย์ของคุณ")
  ) {
    client = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
    loadWorks();
  } else {
    isLoadingWorks = false;
    renderOverview();
    renderWorks();
  }

  switchView(activeView, { instantPill: true, pushHistory: false });
  initGlobalCursor();
  attachPointerEffects(document);

  // Staggered initial shell entrance + interactive click ripple
  if (!reducedMotion && typeof window.gsap !== "undefined") {
    staggerReveal(document.querySelectorAll(".sidebar-brand, .sidebar-search-wrap, .sidebar-item, .sidebar-action-item, .sidebar-footer"), {
      x: -14,
      y: 0,
      scale: 1,
      stagger: 0.032,
      duration: 0.42
    });
    staggerReveal(document.querySelectorAll(".topbar"), { y: -10, scale: 1, duration: 0.36 });
  }

  document.addEventListener("click", (e) => {
    if (reducedMotion) return;
    const btn = e.target.closest(".btn-primary-pill, .btn-secondary-pill, .btn-ghost-pill, .btn-danger-pill");
    if (!btn) return;
    const ripple = document.createElement("span");
    ripple.className = "click-ripple";
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 2.2;
    ripple.style.width = `${size}px`;
    ripple.style.height = `${size}px`;
    ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
    ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
    btn.append(ripple);
    window.setTimeout(() => ripple.remove(), 600);
  });

  document.fonts?.ready?.then(() => {
    const activeSide = document.querySelector("#sidebar-pill-host .sidebar-item.is-active");
    if (activeSide) slidePill(document.getElementById("sidebar-pill"), activeSide, "vertical", true);
    repositionViewPills(activeView, true);
  });
})();
