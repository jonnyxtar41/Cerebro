/**
 * Orquestador UI del Prototipo Propuesto (3 plantas).
 * Conmuta entre 1.ª, 2.ª y 3.ª planta, controla capas, tabla resumen, inspector,
 * zoom/paneo, regla de medición y pines de coordenadas.
 */
(function () {
  const {
    PROTOTIPO_P1_DATA,
    PROTOTIPO_P2_DATA,
    PROTOTIPO_P3_DATA,
    PROTOTIPO_TRANSICION_DATA,
    renderPrototipoFloor,
    renderTransicionLayer,
    applyTransicionBlend,
    initPanZoom,
    initMeasureTool,
    initCoordPicker,
  } = window.CasaPlan;

  const FLOORS = {
    p1: PROTOTIPO_P1_DATA,
    p2: PROTOTIPO_P2_DATA,
    p3: PROTOTIPO_P3_DATA,
  };

  const LEGENDS = {
    p1: [
      { color: "#1e293b", text: "Muro existente (bloque 0.09 m)" },
      { color: "#0f766e", text: "Muro nuevo / modificado (0.09 m)" },
      { color: "#dc2626", text: "Columna existente conservada (C2–C9)" },
      { color: "#fef3c7", border: "#d97706", text: "Columna C1 a reubicar (viga de transferencia)" },
      { color: "#0284c7", text: "Nueva columna / apoyo propuesto (C1')" },
      { color: "#b45309", text: "Portón en L (abre hacia afuera)" },
      { color: "rgba(124,58,237,0.16)", border: "#7c3aed", text: "Sombra catastro oficial (8.50 × 12.00 m)" },
    ],
    p2: [
      { color: "#0f766e", text: "Muros nuevos (estructura liviana 0.09 m)" },
      { color: "#dc2626", text: "Eje columnas P1 (C2, C3, C5, C6, C8, C9)" },
      { color: "#0284c7", text: "Columnas metálicas borde voladizo (M1–M3)" },
      { color: "#0ea5e9", border: "#0284c7", text: "Línea punteada azul: proyección 1.ª planta" },
      { color: "#eaf2e0", border: "#b8cca2", text: "Balcón NO exterior con baranda" },
      { color: "rgba(124,58,237,0.16)", border: "#7c3aed", text: "Sombra catastro oficial (8.50 × 12.00 m)" },
    ],
    p3: [
      { color: "#0f766e", text: "Cerramiento terraza techada (est. metálica)" },
      { color: "#f8fafc", border: "#475569", text: "Hueco y llegada escalera en L (con baranda)" },
      { color: "#0284c7", text: "Columnas metálicas borde Oeste (M1–M3)" },
      { color: "rgba(14,165,233,0.10)", border: "#0284c7", text: "Reserva sugerida futuro ½ baño (eje P2)" },
      { color: "rgba(124,58,237,0.16)", border: "#7c3aed", text: "Sombra catastro oficial (8.50 × 12.00 m)" },
    ],
    transicion: [
      { color: "#334155", text: "Muro existente que se mantiene sin dañar" },
      { color: "#fecaca", border: "#dc2626", text: "Muro existente a demoler / recortar" },
      { color: "#ffedd5", border: "#ea580c", text: "Demolición opcional (ahorro cocina / C7)" },
      { color: "#0f766e", text: "Muro nuevo (obra nueva propuesta)" },
      { color: "#dcfce7", border: "#15803d", text: "Instalación existente conservada" },
      { color: "#fef3c7", border: "#d97706", text: "Instalación / columna a reubicar" },
    ],
  };

  const state = {
    floorId: "p1",
    transMode: "proposed", // "existing" | "compare" | "proposed"
    transBlend: 50,
    pinnedItem: null,
    hoveredItem: null,
  };

  function calcRoomArea(r) {
    return r.areaOverride != null ? r.areaOverride : r.w * r.h;
  }

  function calcInteriorTotal(data) {
    return (data.rooms || []).filter((r) => !r.exterior).reduce((acc, r) => acc + calcRoomArea(r), 0);
  }

  function buildRoomItem(r) {
    const area = calcRoomArea(r).toFixed(2);
    return {
      id: r.id,
      category: r.exterior ? "Área exterior / cochera" : "Ambiente interior",
      badgeColor: r.exterior ? "#4d7c0f" : "#1d4ed8",
      name: r.name,
      dimensions: r.points ? `Área irregular (${area} m²)` : `${r.w.toFixed(2)} m (E–O) × ${r.h.toFixed(2)} m (N–S)`,
      areaM2: area,
      exterior: !!r.exterior,
      note: r.note,
    };
  }

  function syncSelectionHighlight() {
    const activeId = state.pinnedItem ? state.pinnedItem.id : null;
    document.querySelectorAll(".interactive-item.is-selected").forEach((n) => n.classList.remove("is-selected"));
    document.querySelectorAll("#summary-body tr.is-selected").forEach((n) => n.classList.remove("is-selected"));
    if (!activeId) return;
    const svgNode = document.querySelector(`[data-item-id="${activeId}"]`);
    if (svgNode) svgNode.classList.add("is-selected");
    const rowNode = document.querySelector(`#summary-body tr[data-row-id="${activeId}"]`);
    if (rowNode) rowNode.classList.add("is-selected");
  }

  function renderInspector() {
    const box = document.getElementById("inspector");
    const item = state.hoveredItem || state.pinnedItem;
    const floor = FLOORS[state.floorId];

    if (!item) {
      const isTrans = state.floorId === "p1" && state.transMode !== "proposed";
      box.style.borderLeftColor = isTrans ? "#b45309" : "#0f766e";
      box.innerHTML = isTrans
        ? `
        <strong>Inspector de transición — Actual → Propuesto</strong>
        <div class="info-note">Pasa el cursor o haz clic sobre un muro gris (se mantiene), rojo (demoler), naranja (ahorro opcional) o pin de instalación. Tecla <strong>T</strong> alterna Transición.</div>
      `
        : `
        <strong>Inspector — ${floor.shortLabel}</strong>
        <div class="info-note">Pasa el cursor o haz clic sobre cualquier ambiente, columna, escalera o portón para ver detalles. Atajos: <strong>1 / 2 / 3</strong> cambian de planta · <strong>T</strong> transición P1 · <strong>C</strong> copia X,Y.</div>
      `;
      return;
    }

    const isPinned = state.pinnedItem && state.pinnedItem.id === item.id;
    const areaChunk = item.areaM2
      ? ` · ${item.areaM2} m²${!item.exterior ? ` (${(Number(item.areaM2) * floor.meta.alturaLibreM).toFixed(1)} m³)` : ""}`
      : "";

    box.style.borderLeftColor = item.badgeColor || "#0f766e";
    box.innerHTML = `
      <div class="info-header">
        <span class="info-badge" style="background:${item.badgeColor || "#0f766e"}">${item.category || "Elemento"}</span>
        ${isPinned ? '<button type="button" class="btn-unpin" id="btn-unpin">Soltar (Esc)</button>' : ""}
      </div>
      <strong>${item.name}</strong>
      <div class="info-meta">${item.dimensions || ""}${areaChunk}</div>
      <div class="info-note">${item.note || ""}</div>
    `;

    const unpinBtn = document.getElementById("btn-unpin");
    if (unpinBtn) {
      unpinBtn.addEventListener("click", () => {
        state.pinnedItem = null;
        state.hoveredItem = null;
        syncSelectionHighlight();
        renderInspector();
      });
    }
  }

  function applyLayerToggles() {
    const mapping = [
      ["toggle-dims", "#layer-dims"],
      ["toggle-structure", "#layer-structure"],
      ["toggle-furniture", "#layer-furniture"],
      ["toggle-grid", "#layer-grid"],
      ["toggle-cadastre", "#layer-cadastre"],
      ["toggle-ref-p1", "#layer-ref-p1"],
    ];
    for (const [inputId, selector] of mapping) {
      const input = document.getElementById(inputId);
      const layer = document.querySelector(selector);
      if (input && layer) {
        layer.style.display = input.checked ? "" : "none";
      }
    }
  }

  function populateSidebar(data) {
    const total3Floors = calcInteriorTotal(FLOORS.p1) + calcInteriorTotal(FLOORS.p2) + calcInteriorTotal(FLOORS.p3);
    const currentInterior = calcInteriorTotal(data);

    const kpiStrip = document.getElementById("kpi-strip");
    if (kpiStrip) {
      kpiStrip.innerHTML = `
        <div class="kpi-card">
          <span class="kpi-val">${data.meta.areaCatastralM2.toFixed(2)} m²</span>
          <span class="kpi-lbl">Solar catastro</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-val">${currentInterior.toFixed(2)} m²</span>
          <span class="kpi-lbl">Útil ${data.shortLabel}</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-val">${total3Floors.toFixed(1)} m²</span>
          <span class="kpi-lbl">Útil 3 plantas</span>
        </div>
      `;
    }

    document.getElementById("summary-heading").textContent = `Ambientes — ${data.shortLabel}`;
    document.getElementById("summary-head").innerHTML = "<tr><th>Ambiente</th><th>E–O × N–S</th><th>m²</th></tr>";
    const tbody = document.getElementById("summary-body");
    tbody.innerHTML = (data.rooms || [])
      .map((r) => {
        const area = calcRoomArea(r).toFixed(2);
        const dim = r.points ? "Polígono" : `${r.w.toFixed(2)} × ${r.h.toFixed(2)}`;
        const cls = r.exterior ? ' class="is-exterior"' : "";
        return `<tr data-row-id="${r.id}"${cls}><td>${r.name}</td><td>${dim}</td><td>${area}</td></tr>`;
      })
      .join("");

    tbody.querySelectorAll("tr").forEach((tr) => {
      const room = data.rooms.find((r) => r.id === tr.dataset.rowId);
      if (!room) return;
      const item = buildRoomItem(room);
      tr.addEventListener("mouseenter", () => {
        state.hoveredItem = item;
        renderInspector();
      });
      tr.addEventListener("mouseleave", () => {
        state.hoveredItem = null;
        renderInspector();
      });
      tr.addEventListener("click", () => {
        state.pinnedItem = state.pinnedItem && state.pinnedItem.id === item.id ? null : item;
        syncSelectionHighlight();
        renderInspector();
      });
    });

    const interiorCount = (data.rooms || []).filter((r) => !r.exterior).length;
    document.getElementById("summary-foot").innerHTML =
      `<tr><td>Total interior útil</td><td>${interiorCount} amb.</td><td>${currentInterior.toFixed(2)}</td></tr>`;

    const legendEl = document.getElementById("legend-list");
    legendEl.innerHTML = (LEGENDS[data.id] || [])
      .map((item) => {
        const borderRule = item.border ? `;border-color:${item.border}` : "";
        return `<li><span class="swatch" style="background:${item.color}${borderRule}"></span>${item.text}</li>`;
      })
      .join("");

    document.getElementById("notes-heading").textContent = `Notas técnicas — ${data.shortLabel}`;
    document.getElementById("notes-list").innerHTML = (data.notes || []).map((n) => `<li>${n}</li>`).join("");
  }

  function populateTransicionSidebar() {
    const td = PROTOTIPO_TRANSICION_DATA;
    if (!td) return;

    const keepM = (td.keepWalls || []).reduce((s, w) => s + w.lenM, 0);
    const demolishM = (td.demolishWalls || []).reduce((s, w) => s + w.lenM, 0);
    const newM = (PROTOTIPO_P1_DATA.walls || [])
      .filter((w) => w.kind === "new")
      .reduce((s, w) => s + Math.max(w.w, w.h), 0);

    const kpiStrip = document.getElementById("kpi-strip");
    if (kpiStrip) {
      kpiStrip.innerHTML = `
        <div class="kpi-card">
          <span class="kpi-val">${keepM.toFixed(1)} m</span>
          <span class="kpi-lbl">Conserva</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-val">${demolishM.toFixed(1)} m</span>
          <span class="kpi-lbl">Demuele</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-val">${newM.toFixed(1)} m</span>
          <span class="kpi-lbl">Nuevo</span>
        </div>
      `;
    }

    document.getElementById("summary-heading").textContent = "Intervención — 1.ª Planta";
    document.getElementById("summary-head").innerHTML = "<tr><th>Elemento</th><th>Long.</th><th>Acción</th></tr>";

    const rows = [
      ...(td.keepWalls || []).map((kw) => ({
        id: kw.id,
        name: kw.name,
        spec: `${kw.lenM.toFixed(2)} m`,
        tag: '<span class="trans-tag is-keep">Conserva</span>',
        item: {
          id: kw.id,
          category: "Muro · SE MANTIENE",
          badgeColor: "#334155",
          name: kw.name,
          dimensions: `${kw.lenM.toFixed(2)} m lineales · Sin demolición`,
          note: kw.note,
        },
      })),
      ...(td.demolishWalls || []).map((dw) => ({
        id: dw.id,
        name: dw.name,
        spec: `${dw.lenM.toFixed(2)} m`,
        tag: dw.optionalSave
          ? '<span class="trans-tag is-opt">Opcional</span>'
          : '<span class="trans-tag is-demolish">Demoler</span>',
        item: {
          id: dw.id,
          category: dw.optionalSave ? "Demolición · AHORRO OPCIONAL" : "Muro · DEMOLER / RECORTAR",
          badgeColor: dw.optionalSave ? "#ea580c" : "#dc2626",
          name: dw.name,
          dimensions: `${dw.lenM.toFixed(2)} m lineales`,
          note: dw.reason,
        },
      })),
      ...(td.existingSystems || []).map((sys) => ({
        id: sys.id,
        name: sys.name,
        spec: "Punto",
        tag:
          sys.status === "relocate"
            ? '<span class="trans-tag is-reloc">Reubicar</span>'
            : '<span class="trans-tag is-keep-sys">Conserva</span>',
        item: {
          id: sys.id,
          category: sys.status === "relocate" ? "Instalación · REUBICAR" : "Instalación · SE CONSERVA",
          badgeColor: sys.status === "relocate" ? "#d97706" : "#15803d",
          name: sys.name,
          dimensions: `Coordenada: X ${sys.x.toFixed(2)} m · Y ${sys.y.toFixed(2)} m`,
          note: sys.note,
        },
      })),
    ];

    const tbody = document.getElementById("summary-body");
    tbody.innerHTML = rows
      .map((r) => `<tr data-row-id="${r.id}"><td>${r.name}</td><td>${r.spec}</td><td>${r.tag}</td></tr>`)
      .join("");

    tbody.querySelectorAll("tr").forEach((tr) => {
      const entry = rows.find((r) => r.id === tr.dataset.rowId);
      if (!entry) return;
      tr.addEventListener("mouseenter", () => {
        state.hoveredItem = entry.item;
        renderInspector();
      });
      tr.addEventListener("mouseleave", () => {
        state.hoveredItem = null;
        renderInspector();
      });
      tr.addEventListener("click", () => {
        state.pinnedItem = state.pinnedItem && state.pinnedItem.id === entry.item.id ? null : entry.item;
        syncSelectionHighlight();
        renderInspector();
      });
    });

    const optM = (td.demolishWalls || []).filter((d) => d.optionalSave).reduce((s, w) => s + w.lenM, 0);
    document.getElementById("summary-foot").innerHTML =
      `<tr><td>Ahorro opcional</td><td>cocina/C7</td><td>${optM.toFixed(2)} m</td></tr>`;

    const legendEl = document.getElementById("legend-list");
    legendEl.innerHTML = LEGENDS.transicion
      .map((item) => {
        const borderRule = item.border ? `;border-color:${item.border}` : "";
        return `<li><span class="swatch" style="background:${item.color}${borderRule}"></span>${item.text}</li>`;
      })
      .join("");

    document.getElementById("notes-heading").textContent = "Cómo conservar sin dañar";
    document.getElementById("notes-list").innerHTML = (td.notes || []).map((n) => `<li>${n}</li>`).join("");
  }

  function syncTransitionUI() {
    const isP1 = state.floorId === "p1";
    const bar = document.getElementById("transition-bar");
    const card = document.getElementById("canvas-card");
    const slider = document.getElementById("trans-slider");
    const pct = document.getElementById("trans-pct");
    const sliderWrap = document.getElementById("trans-slider-wrap");

    if (bar) bar.classList.toggle("is-hidden", !isP1);
    if (card) card.classList.toggle("has-transition-bar", isP1);

    document.querySelectorAll(".trans-btn[data-trans-mode]").forEach((btn) => {
      const active = btn.dataset.transMode === state.transMode;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    if (slider) slider.value = String(state.transBlend);
    if (pct) pct.textContent = `${state.transBlend}%`;
    if (sliderWrap) sliderWrap.style.opacity = state.transMode === "compare" ? "1" : "0.45";

    const svgEl = document.getElementById("plan-svg");
    applyTransicionBlend(svgEl, isP1 ? state.transMode : "proposed", state.transBlend);
  }

  function setTransitionMode(mode) {
    if (state.floorId !== "p1") return;
    state.transMode = mode;
    if (mode === "existing") state.transBlend = 0;
    else if (mode === "proposed") state.transBlend = 100;
    else if (state.transBlend === 0 || state.transBlend === 100) state.transBlend = 50;

    state.pinnedItem = null;
    state.hoveredItem = null;
    syncTransitionUI();

    if (mode === "proposed") {
      populateSidebar(FLOORS.p1);
    } else {
      populateTransicionSidebar();
    }
    syncSelectionHighlight();
    renderInspector();
  }

  function switchFloor(floorId) {
    if (!FLOORS[floorId]) return;
    state.floorId = floorId;
    state.pinnedItem = null;
    state.hoveredItem = null;

    const data = FLOORS[floorId];
    const svgEl = document.getElementById("plan-svg");
    const callbacks = {
      onHoverItem: (item) => {
        state.hoveredItem = item;
        renderInspector();
      },
      onSelectItem: (item) => {
        state.pinnedItem = state.pinnedItem && state.pinnedItem.id === item.id ? null : item;
        syncSelectionHighlight();
        renderInspector();
      },
    };
    renderPrototipoFloor(svgEl, data, callbacks);

    if (floorId === "p1" && renderTransicionLayer && PROTOTIPO_TRANSICION_DATA) {
      renderTransicionLayer(svgEl.querySelector("#layer-floor-root"), PROTOTIPO_TRANSICION_DATA, callbacks);
    }

    // Actualizar botones y encabezado
    document.querySelectorAll(".view-btn[data-floor]").forEach((btn) => {
      const active = btn.dataset.floor === floorId;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    document.getElementById("topbar-subtitle").textContent = `${data.subtitle} · Sistema: ${data.meta.sistemaEstructural}`;
    const refToggleWrap = document.getElementById("wrap-ref-p1");
    if (refToggleWrap) {
      refToggleWrap.classList.toggle("is-hidden", floorId === "p1");
    }

    applyLayerToggles();
    syncTransitionUI();
    if (floorId === "p1" && state.transMode !== "proposed") {
      populateTransicionSidebar();
    } else {
      populateSidebar(data);
    }
    syncSelectionHighlight();
    renderInspector();
  }

  function init() {
    const svgEl = document.getElementById("plan-svg");

    // Primer render para crear shell (#layer-floor-root, #layer-measure, #layer-pins y viewBox)
    switchFloor("p1");

    // Inicializar herramientas interactivas una sola vez
    const toolState = { measure: null, picker: null };
    const panZoom = initPanZoom(svgEl, {
      zoomInBtn: document.getElementById("zoom-in"),
      zoomOutBtn: document.getElementById("zoom-out"),
      resetBtn: document.getElementById("zoom-reset"),
      labelEl: document.getElementById("zoom-level"),
      isPanBlocked: () =>
        (toolState.measure && toolState.measure.isActive()) ||
        (toolState.picker && toolState.picker.isActive()),
    });

    toolState.measure = initMeasureTool(svgEl, {
      panZoom,
      toggleBtn: document.getElementById("tool-measure"),
      coordsEl: document.getElementById("hud-coords"),
      statusEl: document.getElementById("hud-status"),
    });

    toolState.picker = initCoordPicker(svgEl, {
      panZoom,
      toggleBtn: document.getElementById("tool-pin"),
      pinnedHudEl: document.getElementById("hud-pinned-coord"),
      trayEl: document.getElementById("pin-tray"),
      statusEl: document.getElementById("hud-status"),
      onActivate: () => {
        if (toolState.measure && toolState.measure.isActive()) toolState.measure.setActive(false);
      },
    });

    // Clic en vacío suelta selección
    svgEl.addEventListener("click", () => {
      if (state.pinnedItem) {
        state.pinnedItem = null;
        syncSelectionHighlight();
        renderInspector();
      }
    });

    // Botones de cambio de planta
    document.querySelectorAll(".view-btn[data-floor]").forEach((btn) => {
      btn.addEventListener("click", () => switchFloor(btn.dataset.floor));
    });

    // Controles de transición (1.ª planta)
    document.querySelectorAll(".trans-btn[data-trans-mode]").forEach((btn) => {
      btn.addEventListener("click", () => setTransitionMode(btn.dataset.transMode));
    });
    const transSlider = document.getElementById("trans-slider");
    if (transSlider) {
      transSlider.addEventListener("input", () => {
        if (state.floorId !== "p1") return;
        const wasProposed = state.transMode === "proposed";
        state.transBlend = Number(transSlider.value);
        state.transMode = "compare";
        syncTransitionUI();
        if (wasProposed) {
          populateTransicionSidebar();
          syncSelectionHighlight();
          renderInspector();
        }
      });
    }

    // Checkboxes de capas
    ["toggle-dims", "toggle-structure", "toggle-furniture", "toggle-grid", "toggle-cadastre", "toggle-ref-p1"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("change", applyLayerToggles);
    });

    // Imprimir
    const printBtn = document.getElementById("btn-print");
    if (printBtn) printBtn.addEventListener("click", () => window.print());

    // Atajos de teclado
    window.addEventListener("keydown", (e) => {
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "1") switchFloor("p1");
      else if (e.key === "2") switchFloor("p2");
      else if (e.key === "3") switchFloor("p3");
      else if ((e.key === "t" || e.key === "T") && state.floorId === "p1") {
        setTransitionMode(state.transMode === "compare" ? "proposed" : "compare");
      } else if (e.key === "Escape" && state.pinnedItem) {
        state.pinnedItem = null;
        state.hoveredItem = null;
        syncSelectionHighlight();
        renderInspector();
      }
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
