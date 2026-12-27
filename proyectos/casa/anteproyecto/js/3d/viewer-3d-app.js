/**
 * Controlador de UI del visor 3D (prototipo-3d.html):
 * cámaras rápidas, visibilidad de pisos/capas, cubierta, Rayos X,
 * corte horizontal, captura PNG e inspector de elementos.
 */
(function () {
  const CasaPlan = window.CasaPlan || {};
  const CasaPlan3D = window.CasaPlan3D || {};

  const CAMERA_PRESETS = {
    nw: { pos: [-10.5, 9.6, -9.5], target: [4.0, 4.0, 5.8] },
    north: { pos: [4.2, 5.6, -15.5], target: [4.2, 4.6, 5.5] },
    west: { pos: [-15.5, 5.8, 6.0], target: [3.8, 4.6, 6.0] },
    se: { pos: [18.5, 10.8, 20.5], target: [4.0, 4.0, 6.0] },
    top: { pos: [4.2, 23.5, 6.4], target: [4.2, 1.0, 6.0] },
    stairs: { pos: [2.4, 5.8, 12.8], target: [6.6, 3.4, 7.8] },
  };

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderInspector(el, item) {
    if (!el) return;
    if (!item) {
      el.innerHTML =
        `<span class="info-badge" style="background:#0f766e">Visor 3D</span>` +
        `<h3>Inspección interactiva</h3>` +
        `<p>Haz clic en cualquier ambiente, columna, viga, escalera, portón o cubierta para ver sus dimensiones y notas técnicas.</p>` +
        `<p class="hint-line">Arrastrar: orbitar · Clic derecho / Shift: mover · Rueda: zoom · X: Rayos X · R: vista inicial</p>`;
      return;
    }

    const specsHtml =
      Array.isArray(item.specs) && item.specs.length
        ? `<div class="spec-list">${item.specs
            .map(
              (s) =>
                `<div class="spec-row is-${escapeHtml(s.tone || "info")}"><strong>${escapeHtml(s.label)}:</strong> ${escapeHtml(s.value)}</div>`
            )
            .join("")}</div>`
        : "";

    el.innerHTML =
      `<span class="info-badge" style="background:${escapeHtml(item.badgeColor || "#1d4ed8")}">${escapeHtml(item.category || "Elemento")}</span>` +
      `<h3>${escapeHtml(item.name || "Sin nombre")}</h3>` +
      (item.dimensions ? `<p class="info-dims">${escapeHtml(item.dimensions)}</p>` : "") +
      (item.note ? `<p>${escapeHtml(item.note)}</p>` : "") +
      specsHtml;
  }

  function init() {
    const viewport = document.getElementById("viewport-3d");
    const inspectorEl = document.getElementById("inspector");
    const statusEl = document.getElementById("hud-status");

    if (!viewport || !window.THREE) {
      if (viewport) viewport.textContent = "No se pudo inicializar Three.js.";
      return;
    }

    const dataMap = {
      p1: CasaPlan.PROTOTIPO_P1_DATA,
      p2: CasaPlan.PROTOTIPO_P2_DATA,
      p3: CasaPlan.PROTOTIPO_P3_DATA,
      existing: CasaPlan.ESTADO_ACTUAL_DATA,
    };

    if (!dataMap.p1 || !dataMap.p2 || !dataMap.p3 || !dataMap.existing) {
      viewport.textContent = "Faltan datos de los planos para construir la escena 3D.";
      return;
    }

    let viewer;
    try {
      viewer = CasaPlan3D.createHouseScene(viewport, dataMap);
    } catch (err) {
      viewport.innerHTML = `<div class="webgl-error">Error al inicializar WebGL: ${escapeHtml(err.message)}</div>`;
      console.error(err);
      return;
    }

    renderInspector(inspectorEl, null);

    // Cámaras rápidas
    const camButtons = Array.from(document.querySelectorAll("[data-cam]"));
    function setCam(key) {
      const p = CAMERA_PRESETS[key];
      if (!p) return;
      camButtons.forEach((b) => {
        const active = b.dataset.cam === key;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      viewer.controls.animateTo(p.pos, p.target, 520);
      if (key === "stairs" && viewer.state.projectMode === "proposed") {
        // Sugerencia automática para ver el interior de la escalera en L
        const opSlider = document.getElementById("slider-wall-opacity");
        if (opSlider && Number(opSlider.value) > 45) {
          opSlider.value = "30";
          applyWallOpacity(30);
        }
        if (statusEl) statusEl.textContent = "Foco escalera en L (muros en Rayos X al 30% para ver gálibos y doble abanico).";
      }
    }
    camButtons.forEach((btn) => btn.addEventListener("click", () => setCam(btn.dataset.cam)));

    // Selector de modelo (Propuesto vs Estado Actual)
    const modeButtons = Array.from(document.querySelectorAll("[data-project-mode]"));
    function setProjectMode(mode) {
      viewer.setProjectMode(mode);
      renderInspector(inspectorEl, null);
      const isProp = mode === "proposed";
      modeButtons.forEach((b) => {
        const active = b.dataset.projectMode === mode;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      document.querySelectorAll("[data-proposed-only]").forEach((el) => {
        el.classList.toggle("is-disabled", !isProp);
      });
      if (statusEl) {
        statusEl.textContent = isProp
          ? "Mostrando Propuesto (3 plantas · P1 hormigón/metal + P2/P3 metálica)."
          : "Mostrando Estado Actual (1 planta · levantamiento real 8.03 × 12.00 m).";
      }
    }
    modeButtons.forEach((btn) => btn.addEventListener("click", () => setProjectMode(btn.dataset.projectMode)));

    // Selector de estilo de fachada
    const facadeButtons = Array.from(document.querySelectorAll("[data-facade-style]"));
    facadeButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const style = btn.dataset.facadeStyle;
        viewer.setFacadeStyle(style);
        facadeButtons.forEach((b) => {
          const active = b.dataset.facadeStyle === style;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        if (statusEl) {
          const msgs = {
            prop1: "Fachada: Marco Cálido (blanco hueso + arena/topo + WPC + marcos negros).",
            prop2: "Fachada: Blanco + Negro (marcos profundos corta-sol + acento vertical WPC).",
            technical: "Vista Técnica: colores estructurales diferenciados por función.",
          };
          statusEl.textContent = msgs[style] || msgs.prop1;
        }
      });
    });

    // Luz de atardecer (LED exterior)
    const eveningCb = document.getElementById("toggle-evening-mode");
    if (eveningCb) {
      eveningCb.addEventListener("change", () => {
        viewer.setEveningMode(eveningCb.checked);
        if (statusEl) {
          statusEl.textContent = eveningCb.checked
            ? "Iluminación: atardecer con apliques up/down y ojos de buey LED encendidos."
            : "Iluminación: día natural.";
        }
      });
    }

    // Estilo de cubierta P3
    const roofButtons = Array.from(document.querySelectorAll("[data-roof-style]"));
    roofButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const style = btn.dataset.roofStyle;
        viewer.setRoofStyle(style);
        roofButtons.forEach((b) => {
          const active = b.dataset.roofStyle === style;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        if (statusEl) {
          statusEl.textContent =
            style === "vista"
              ? "Cubierta P3: plancha termoacústica vista con alero de 0.35 m."
              : "Cubierta P3: inclinada Este → Oeste detrás de parapeto (+9.95 m).";
        }
      });
    });

    // Toggles de pisos
    ["p1", "p2", "p3", "roof"].forEach((id) => {
      const cb = document.getElementById(`toggle-floor-${id}`);
      if (cb) {
        cb.addEventListener("change", () => viewer.setFloorVisible(id, cb.checked));
      }
    });

    // Toggles de capas
    ["structure", "furniture", "cadastre", "lot"].forEach((id) => {
      const cb = document.getElementById(`toggle-layer-${id}`);
      if (cb) {
        cb.addEventListener("change", () => viewer.setLayerVisible(id, cb.checked));
      }
    });

    // Sincronizar tick superior de la franja extra del terreno (+0.47 m) con el panel lateral
    const topCadastreCb = document.getElementById("toggle-top-cadastre");
    const sideCadastreCb = document.getElementById("toggle-layer-cadastre");
    if (topCadastreCb && sideCadastreCb) {
      topCadastreCb.addEventListener("change", () => {
        sideCadastreCb.checked = topCadastreCb.checked;
        viewer.setLayerVisible("cadastre", topCadastreCb.checked);
      });
      sideCadastreCb.addEventListener("change", () => {
        topCadastreCb.checked = sideCadastreCb.checked;
      });
    }

    // Deslizador Rayos X (opacidad de muros)
    const opSlider = document.getElementById("slider-wall-opacity");
    const opVal = document.getElementById("val-wall-opacity");
    function applyWallOpacity(pct) {
      if (opVal) opVal.textContent = `${pct}%`;
      viewer.setWallOpacity(pct / 100);
    }
    if (opSlider) {
      opSlider.addEventListener("input", () => applyWallOpacity(Number(opSlider.value)));
    }

    // Deslizador corte horizontal
    const secSlider = document.getElementById("slider-section-h");
    const secVal = document.getElementById("val-section-h");
    function applySectionHeight(h) {
      if (secVal) secVal.textContent = h >= 10.9 ? "Sin corte" : `${h.toFixed(1)} m`;
      viewer.setSectionHeight(h);
    }
    if (secSlider) {
      secSlider.addEventListener("input", () => applySectionHeight(Number(secSlider.value)));
    }

    // Captura PNG
    const btnShot = document.getElementById("btn-capture-png");
    if (btnShot) {
      btnShot.addEventListener("click", () => {
        const dataUrl = viewer.capturePNG();
        const a = document.createElement("a");
        a.href = dataUrl;
        a.download = `casa-3d-${viewer.state.projectMode}-${viewer.state.facadeStyle}-${viewer.state.roofStyle}.png`;
        a.click();
        if (statusEl) statusEl.textContent = "Captura PNG descargada.";
      });
    }

    // Raycasting por clic en el canvas
    viewer.canvas.addEventListener("click", (e) => {
      if (viewer.controls.wasDragging()) return;
      const item = viewer.pickInspectItem(e.clientX, e.clientY);
      renderInspector(inspectorEl, item);
    });

    // Atajos de teclado
    window.addEventListener("keydown", (e) => {
      if (e.target && /input|textarea|select/i.test(e.target.tagName)) return;
      const k = e.key.toLowerCase();
      if (k === "r") {
        setCam("nw");
      } else if (k === "x" && opSlider) {
        const next = Number(opSlider.value) > 50 ? 25 : 100;
        opSlider.value = String(next);
        applyWallOpacity(next);
      } else if (k === "1" || k === "2" || k === "3") {
        const cb = document.getElementById(`toggle-floor-p${k}`);
        if (cb) {
          cb.checked = !cb.checked;
          viewer.setFloorVisible(`p${k}`, cb.checked);
        }
      }
    });

    // Vista inicial
    setCam("nw");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
