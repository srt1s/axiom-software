(function () {
  "use strict";

  const cfg = window.AXIOM_SITE_CONFIG || {};
  let activeCurrency = "try";

  const toastEl = document.getElementById("toastBox");
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  async function copyText(text, label) {
    try {
      await navigator.clipboard.writeText(text);
      showToast((label || "Metin") + " panoya kopyalandı.");
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      showToast((label || "Metin") + " panoya kopyalandı.");
    }
  }

  function initHeaderAndMeta() {
    const ver = cfg.version || "v1.1.9";
    const navVer = document.getElementById("navVersion");
    const heroVer = document.getElementById("heroVersion");
    const footVer = document.getElementById("footerVersion");
    if (navVer) navVer.textContent = ver;
    if (heroVer) heroVer.textContent = ver + " Aktif";
    if (footVer) footVer.textContent = ver;

    const navLoaderBtn = document.getElementById("navLoaderBtn");
    if (navLoaderBtn) {
      const dlUrl = cfg.loaderDownloadUrl || "https://github.com/srt1s/AxiomSoftware/releases/latest/download/AxiomSoftware_Client.exe";
      navLoaderBtn.href = dlUrl;
      navLoaderBtn.addEventListener("click", () => {
        showToast("AxiomSoftware_Client.exe indiriliyor...");
      });
    }

    // Kural 5/Z: Kullanicinin kendi harici embed veya yerel video dosyasi
    const wrap = document.getElementById("videoContainer");
    const vBadge = document.getElementById("videoStatusBadge");
    if (wrap && cfg.externalVideoEmbedUrl && cfg.externalVideoEmbedUrl.trim() !== "") {
      wrap.innerHTML = `<iframe class="video-player" src="${cfg.externalVideoEmbedUrl.trim()}" title="Axiom Software Tanıtım Videosu" frameborder="0" allowfullscreen></iframe>`;
      if (vBadge) vBadge.textContent = "Embed Video Aktif";
    } else if (wrap && cfg.localVideoUrl && cfg.localVideoUrl.trim() !== "") {
      wrap.innerHTML = `<video class="video-player" controls playsinline preload="metadata"><source src="${cfg.localVideoUrl.trim()}#t=0.2" type="video/mp4" />Tarayıcınız HTML5 video oynatmayı desteklemiyor.</video>`;
      if (vBadge) vBadge.textContent = "1080p 60 FPS";
    }
  }

  function formatPrice(plan) {
    if (activeCurrency === "usd") return plan.priceUsd;
    if (activeCurrency === "try") return plan.priceTry;
    return `${plan.priceUsd} <span style="font-size:16px;font-weight:600;color:var(--text-muted);">/ ${plan.priceTry}</span>`;
  }

  function renderPlans() {
    const grid = document.getElementById("pricingGrid");
    if (!grid || !Array.isArray(cfg.plans)) return;

    grid.innerHTML = cfg.plans
      .map((plan) => {
        const perksHtml = plan.perks.map((p) => `<li>${p}</li>`).join("");
        return `
          <article class="plan-card ${plan.popular ? "popular" : ""}">
            <div>
              <span class="plan-badge">${plan.badge}</span>
              <h3 class="plan-duration">${plan.duration}</h3>
              <div class="plan-price">${formatPrice(plan)}</div>
              <div class="plan-hwid">${plan.hwidLimit}</div>
              <ul class="feature-list">${perksHtml}</ul>
            </div>
            <button type="button" class="btn ${plan.popular ? "btn-primary" : "btn-outline"} buy-plan-btn" data-plan="${plan.duration} (${plan.priceUsd} / ${plan.priceTry})">
              Sipariş Ver (${plan.duration})
            </button>
          </article>
        `;
      })
      .join("");

    grid.querySelectorAll(".buy-plan-btn").forEach((btn, idx) => {
      btn.addEventListener("click", () => {
        const plan = cfg.plans[idx];
        openCheckoutModal(plan);
      });
    });
  }

  let selectedPayIdx = 0;

  function updateCheckoutPaymentView() {
    const methods = cfg.paymentMethods || [];
    const m = methods[selectedPayIdx] || methods[0];
    if (!m) return;

    const choicesHost = document.getElementById("checkoutChoices");
    if (choicesHost) {
      choicesHost.querySelectorAll(".pay-choice-btn").forEach((el, idx) => {
        el.classList.toggle("active", idx === selectedPayIdx);
      });
    }

    const lbl = document.getElementById("checkoutSelectedLabel");
    const val = document.getElementById("checkoutSelectedValue");
    const hint = document.getElementById("checkoutSelectedHint");
    if (lbl) lbl.textContent = `${m.name} (${m.tag})`;
    if (val) val.textContent = m.copyValue;
    if (hint) hint.textContent = m.detail;
  }

  function openCheckoutModal(plan) {
    const modal = document.getElementById("checkoutModal");
    const badge = document.getElementById("checkoutPlanBadge");
    const choicesHost = document.getElementById("checkoutChoices");
    if (!modal || !choicesHost) return;

    if (badge && plan) {
      badge.textContent = `Seçilen Paket: ${plan.duration} · ${plan.priceTry} (${plan.priceUsd})`;
    }

    const methods = cfg.paymentMethods || [];
    choicesHost.innerHTML = methods
      .map(
        (m, idx) => `
        <button type="button" class="pay-choice-btn ${idx === selectedPayIdx ? "active" : ""}" data-pay-idx="${idx}">
          <strong>${m.name}</strong>
          <span>${m.tag}</span>
        </button>
      `
      )
      .join("");

    choicesHost.querySelectorAll(".pay-choice-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedPayIdx = Number(btn.getAttribute("data-pay-idx")) || 0;
        updateCheckoutPaymentView();
      });
    });

    updateCheckoutPaymentView();
    modal.classList.add("open");
  }

  function initModals() {
    const checkoutModal = document.getElementById("checkoutModal");
    const closeCheckoutBtn = document.getElementById("closeCheckoutBtn");
    const copyPayBtn = document.getElementById("checkoutCopyPayBtn");
    const copyDcBtn = document.getElementById("checkoutCopyDcBtn");

    closeCheckoutBtn?.addEventListener("click", () => checkoutModal?.classList.remove("open"));
    checkoutModal?.addEventListener("click", (e) => {
      if (e.target === checkoutModal) checkoutModal.classList.remove("open");
    });

    copyPayBtn?.addEventListener("click", () => {
      const m = (cfg.paymentMethods || [])[selectedPayIdx];
      if (m) copyText(m.copyValue, m.name);
    });

    copyDcBtn?.addEventListener("click", () => {
      const dc = cfg.contact?.discord || "srt1s";
      copyText(dc, "Discord");
    });

    const tosModal = document.getElementById("tosModal");
    const openTosBtn = document.getElementById("openTosBtn");
    const openTosFromCheckout = document.getElementById("openTosFromCheckout");
    const closeTosBtn = document.getElementById("closeTosBtn");

    function openTos() {
      tosModal?.classList.add("open");
    }

    openTosBtn?.addEventListener("click", openTos);
    openTosFromCheckout?.addEventListener("click", openTos);
    closeTosBtn?.addEventListener("click", () => tosModal?.classList.remove("open"));
    tosModal?.addEventListener("click", (e) => {
      if (e.target === tosModal) tosModal.classList.remove("open");
    });

    const shotModal = document.getElementById("shotModal");
    const shotModalImg = document.getElementById("shotModalImg");
    const shotModalTitle = document.getElementById("shotModalTitle");
    const closeShotBtn = document.getElementById("closeShotBtn");

    document.querySelectorAll(".shot-card").forEach((card) => {
      card.addEventListener("click", () => {
        const src = card.getAttribute("data-shot-src") || "";
        const title = card.getAttribute("data-shot-title") || "Menü Önizleme";
        if (shotModalImg) shotModalImg.src = src;
        if (shotModalTitle) shotModalTitle.textContent = title;
        shotModal?.classList.add("open");
      });
    });

    closeShotBtn?.addEventListener("click", () => shotModal?.classList.remove("open"));
    shotModal?.addEventListener("click", (e) => {
      if (e.target === shotModal) shotModal.classList.remove("open");
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        checkoutModal?.classList.remove("open");
        tosModal?.classList.remove("open");
        shotModal?.classList.remove("open");
      }
    });
  }

  function renderPayments() {
    const grid = document.getElementById("paymentGrid");
    if (!grid || !Array.isArray(cfg.paymentMethods)) return;

    grid.innerHTML = cfg.paymentMethods
      .map(
        (m, idx) => `
        <article class="pay-card">
          <div>
            <div class="pay-head">
              <h3 style="margin:0;font-size:16px;">${m.name}</h3>
              <span class="pay-tag">${m.tag}</span>
            </div>
            <p style="margin:8px 0 0;font-size:13px;color:var(--text-secondary);">${m.detail}</p>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding-top:8px;border-top:1px solid var(--border-subtle);">
            <span style="font-size:12px;font-family:var(--font-mono);color:var(--cyan);word-break:break-all;">${m.copyLabel}</span>
            <button type="button" class="btn btn-outline btn-sm copy-pay-btn" data-idx="${idx}">Kopyala</button>
          </div>
        </article>
      `
      )
      .join("");

    grid.querySelectorAll(".copy-pay-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const m = cfg.paymentMethods[Number(btn.getAttribute("data-idx"))];
        if (m) copyText(m.copyValue, m.name);
      });
    });

    const dc = cfg.contact?.discord || "srt1s";
    const dcTextEl = document.getElementById("supportDiscordText");
    const dcBtnEl = document.getElementById("copySupportDcBtn");
    if (dcTextEl) dcTextEl.textContent = dc;
    if (dcBtnEl) {
      dcBtnEl.textContent = `Discord Kopyala (${dc})`;
      dcBtnEl.addEventListener("click", () => copyText(dc, "Discord"));
    }
  }

  function initCurrencySwitch() {
    document.querySelectorAll(".currency-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".currency-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        activeCurrency = btn.getAttribute("data-currency") || "both";
        renderPlans();
      });
    });
  }

  function initStarfield() {
    const canvas = document.getElementById("starCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reduceMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const BLOCKED_SELECTOR =
      "h1, h2, h3, h4, p, ul, ol, li, a, button, code, strong, em, span, img, video, header, footer, " +
      ".card, .plan-card, .pay-card, .shot-card, .beta-banner, .guarantee-banner, .video-wrap, .modal-card, .currency-switch";

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let dpr = 1;
    let stars = [];
    const mouse = { x: -9999, y: -9999, active: false, allowed: false };
    const MAX_CONNECT_DIST = 230;
    let rafId = 0;
    let lastTime = 0;

    // Smoothly interpolated connection state
    let connAlpha = 0;
    let connStartX = 0;
    let connStartY = 0;
    let connEndX = 0;
    let connEndY = 0;
    let connInitialized = false;

    function createStars() {
      const count = Math.max(65, Math.min(130, Math.floor((vw * vh) / 15000)));
      stars = new Array(count);
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.05 + Math.random() * 0.14;
        stars[i] = {
          x: Math.random() * vw,
          y: Math.random() * vh,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: 0.75 + Math.random() * 1.45,
          baseAlpha: 0.32 + Math.random() * 0.6,
          phase: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.0007 + Math.random() * 0.0018,
        };
      }
    }

    function resize() {
      vw = window.innerWidth;
      vh = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(vw * dpr));
      canvas.height = Math.max(1, Math.floor(vh * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createStars();
    }

    resize();

    function draw(now) {
      const dt = lastTime ? Math.min(0.05, Math.max(0.004, (now - lastTime) / 1000)) : 0.016;
      lastTime = now;

      ctx.clearRect(0, 0, vw, vh);

      let nearest = null;
      let nearestDistSq = MAX_CONNECT_DIST * MAX_CONNECT_DIST;

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        if (!reduceMotion) {
          s.x += s.vx;
          s.y += s.vy;
          if (s.x < -8) s.x = vw + 8;
          else if (s.x > vw + 8) s.x = -8;
          if (s.y < -8) s.y = vh + 8;
          else if (s.y > vh + 8) s.y = -8;
        }

        const twinkle = reduceMotion ? 1 : 0.65 + 0.35 * Math.sin(now * s.twinkleSpeed + s.phase);
        const alpha = s.baseAlpha * twinkle;

        // Pure white stars on pure black background
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();

        if (mouse.active && mouse.allowed) {
          const dx = s.x - mouse.x;
          const dy = s.y - mouse.y;
          const dSq = dx * dx + dy * dy;
          if (dSq < nearestDistSq) {
            nearestDistSq = dSq;
            nearest = s;
          }
        }
      }

      const targetAlpha = nearest
        ? Math.max(0, 1 - Math.sqrt(nearestDistSq) / MAX_CONNECT_DIST)
        : 0;

      const fadeEase = 1 - Math.exp(-4.5 * dt);
      const startEase = 1 - Math.exp(-10 * dt);
      const endEase = 1 - Math.exp(-5.8 * dt);

      if (nearest) {
        if (!connInitialized || connAlpha < 0.02) {
          connStartX = mouse.x;
          connStartY = mouse.y;
          connEndX = nearest.x;
          connEndY = nearest.y;
          connInitialized = true;
        } else {
          connStartX += (mouse.x - connStartX) * startEase;
          connStartY += (mouse.y - connStartY) * startEase;
          connEndX += (nearest.x - connEndX) * endEase;
          connEndY += (nearest.y - connEndY) * endEase;
        }
      }

      connAlpha += (targetAlpha - connAlpha) * fadeEase;
      if (connAlpha < 0.006) {
        connAlpha = 0;
        if (!nearest) connInitialized = false;
      }

      if (connAlpha > 0.006 && connInitialized) {
        const grad = ctx.createLinearGradient(connStartX, connStartY, connEndX, connEndY);
        grad.addColorStop(0, `rgba(255, 255, 255, ${(connAlpha * 0.25).toFixed(3)})`);
        grad.addColorStop(1, `rgba(255, 255, 255, ${(connAlpha * 0.85).toFixed(3)})`);

        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(connStartX, connStartY);
        ctx.lineTo(connEndX, connEndY);
        ctx.stroke();

        // Soft white glow on connected star
        ctx.fillStyle = `rgba(255, 255, 255, ${(connAlpha * 0.28).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(connEndX, connEndY, 4.4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(255, 255, 255, ${(Math.min(1, 0.4 + connAlpha * 0.6)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(connEndX, connEndY, 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function loop(now) {
      rafId = 0;
      if (document.hidden) return;
      draw(now);
      if (!reduceMotion) {
        rafId = requestAnimationFrame(loop);
      }
    }

    function start() {
      if (!rafId && !document.hidden) {
        lastTime = 0;
        rafId = requestAnimationFrame(loop);
      }
    }

    window.addEventListener(
      "pointermove",
      (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.active = true;
        const el = e.target instanceof Element ? e.target : null;
        mouse.allowed = !(el && el.closest(BLOCKED_SELECTOR));
        if (reduceMotion) draw(performance.now());
      },
      { passive: true }
    );

    window.addEventListener("pointerleave", () => {
      mouse.active = false;
      mouse.allowed = false;
      if (reduceMotion) draw(performance.now());
    });

    window.addEventListener("blur", () => {
      mouse.active = false;
      mouse.allowed = false;
    });

    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) start();
    });

    start();
  }

  initHeaderAndMeta();
  renderPlans();
  renderPayments();
  initModals();
  initCurrencySwitch();
  initStarfield();
})();
