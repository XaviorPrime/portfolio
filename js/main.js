document.addEventListener("DOMContentLoaded", () => {
  // 1. Highlight active navbar link
  const lastSegment = window.location.pathname.split("/").pop();
const currentPage = lastSegment && lastSegment.endsWith(".html") ? lastSegment : "index.html";
  document.querySelectorAll(".nav-links a").forEach((link) => {
    if (link.getAttribute("href") === currentPage) {
      link.classList.add("active");
    }
  });

  // 2. Top Scroll Progress Line + Navbar Blur on Scroll
  const progressBar = document.getElementById("scrollProgress");
  const navbar = document.querySelector(".navbar");

  const handleScroll = () => {
    const scrollTop = window.scrollY;
    const docHeight =
      document.documentElement.scrollHeight -
      document.documentElement.clientHeight;
    const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    if (progressBar) progressBar.style.width = `${scrollPercent}%`;
    if (navbar) navbar.classList.toggle("scrolled", scrollTop > 20);
  };

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  // 3. Minimalist Scroll Reveal
  const revealTargets = document.querySelectorAll("[data-reveal]");
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -24px 0px" }
  );
  revealTargets.forEach((el) => revealObserver.observe(el));

  // 4. Spatial 6-Page Zoom Intro & Interactive Switcher
  const overlay = document.getElementById("spatialOverlay");
  const stage = document.getElementById("spatialStage");
  const cursor = document.getElementById("ghostCursor");
  const homeCard = document.getElementById("introCardHome");
  const skipBtn = document.getElementById("skipIntro");
  const openOverviewBtn = document.getElementById("openOverview");
  const replayBtn = document.getElementById("replayIntroBtn");

  let introTimers = [];
  const clearIntroTimers = () => {
    introTimers.forEach((id) => clearTimeout(id));
    introTimers = [];
  };

  const finishIntro = () => {
    clearIntroTimers();
    if (!overlay) return;
    overlay.classList.add("is-hidden");
    document.body.classList.remove("intro-lock");
    sessionStorage.setItem("azim_intro_seen", "true");

    setTimeout(() => {
      if (stage) {
        stage.classList.remove("zoom-in");
        stage.style.transformOrigin = "center center";
      }
      if (homeCard) homeCard.classList.remove("is-targeted", "is-clicked");
      if (cursor) {
        cursor.classList.remove("visible", "clicking");
        cursor.style.transform = "translate3d(78vw, 82vh, 0)";
      }
    }, 520);
  };

  const zoomIntoCard = (cardEl, targetUrl = null) => {
    if (!stage || !cardEl) return;
    const rect = cardEl.getBoundingClientRect();
    stage.style.transformOrigin = `${rect.left + rect.width / 2}px ${
      rect.top + rect.height / 2
    }px`;
    stage.classList.add("zoom-in");

    if (targetUrl && targetUrl !== currentPage) {
      setTimeout(() => {
        window.location.href = targetUrl;
      }, 620);
    } else {
      setTimeout(finishIntro, 650);
    }
  };

  const playAutoIntro = () => {
    if (!overlay || !stage || !cursor || !homeCard) return;
    clearIntroTimers();

    document.body.classList.add("intro-lock");
    overlay.classList.remove("is-hidden", "ready");
    stage.classList.remove("zoom-in");
    homeCard.classList.remove("is-targeted", "is-clicked");
    cursor.classList.remove("visible", "clicking");
    cursor.style.transform = "translate3d(78vw, 82vh, 0)";

    requestAnimationFrame(() => overlay.classList.add("ready"));

    introTimers.push(
      setTimeout(() => {
        const rect = homeCard.getBoundingClientRect();
        cursor.classList.add("visible");
        cursor.style.transform = `translate3d(${rect.left + rect.width * 0.52}px, ${
          rect.top + rect.height * 0.55
        }px, 0)`;
      }, 450)
    );

    introTimers.push(
      setTimeout(() => homeCard.classList.add("is-targeted"), 1200)
    );

    introTimers.push(
      setTimeout(() => {
        cursor.classList.add("clicking");
        homeCard.classList.add("is-clicked");
      }, 1460)
    );

    introTimers.push(
      setTimeout(() => {
        cursor.classList.remove("visible");
        zoomIntoCard(homeCard, null);
      }, 1760)
    );
  };

  if (overlay) {
    const isHomePage = currentPage === "index.html" && Boolean(cursor && homeCard);
const alreadySeen = sessionStorage.getItem("azim_intro_seen") === "true";

const isMobile = window.innerWidth <= 768;

if (isHomePage && !alreadySeen) {
  sessionStorage.setItem("azim_intro_seen", "true");
  playAutoIntro();
} else if (overlay) {
  overlay.classList.add("is-hidden");
  document.body.classList.remove("intro-lock");
}

    overlay.querySelectorAll(".mini-page").forEach((card) => {
      card.addEventListener("click", () => {
        clearIntroTimers();
        if (cursor) cursor.classList.remove("visible");
        card.classList.add("is-clicked");
        zoomIntoCard(card, card.getAttribute("data-href"));
      });
    });
  }

  if (skipBtn) skipBtn.addEventListener("click", finishIntro);
  if (replayBtn) replayBtn.addEventListener("click", playAutoIntro);

  const openInteractiveMap = () => {
    if (!overlay) return;
    clearIntroTimers();
    if (cursor) cursor.classList.remove("visible");
    document.body.classList.add("intro-lock");
    overlay.classList.remove("is-hidden");
    requestAnimationFrame(() => overlay.classList.add("ready"));
  };

  if (openOverviewBtn) openOverviewBtn.addEventListener("click", openInteractiveMap);

  // 5. Tactile 3D Tilt + Light Glare on Achievement Cards
  document.querySelectorAll("[data-tilt]").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const rotateY = ((x / rect.width) - 0.5) * 10; // max ±5deg
      const rotateX = ((y / rect.height) - 0.5) * -10;

      card.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
      card.style.setProperty("--gx", `${x}px`);
      card.style.setProperty("--gy", `${y}px`);
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "rotateX(0deg) rotateY(0deg) translateY(0px)";
    });
  });

  // 6. Sliding Pill-Track Tabs (Personal Qualities)
  document.querySelectorAll("[data-tabs]").forEach((tabContainer) => {
    const buttons = tabContainer.querySelectorAll(".tab-btn");
    const indicator = tabContainer.querySelector(".tab-indicator");
    const panels = tabContainer.querySelectorAll(".tab-panel");

    const moveIndicator = (btn) => {
      if (!indicator || !btn) return;
      indicator.style.width = `${btn.offsetWidth}px`;
      indicator.style.transform = `translateX(${btn.offsetLeft - 5}px)`;
    };

    const activeBtn = tabContainer.querySelector(".tab-btn.active") || buttons[0];
    // Initialize after fonts/layout paint
    setTimeout(() => moveIndicator(activeBtn), 60);
    window.addEventListener("resize", () => {
      const current = tabContainer.querySelector(".tab-btn.active");
      moveIndicator(current);
    });

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetId = btn.getAttribute("data-tab");
        buttons.forEach((b) => b.classList.remove("active"));
        panels.forEach((p) => p.classList.remove("active"));

        btn.classList.add("active");
        moveIndicator(btn);
        const targetPanel = tabContainer.querySelector(`#${targetId}`);
        if (targetPanel) targetPanel.classList.add("active");
      });
    });
  });

  // 7. Glassmorphic Photo Lightbox Modal
  const lightbox = document.getElementById("photoLightbox");
  const lbImg = document.getElementById("lbImage");
  const lbFallback = document.getElementById("lbFallback");
  const lbBadge = document.getElementById("lbBadge");
  const lbTitle = document.getElementById("lbTitle");
  const lbLesson = document.getElementById("lbLesson");
  const lbClose = document.getElementById("lbClose");

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    document.body.classList.remove("intro-lock");
  };

  if (lightbox) {
    document.querySelectorAll("[data-lightbox]").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const imgSrc = trigger.getAttribute("data-img");
        const badge = trigger.getAttribute("data-badge");
        const title = trigger.getAttribute("data-title");
        const lesson = trigger.getAttribute("data-lesson");

        lbBadge.textContent = badge || "";
        lbTitle.textContent = title || "";
        lbLesson.textContent = lesson || "";

        // Reset media state and attempt image load
        lbImg.style.display = "block";
        lbFallback.style.display = "none";
        lbImg.src = imgSrc;
        lbImg.alt = title;
        lbImg.onerror = () => {
          lbImg.style.display = "none";
          lbFallback.style.display = "flex";
          lbFallback.querySelector("span").textContent = `Add photo at ${imgSrc}`;
        };

        lightbox.classList.add("open");
        document.body.classList.add("intro-lock");
      });
    });

    if (lbClose) lbClose.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  // Global Keyboard Shortcuts (Ctrl + K & ESC)
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      closeLightbox();
      if (overlay && overlay.classList.contains("is-hidden")) {
        openInteractiveMap();
      } else {
        finishIntro();
      }
    } else if (e.key === "Escape") {
      closeLightbox();
      if (overlay && !overlay.classList.contains("is-hidden")) {
        finishIntro();
      }
    }
  });

  /* =========================================
   ACADEMICS PAGE: SCROLL-LIT SPINE, LIVE HUD & DRAWERS
   ========================================= */

  const timelineList = document.getElementById("timelineList");
  const spineFill = document.getElementById("spineFill");
  const hudYear = document.getElementById("hudYear");
  const hudStage = document.getElementById("hudStage");
  const hudLoc = document.getElementById("hudLoc");
  const orderBtns = document.querySelectorAll(".order-btn");

  if (!timelineList) return; // Only runs on academics.html

  let currentHudId = null;

  // 1. Expandable Progressive-Disclosure Drawers
  timelineList.querySelectorAll(".drawer-trigger").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".milestone-card");
      const isOpen = card.classList.toggle("drawer-open");
      btn.setAttribute("aria-expanded", String(isOpen));
      btn.querySelector(".drawer-label").textContent = isOpen
        ? "Hide Coursework & Takeaway"
        : "Inspect Coursework & Takeaway";
      // Recalculate spine length after drawer height changes
      setTimeout(updateScrollTimeline, 400);
    });
  });

  // 2. Update Sticky HUD with subtle morph animation
  const setActiveMilestone = (card) => {
    if (!card || card.id === currentHudId) return;
    currentHudId = card.id;

    timelineList
      .querySelectorAll(".milestone-card")
      .forEach((c) => c.classList.toggle("is-active", c === card));

    document.querySelectorAll(".hud-jump-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-target") === card.id);
    });

    if (hudYear && hudStage && hudLoc) {
      hudYear.classList.add("morphing");
      hudStage.classList.add("morphing");

      setTimeout(() => {
        hudYear.textContent = card.getAttribute("data-year");
        hudStage.textContent = card.getAttribute("data-stage");
        hudLoc.textContent = card.getAttribute("data-loc");
        hudYear.classList.remove("morphing");
        hudStage.classList.remove("morphing");
      }, 160);
    }
  };

  // 3. Scroll-Lit Spine Fill + Active Card Detection
  const updateScrollTimeline = () => {
    const cards = Array.from(timelineList.querySelectorAll(".milestone-card"));
    if (!cards.length) return;

    const listRect = timelineList.getBoundingClientRect();
    const triggerY = window.innerHeight * 0.42;

    // Fill vertical cobalt rail proportionally as user scrolls
    const progressPx = triggerY - listRect.top;
    const totalPx = listRect.height;
    const pct = Math.max(0, Math.min(100, (progressPx / totalPx) * 100));
    if (spineFill) spineFill.style.height = `${pct}%`;

    // Find milestone closest to viewport reading focus
    let activeCard = cards[0];
    cards.forEach((card) => {
      const rect = card.getBoundingClientRect();
      if (rect.top <= triggerY) {
        activeCard = card;
      }
    });

    setActiveMilestone(activeCard);
  };

  window.addEventListener("scroll", updateScrollTimeline, { passive: true });
  window.addEventListener("resize", updateScrollTimeline);
  updateScrollTimeline();

  // 4. Sticky HUD Quick-Jump Smooth Scroll
  document.querySelectorAll(".hud-jump-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.getAttribute("data-target"));
      if (target) {
        const yOffset = -96;
        const y = target.getBoundingClientRect().top + window.scrollY + yOffset;
        window.scrollTo({ top: y, behavior: "smooth" });
      }
    });
  });

  // 5. Twist: Flip Timeline Direction (Latest First <-> Origin Story)
  let currentOrder = "desc";
  const jumpContainer = document.getElementById("hudJumps");

  orderBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const requested = btn.getAttribute("data-order");
      if (requested === currentOrder) return;
      currentOrder = requested;

      orderBtns.forEach((b) => b.classList.toggle("active", b === btn));

      // Reverse DOM order of cards and HUD jump buttons so scroll physics stay accurate
      const cards = Array.from(timelineList.children).reverse();
      cards.forEach((card) => timelineList.appendChild(card));

      if (jumpContainer) {
        const jumps = Array.from(jumpContainer.children).reverse();
        jumps.forEach((j) => jumpContainer.appendChild(j));
      }

      currentHudId = null;
      updateScrollTimeline();
    });
  });
});