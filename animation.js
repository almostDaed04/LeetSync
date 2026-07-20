// animation.js
// Full-screen overlay animations on LeetCode submission results.
// SUCCESS → full-screen green burst with ribbon streamers from both corners
// ERROR   → full-screen red glitch overlay with shake

(function () {
  "use strict";

  if (window.__lcAnimationInjected) return;
  window.__lcAnimationInjected = true;

  // ─── Styles ─────────────────────────────────────────────────────────
  const STYLE = `
    /* ── Full-screen overlay ── */
    #lc-fs-overlay {
      position: fixed;
      inset: 0;
      z-index: 2147483647;
      display: flex;
      align-items: center;
      justify-content: center;
      pointer-events: none;
      overflow: hidden;
    }

    /* ── Backdrop ── */
    #lc-fs-overlay .lc-backdrop {
      position: absolute;
      inset: 0;
    }

    #lc-fs-overlay.success .lc-backdrop {
      background: radial-gradient(ellipse at 50% 60%,
        rgba(5, 46, 22, 0.88) 0%,
        rgba(0, 0, 0, 0.82) 100%);
      animation: backdropIn 0.3s ease forwards;
    }

    #lc-fs-overlay.error .lc-backdrop {
      background: radial-gradient(ellipse at 50% 50%,
        rgba(40, 5, 5, 0.92) 0%,
        rgba(0, 0, 0, 0.88) 100%);
      animation: backdropIn 0.25s ease forwards;
    }

    @keyframes backdropIn {
      from { opacity: 0; }
      to   { opacity: 1; }
    }

    /* Scanline overlay for error */
    #lc-fs-overlay.error .lc-backdrop::after {
      content: '';
      position: absolute;
      inset: 0;
      background: repeating-linear-gradient(
        0deg,
        transparent 0px,
        transparent 3px,
        rgba(248, 113, 113, 0.04) 3px,
        rgba(248, 113, 113, 0.04) 4px
      );
      pointer-events: none;
    }

    /* ── Center card ── */
    #lc-fs-overlay .lc-center {
      position: relative;
      z-index: 2;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
    }

    #lc-fs-overlay.success .lc-center {
      animation: successCardIn 0.45s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    #lc-fs-overlay.error .lc-center {
      animation: errorCardIn 0.35s cubic-bezier(0.36, 0.07, 0.19, 0.97) forwards;
    }

    @keyframes successCardIn {
      0%   { opacity: 0; transform: scale(0.5) translateY(30px); }
      70%  { opacity: 1; transform: scale(1.05) translateY(-4px); }
      100% { opacity: 1; transform: scale(1) translateY(0); }
    }

    @keyframes errorCardIn {
      0%   { opacity: 0; transform: scale(0.85) translateX(-20px); }
      25%  { opacity: 1; transform: scale(1.03) translateX(12px); }
      50%  { transform: translateX(-8px); }
      75%  { transform: translateX(5px); }
      100% { opacity: 1; transform: scale(1) translateX(0); }
    }

    /* Big emoji */
    #lc-fs-overlay .lc-emoji {
      font-size: 100px;
      line-height: 1;
      filter: drop-shadow(0 0 40px rgba(52,211,153,0.4));
    }

    #lc-fs-overlay.error .lc-emoji {
      filter: drop-shadow(0 0 40px rgba(248,113,113,0.4));
      animation: emojiShake 0.5s ease 0.2s 2;
    }

    @keyframes emojiShake {
      0%, 100% { transform: rotate(0deg); }
      25%       { transform: rotate(-10deg) scale(1.1); }
      75%       { transform: rotate(10deg) scale(1.1); }
    }

    /* Main title */
    #lc-fs-overlay .lc-title {
      font-size: 64px;
      font-weight: 900;
      letter-spacing: -2px;
      line-height: 1;
    }

    #lc-fs-overlay.success .lc-title {
      background: linear-gradient(135deg, #34d399 0%, #6ee7b7 40%, #a7f3d0 70%, #34d399 100%);
      background-size: 200% auto;
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      animation: titleShine 2s linear infinite;
      filter: drop-shadow(0 0 30px rgba(52,211,153,0.5));
    }

    @keyframes titleShine {
      0%   { background-position: 0% center; }
      100% { background-position: 200% center; }
    }

    #lc-fs-overlay.error .lc-title {
      background: linear-gradient(135deg, #f87171 0%, #fca5a5 50%, #fecaca 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      animation: glitchTitle 0.15s steps(1) 0.3s 6;
    }

    @keyframes glitchTitle {
      0%, 100% { transform: translateX(0); clip-path: none; }
      33%       { transform: translateX(-4px); clip-path: inset(30% 0 40% 0); }
      66%       { transform: translateX(4px); clip-path: inset(60% 0 10% 0); }
    }

    /* Subtitle pill */
    #lc-fs-overlay .lc-sub {
      font-size: 15px;
      font-weight: 700;
      letter-spacing: 2px;
      text-transform: uppercase;
      padding: 6px 20px;
      border-radius: 50px;
    }

    #lc-fs-overlay.success .lc-sub {
      color: #34d399;
      background: rgba(52, 211, 153, 0.1);
      border: 1px solid rgba(52, 211, 153, 0.3);
    }

    #lc-fs-overlay.error .lc-sub {
      color: #f87171;
      background: rgba(248, 113, 113, 0.1);
      border: 1px solid rgba(248, 113, 113, 0.3);
    }

    /* Status badge (for error) */
    #lc-fs-overlay .lc-status {
      font-size: 13px;
      font-weight: 700;
      letter-spacing: 1px;
      text-transform: uppercase;
      color: rgba(248,113,113,0.7);
      margin-top: 4px;
    }

    /* ── Fade out entire overlay ── */
    #lc-fs-overlay.fade-out {
      animation: overlayFadeOut 0.5s ease forwards !important;
    }

    @keyframes overlayFadeOut {
      0%   { opacity: 1; }
      100% { opacity: 0; }
    }

    /* ── Ribbon pieces ── */
    .lc-ribbon {
      position: fixed;
      border-radius: 3px;
      z-index: 2147483648;
      pointer-events: none;
      will-change: transform, opacity;
    }

    /* ── Cannon flash ── */
    .lc-cannon-flash {
      position: fixed;
      border-radius: 50%;
      z-index: 2147483648;
      pointer-events: none;
      animation: cannonFlash 0.4s ease-out forwards;
    }

    @keyframes cannonFlash {
      0%   { opacity: 1; transform: scale(0); }
      60%  { opacity: 0.8; transform: scale(1.5); }
      100% { opacity: 0; transform: scale(2.5); }
    }
  `;

  function injectStyles() {
    if (document.getElementById("lc-anim-styles")) return;
    const s = document.createElement("style");
    s.id = "lc-anim-styles";
    s.textContent = STYLE;
    document.head.appendChild(s);
  }

  // ─── Ribbon helpers ──────────────────────────────────────────────────
  const RIBBON_COLORS = [
    "#ffa116", "#34d399", "#6366f1", "#f472b6",
    "#facc15", "#22d3ee", "#a78bfa", "#fb923c",
    "#4ade80", "#60a5fa", "#e879f9", "#f87171"
  ];

  function rand(min, max) { return Math.random() * (max - min) + min; }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function shootRibbons(ox, oy, dirX, count) {
    for (let i = 0; i < count; i++) {
      const ribbon = document.createElement("div");
      ribbon.className = "lc-ribbon";

      const color = pick(RIBBON_COLORS);
      const w = rand(6, 12);
      const h = rand(25, 70);
      const delay = rand(0, 0.3);
      const duration = rand(1.2, 2.2);

      // Angle fan: both cannons spray toward center-top of screen
      const baseAngle = dirX < 0 ? 110 : 70;
      const angle = baseAngle + rand(-55, 55);
      const rad = (angle * Math.PI) / 180;
      const speed = rand(window.innerWidth * 0.35, window.innerWidth * 0.7);

      const tx = Math.cos(rad) * speed;
      const ty = -Math.sin(rad) * speed;
      const gravDrop = rand(window.innerHeight * 0.25, window.innerHeight * 0.55);
      const startRot = rand(-180, 180);
      const endRot = startRot + rand(400, 1000) * (Math.random() > 0.5 ? 1 : -1);
      const wave = rand(30, 80);

      const kid = `r${Date.now()}${i}`;
      const kf = document.createElement("style");
      kf.textContent = `@keyframes ${kid} {
        0%   { opacity:1; transform:translate(0,0) rotate(${startRot}deg); }
        45%  { opacity:1; transform:translate(${tx * 0.55 + wave * dirX}px, ${ty * 0.5}px) rotate(${startRot + (endRot - startRot) * 0.45}deg); }
        75%  { opacity:0.8; transform:translate(${tx + wave * -dirX}px, ${ty * 0.2 + gravDrop * 0.5}px) rotate(${startRot + (endRot - startRot) * 0.75}deg); }
        100% { opacity:0; transform:translate(${tx * 0.85}px, ${ty * -0.05 + gravDrop}px) rotate(${endRot}deg); }
      }`;
      document.head.appendChild(kf);

      ribbon.style.cssText = `
        left:${ox}px; top:${oy}px;
        width:${w}px; height:${h}px;
        background: linear-gradient(180deg, ${color} 0%, ${color}bb 60%, ${color}44 100%);
        box-shadow: 0 0 6px ${color}99;
        animation: ${kid} ${duration}s cubic-bezier(0.2,0.8,0.3,1) ${delay}s forwards;
      `;
      document.body.appendChild(ribbon);

      const cleanup = (duration + delay + 0.15) * 1000;
      setTimeout(() => { ribbon.remove(); kf.remove(); }, cleanup);
    }
  }

  function flashCannon(x, y, color) {
    const el = document.createElement("div");
    el.className = "lc-cannon-flash";
    el.style.cssText = `
      left:${x - 50}px; top:${y - 50}px;
      width:100px; height:100px;
      background: radial-gradient(circle, ${color}dd 0%, ${color}44 50%, transparent 70%);
    `;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 450);
  }

  // ─── Build the full-screen overlay ──────────────────────────────────
  function buildOverlay(type, statusDisplay) {
    const existing = document.getElementById("lc-fs-overlay");
    if (existing) existing.remove();

    const overlay = document.createElement("div");
    overlay.id = "lc-fs-overlay";
    overlay.className = type === "success" ? "success" : "error";

    if (type === "success") {
      overlay.innerHTML = `
        <div class="lc-backdrop"></div>
        <div class="lc-center">
          <span class="lc-emoji">🎉</span>
          <div class="lc-title">Accepted!</div>
          <div class="lc-sub">Synced to GitHub ✓</div>
        </div>
      `;
    } else {
      const emoji = getErrorEmoji(statusDisplay);
      const label = statusDisplay || "Error";
      overlay.innerHTML = `
        <div class="lc-backdrop"></div>
        <div class="lc-center">
          <span class="lc-emoji">${emoji}</span>
          <div class="lc-title">Not Yet!</div>
          <div class="lc-sub">Keep Debugging</div>
          <div class="lc-status">${label}</div>
        </div>
      `;
    }

    document.body.appendChild(overlay);

    // Auto-dismiss: Total screen time is exactly 2.5 seconds (2000ms hold + 500ms fade-out)
    const holdMs = 2000;
    setTimeout(() => {
      overlay.classList.add("fade-out");
      setTimeout(() => overlay.remove(), 500);
    }, holdMs);

    return overlay;
  }

  function getErrorEmoji(s) {
    if (!s) return "❌";
    const l = s.toLowerCase();
    if (l.includes("wrong"))         return "💀";
    if (l.includes("time limit"))    return "⏰";
    if (l.includes("memory limit"))  return "💾";
    if (l.includes("runtime error")) return "💥";
    if (l.includes("compile"))       return "🔧";
    if (l.includes("output limit"))  return "📤";
    return "❌";
  }

  // ─── Main trigger ────────────────────────────────────────────────────
  function triggerAnimation(type, statusDisplay) {
    injectStyles();
    buildOverlay(type, statusDisplay);

    if (type !== "success") return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // Cannon positions: bottom corners
    const lx = Math.round(vw * 0.04);
    const ly = vh - 5;
    const rx = Math.round(vw * 0.96);
    const ry = vh - 5;

    // First volley — both cannons simultaneously
    flashCannon(lx, ly, "#ffa116");
    flashCannon(rx, ry, "#34d399");
    shootRibbons(lx, ly, -1, 30);
    shootRibbons(rx, ry,  1, 30);

    // Second volley
    setTimeout(() => {
      flashCannon(lx, ly, "#6366f1");
      flashCannon(rx, ry, "#f472b6");
      shootRibbons(lx, ly, -1, 20);
      shootRibbons(rx, ry,  1, 20);
    }, 280);

    // Third burst from center-bottom
    setTimeout(() => {
      const cx = Math.round(vw * 0.5);
      flashCannon(cx, ly, "#facc15");
      for (let i = 0; i < 20; i++) {
        const angle = rand(20, 160);
        const rad = (angle * Math.PI) / 180;
        const speed = rand(vw * 0.3, vw * 0.6);
        const kid = `rc${Date.now()}${i}`;
        const color = pick(RIBBON_COLORS);
        const w = rand(5, 11);
        const h = rand(20, 65);
        const dur = rand(1.1, 2.0);
        const tx = Math.cos(rad) * speed;
        const ty = -Math.sin(rad) * speed;
        const drop = rand(vh * 0.3, vh * 0.6);
        const r0 = rand(-180, 180);
        const r1 = r0 + rand(500, 900) * (Math.random() > 0.5 ? 1 : -1);
        const kf = document.createElement("style");
        kf.textContent = `@keyframes ${kid} {
          0%   { opacity:1; transform:translate(0,0) rotate(${r0}deg); }
          50%  { opacity:1; transform:translate(${tx * 0.6}px, ${ty * 0.5}px) rotate(${r0 + (r1 - r0) * 0.5}deg); }
          100% { opacity:0; transform:translate(${tx * 0.85}px, ${ty * 0.1 + drop}px) rotate(${r1}deg); }
        }`;
        document.head.appendChild(kf);
        const rb = document.createElement("div");
        rb.className = "lc-ribbon";
        rb.style.cssText = `
          left:${cx}px; top:${ly}px;
          width:${w}px; height:${h}px;
          background: linear-gradient(180deg, ${color} 0%, ${color}99 100%);
          box-shadow: 0 0 5px ${color}88;
          animation: ${kid} ${dur}s cubic-bezier(0.2,0.8,0.3,1) forwards;
        `;
        document.body.appendChild(rb);
        setTimeout(() => { rb.remove(); kf.remove(); }, (dur + 0.15) * 1000);
      }
    }, 160);
  }

  // ─── Message listener ────────────────────────────────────────────────
  chrome.runtime.onMessage.addListener((message) => {
    if (message.type === "SHOW_SUBMISSION_ANIMATION") {
      triggerAnimation(message.result, message.statusDisplay);
    }
  });
})();
