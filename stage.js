(function (global) {
  "use strict";

  const BG_MAP = {
    "shop-day": "./assets/bg_shop_day.webp",
    "shop-storm": "./assets/bg_shop_storm.webp",
    "mafia-basement": "./assets/bg_mafia_basement.webp",
    "syndicate-vault": "./assets/bg_syndicate_vault.webp",
    "cern-lab": "./assets/bg_cern_lab.webp",
    "spacetime-rift": "./assets/bg_spacetime_rift.webp",
    "master-dojo": "./assets/bg_master_dojo.webp",
  };

  /* =========================================================
     FULL 2D GRAPHIC NOVEL SCENE ILLUSTRATIONS (LIGNE CLAIRE)
     Maps (backdrop:character) -> integrated 960x540 WebP art
     ========================================================= */
  const SCENE_ART = {
    "shop-day:clara": "./assets/scene_clara_shop.webp",
    "shop-day:sam": "./assets/scene_sam_shop.webp",
    "shop-day:pete": "./assets/scene_pete_shop.webp",
    "shop-day:ken": "./assets/scene_ken_shop.webp",
    "shop-storm:shade": "./assets/scene_shade_storm.webp",
    "shop-storm:enforcer": "./assets/scene_raid_storm.webp",
    "mafia-basement:enforcer": "./assets/scene_bruno_basement.webp",
    "mafia-basement:don": "./assets/scene_don_basement.webp",
    "syndicate-vault:don": "./assets/scene_don_syndicate.webp",
    "syndicate-vault:enforcer": "./assets/scene_bruno_syndicate.webp",
    "syndicate-vault:don_cern": "./assets/scene_twist1_prof.webp",
    "cern-lab:elena": "./assets/scene_elena_cern.webp",
    "spacetime-rift:elena": "./assets/scene_elena_rift.webp",
    "spacetime-rift:master_future": "./assets/scene_master_future.webp",
    "master-dojo:master_future": "./assets/scene_master_future.webp",
    "master-dojo:master": "./assets/scene_master_dojo.webp",
  };

  const CHAR_DEFAULT_ART = {
    clara: "./assets/scene_clara_shop.webp",
    sam: "./assets/scene_sam_shop.webp",
    pete: "./assets/scene_pete_shop.webp",
    ken: "./assets/scene_ken_shop.webp",
    shade: "./assets/scene_shade_storm.webp",
    enforcer: "./assets/scene_bruno_basement.webp",
    don: "./assets/scene_don_basement.webp",
    don_cern: "./assets/scene_twist1_prof.webp",
    elena: "./assets/scene_elena_cern.webp",
    master: "./assets/scene_master_dojo.webp",
    master_future: "./assets/scene_master_future.webp",
  };

  function resolveSceneImage(backdrop, character) {
    const bgKey = backdrop || "shop-day";
    const charId = character || "";
    if (charId && SCENE_ART[`${bgKey}:${charId}`]) {
      return SCENE_ART[`${bgKey}:${charId}`];
    }
    if (!charId || charId === "void") {
      return BG_MAP[bgKey] || BG_MAP["shop-day"];
    }
    return CHAR_DEFAULT_ART[charId] || BG_MAP[bgKey] || BG_MAP["shop-day"];
  }

  /* =========================================================
     VFX PROPS (USED FOR ROCKET LAUNCH & SPECIAL EVENTS)
     ========================================================= */
  const PROPS = {
    capsule: `<svg viewBox="0 0 52 56"><path d="M26 4c10 10 14 22 14 34H12C12 26 16 14 26 4z" fill="#e2e8f0" stroke="#1e293b" stroke-width="2.4"/><circle cx="26" cy="24" r="5" fill="#38bdf8" stroke="#0f172a" stroke-width="1.8"/><path d="M12 34l-6 10h10M40 34l6 10H36" fill="#c84b31"/><path d="M20 40l6 12 6-12" fill="#f59e0b"/></svg>`,
  };

  function getPropSvg(id) {
    return PROPS[id] || PROPS.capsule;
  }

  /* =========================================================
     LIVE 16:9 2D GRAPHIC NOVEL STAGE CONTROLLER
     ========================================================= */
  function createStageController(containerEl) {
    let currentBg = "";
    let currentArtUrl = "";

    function ensureMarkup() {
      if (containerEl.querySelector(".stage-viewport")) return;
      containerEl.innerHTML = `
        <div class="stage-viewport" data-bg="shop-day" data-mood="idle">
          <div class="stage-bg">
            <img class="stage-art-prev" alt="" aria-hidden="true" draggable="false" />
            <img class="stage-art-img anim-kenburns" alt="" draggable="false" />
          </div>
          <div class="stage-mood-vignette" aria-hidden="true"></div>
          <div class="stage-env" aria-hidden="true"></div>
          <div class="stage-counter-bar">
            <div class="stage-cash-slot"></div>
          </div>
          <div class="stage-drawer" aria-hidden="true"></div>
          <div class="stage-fx-layer" aria-hidden="true"></div>
          <div class="stage-combo-badge" hidden></div>
          <div class="stage-loc-pill"></div>
        </div>
      `;
    }

    function buildEnvLayer(bgKey) {
      if (bgKey === "shop-day") {
        return `<div class="env-sunbeams"></div>`;
      }
      if (bgKey === "shop-storm") {
        const drops = Array.from({ length: 18 }, (_, i) =>
          `<span class="rain-drop" style="left:${(i * 5.7) % 98}%;animation-delay:${(i * 0.13) % 1.1}s"></span>`
        ).join("");
        return `<div class="env-rain">${drops}</div><div class="env-lightning"></div><div class="env-van-lights"></div>`;
      }
      if (bgKey === "mafia-basement") {
        return `<div class="env-swing-lamp"><div class="lamp-cone"></div></div>`;
      }
      if (bgKey === "syndicate-vault") {
        return `<div class="env-ticker"><span>AU +4.2% · Cu-COIL +18.6% · LHC-MAGNET [CLASSIFIED] · 1 KURUŞ = ∞ · MU %20 · </span></div><div class="env-siren-overlay"></div>`;
      }
      if (bgKey === "cern-lab") {
        return `<div class="env-cern-hud"></div><div class="env-scanlines"></div>`;
      }
      if (bgKey === "spacetime-rift") {
        const motes = Array.from({ length: 10 }, (_, i) => {
          const left = i % 2 === 0 ? 6 + ((i * 7) % 24) : 70 + ((i * 6) % 24);
          const top = 12 + ((i * 17) % 68);
          return `<span class="rift-mote ${i % 2 === 0 ? "is-gold" : "is-cyan"}" style="left:${left}%;top:${top}%;animation-delay:${(i * 0.45).toFixed(2)}s"></span>`;
        }).join("");
        return `<div class="env-blackhole-glow"></div><div class="env-rift-motes">${motes}</div>`;
      }
      if (bgKey === "master-dojo") {
        const glyphs = [
          { g: "00", x: 5 },
          { g: "GT", x: 13 },
          { g: "MU", x: 21 },
          { g: "CE", x: 78 },
          { g: "0,01", x: 85 },
          { g: "M+", x: 92 },
        ];
        const petals = glyphs
          .map(
            (item, i) =>
              `<span class="zen-glyph" style="left:${item.x}%;animation-delay:${(i * 0.85).toFixed(2)}s">${item.g}</span>`
          )
          .join("");
        return `<div class="env-zen-mist"></div><div class="env-zen-glyphs">${petals}</div>`;
      }
      return "";
    }

    function setScene(opts) {
      ensureMarkup();
      const vp = containerEl.querySelector(".stage-viewport");
      const prevImg = containerEl.querySelector(".stage-art-prev");
      const artImg = containerEl.querySelector(".stage-art-img");
      const envEl = containerEl.querySelector(".stage-env");
      const cashSlot = containerEl.querySelector(".stage-cash-slot");
      const locPill = containerEl.querySelector(".stage-loc-pill");

      const bgKey = opts.backdrop || "shop-day";
      const charId = opts.character || "";
      const nextUrl = resolveSceneImage(bgKey, charId);

      if (bgKey !== currentBg) {
        currentBg = bgKey;
        vp.dataset.bg = bgKey;
        envEl.innerHTML = buildEnvLayer(bgKey);
      }

      vp.dataset.mood = opts.moodState || "idle";

      if (nextUrl !== currentArtUrl) {
        if (currentArtUrl && prevImg) {
          prevImg.src = currentArtUrl;
          prevImg.classList.add("is-visible");
        }
        currentArtUrl = nextUrl;
        if (artImg) {
          artImg.src = nextUrl;
          artImg.classList.remove("anim-scene-enter", "anim-kenburns");
          void artImg.offsetWidth;
          artImg.classList.add(opts.walkIn === false ? "anim-kenburns" : "anim-scene-enter");
          if (opts.walkIn !== false) {
            setTimeout(() => {
              if (!artImg.isConnected) return;
              artImg.classList.remove("anim-scene-enter");
              artImg.classList.add("anim-kenburns");
              if (prevImg) prevImg.classList.remove("is-visible");
            }, 520);
          } else if (prevImg) {
            prevImg.classList.remove("is-visible");
          }
        }
      }

      if (locPill) {
        locPill.textContent = opts.location || "";
        locPill.hidden = !opts.location;
      }

      if (cashSlot) {
        cashSlot.innerHTML = opts.cashLabel
          ? `<div class="counter-bill"><span>${opts.cashLabel}</span></div>`
          : "";
      }
    }

    function setCharacterState(moodState) {
      const vp = containerEl.querySelector(".stage-viewport");
      if (vp) vp.dataset.mood = moodState || "idle";
    }

    function setCombo(combo) {
      const badge = containerEl.querySelector(".stage-combo-badge");
      if (!badge) return;
      if (combo >= 2) {
        badge.textContent = `COMBO ×${combo}`;
        badge.hidden = false;
        badge.classList.remove("pop");
        void badge.offsetWidth;
        badge.classList.add("pop");
      } else {
        badge.hidden = true;
      }
    }

    function spawnFloatingText(text, kind) {
      const fx = containerEl.querySelector(".stage-fx-layer");
      if (!fx) return;
      const el = document.createElement("div");
      el.className = `fx-float fx-${kind || "score"}`;
      el.textContent = text;
      fx.appendChild(el);
      setTimeout(() => el.remove(), 1250);
    }

    function playPayOut(scoreText, isCash) {
      setCharacterState("happy");
      const vp = containerEl.querySelector(".stage-viewport");
      const drawer = containerEl.querySelector(".stage-drawer");
      const fx = containerEl.querySelector(".stage-fx-layer");
      if (vp) {
        vp.classList.remove("stage-happy-pop");
        void vp.offsetWidth;
        vp.classList.add("stage-happy-pop");
        setTimeout(() => vp.classList.remove("stage-happy-pop"), 540);
      }
      if (drawer && isCash) {
        drawer.classList.remove("open");
        void drawer.offsetWidth;
        drawer.classList.add("open");
        setTimeout(() => drawer.classList.remove("open"), 700);
      }
      if (fx) {
        const count = isCash ? 6 : 8;
        for (let i = 0; i < count; i++) {
          const p = document.createElement("span");
          p.className = isCash ? "fx-bill" : "fx-spark";
          const dx = (Math.random() - 0.5) * 180;
          const dy = -60 - Math.random() * 90;
          const rot = (Math.random() - 0.5) * 90;
          p.style.setProperty("--dx", `${dx}px`);
          p.style.setProperty("--dy", `${dy}px`);
          p.style.setProperty("--rot", `${rot}deg`);
          p.style.animationDelay = `${i * 0.04}s`;
          fx.appendChild(p);
          setTimeout(() => p.remove(), 950);
        }
      }
      if (scoreText) spawnFloatingText(scoreText, "score");
    }

    function playErrorEffect() {
      setCharacterState("angry");
      const vp = containerEl.querySelector(".stage-viewport");
      if (vp) {
        vp.classList.remove("stage-error-flash");
        void vp.offsetWidth;
        vp.classList.add("stage-error-flash");
        setTimeout(() => vp.classList.remove("stage-error-flash"), 480);
      }
      const calc = document.querySelector(".calculator");
      if (calc) {
        calc.classList.remove("calc-shake");
        void calc.offsetWidth;
        calc.classList.add("calc-shake");
        setTimeout(() => calc.classList.remove("calc-shake"), 380);
      }
    }

    function playSpecialEvent(eventName) {
      const vp = containerEl.querySelector(".stage-viewport");
      const fx = containerEl.querySelector(".stage-fx-layer");
      if (!vp || !fx) return;

      if (eventName === "lightning") {
        const l = vp.querySelector(".env-lightning");
        if (l) {
          l.classList.remove("flash");
          void l.offsetWidth;
          l.classList.add("flash");
        }
      } else if (eventName === "van-lights") {
        const v = vp.querySelector(".env-van-lights");
        if (v) {
          v.classList.remove("sweep");
          void v.offsetWidth;
          v.classList.add("sweep");
        }
      } else if (eventName === "siren-raid") {
        const s = vp.querySelector(".env-siren-overlay");
        if (s) s.classList.add("active");
        const cracks = document.createElement("div");
        cracks.className = "fx-glass-shatter";
        fx.appendChild(cracks);
        setTimeout(() => cracks.remove(), 1200);
      } else if (eventName === "rocket-launch") {
        const rocket = document.createElement("div");
        rocket.className = "fx-rocket-launch";
        rocket.innerHTML = PROPS.capsule;
        fx.appendChild(rocket);
        const flash = document.createElement("div");
        flash.className = "fx-white-flash";
        fx.appendChild(flash);
        setTimeout(() => {
          rocket.remove();
          flash.remove();
        }, 1600);
      }
    }

    return {
      setScene,
      setCharacterState,
      setCombo,
      spawnFloatingText,
      playPayOut,
      playErrorEffect,
      playSpecialEvent,
    };
  }

  const api = {
    BG_MAP,
    SCENE_ART,
    PROPS,
    resolveSceneImage,
    getPropSvg,
    createStageController,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    global.EsnafStage = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
