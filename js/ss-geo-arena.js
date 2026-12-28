/* ==========================================================================
   VERMONT CREATURE SCHOOL — GEO ZONE SPATIAL ARENA
   Directly wired to the Geography Creature (Terrapin-Atlas) via shared
   UserProgress profile:
     - Docked Terrapin-Atlas Corner HUD (live EXP bar, stage, biome skin,
       reactions on correct pins, streaks, and biome unlocks)
     - 4 Interactive Spatial Modes:
         1. Pin-Drop Locator (clickable world map + Compass Pulse perk)
         2. Trade-Route Tracer (Silk Road, Indian Ocean, Global Silver)
         3. Border & Empire Timeline Slider
         4. "Where in the World?" Geographic Clue Deductions
     - Plus 1-click launch into the full Equal Earth Map Atlas (VCS_GEO_ZONE)
   ========================================================================== */
import { GEO_CHALLENGES } from "./ss-curriculum.js";
import { getCreatureMeta, evaluateCreatureEvolution, getCreatureDisplayName, getSubfieldRelic, GEO_BIOME_SKINS } from "./ss-creatures.js";

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function mountGeoZoneArena({ hostEl, profile, onGeoComplete, onLaunchClassicGeo, onOpenSanctum }) {
  if (!hostEl) return;
  const engine = window.VCS_CREATURE_ENGINE;
  let mode = "pinDrop"; /* pinDrop | tradeRoutes | timelineSlider | whereInWorld */
  let idx = 0;
  let pulseUsed = false;
  let pinResult = null;
  let tracePicked = [];
  let traceOptions = [];
  let sliderVal = 1200;
  let sliderChecked = false;
  let clueStep = 1;
  let wiwAnswered = null;
  let wiwActive = null;
  let roundStreak = 0;

  function shuffleWiw(item) {
    const indexed = (item.choices || []).map((text, i) => ({ text, ok: i === item.answerIndex }));
    for (let i = indexed.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indexed[i], indexed[j]] = [indexed[j], indexed[i]];
    }
    return { ...item, choices: indexed.map((x) => x.text), answerIndex: Math.max(0, indexed.findIndex((x) => x.ok)) };
  }

  function initModeState() {
    pulseUsed = false;
    pinResult = null;
    sliderChecked = false;
    clueStep = 1;
    wiwAnswered = null;
    if (mode === "tradeRoutes") {
      const item = GEO_CHALLENGES.tradeRoutes[idx % GEO_CHALLENGES.tradeRoutes.length];
      tracePicked = [];
      traceOptions = [...item.orderedStops].sort(() => Math.random() - 0.5);
    } else if (mode === "timelineSlider") {
      sliderVal = 1200;
    } else if (mode === "whereInWorld") {
      const raw = GEO_CHALLENGES.whereInWorld[idx % GEO_CHALLENGES.whereInWorld.length];
      wiwActive = shuffleWiw(raw);
    }
  }
  initModeState();

  function reactTerrapin(kind) {
    const svg = hostEl.querySelector(".ss-geo-terrapin svg");
    if (svg && engine) engine.triggerCreatureReaction(svg);
    if (engine) engine.playSfx(kind || "hit");
  }

  function renderTerrapinDock() {
    const cSlot = profile.creatures.geo;
    const dStat = profile.domainStats.geo;
    const evo = evaluateCreatureEvolution("geo", cSlot, dStat);
    const meta = getCreatureMeta("geo");
    const dispName = getCreatureDisplayName("geo", cSlot);
    const branchObj = cSlot.branch ? meta.branches[cSlot.branch] : null;
    const svg = engine
      ? engine.renderCreatureSvg("geo", {
          stage: cSlot.stage,
          branch: branchObj,
          biomeSkin: cSlot.biomeSkin || "default",
          equipped: cSlot.equipped,
          equippedRelic: getSubfieldRelic(cSlot.equippedRelic),
          halos: profile.halos,
          width: 176,
          height: 176,
          lod: "card"
        })
      : "";

    const biomeObj = GEO_BIOME_SKINS.find((b) => b.id === (cSlot.biomeSkin || "default")) || GEO_BIOME_SKINS[0];
    const unlockedCount = (cSlot.unlockedBiomes || ["default"]).length;

    return `
      <aside class="ss-card ss-card--gold ss-geo-terrapin">
        <span class="ss-kicker">GEO Zone Companion</span>
        <div style="text-align:center;margin:0.3rem 0;">${svg}</div>
        <h3 style="margin:0.2rem 0 0.1rem;font-size:1.05rem;text-align:center;">${esc(dispName)}</h3>
        <div style="text-align:center;font-size:0.76rem;color:var(--ss-muted);margin-bottom:0.65rem;">
          Stage ${cSlot.stage} · ${esc(biomeObj.name)} Biome
        </div>
        <div style="display:flex;justify-content:space-between;font-size:0.75rem;margin-bottom:0.25rem;">
          <span>Geo EXP: <strong>${cSlot.xp}</strong></span>
          <span>${evo.progressPct}% to Stage ${Math.min(5, cSlot.stage + 1)}</span>
        </div>
        <div class="ss-bar-track" style="margin-bottom:0.75rem;">
          <div class="ss-bar-fill" style="width:${evo.progressPct}%"></div>
        </div>
        <div style="display:flex;flex-direction:column;gap:0.35rem;font-size:0.76rem;margin-bottom:0.75rem;">
          <div class="ss-badge ss-badge--c3">🧭 Compass Pulse: ${cSlot.stage >= 2 || (profile.perks?.geoPulse || 0) > 0 ? "Ready" : "Unlock at Stage 2"}</div>
          <div class="ss-badge ss-badge--prov">💨 Trade Wind: ${cSlot.stage >= 3 ? "+10% Coins Active!" : "Unlocks Stage 3"}</div>
          <div class="ss-badge">🗺️ Biomes Unlocked: ${unlockedCount} / ${GEO_BIOME_SKINS.length}</div>
          ${roundStreak > 0 ? `<div class="ss-badge ss-badge--bloom">🔥 GEO Streak: ${roundStreak}</div>` : ""}
        </div>
        <button type="button" class="ss-btn ss-btn--sm" style="width:100%;" id="geo-open-sanctum">Change Biome / Evolve &rarr;</button>
      </aside>
    `;
  }

  function renderWorldSvgMap(item) {
    /* Stylized crisp cartographic world silhouette with lat/lon grid */
    return `
      <div class="ss-world-map-wrap" id="geo-pin-map" role="application" aria-label="Interactive World Map — click to drop your pin">
        <svg viewBox="0 0 100 66" style="width:100%;display:block;" aria-hidden="true">
          <!-- Lat/Lon Graticule -->
          <g stroke="rgba(148,163,184,0.16)" stroke-width="0.25">
            <line x1="0" y1="16.5" x2="100" y2="16.5"/><line x1="0" y1="33" x2="100" y2="33" stroke-dasharray="1 1"/>
            <line x1="0" y1="49.5" x2="100" y2="49.5"/>
            <line x1="25" y1="0" x2="25" y2="66"/><line x1="50" y1="0" x2="50" y2="66"/><line x1="75" y1="0" x2="75" y2="66"/>
          </g>
          <!-- Stylized Continents -->
          <g fill="#164e63" stroke="#2dd4bf" stroke-width="0.35" opacity="0.92">
            <!-- North America -->
            <path d="M8,16 L24,13 L33,22 L28,34 L22,38 L16,35 L11,26 Z"/>
            <!-- South America -->
            <path d="M25,40 L34,43 L37,53 L31,62 L26,56 L24,47 Z"/>
            <!-- Europe -->
            <path d="M45,16 L58,15 L59,26 L53,31 L46,29 L44,22 Z"/>
            <!-- Africa -->
            <path d="M45,33 L56,33 L62,43 L56,57 L49,56 L44,44 Z"/>
            <!-- Asia -->
            <path d="M58,14 L85,15 L91,27 L84,39 L74,44 L63,39 L58,28 Z"/>
            <!-- Maritime SE Asia / Islands -->
            <path d="M74,47 L84,48 L86,55 L76,55 Z"/>
            <!-- Australia -->
            <path d="M79,57 L90,56 L92,63 L81,64 Z"/>
          </g>
          ${pulseUsed ? `<circle cx="${item.targetX}" cy="${item.targetY}" r="${item.tolerance * 1.4}" fill="rgba(250,204,21,0.18)" stroke="#fde047" stroke-width="0.6" stroke-dasharray="1.5 1"/>` : ""}
          ${pinResult ? `
            <circle cx="${item.targetX}" cy="${item.targetY}" r="${item.tolerance}" fill="rgba(74,222,128,0.2)" stroke="#4ade80" stroke-width="0.6"/>
            <circle cx="${item.targetX}" cy="${item.targetY}" r="1.4" fill="#4ade80"/>
            <circle cx="${pinResult.x}" cy="${pinResult.y}" r="1.6" fill="${pinResult.hit ? "#fde047" : "#fb7185"}" stroke="#fff" stroke-width="0.4"/>
          ` : ""}
        </svg>
      </div>
    `;
  }

  function renderArenaBody() {
    if (mode === "pinDrop") {
      const item = GEO_CHALLENGES.pinDrop[idx % GEO_CHALLENGES.pinDrop.length];
      const canPulse = !pulseUsed && !pinResult && ((profile.creatures.geo.stage || 1) >= 2 || (profile.perks?.geoPulse || 0) > 0);
      return `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.65rem;">
          <div>
            <span class="ss-badge ss-badge--c3">Pin-Drop Locator</span>
            <span class="ss-badge ss-badge--prov">Unlocks: ${esc(item.biomeUnlock)} Biome</span>
            <h3 style="margin:0.35rem 0 0.15rem;">${esc(item.name)}</h3>
            <p style="margin:0;color:var(--ss-muted);font-size:0.86rem;">${esc(item.clue)}</p>
          </div>
          ${canPulse ? `<button type="button" class="ss-btn ss-btn--gold ss-btn--sm" id="geo-pulse-btn">🧭 Compass Pulse Hint</button>` : ""}
        </div>
        ${renderWorldSvgMap(item)}
        ${pinResult ? `
          <div class="ss-source-box" style="margin-top:0.85rem;border-left-color:${pinResult.hit ? "#4ade80" : "#fb7185"};">
            <strong>${pinResult.hit ? "🎯 Direct Cartographic Hit!" : "📍 Close! Target highlighted in green."}</strong>
            <p style="margin:0.3rem 0 0;font-size:0.86rem;">${esc(item.fact)}</p>
            <button type="button" class="ss-btn ss-btn--teal ss-btn--sm" style="margin-top:0.65rem;" id="geo-next-btn">Next Location &rarr;</button>
          </div>
        ` : `<p style="font-size:0.78rem;color:var(--ss-muted);margin-top:0.5rem;">Click directly on the world map above to drop your expedition pin.</p>`}
      `;
    }

    if (mode === "tradeRoutes") {
      const item = GEO_CHALLENGES.tradeRoutes[idx % GEO_CHALLENGES.tradeRoutes.length];
      const done = tracePicked.length === item.orderedStops.length;
      const correctCount = tracePicked.filter((stop, i) => stop === item.orderedStops[i]).length;
      return `
        <span class="ss-badge ss-badge--c3">Trade-Route Tracer</span>
        <span class="ss-badge ss-badge--prov">Unlocks: ${esc(item.biomeUnlock)} Biome</span>
        <h3 style="margin:0.35rem 0 0.2rem;">${esc(item.title)}</h3>
        <p style="margin:0 0 0.75rem;color:var(--ss-muted);font-size:0.86rem;">${esc(item.prompt)}</p>
        <div style="display:flex;flex-wrap:wrap;gap:0.45rem;margin-bottom:0.85rem;">
          ${tracePicked.map((s, i) => `<span class="ss-pill ss-pill--teal">${i + 1}. ${esc(s)}</span>`).join("") || `<span style="color:var(--ss-muted);font-size:0.82rem;">Select stops in order below...</span>`}
        </div>
        <div class="ss-chip-row">
          ${traceOptions.map((stop) => {
            const used = tracePicked.includes(stop);
            return `<button type="button" class="ss-btn ss-btn--sm" data-trace-stop="${esc(stop)}" ${used ? "disabled" : ""}>${esc(stop)}</button>`;
          }).join("")}
        </div>
        ${!done && tracePicked.length ? `<button type="button" class="ss-btn ss-btn--ghost ss-btn--sm" id="geo-trace-reset">↺ Reset Route</button>` : ""}
        ${done ? `
          <div class="ss-source-box" style="margin-top:0.85rem;border-left-color:${correctCount >= item.orderedStops.length - 1 ? "#4ade80" : "#facc15"};">
            <strong>Route Logged: ${correctCount} / ${item.orderedStops.length} Stops in Order</strong>
            <p style="margin:0.3rem 0 0;font-size:0.84rem;"><strong>Correct Sequence:</strong> ${item.orderedStops.map(esc).join(" &rarr; ")}</p>
            <p style="margin:0.3rem 0 0;font-size:0.84rem;color:var(--ss-muted);">${esc(item.fact)}</p>
            <button type="button" class="ss-btn ss-btn--teal ss-btn--sm" style="margin-top:0.65rem;" id="geo-next-btn">Next Trade Route &rarr;</button>
          </div>
        ` : ""}
      `;
    }

    if (mode === "timelineSlider") {
      const item = GEO_CHALLENGES.timelineSlider[idx % GEO_CHALLENGES.timelineSlider.length];
      const diff = Math.abs(sliderVal - item.eraYear);
      const hit = diff <= item.toleranceYears;
      return `
        <span class="ss-badge ss-badge--c3">Border &amp; Empire Timeline Slider</span>
        <h3 style="margin:0.35rem 0 0.2rem;">${esc(item.title)}</h3>
        <p style="margin:0 0 0.9rem;color:var(--ss-muted);font-size:0.88rem;">${esc(item.clue)}</p>
        <div style="text-align:center;font-family:'JetBrains Mono',monospace;font-size:1.7rem;font-weight:800;color:#fde047;margin-bottom:0.5rem;" id="geo-slider-readout">${sliderVal} CE</div>
        <input type="range" id="geo-timeline-input" min="${item.minYear}" max="${item.maxYear}" step="1" value="${sliderVal}" style="width:100%;accent-color:#2dd4bf;" ${sliderChecked ? "disabled" : ""}>
        <div style="display:flex;justify-content:space-between;font-size:0.75rem;color:var(--ss-muted);margin:0.25rem 0 0.85rem;">
          <span>${item.minYear} CE</span><span>1200 CE</span><span>${item.maxYear} CE</span>
        </div>
        ${!sliderChecked
          ? `<button type="button" class="ss-btn ss-btn--gold" id="geo-slider-submit">Lock In Year</button>`
          : `
            <div class="ss-source-box" style="border-left-color:${hit ? "#4ade80" : "#fb7185"};">
              <strong>${hit ? `🎯 Bullseye! Exact Year: ${item.eraYear} CE (Off by ${diff} yrs)` : `⏳ Target Year: ${item.eraYear} CE (Off by ${diff} yrs)`}</strong>
              <p style="margin:0.3rem 0 0;font-size:0.85rem;">${esc(item.fact)}</p>
              <button type="button" class="ss-btn ss-btn--teal ss-btn--sm" style="margin-top:0.65rem;" id="geo-next-btn">Next Era &rarr;</button>
            </div>
          `}
      `;
    }

    /* whereInWorld */
    const item = wiwActive || shuffleWiw(GEO_CHALLENGES.whereInWorld[idx % GEO_CHALLENGES.whereInWorld.length]);
    wiwActive = item;
    return `
      <span class="ss-badge ss-badge--c3">Where in the World? Clue Deduction</span>
      <h3 style="margin:0.35rem 0 0.5rem;">Deduce the Region with Fewer Clues for Maximum Mastery</h3>
      ${item.clues.slice(0, clueStep).map((cl) => `<div class="ss-source-box" style="margin-bottom:0.5rem;">${esc(cl)}</div>`).join("")}
      ${clueStep < item.clues.length && wiwAnswered === null
        ? `<button type="button" class="ss-btn ss-btn--ghost ss-btn--sm" style="margin-bottom:0.75rem;" id="geo-more-clue">Reveal Clue ${clueStep + 1} of ${item.clues.length}</button>`
        : ""}
      <div>
        ${item.choices.map((ch, ci) => {
          let cls = "ss-choice-btn";
          if (wiwAnswered !== null) {
            if (ci === item.answerIndex) cls += " is-correct";
            else if (ci === wiwAnswered) cls += " is-wrong";
          }
          return `<button type="button" class="${cls}" data-wiw-choice="${ci}" ${wiwAnswered !== null ? "disabled" : ""}>${esc(ch)}</button>`;
        }).join("")}
      </div>
      ${wiwAnswered !== null ? `
        <div class="ss-source-box" style="margin-top:0.65rem;border-left-color:${wiwAnswered === item.answerIndex ? "#4ade80" : "#fb7185"};">
          <strong>${wiwAnswered === item.answerIndex ? "🌍 Deduction Solved!" : "🧭 Keep Charting!"}</strong>
          <p style="margin:0.3rem 0 0;font-size:0.85rem;">${esc(item.fact)}</p>
          <button type="button" class="ss-btn ss-btn--teal ss-btn--sm" style="margin-top:0.65rem;" id="geo-next-btn">Next Mystery &rarr;</button>
        </div>
      ` : ""}
    `;
  }

  function render() {
    hostEl.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.6rem;margin-bottom:0.9rem;">
        <div>
          <span class="ss-kicker">Domain 1 · Spatial Mastery Arena</span>
          <h2 class="ss-title" style="margin:0;">GEO Zone — Live Cartography &amp; World Expeditions</h2>
        </div>
        <button type="button" class="ss-btn ss-btn--gold ss-btn--sm" id="geo-classic-atlas">🌍 Open Full Equal Earth Atlas</button>
      </div>

      <div class="ss-chip-row">
        <button type="button" class="ss-chip ${mode === "pinDrop" ? "is-active" : ""}" data-geo-mode="pinDrop">📍 Pin-Drop Locator</button>
        <button type="button" class="ss-chip ${mode === "tradeRoutes" ? "is-active" : ""}" data-geo-mode="tradeRoutes">⛵ Trade-Route Tracer</button>
        <button type="button" class="ss-chip ${mode === "timelineSlider" ? "is-active" : ""}" data-geo-mode="timelineSlider">⏳ Empire Timeline Slider</button>
        <button type="button" class="ss-chip ${mode === "whereInWorld" ? "is-active" : ""}" data-geo-mode="whereInWorld">🔍 Where in the World?</button>
      </div>

      <div class="ss-geo-layout">
        <section class="ss-card">${renderArenaBody()}</section>
        ${renderTerrapinDock()}
      </div>
    `;

    hostEl.querySelectorAll("[data-geo-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        mode = btn.dataset.geoMode;
        idx = 0;
        initModeState();
        render();
      });
    });

    hostEl.querySelector("#geo-classic-atlas")?.addEventListener("click", () => {
      if (typeof onLaunchClassicGeo === "function") onLaunchClassicGeo();
    });
    hostEl.querySelector("#geo-open-sanctum")?.addEventListener("click", () => {
      if (typeof onOpenSanctum === "function") onOpenSanctum("geo");
    });

    /* Mode 1: Pin-Drop */
    hostEl.querySelector("#geo-pulse-btn")?.addEventListener("click", () => {
      pulseUsed = true;
      if ((profile.creatures.geo.stage || 1) < 2 && (profile.perks?.geoPulse || 0) > 0) {
        profile.perks.geoPulse -= 1;
      }
      reactTerrapin("hit");
      render();
    });

    const mapEl = hostEl.querySelector("#geo-pin-map");
    if (mapEl && !pinResult) {
      mapEl.addEventListener("click", (e) => {
        const rect = mapEl.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 66;
        const item = GEO_CHALLENGES.pinDrop[idx % GEO_CHALLENGES.pinDrop.length];
        const dist = Math.hypot(x - item.targetX, y - item.targetY);
        const hit = dist <= item.tolerance * 1.25;
        const accPct = Math.max(0, Math.min(100, Math.round(100 - dist * 2.2)));
        pinResult = { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)), hit };
        window.VCS_FX_STAGE?.setBiomeAtmosphere(profile.creatures?.geo?.biomeSkin || "default");
        window.VCS_FX_STAGE?.triggerPinSonar(e.clientX, e.clientY, accPct);
        window.VCS_AUDIO?.playGeoPin(hit);
        if (hit) {
          roundStreak += 1;
          reactTerrapin("crit");
          window.VCS_FX_STAGE?.triggerExpOrbs({ x: e.clientX, y: e.clientY }, { x: rect.left + 80, y: 40 }, 8, "#2dd4bf");
        } else {
          roundStreak = 0;
          reactTerrapin("damage");
        }
        onGeoComplete({
          activityKey: item.id,
          bloomLevel: 3,
          rightCount: hit ? 1 : 0,
          totalCount: 1,
          biomeUnlock: hit ? item.biomeUnlock : null
        });
        render();
      });
    }

    /* Mode 2: Trade-Route Tracer */
    hostEl.querySelectorAll("[data-trace-stop]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const stop = btn.dataset.traceStop;
        const item = GEO_CHALLENGES.tradeRoutes[idx % GEO_CHALLENGES.tradeRoutes.length];
        if (!tracePicked.includes(stop)) {
          tracePicked.push(stop);
          engine?.playSfx("click");
        }
        if (tracePicked.length === item.orderedStops.length) {
          const right = tracePicked.filter((s, i) => s === item.orderedStops[i]).length;
          const hit = right >= item.orderedStops.length - 1;
          if (hit) { roundStreak += 1; reactTerrapin("crit"); } else { roundStreak = 0; }
          onGeoComplete({
            activityKey: item.id,
            bloomLevel: 3,
            rightCount: right,
            totalCount: item.orderedStops.length,
            biomeUnlock: hit ? item.biomeUnlock : null
          });
        }
        render();
      });
    });
    hostEl.querySelector("#geo-trace-reset")?.addEventListener("click", () => {
      tracePicked = [];
      render();
    });

    /* Mode 3: Timeline Slider */
    const sliderInput = hostEl.querySelector("#geo-timeline-input");
    if (sliderInput) {
      sliderInput.addEventListener("input", () => {
        sliderVal = Number(sliderInput.value);
        const ro = hostEl.querySelector("#geo-slider-readout");
        if (ro) ro.textContent = `${sliderVal} CE`;
      });
    }
    hostEl.querySelector("#geo-slider-submit")?.addEventListener("click", () => {
      const item = GEO_CHALLENGES.timelineSlider[idx % GEO_CHALLENGES.timelineSlider.length];
      sliderChecked = true;
      const hit = Math.abs(sliderVal - item.eraYear) <= item.toleranceYears;
      if (hit) { roundStreak += 1; reactTerrapin("crit"); } else { roundStreak = 0; reactTerrapin("damage"); }
      onGeoComplete({
        activityKey: item.id,
        bloomLevel: 3,
        rightCount: hit ? 1 : 0,
        totalCount: 1,
        biomeUnlock: hit ? item.biomeUnlock : null
      });
      render();
    });

    /* Mode 4: Where in the World */
    hostEl.querySelector("#geo-more-clue")?.addEventListener("click", () => {
      clueStep += 1;
      render();
    });
    hostEl.querySelectorAll("[data-wiw-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = wiwActive || GEO_CHALLENGES.whereInWorld[idx % GEO_CHALLENGES.whereInWorld.length];
        wiwAnswered = Number(btn.dataset.wiwChoice);
        const hit = wiwAnswered === item.answerIndex;
        if (hit) { roundStreak += 1; reactTerrapin("crit"); } else { roundStreak = 0; reactTerrapin("damage"); }
        onGeoComplete({
          activityKey: item.id,
          bloomLevel: 3,
          rightCount: hit ? 1 : 0,
          totalCount: 1,
          biomeUnlock: hit ? item.biomeUnlock : null
        });
        render();
      });
    });

    hostEl.querySelector("#geo-next-btn")?.addEventListener("click", () => {
      idx += 1;
      initModeState();
      render();
    });
  }

  render();
}
