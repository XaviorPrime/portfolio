document.addEventListener("DOMContentLoaded", () => {
  // 1. Browser-Framed Multimedia Showcase Tabs
  const mediaBtns = document.querySelectorAll(".media-tab-btn");
  const mediaPanels = document.querySelectorAll(".media-panel");
  const chromeUrl = document.getElementById("chromeUrl");

  const urlMap = {
    "panel-video": "localhost:5000/module3/demo",
    "panel-ledger": "localhost:5000/module3/evaluate",
    "panel-schema": "mysql://ecotech_db/module3_tables"
  };

  mediaBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-media");
      mediaBtns.forEach((b) => b.classList.remove("active"));
      mediaPanels.forEach((p) => p.classList.remove("active"));

      btn.classList.add("active");
      const panel = document.getElementById(target);
      if (panel) panel.classList.add("active");
      if (chromeUrl && urlMap[target]) chromeUrl.textContent = urlMap[target];
    });
  });

  // 2. Live Module 3 Repair-vs-Replace Evaluator (Plain English)
  const priceInput = document.getElementById("simPrice");
  const ageInput = document.getElementById("simAge");
  const lifeInput = document.getElementById("simLife");
  const repairInput = document.getElementById("simRepair");

  const priceDisplay = document.getElementById("valPrice");
  const ageDisplay = document.getElementById("valAge");
  const lifeDisplay = document.getElementById("valLife");
  const repairDisplay = document.getElementById("valRepair");

  const outValue = document.getElementById("outValue");
  const outScrap = document.getElementById("outScrap");
  const outShare = document.getElementById("outShare");
  const verdictBanner = document.getElementById("verdictBanner");
  const verdictPill = document.getElementById("verdictPill");
  const verdictShareLabel = document.getElementById("verdictShareLabel");
  const verdictText = document.getElementById("verdictText");
  const salvageContainer = document.getElementById("salvageChips");

  const svgLine = document.getElementById("depCurvePath");
  const svgArea = document.getElementById("depAreaPath");
  const svgDot = document.getElementById("depCurrentDot");
  const svgCrosshair = document.getElementById("depCrosshair");
  const presetBtns = document.querySelectorAll(".preset-btn");

  const presets = {
    laptop: {
      price: 4200,
      age: 30,
      life: 48,
      repair: 600,
      parts: ["NVMe SSD", "DDR4/5 RAM", "Wi-Fi Card", "Battery Pack"]
    },
    workstation: {
      price: 6800,
      age: 44,
      life: 60,
      repair: 1450,
      parts: ["Workstation GPU", "ECC Memory", "Modular PSU", "NVMe Array"]
    },
    server: {
      price: 14500,
      age: 66,
      life: 60,
      repair: 3900,
      parts: ["SAS Drive Caddies", "Redundant PSU", "RAID Controller", "Server RAM"]
    }
  };

  let activeParts = presets.laptop.parts;

  const formatRM = (num) => "RM " + Math.round(num).toLocaleString("en-MY");

  const updateSimulator = () => {
    if (!priceInput) return;

    const price = Number(priceInput.value);
    const ageMonths = Number(ageInput.value);
    const lifeMonths = Number(lifeInput.value);
    const repairCost = Number(repairInput.value);

    // Update slider labels
    priceDisplay.textContent = formatRM(price);
    ageDisplay.textContent = `${ageMonths} mo (${(ageMonths / 12).toFixed(1)} yrs)`;
    lifeDisplay.textContent = `${lifeMonths} mo (${(lifeMonths / 12).toFixed(1)} yrs)`;
    repairDisplay.textContent = formatRM(repairCost);

    // Plain-English Value & Cost Math
    const scrapValue = price * 0.1;
    const valueLossRange = price - scrapValue;
    const ageProgress = Math.min(1, ageMonths / lifeMonths);
    const currentValue = Math.max(scrapValue, price - valueLossRange * ageProgress);
    const repairShare = (repairCost / currentValue) * 100;

    outValue.textContent = formatRM(currentValue);
    outScrap.textContent = formatRM(scrapValue);
    outShare.textContent = `${repairShare.toFixed(1)}%`;
    verdictShareLabel.textContent = `Repair is ${repairShare.toFixed(1)}% of current value`;

    // Decision Rules
    verdictBanner.classList.remove("is-repair", "is-review", "is-retire");

    if (ageMonths >= lifeMonths || repairShare >= 60) {
      verdictBanner.classList.add("is-retire");
      verdictPill.textContent = "RETIRE & SALVAGE PARTS";
      verdictText.textContent =
        ageMonths >= lifeMonths
          ? "This device has reached the end of its expected lifespan. Repairing it risks repeat breakdowns—retire it and recover usable parts."
          : "The repair quote is over 60% of what the device is still worth. It makes more sense to retire the unit and salvage working parts.";
      salvageContainer.innerHTML =
        `<span>Suggested Parts to Recover:</span>` +
        activeParts.map((p) => `<span class="salvage-chip">${p}</span>`).join("");
    } else if (repairShare >= 40) {
      verdictBanner.classList.add("is-review");
      verdictPill.textContent = "NEEDS MANAGER APPROVAL";
      verdictText.textContent =
        "Repair cost sits in the 40%–59% caution zone. Flagged for a manager to double-check before approving the repair.";
      salvageContainer.innerHTML =
        `<span>Compatible Spare Parts:</span>` +
        activeParts
          .slice(0, 2)
          .map((p) => `<span class="salvage-chip">${p}</span>`)
          .join("");
    } else {
      verdictBanner.classList.add("is-repair");
      verdictPill.textContent = "WORTH REPAIRING";
      verdictText.textContent =
        "Repair stays below 40% of what the device is still worth—fixing it saves budget and avoids unnecessary e-waste.";
      salvageContainer.innerHTML =
        `<span>Outcome:</span><span class="salvage-chip">Safe to Repair &amp; Keep Using</span>`;
    }

    // Draw Dynamic SVG Value Drop Chart (viewBox 0 0 400 130)
    const padX = 16;
    const topY = 14;
    const botY = 114;
    const width = 368;
    const maxMonths = Math.max(lifeMonths, ageMonths, 72);

    const xEndLife = padX + (lifeMonths / maxMonths) * width;
    const yScrap = botY - (scrapValue / price) * (botY - topY);

    const xCur = padX + (ageMonths / maxMonths) * width;
    const yCur = botY - (currentValue / price) * (botY - topY);

    const linePath = `M ${padX} ${topY} L ${xEndLife.toFixed(1)} ${yScrap.toFixed(1)} L ${padX + width} ${yScrap.toFixed(1)}`;
    const areaPath = `${linePath} L ${padX + width} ${botY} L ${padX} ${botY} Z`;

    if (svgLine) svgLine.setAttribute("d", linePath);
    if (svgArea) svgArea.setAttribute("d", areaPath);
    if (svgDot) {
      svgDot.setAttribute("cx", xCur.toFixed(1));
      svgDot.setAttribute("cy", yCur.toFixed(1));
    }
    if (svgCrosshair) {
      svgCrosshair.setAttribute("x1", xCur.toFixed(1));
      svgCrosshair.setAttribute("x2", xCur.toFixed(1));
      svgCrosshair.setAttribute("y1", yCur.toFixed(1));
      svgCrosshair.setAttribute("y2", botY);
    }
  };

  [priceInput, ageInput, lifeInput, repairInput].forEach((input) => {
    if (input) {
      input.addEventListener("input", () => {
        presetBtns.forEach((b) => b.classList.remove("active"));
        updateSimulator();
      });
    }
  });

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-preset");
      const p = presets[key];
      if (!p) return;

      presetBtns.forEach((b) => b.classList.toggle("active", b === btn));
      priceInput.value = p.price;
      ageInput.value = p.age;
      lifeInput.value = p.life;
      repairInput.value = p.repair;
      activeParts = p.parts;
      updateSimulator();
    });
  });

  updateSimulator();

  // 3. HCI Before vs. After Plain-English Toggle
  const hciBtns = document.querySelectorAll("[data-ux-mode]");
  const mockPanel = document.getElementById("uxMockPanel");
  const uxNoteTitle = document.getElementById("uxNoteTitle");
  const uxNoteBody = document.getElementById("uxNoteBody");

  const uxStates = {
    before: {
      panelClass: "ux-mock-panel",
      html: `
        <div class="ux-mock-row"><strong>Asset Valuation Code</strong><span class="ux-mock-code">1680.00</span></div>
        <div class="ux-mock-row"><strong>Cost Ratio Index</strong><span class="ux-mock-code">0.6428</span></div>
        <div class="ux-mock-row"><strong>Action</strong><span class="ux-mock-code" style="color:#b91c1c;">[FORCE_RETIRE]</span></div>
      `,
      title: "Problem: Unclear Numbers & Risky One-Click Actions",
      body: "Early versions showed raw decimals and cryptic technical labels without explaining what the numbers meant—forcing staff to guess and risking accidental hardware retirement."
    },
    after: {
      panelClass: "ux-mock-panel mode-after",
      html: `
        <div class="ux-mock-row"><strong>Estimated Current Value</strong><span class="ux-mock-code" style="color:var(--text-primary);font-weight:600;">RM 1,680 (40% left)</span></div>
        <div class="ux-mock-row"><strong>Repair Share of Value</strong><span class="ux-mock-code" style="color:#b91c1c;font-weight:600;">64.3% — Above 60% limit</span></div>
        <div class="ux-mock-row"><strong>Safeguarded Action</strong><span class="pill-blue">Review &amp; Confirm Retirement →</span></div>
      `,
      title: "HCI Fix: Plain English & Clear Safeguards",
      body: "Rewrote every label in everyday English with plain percentages and confirmation steps—matching Nielsen’s heuristics for 'Match Between System and Real World' and 'Error Prevention'."
    }
  };

  hciBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.getAttribute("data-ux-mode");
      const state = uxStates[mode];
      if (!state) return;

      hciBtns.forEach((b) => b.classList.toggle("active", b === btn));
      mockPanel.className = state.panelClass;
      mockPanel.innerHTML = state.html;
      uxNoteTitle.textContent = state.title;
      uxNoteBody.textContent = state.body;
    });
  });
});