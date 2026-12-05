document.addEventListener("DOMContentLoaded", () => {
  /* =========================================================
     1. 3D PRISMATIC HOLOGRAPHIC PASS (TILT + CLICK FLIP + MYT CLOCK)
     ========================================================= */
  const holoScene = document.getElementById("holoScene");
  const holoTilt = document.getElementById("holoTilt");
  const holoFlipper = document.getElementById("holoFlipper");
  const clockEl = document.getElementById("mytClock");

  const updateClock = () => {
    if (!clockEl) return;
    try {
      const now = new Date();
      const formatted = new Intl.DateTimeFormat("en-MY", {
        timeZone: "Asia/Kuala_Lumpur",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
      }).format(now);
      clockEl.textContent = `${formatted} MYT`;
    } catch {
      clockEl.textContent = "UTC+8 MYT";
    }
  };
  updateClock();
  setInterval(updateClock, 1000);

  if (holoScene && holoTilt && holoFlipper) {
    holoScene.addEventListener("mousemove", (e) => {
      const rect = holoScene.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const px = x / rect.width;
      const py = y / rect.height;

      const rotY = (px - 0.5) * 18;
      const rotX = (py - 0.5) * -18;
      const angle = Math.atan2(py - 0.5, px - 0.5) * (180 / Math.PI) + 90;

      holoTilt.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
      holoScene.style.setProperty("--hx", `${(px * 100).toFixed(1)}%`);
      holoScene.style.setProperty("--hy", `${(py * 100).toFixed(1)}%`);
      holoScene.style.setProperty("--hangle", `${angle.toFixed(1)}deg`);
    });

    holoScene.addEventListener("mouseleave", () => {
      holoTilt.style.transform = "rotateX(0deg) rotateY(0deg)";
    });

    holoFlipper.addEventListener("click", () => {
      holoFlipper.classList.toggle("is-flipped");
    });
  }

  /* =========================================================
     2. MAGNETIC PHYSICS BUTTONS + CIPHER SCRAMBLE EFFECT
     ========================================================= */
  document.querySelectorAll("[data-magnetic]").forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate3d(${(x * 0.24).toFixed(1)}px, ${(y * 0.28).toFixed(1)}px, 0)`;
    });

    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "translate3d(0, 0, 0)";
    });
  });

  const cipherChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/@._";
  const scrambleElement = (el) => {
    const original = el.getAttribute("data-text") || el.textContent;
    el.setAttribute("data-text", original);
    let iteration = 0;

    clearInterval(el._scrambleTimer);
    el._scrambleTimer = setInterval(() => {
      el.textContent = original
        .split("")
        .map((char, idx) => {
          if (char === " ") return " ";
          if (idx < iteration) return original[idx];
          return cipherChars[Math.floor(Math.random() * cipherChars.length)];
        })
        .join("");

      iteration += 0.65;
      if (iteration >= original.length) {
        el.textContent = original;
        clearInterval(el._scrambleTimer);
      }
    }, 24);
  };

  document.querySelectorAll("[data-scramble]").forEach((el) => {
    el.closest(".channel-row")?.addEventListener("mouseenter", () => scrambleElement(el));
  });

  /* =========================================================
     3. COPY-TO-CLIPBOARD TOAST NOTIFICATIONS
     ========================================================= */
  const toast = document.getElementById("toastPill");
  const toastMsg = document.getElementById("toastMsg");
  let toastTimer = null;

  const showToast = (message) => {
    if (!toast || !toastMsg) return;
    toastMsg.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  };

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.getAttribute("data-copy");

      try {
        await navigator.clipboard.writeText(text);
        showToast(`Copied to clipboard: ${text}`);
      } catch {
        showToast(`Email: ${text}`);
      }

      const prev = btn.textContent;
      btn.textContent = "Copied ✓";
      setTimeout(() => (btn.textContent = prev), 1600);
    });
  });

  /* =========================================================
     4. TELEMETRY DISPATCH FORM WITH LIVE VALIDATION & RECEIPT
     ========================================================= */
  const intentBtns = document.querySelectorAll(".intent-pill");
  const routeBadge = document.getElementById("routeBadge");
  const msgInput = document.getElementById("senderMsg");
  const charCount = document.getElementById("charCount");
  const form = document.getElementById("contactForm");
  const receiptView = document.getElementById("receiptView");
  const resetFormBtn = document.getElementById("resetFormBtn");

  let selectedIntent = "Internship / Role";

  const intentMeta = {
    "Internship / Role": {
      route: "ROUTE: CAREER → MELAKA / KL",
      placeholder: "Hi Azim, we're reaching out regarding a software engineering role or internship opportunity..."
    },
    "Project Collab": {
      route: "ROUTE: BUILD → PYTHON / C++ / WEB",
      placeholder: "Hey Azim, I'd love to collaborate on a web app, database system, or hackathon project..."
    },
    "HCI Evaluation": {
      route: "ROUTE: ACADEMIC → UTeM FTMK",
      placeholder: "Feedback or evaluation notes regarding the 6-page portfolio architecture and interaction design..."
    },
    "General": {
      route: "ROUTE: DIRECT → AZIM.DEV",
      placeholder: "Hey Azim, just wanted to connect regarding software, hardware tinkering, or armwrestling..."
    }
  };

  intentBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedIntent = btn.getAttribute("data-intent");
      intentBtns.forEach((b) => b.classList.toggle("active", b === btn));
      const meta = intentMeta[selectedIntent];
      if (meta) {
        if (routeBadge) routeBadge.textContent = meta.route;
        if (msgInput && !msgInput.value.trim()) msgInput.placeholder = meta.placeholder;
      }
    });
  });

  if (msgInput && charCount) {
    msgInput.addEventListener("input", () => {
      charCount.textContent = `${msgInput.value.length} / 500`;
    });
  }

  const validateField = (input, isValid) => {
    const group = input.closest(".field-group");
    if (group) group.classList.toggle("has-error", !isValid);
    return isValid;
  };

  if (form) {
    const nameInput = document.getElementById("senderName");
    const emailInput = document.getElementById("senderEmail");

    [nameInput, emailInput, msgInput].forEach((el) => {
      el?.addEventListener("input", () => el.closest(".field-group")?.classList.remove("has-error"));
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const nameVal = nameInput.value.trim();
      const emailVal = emailInput.value.trim();
      const msgVal = msgInput.value.trim();
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);

      const ok1 = validateField(nameInput, nameVal.length >= 2);
      const ok2 = validateField(emailInput, emailOk);
      const ok3 = validateField(msgInput, msgVal.length >= 8);

      if (!ok1 || !ok2 || !ok3) {
        showToast("Please complete the highlighted fields.");
        return;
      }

      const packetId = "AZM-" + Math.random().toString(36).substring(2, 7).toUpperCase();
      document.getElementById("recPacket").textContent = packetId;
      document.getElementById("recIntent").textContent = selectedIntent;
      document.getElementById("recSender").textContent = `${nameVal} (${emailVal})`;

      const targetEmail = document.getElementById("emailText")?.getAttribute("data-text") || "muhammad.azim@example.com";
      const mailtoLink = document.getElementById("mailtoLaunch");
      if (mailtoLink) {
        const subject = encodeURIComponent(`[Portfolio · ${selectedIntent}] Message from ${nameVal}`);
        const body = encodeURIComponent(`${msgVal}\n\n— Sent by ${nameVal} (${emailVal}) via azim.dev`);
        mailtoLink.href = `mailto:${targetEmail}?subject=${subject}&body=${body}`;
      }

      form.style.display = "none";
      receiptView.classList.add("active");
      showToast(`Packet ${packetId} validated & ready!`);
    });
  }

  if (resetFormBtn && form && receiptView) {
    resetFormBtn.addEventListener("click", () => {
      form.reset();
      if (charCount) charCount.textContent = "0 / 500";
      receiptView.classList.remove("active");
      form.style.display = "block";
    });
  }

  /* =========================================================
     5. INTERACTIVE PRINTABLE CV MODAL
     ========================================================= */
  const cvModal = document.getElementById("cvModal");
  const openCvBtn = document.getElementById("openCvBtn");
  const closeCvBtn = document.getElementById("closeCvBtn");
  const printCvBtn = document.getElementById("printCvBtn");

  const closeCv = () => {
    if (!cvModal) return;
    cvModal.classList.remove("open");
    document.body.classList.remove("intro-lock");
  };

  if (openCvBtn && cvModal) {
    openCvBtn.addEventListener("click", () => {
      cvModal.classList.add("open");
      document.body.classList.add("intro-lock");
    });
  }

  if (closeCvBtn) closeCvBtn.addEventListener("click", closeCv);
  if (cvModal) {
    cvModal.addEventListener("click", (e) => {
      if (e.target === cvModal) closeCv();
    });
  }
  if (printCvBtn) {
    printCvBtn.addEventListener("click", () => window.print());
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeCv();
  });
});