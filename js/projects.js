document.addEventListener("DOMContentLoaded", () => {
  const filterTrack = document.getElementById("filterTrack");
  const filterIndicator = document.getElementById("filterIndicator");
  const filterBtns = document.querySelectorAll(".filter-btn");
  const countEl = document.getElementById("projectCount");
  const grid = document.getElementById("projectsContainer");
  const cards = Array.from(document.querySelectorAll(".project-card"));

  const viewGridBtn = document.getElementById("viewGridBtn");
  const viewListBtn = document.getElementById("viewListBtn");

  // Floating preview elements (Index List View)
  const hoverFloat = document.getElementById("hoverFloat");
  const hfMeta = document.getElementById("hoverFloatMeta");
  const hfTitle = document.getElementById("hoverFloatTitle");
  const hfDesc = document.getElementById("hoverFloatDesc");

  // Slide-over Inspector Drawer elements
  const drawer = document.getElementById("projectDrawer");
  const drawerBackdrop = document.getElementById("drawerBackdrop");
  const drawerClose = document.getElementById("drawerClose");
  const dCat = document.getElementById("drawerCategory");
  const dYear = document.getElementById("drawerYear");
  const dTitle = document.getElementById("drawerTitle");
  const dVisual = document.getElementById("drawerVisual");
  const dSummary = document.getElementById("drawerSummary");
  const dBullets = document.getElementById("drawerBullets");
  const dTakeaway = document.getElementById("drawerTakeaway");
  const dStack = document.getElementById("drawerStack");
  const dActions = document.getElementById("drawerActions");

  // Project Detail Data for Slide-Over Inspector
  const projectData = {
    ecotech: {
      cat: "WEB & DATABASE · FLAGSHIP",
      year: "2026 · UTeM Workshop II",
      title: "EcoTech Asset Lifecycle & Depreciation Engine",
      img: "assets/img/proj-ecotech.jpg",
      summary:
        "Built Module 3 for a multi-team Flask and MySQL sustainability web platform designed to help SMEs evaluate IT hardware lifecycles, forecast depreciation, and decide whether aging devices should be repaired, replaced, or salvaged.",
      bullets: [
        "Engineered financial depreciation profiles and repair-cost ratio evaluations in Python Flask.",
        "Designed normalized MySQL schemas for asset tracking, authorization queues, and component salvage logs.",
        "Built clean Jinja2 ledger tables with risk status badges for rapid administrative decisions."
      ],
      takeaway:
        "Working across shared database schemas taught me how to isolate module logic cleanly, validate edge-case financial math, and collaborate cleanly with Git.",
      stack: ["Python", "Flask", "MySQL", "Jinja2", "HTML5/CSS3"],
      caseStudyUrl: "project-ecotech.html",
      repoUrl: "https://github.com/"
    },
    squat: {
      cat: "AI & COMPUTER VISION",
      year: "2026 · UTeM AI Group Project",
      title: "AI Squat Form Detection Web App",
      img: "assets/img/proj-squat.jpg",
      summary:
        "A lightweight browser-based pose-recognition web application built with Google Teachable Machine that evaluates squat form from the side profile in real time.",
      bullets: [
        "Trained pose-classification datasets specifically tuned for side-view camera angles.",
        "Implemented detection for two core posture errors: incomplete hip descent and excessive forward torso lean.",
        "Delivered instant visual feedback directly in the browser without requiring heavy backend inference."
      ],
      takeaway:
        "Scoping a model tightly around clear, detectable error classes makes an AI prototype far more reliable than trying to detect everything at once.",
      stack: ["Google Teachable Machine", "PoseNet", "JavaScript", "HTML5"],
      repoUrl: "https://github.com/"
    },
    uats: {
      cat: "C++ & RELATIONAL SQL",
      year: "2026 · Software Dev Workshop",
      title: "UATS Portfolio & Asset Tracking System",
      img: "assets/img/proj-uats.jpg",
      summary:
        "A console-based C++ application integrated directly with MySQL to register assets, track portfolio updates, and output structured financial audit reports.",
      bullets: [
        "Connected native C++ modules to a live relational MySQL backend via MySQL Connector.",
        "Implemented full CRUD workflows with input validation and formatted console reporting.",
        "Structured modular header/source architecture for maintainability across team contributors."
      ],
      takeaway:
        "Bridging low-level C++ memory and data types with relational SQL queries gave me a deep appreciation for clean data-access layers.",
      stack: ["C++", "MySQL", "OOP", "SQL Queries"],
      repoUrl: "https://github.com/"
    },
    sentinel: {
      cat: "C++ & ALGORITHMS",
      year: "2026 · Algorithm Analysis",
      title: "Employee Management & Sentinel Search Tool",
      img: "assets/img/proj-sentinel.jpg",
      summary:
        "A C++ employee record management system engineered to compare standard Linear Search against Sentinel Search alongside sorting and financial tenure reporting.",
      bullets: [
        "Eliminated per-iteration boundary checks using Sentinel Search to reduce comparison overhead.",
        "Built sorting routines and tenure/payroll summary modules over structured record arrays.",
        "Benchmarked algorithmic efficiency across varying dataset sizes and edge cases."
      ],
      takeaway:
        "Small structural optimizations inside tight loops—like removing redundant bounds checks—produce measurable performance gains at scale.",
      stack: ["C++", "Sentinel Search", "Sorting Algorithms", "Data Structures"],
      repoUrl: "https://github.com/"
    },
    rag: {
    cat: "AI · Web Application",
    year: "2026",
    title: "AI Document Q&A App (RAG)",
    img: "assets/img/proj-rag.png",
    summary:
      "Built a Retrieval-Augmented Generation (RAG) web application in Python using the Gemini API to answer questions directly from uploaded documents instead of relying on generic AI guesses.",
    bullets: [
      "Searches and retrieves relevant document sections first so AI answers stay accurate and grounded",
      "Integrated the Gemini API in Python with structured dependency and virtual environment setup",
      "Connected the GitHub repository for automated deployment via Vercel"
    ],
    takeaway:
      "Building this showed me how to turn general AI models into reliable, source-backed tools—and why clean environment setup and Git workflows matter when deploying Python apps.",
    stack: ["Python", "Gemini API", "RAG", "GitHub", "Vercel"],
    caseStudyUrl: "",
    repoUrl: "https://github.com/XaviorPrime/my-rag-app"
  }
  };

  // 1. Sliding Cobalt Filter Pill + Live Category Filtering
  const moveFilterPill = (btn) => {
    if (!filterIndicator || !btn) return;
    filterIndicator.style.width = `${btn.offsetWidth}px`;
    filterIndicator.style.transform = `translateX(${btn.offsetLeft - 4}px)`;
  };

  const initialBtn = document.querySelector(".filter-btn.active") || filterBtns[0];
  setTimeout(() => moveFilterPill(initialBtn), 60);
  window.addEventListener("resize", () => {
    const active = document.querySelector(".filter-btn.active");
    moveFilterPill(active);
  });

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const selected = btn.getAttribute("data-filter");
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    if (typeof moveFilterPill === "function") moveFilterPill(btn);

    let visibleCount = 0;
    cards.forEach((card) => {
      const cat = card.getAttribute("data-cat") || "";
      const match = selected === "all" || cat === selected;

      card.classList.toggle("is-hidden-filter", !match);
      if (match) {
        card.classList.add("is-visible");
        visibleCount++;
      }
    });

    if (countEl) {
      countEl.textContent = `Showing ${visibleCount} of ${cards.length} builds`;
    }
  });
});

  // 2. Dual View Mode Switcher (Cards <-> Index List)
  const setViewMode = (mode) => {
    if (!grid) return;
    const isList = mode === "list";
    grid.classList.toggle("list-view", isList);
    if (viewGridBtn) viewGridBtn.classList.toggle("active", !isList);
    if (viewListBtn) viewListBtn.classList.toggle("active", isList);
    if (!isList && hoverFloat) hoverFloat.classList.remove("visible");
  };

  if (viewGridBtn) viewGridBtn.addEventListener("click", () => setViewMode("grid"));
  if (viewListBtn) viewListBtn.addEventListener("click", () => setViewMode("list"));

  // 3. Cursor Sheen (Cards View) + Floating Cursor Preview (List View)
  cards.forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--px", `${e.clientX - rect.left}px`);
      card.style.setProperty("--py", `${e.clientY - rect.top}px`);

      if (grid.classList.contains("list-view") && hoverFloat && window.innerWidth > 900) {
        const key = card.getAttribute("data-project");
        const info = projectData[key];
        if (info) {
          hfMeta.textContent = info.cat;
          hfTitle.textContent = info.title;
          hfDesc.textContent = info.summary;
        }
        const offsetX = Math.min(e.clientX + 22, window.innerWidth - 330);
        const offsetY = Math.min(e.clientY + 18, window.innerHeight - 180);
        hoverFloat.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0) scale(1)`;
        hoverFloat.classList.add("visible");
      }
    });

    card.addEventListener("mouseleave", () => {
      if (hoverFloat) hoverFloat.classList.remove("visible");
    });

    // Open Slide-Over Inspector Drawer on click (unless clicking a direct link)
    card.addEventListener("click", (e) => {
      if (e.target.closest("a")) return;
      const key = card.getAttribute("data-project");
      openInspector(key);
    });
  });

  // 4. Slide-Over Project Inspector Drawer
  const openInspector = (key) => {
    const data = projectData[key];
    if (!data || !drawer || !drawerBackdrop) return;

    dCat.textContent = data.cat;
    dYear.textContent = data.year;
    dTitle.textContent = data.title;
    dSummary.textContent = data.summary;
    dTakeaway.textContent = data.takeaway;

    // Visual slot: shows real screenshot if present, otherwise clean hint
    dVisual.innerHTML = `
      <img src="${data.img}" alt="${data.title}" onerror="this.style.display='none'; this.nextElementSibling.style.display='block';" />
      <div class="inspector-placeholder" style="display:none;">
        <strong>Screenshot Slot Ready</strong><br />
        <span>Drop image at ${data.img}</span>
      </div>
    `;

    dBullets.innerHTML = data.bullets.map((item) => `<li>${item}</li>`).join("");
    dStack.innerHTML = data.stack
      .map((tech) => `<span class="proj-tag">${tech}</span>`)
      .join("");

    let actionsHtml = "";
    if (data.caseStudyUrl) {
      actionsHtml += `<a href="${data.caseStudyUrl}" class="btn btn-primary">Read Full Case Study →</a>`;
    }
    actionsHtml += `<a href="${data.repoUrl}" target="_blank" rel="noopener" class="btn btn-secondary">GitHub Repo ↗</a>`;
    dActions.innerHTML = actionsHtml;

    if (hoverFloat) hoverFloat.classList.remove("visible");
    drawerBackdrop.classList.add("open");
    drawer.classList.add("open");
    document.body.classList.add("intro-lock");
  };

  const closeInspector = () => {
    if (!drawer || !drawerBackdrop) return;
    drawer.classList.remove("open");
    drawerBackdrop.classList.remove("open");
    document.body.classList.remove("intro-lock");
  };

  if (drawerClose) drawerClose.addEventListener("click", closeInspector);
  if (drawerBackdrop) drawerBackdrop.addEventListener("click", closeInspector);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeInspector();
  });
});