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

  function init3DFlythrough() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const canvas = document.getElementById("flyCanvas");
    const ctx = canvas ? canvas.getContext("2d", { alpha: true }) : null;
    const stages = Array.from(document.querySelectorAll(".fly-stage"));
    const planes = stages
      .map((st) => ({
        stage: st,
        plane: st.querySelector(".fly-plane"),
        rx: 0,
        tz: 0,
        ty: 0,
        sc: 1,
        op: 1,
      }))
      .filter((x) => x.plane);

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let dpr = 1;

    function resizeCanvas() {
      vw = window.innerWidth;
      vh = window.innerHeight;
      if (!canvas || !ctx) return;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(vw * dpr));
      canvas.height = Math.max(1, Math.floor(vh * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resizeCanvas();

    // Pre-allocated subtle spatial depth nodes (zero GC per frame)
    const NODE_COUNT = 44;
    const nodeX = new Float32Array(NODE_COUNT);
    const nodeY = new Float32Array(NODE_COUNT);
    const nodeZ = new Float32Array(NODE_COUNT);
    const DEPTH_MAX = 1500;

    for (let i = 0; i < NODE_COUNT; i++) {
      // Deterministic golden-angle spatial scatter outside center reading lane
      const angle = i * 2.3999632;
      const radius = 0.42 + ((i * 37) % 100) / 115;
      nodeX[i] = Math.cos(angle) * radius * 920;
      nodeY[i] = Math.sin(angle) * radius * 520;
      nodeZ[i] = ((i + 0.5) / NODE_COUNT) * DEPTH_MAX;
    }

    let targetScroll = window.scrollY || window.pageYOffset || 0;
    let smoothScroll = targetScroll;
    let lastScroll = targetScroll;
    let wheelBoost = 0;

    // Critically-damped spring state for camera backward tilt
    let springPitch = 0; // degrees (+ leans page backward away at top)
    let springPitchVel = 0;
    let rafId = 0;
    let lastTime = 0;

    function drawSpatialField(scrollPx, pitchDeg) {
      if (!ctx) return;
      ctx.clearRect(0, 0, vw, vh);

      const cx = vw * 0.5;
      // Horizon moves coherently with page pitch angle
      const horizonY = vh * 0.42 - pitchDeg * 4.2;
      const focal = 520;

      // 1. Minimalist architectural perspective floor plane (recedes smoothly into dark space)
      const floorY = 340;
      const zRows = 11;
      const zStep = DEPTH_MAX / zRows;
      const zTravel = (scrollPx * 0.85) % zStep;
      const halfSpan = Math.max(vw * 1.15, 1100);

      ctx.lineWidth = 1;

      // Converging longitudinal rails on floor
      const cols = 10;
      const zNear = 110;
      const zFar = DEPTH_MAX;
      const sNear = focal / (focal + zNear);
      const sFar = focal / (focal + zFar);

      ctx.strokeStyle = "rgba(148, 163, 184, 0.055)";
      ctx.beginPath();
      for (let c = -cols / 2; c <= cols / 2; c++) {
        const wx = (c / (cols / 2)) * halfSpan;
        ctx.moveTo(cx + wx * sNear, horizonY + floorY * sNear);
        ctx.lineTo(cx + wx * sFar, horizonY + floorY * sFar);
      }
      ctx.stroke();

      // Passing horizontal depth lines on floor synced to scroll
      for (let r = 0; r < zRows; r++) {
        let z = r * zStep - zTravel;
        if (z < zNear) z += DEPTH_MAX;
        const sc = focal / (focal + z);
        const fade = Math.max(0, 1 - z / DEPTH_MAX);
        const alpha = fade * fade * 0.14;
        if (alpha < 0.008) continue;

        const y = horizonY + floorY * sc;
        const xSpan = halfSpan * sc;
        ctx.strokeStyle = r % 3 === 0
          ? `rgba(6, 182, 212, ${(alpha * 1.15).toFixed(3)})`
          : `rgba(148, 163, 184, ${(alpha * 0.75).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(cx - xSpan, y);
        ctx.lineTo(cx + xSpan, y);
        ctx.stroke();
      }

      // 2. Subtle forward-streaming depth ticks (only streak when scrolling fast)
      const streak = Math.min(18, Math.abs(pitchDeg) * 0.85);
      for (let i = 0; i < NODE_COUNT; i++) {
        let z = (nodeZ[i] - scrollPx * 0.72) % DEPTH_MAX;
        if (z < 60) z += DEPTH_MAX;
        const sc = focal / (focal + z);
        const px = cx + nodeX[i] * sc;
        const py = horizonY + nodeY[i] * sc;
        if (px < -20 || px > vw + 20 || py < -20 || py > vh + 20) continue;

        const fade = Math.max(0, 1 - z / DEPTH_MAX);
        const alpha = fade * fade * 0.28;
        if (alpha < 0.015) continue;

        ctx.fillStyle = (i & 1) === 0
          ? `rgba(6, 182, 212, ${alpha.toFixed(3)})`
          : `rgba(167, 139, 250, ${(alpha * 0.85).toFixed(3)})`;

        if (streak > 1.8) {
          const prevSc = focal / (focal + z + streak * 5);
          const ox = cx + nodeX[i] * prevSc;
          const oy = horizonY + nodeY[i] * prevSc;
          ctx.strokeStyle = ctx.fillStyle;
          ctx.lineWidth = Math.max(1, sc * 1.8);
          ctx.beginPath();
          ctx.moveTo(ox, oy);
          ctx.lineTo(px, py);
          ctx.stroke();
        } else {
          const sz = Math.max(1.1, sc * 2.4);
          ctx.fillRect(px - sz * 0.5, py - sz * 0.5, sz, sz);
        }
      }
    }

    function updatePlanes(pitchDeg, dt) {
      const vpCenter = vh * 0.5;
      const smoothFactor = 1 - Math.exp(-13 * dt);
      let maxDelta = 0;

      for (let i = 0; i < planes.length; i++) {
        const item = planes[i];
        const rect = item.stage.getBoundingClientRect();
        const stageCenter = rect.top + rect.height * 0.5;
        const norm = Math.max(-1.4, Math.min(1.4, (stageCenter - vpCenter) / Math.max(vh * 0.78, 340)));

        let targetRx = 0;
        let targetTz = 0;
        let targetTy = 0;
        let targetSc = 1;
        let targetOp = 1;

        if (norm < -0.08) {
          // Passing upward -> peels & hinges smoothly backward away into Z-depth
          const k = Math.min(1.25, (-norm - 0.08) / 0.95);
          const ease = k * k * (3 - 2 * Math.min(1, k));
          targetRx = ease * 32; // strong clear backward 3D lean (+rotateX tilts top into -Z)
          targetTz = -ease * 195;
          targetTy = -ease * 22;
          targetSc = 1 - ease * 0.1;
          targetOp = Math.max(0.14, 1 - ease * 0.76);
        } else if (norm > 0.14) {
          // Approaching from below -> rises forward out of Z-depth into crisp focus
          const k = Math.min(1.25, (norm - 0.14) / 0.98);
          const ease = k * k * (3 - 2 * Math.min(1, k));
          targetRx = -ease * 14;
          targetTz = -ease * 155;
          targetTy = ease * 42;
          targetSc = 1 - ease * 0.08;
          targetOp = Math.max(0.24, 1 - ease * 0.68);
        }

        // Unified active scroll momentum tilt-back across visible viewport!
        const visWeight = Math.max(0, 1 - Math.abs(norm) * 0.75);
        targetRx = Math.max(-20, Math.min(38, targetRx + pitchDeg * visWeight));
        targetTz -= Math.abs(pitchDeg) * 4.2 * visWeight;
        targetSc = Math.max(0.84, targetSc - Math.abs(pitchDeg) * 0.0022 * visWeight);

        const drx = targetRx - item.rx;
        const dtz = targetTz - item.tz;
        const dty = targetTy - item.ty;
        const dsc = targetSc - item.sc;
        const dop = targetOp - item.op;

        item.rx += drx * smoothFactor;
        item.tz += dtz * smoothFactor;
        item.ty += dty * smoothFactor;
        item.sc += dsc * smoothFactor;
        item.op += dop * smoothFactor;

        maxDelta = Math.max(
          maxDelta,
          Math.abs(drx),
          Math.abs(dtz) * 0.06,
          Math.abs(dsc) * 80,
          Math.abs(dop) * 25
        );

        if (
          Math.abs(item.rx) < 0.04 &&
          Math.abs(item.tz) < 0.2 &&
          Math.abs(item.ty) < 0.2 &&
          Math.abs(1 - item.sc) < 0.0006 &&
          Math.abs(1 - item.op) < 0.003
        ) {
          item.plane.style.transform = "none";
          item.plane.style.opacity = "1";
        } else {
          item.plane.style.transform =
            `translate3d(0, ${item.ty.toFixed(2)}px, ${item.tz.toFixed(2)}px) ` +
            `rotateX(${item.rx.toFixed(2)}deg) scale(${item.sc.toFixed(4)})`;
          item.plane.style.opacity = item.op.toFixed(3);
        }
      }

      return maxDelta;
    }

    function tick(now) {
      rafId = 0;
      const dt = lastTime ? Math.min(0.05, Math.max(0.004, (now - lastTime) / 1000)) : 0.016;
      lastTime = now;

      targetScroll = window.scrollY || window.pageYOffset || 0;
      const scrollDiff = targetScroll - smoothScroll;
      smoothScroll += scrollDiff * (1 - Math.exp(-14 * dt));

      const rawStep = targetScroll - lastScroll;
      lastScroll = targetScroll;

      // Combine real scroll velocity (px/s) + immediate wheel impulse for tactile instant tilt-back
      const pxPerSec = rawStep / dt;
      const targetPitch = Math.max(-15, Math.min(22, pxPerSec * 0.0115 + wheelBoost));
      wheelBoost *= Math.exp(-10 * dt);

      // Critically-damped spring (stiffness=95, damping=19.5 -> crisp, weighty, zero wobble)
      const accel = (targetPitch - springPitch) * 95 - springPitchVel * 19.5;
      springPitchVel += accel * dt;
      springPitch += springPitchVel * dt;

      drawSpatialField(smoothScroll, springPitch);
      const maxDelta = updatePlanes(springPitch, dt);

      if (
        Math.abs(scrollDiff) > 0.15 ||
        Math.abs(wheelBoost) > 0.05 ||
        Math.abs(springPitch) > 0.03 ||
        Math.abs(springPitchVel) > 0.08 ||
        maxDelta > 0.025
      ) {
        rafId = requestAnimationFrame(tick);
      } else {
        lastTime = 0;
      }
    }

    function wake() {
      if (!rafId && !document.hidden) {
        lastTime = 0;
        rafId = requestAnimationFrame(tick);
      }
    }

    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener(
      "wheel",
      (e) => {
        // Instant physical tilt impulse on wheel flick (clamped so fast wheels stay smooth)
        const dir = Math.max(-1, Math.min(1, e.deltaY / 110));
        wheelBoost = Math.max(-11, Math.min(16, wheelBoost + dir * 5.5));
        wake();
      },
      { passive: true }
    );
    window.addEventListener(
      "resize",
      () => {
        resizeCanvas();
        wake();
      },
      { passive: true }
    );
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) wake();
    });

    wake();
  }

  initHeaderAndMeta();
  renderPlans();
  renderPayments();
  initModals();
  initCurrencySwitch();
  init3DFlythrough();
})();
