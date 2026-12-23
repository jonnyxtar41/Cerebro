/**
 * Orquestador principal de la vista interactiva del plano.
 * Coordina renderizado arquitectónico y sanitario, selector de vista,
 * zoom/paneo, regla de medición, capas, tabla resumen e inspector.
 */
(function () {
  const {
    ESTADO_ACTUAL_DATA,
    PLANO_SANITARIO_DATA,
    PLANO_ELECTRICO_DATA,
    renderPlan,
    renderSanitaryPlanLayer,
    renderElectricPlanLayer,
    initPanZoom,
    initMeasureTool,
    initCoordPicker,
  } = window.CasaPlan;

  const ARCH_LEGEND = [
    { color: "#1e293b", text: "Muro existente (bloque 0.09 m)" },
    { color: "#dc2626", text: "Columna / pilar visible (C1–C9)" },
    { color: "#0284c7", text: "Agua potable / sanitario / registro" },
    { color: "#d97706", text: "Tablero eléctrico / medidor luz" },
    { color: "#edf5e3", text: "Patio en L / retiros exteriores" },
    {
      color: "rgba(124,58,237,0.16)",
      border: "#7c3aed",
      text: "Sombra catastro oficial (8.50 × 12.00 m · +0.47 m Este)",
    },
  ];

  const SANITARY_LEGEND = [
    { color: "#0284c7", text: "Agua potable fría (Ø 3/4\" acometida · Ø 1/2\" ramales)" },
    { color: "#0d9488", text: "Aguas grises / jabonosas (Ø 2\" · S ≈ 2%)" },
    { color: "#b45309", text: "Aguas negras / fecales (Ø 4\" · S ≈ 1.5–2%)" },
    { color: "#ffffff", border: "#b45309", text: "Cajas de registro exteriores (CR-1 y CR-2)" },
    { color: "#ccfbf1", border: "#0d9488", text: "Sifón / rejilla / punto de descarga" },
    { color: "#fef2f2", border: "#dc2626", text: "Trazo continuo = confirmado · Segmentado = esquemático" },
  ];

  const ELECTRIC_LEGEND = [
    { color: "#fef3c7", border: "#d97706", text: "Medidor (M) y Tablero de breakers (TD-1)" },
    { color: "#fef08a", border: "#ca8a04", text: "Luminarias (plafón / foco / aplique)" },
    { color: "#ffffff", border: "#7c3aed", text: "Encendidos / interruptores (S1, S2...)" },
    { color: "#ffffff", border: "#0284c7", text: "Tomacorrientes 110V (azul) / 220V (rojo)" },
    { color: "#d97706", text: "Acometida y circuitos (continuo = confirmado · segmentado = esquemático)" },
  ];

  const uiState = {
    viewMode: "arch", // "arch" | "sanitary"
    pinnedItem: null,
    hoveredItem: null,
  };

  function buildRoomItem(r) {
    return {
      id: r.id,
      category: r.exterior ? "Retiro exterior" : "Ambiente interior",
      badgeColor: r.exterior ? "#4d7c0f" : "#1d4ed8",
      name: r.name,
      dimensions: `${r.w.toFixed(2)} m (E–O) × ${r.h.toFixed(2)} m (N–S)`,
      areaM2: (r.w * r.h).toFixed(2),
      exterior: !!r.exterior,
      note: r.note,
    };
  }

  function buildSanitaryNodeItem(node) {
    const colorMap = {
      meter: "#0284c7",
      manhole: "#b45309",
      "manhole-square": "#b45309",
      "wc-point": "#b45309",
      trap: "#0d9488",
      drain: "#0d9488",
      laundry: "#0d9488",
      "patio-drain": "#0d9488",
      warning: "#dc2626",
    };
    return {
      id: node.id,
      category: node.status === "confirmado" ? "Punto sanitario · Confirmado" : "Punto sanitario",
      badgeColor: colorMap[node.kind] || "#0284c7",
      name: node.name,
      dimensions: `${node.code} · ${node.diameter}`,
      note: node.note,
    };
  }

  function syncSelectionHighlight() {
    const activeId = uiState.pinnedItem ? uiState.pinnedItem.id : null;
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
    const item = uiState.hoveredItem || uiState.pinnedItem;

    if (!item) {
    box.style.borderLeftColor =
      uiState.viewMode === "sanitary" ? "#0284c7" : uiState.viewMode === "electric" ? "#d97706" : "#94a3b8";
    if (uiState.viewMode === "sanitary") {
      box.innerHTML = `
        <strong>Inspector hidrosanitario</strong>
        <div class="info-note">Pasa el cursor o haz clic sobre cualquier tubería, sifón, caja de registro o aparato para ver diámetro, pendiente y estado.</div>
      `;
    } else if (uiState.viewMode === "electric") {
      box.innerHTML = `
        <strong>Inspector eléctrico</strong>
        <div class="info-note">Pasa el cursor o haz clic sobre el medidor, tablero, encendidos o luminarias. Usa <strong>Fijar X,Y</strong> o la tecla <strong>C</strong> para capturar coordenadas.</div>
      `;
    } else {
      box.innerHTML = `
        <strong>Inspector del plano</strong>
        <div class="info-note">Pasa el cursor o haz clic sobre cualquier ambiente, pilar, mueble sanitario o punto eléctrico para ver sus datos.</div>
      `;
    }
      return;
    }

    const isPinned = uiState.pinnedItem && uiState.pinnedItem.id === item.id;
    const altura = ESTADO_ACTUAL_DATA.meta.alturaLibreM;
    const areaChunk = item.areaM2
      ? ` · ${item.areaM2} m²${!item.exterior ? ` (${(Number(item.areaM2) * altura).toFixed(1)} m³)` : ""}`
      : "";

    box.style.borderLeftColor = item.badgeColor || "#1d4ed8";
    box.innerHTML = `
      <div class="info-header">
        <span class="info-badge" style="background:${item.badgeColor || "#1d4ed8"}">${item.category || "Elemento"}</span>
        ${isPinned ? '<button type="button" class="btn-unpin" id="btn-unpin">Soltar (Esc)</button>' : ""}
      </div>
      <strong>${item.name}</strong>
      <div class="info-meta">${item.dimensions || ""}${areaChunk}</div>
      <div class="info-note">${item.note || ""}</div>
    `;

    const unpinBtn = document.getElementById("btn-unpin");
    if (unpinBtn) {
      unpinBtn.addEventListener("click", () => {
        uiState.pinnedItem = null;
        uiState.hoveredItem = null;
        syncSelectionHighlight();
        renderInspector();
      });
    }
  }

  function renderLegend(items) {
    const legendEl = document.getElementById("legend-list");
    if (!legendEl) return;
    legendEl.innerHTML = items
      .map((item) => {
        const borderRule = item.border ? `;border-color:${item.border}` : "";
        return `<li><span class="swatch" style="background:${item.color}${borderRule}"></span>${item.text}</li>`;
      })
      .join("");
  }

  function wireSummaryRowEvents(rowsData, itemBuilder) {
    const tbody = document.getElementById("summary-body");
    tbody.querySelectorAll("tr").forEach((tr) => {
      const entry = rowsData.find((r) => r.id === tr.dataset.rowId);
      if (!entry) return;
      const item = itemBuilder(entry);
      tr.addEventListener("mouseenter", () => {
        uiState.hoveredItem = item;
        renderInspector();
      });
      tr.addEventListener("mouseleave", () => {
        uiState.hoveredItem = null;
        renderInspector();
      });
      tr.addEventListener("click", () => {
        uiState.pinnedItem = uiState.pinnedItem && uiState.pinnedItem.id === item.id ? null : item;
        syncSelectionHighlight();
        renderInspector();
      });
    });
  }

  function populateArchSidebar(data) {
    const interiorRooms = data.rooms.filter((r) => !r.exterior);
    const netInteriorM2 = interiorRooms.reduce((sum, r) => sum + r.w * r.h, 0);
    const lotM2 = data.meta.areaCatastralM2;
    const builtApproxM2 = data.meta.areaTechadaAproxM2 || netInteriorM2;

    const kpiStrip = document.getElementById("kpi-strip");
    if (kpiStrip) {
      kpiStrip.innerHTML = `
        <div class="kpi-card">
          <span class="kpi-val">${lotM2.toFixed(2)} m²</span>
          <span class="kpi-lbl">Solar catastro</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-val">${netInteriorM2.toFixed(2)} m²</span>
          <span class="kpi-lbl">Interior neto</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-val">~${builtApproxM2.toFixed(1)} m²</span>
          <span class="kpi-lbl">Huella (~${Math.round((builtApproxM2 / lotM2) * 100)}%)</span>
        </div>
      `;
    }

    document.getElementById("summary-heading").textContent = "Ambientes interiores";
    document.getElementById("summary-head").innerHTML =
      "<tr><th>Ambiente</th><th>E–O × N–S</th><th>m²</th></tr>";

    document.getElementById("summary-body").innerHTML = interiorRooms
      .map((r) => {
        const area = (r.w * r.h).toFixed(2);
        return `<tr data-row-id="${r.id}"><td>${r.name}</td><td>${r.w.toFixed(2)} × ${r.h.toFixed(2)}</td><td>${area}</td></tr>`;
      })
      .join("");

    wireSummaryRowEvents(interiorRooms, buildRoomItem);

    document.getElementById("summary-foot").innerHTML =
      `<tr><td>Total interior neto</td><td>${interiorRooms.length} amb.</td><td>${netInteriorM2.toFixed(2)}</td></tr>`;

    renderLegend(ARCH_LEGEND);
    document.getElementById("notes-heading").textContent = "Notas del levantamiento";
    document.getElementById("notes-list").innerHTML = data.notes.map((n) => `<li>${n}</li>`).join("");
  }

  function populateSanitarySidebar(sanData) {
    const kpiStrip = document.getElementById("kpi-strip");
    if (kpiStrip) {
      kpiStrip.innerHTML = sanData.kpis
        .map(
          (k) => `
          <div class="kpi-card">
            <span class="kpi-val">${k.val}</span>
            <span class="kpi-lbl">${k.lbl}</span>
          </div>`
        )
        .join("");
    }

    document.getElementById("summary-heading").textContent = "Puntos y redes sanitarias";
    document.getElementById("summary-head").innerHTML =
      "<tr><th>Punto / Aparato</th><th>Diámetro</th><th>Red</th></tr>";

    document.getElementById("summary-body").innerHTML = sanData.summaryRows
      .map((row) => `<tr data-row-id="${row.id}"><td>${row.name}</td><td>${row.spec}</td><td>${row.net}</td></tr>`)
      .join("");

    wireSummaryRowEvents(sanData.nodes, buildSanitaryNodeItem);

    document.getElementById("summary-foot").innerHTML =
      `<tr><td>Total puntos</td><td>${sanData.summaryRows.length} elem.</td><td>1.ª pl.</td></tr>`;

    renderLegend(SANITARY_LEGEND);
    document.getElementById("notes-heading").textContent = "Notas hidrosanitarias";
    document.getElementById("notes-list").innerHTML = sanData.notes.map((n) => `<li>${n}</li>`).join("");
  }

  function buildElectricItem(entry) {
    return {
      id: entry.id,
      category: entry._category || "Elemento eléctrico",
      badgeColor: entry._color || "#d97706",
      name: entry.name,
      dimensions: `${entry.code || ""} · X ${entry.x.toFixed(2)} m, Y ${entry.y.toFixed(2)} m`,
      note: entry.note || "",
    };
  }

  function populateElectricSidebar(elecData) {
    const switches = elecData.switches || [];
    const lights = elecData.lights || [];
    const outlets = elecData.outlets || [];

    const kpiStrip = document.getElementById("kpi-strip");
    if (kpiStrip) {
      kpiStrip.innerHTML = `
        <div class="kpi-card">
          <span class="kpi-val">${switches.length}</span>
          <span class="kpi-lbl">Encendidos</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-val">${lights.length}</span>
          <span class="kpi-lbl">Luminarias</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-val">${outlets.length}</span>
          <span class="kpi-lbl">Tomacorrientes</span>
        </div>
      `;
    }

    const allPoints = [
      ...(elecData.nodes || []).map((n) => ({ ...n, _category: "Nodo principal", _color: "#d97706", _tipo: n.spec || "Nodo" })),
      ...switches.map((s) => ({ ...s, _category: `Encendido (${s.kind || "simple"})`, _color: "#7c3aed", _tipo: "Interruptor" })),
      ...lights.map((l) => ({ ...l, _category: "Luminaria", _color: "#ca8a04", _tipo: l.circuit || "Luz" })),
      ...outlets.map((o) => ({ ...o, _category: `Toma (${o.kind || "110v"})`, _color: "#0284c7", _tipo: o.kind || "110v" })),
    ];

    document.getElementById("summary-heading").textContent = "Puntos eléctricos registrados";
    document.getElementById("summary-head").innerHTML =
      "<tr><th>Elemento</th><th>Coord. (X, Y)</th><th>Tipo</th></tr>";

    document.getElementById("summary-body").innerHTML = allPoints
      .map(
        (p) =>
          `<tr data-row-id="${p.id}"><td>${p.code ? `<strong>${p.code}</strong> ` : ""}${p.name}</td><td>${p.x.toFixed(2)}, ${p.y.toFixed(2)}</td><td>${p._tipo}</td></tr>`
      )
      .join("");

    wireSummaryRowEvents(allPoints, buildElectricItem);

    document.getElementById("summary-foot").innerHTML =
      `<tr><td>Total puntos</td><td>${allPoints.length} elem.</td><td>1.ª pl.</td></tr>`;

    renderLegend(ELECTRIC_LEGEND);
    document.getElementById("notes-heading").textContent = "Notas eléctricas";
    document.getElementById("notes-list").innerHTML = elecData.notes.map((n) => `<li>${n}</li>`).join("");
  }

  function syncLayerVisibility() {
    const sharedAndArchMap = {
      "toggle-dims": "layer-dims",
      "toggle-grid": "layer-grid",
      "toggle-structure": "layer-structure",
      "toggle-sanitary": "layer-sanitary",
      "toggle-electric": "layer-electric",
      "toggle-cadastre": "layer-cadastre",
    };

    for (const [inputId, layerId] of Object.entries(sharedAndArchMap)) {
      const input = document.getElementById(inputId);
      const layer = document.getElementById(layerId);
      if (!input || !layer) continue;

      if (uiState.viewMode === "sanitary") {
        if (layerId === "layer-electric" || layerId === "layer-cadastre") {
          layer.style.display = "none";
          continue;
        }
        if (layerId === "layer-sanitary" || layerId === "layer-structure") {
          layer.style.display = layerId === "layer-sanitary" ? "" : "none";
          continue;
        }
      }
      if (uiState.viewMode === "electric") {
        if (layerId === "layer-electric" || layerId === "layer-cadastre" || layerId === "layer-structure") {
          layer.style.display = "none";
          continue;
        }
      }
      layer.style.display = input.checked ? "" : "none";
    }

    const sanitaryRoot = document.getElementById("layer-sanitary-plan");
    if (sanitaryRoot) {
      sanitaryRoot.style.display = uiState.viewMode === "sanitary" ? "" : "none";
    }

    const electricRoot = document.getElementById("layer-electric-plan");
    if (electricRoot) {
      electricRoot.style.display = uiState.viewMode === "electric" ? "" : "none";
    }

    const sanitarySubMap = {
      "toggle-san-potable": "layer-san-potable",
      "toggle-san-greywater": "layer-san-greywater",
      "toggle-san-blackwater": "layer-san-blackwater",
      "toggle-san-nodes": "layer-san-nodes",
    };
    for (const [inputId, layerId] of Object.entries(sanitarySubMap)) {
      const input = document.getElementById(inputId);
      const layer = document.getElementById(layerId);
      if (!input || !layer) continue;
      layer.style.display = input.checked ? "" : "none";
    }

    const electricSubMap = {
      "toggle-elec-lights": "layer-elec-lights",
      "toggle-elec-switches": "layer-elec-switches",
      "toggle-elec-outlets": "layer-elec-outlets",
      "toggle-elec-routes": "layer-elec-routes",
    };
    for (const [inputId, layerId] of Object.entries(electricSubMap)) {
      const input = document.getElementById(inputId);
      const layer = document.getElementById(layerId);
      if (!input || !layer) continue;
      layer.style.display = input.checked ? "" : "none";
    }

    const dimArch = document.getElementById("toggle-san-dim-arch");
    document.body.classList.toggle("sanitary-dim-arch", uiState.viewMode === "sanitary" && (!dimArch || dimArch.checked));

    const dimElecArch = document.getElementById("toggle-elec-dim-arch");
    document.body.classList.toggle("electric-dim-arch", uiState.viewMode === "electric" && (!dimElecArch || dimElecArch.checked));
  }

  function setViewMode(mode) {
    uiState.viewMode = mode === "sanitary" ? "sanitary" : mode === "electric" ? "electric" : "arch";
    uiState.pinnedItem = null;
    uiState.hoveredItem = null;

    const isSanitary = uiState.viewMode === "sanitary";
    const isElectric = uiState.viewMode === "electric";
    const isArch = uiState.viewMode === "arch";
    document.body.classList.toggle("view-sanitary", isSanitary);
    document.body.classList.toggle("view-electric", isElectric);

    const archBtn = document.getElementById("btn-view-arch");
    const sanBtn = document.getElementById("btn-view-sanitary");
    const elecBtn = document.getElementById("btn-view-electric");
    if (archBtn) {
      archBtn.classList.toggle("is-active", isArch);
      archBtn.setAttribute("aria-pressed", String(isArch));
    }
    if (sanBtn) {
      sanBtn.classList.toggle("is-active", isSanitary);
      sanBtn.setAttribute("aria-pressed", String(isSanitary));
    }
    if (elecBtn) {
      elecBtn.classList.toggle("is-active", isElectric);
      elecBtn.setAttribute("aria-pressed", String(isElectric));
    }

    document.querySelectorAll("[data-view-only]").forEach((el) => {
      const targetView = el.getAttribute("data-view-only");
      el.classList.toggle("is-hidden", targetView !== uiState.viewMode);
    });

    const titleEl = document.getElementById("topbar-title");
    const subEl = document.getElementById("topbar-subtitle");
    if (titleEl && subEl) {
      if (isSanitary) {
        titleEl.innerHTML = 'Plano Hidrosanitario — 1.ª Planta <span class="badge-sub">Agua Potable · Desagües</span>';
        subEl.textContent = PLANO_SANITARIO_DATA.meta.subtitulo;
      } else if (isElectric) {
        titleEl.innerHTML = 'Plano Eléctrico — 1.ª Planta <span class="badge-sub">Encendidos · Luminarias · Circuitos</span>';
        subEl.textContent = PLANO_ELECTRICO_DATA.meta.subtitulo;
      } else {
        titleEl.innerHTML = 'Estado Actual — 1.ª Planta <span class="badge-sub">Mi Lote · Etapa 1</span>';
        subEl.textContent =
          "Predial 048-5153-010-0-0-0-1 · Actual ~95.2 m² (8.03 m) · Catastro 100.87 m² (8.50 m) · Muros 0.09 m";
      }
    }

    if (isSanitary) {
      populateSanitarySidebar(PLANO_SANITARIO_DATA);
    } else if (isElectric) {
      populateElectricSidebar(PLANO_ELECTRICO_DATA);
    } else {
      populateArchSidebar(ESTADO_ACTUAL_DATA);
    }

    syncLayerVisibility();
    syncSelectionHighlight();
    renderInspector();
  }

  function wireControls() {
    document.querySelectorAll(".controls input[type='checkbox']").forEach((input) => {
      input.addEventListener("change", syncLayerVisibility);
    });

    const archBtn = document.getElementById("btn-view-arch");
    const sanBtn = document.getElementById("btn-view-sanitary");
    const elecBtn = document.getElementById("btn-view-electric");
    if (archBtn) archBtn.addEventListener("click", () => setViewMode("arch"));
    if (sanBtn) sanBtn.addEventListener("click", () => setViewMode("sanitary"));
    if (elecBtn) elecBtn.addEventListener("click", () => setViewMode("electric"));
  }

  function init() {
    const svg = document.getElementById("plan-svg");
    const callbacks = {
      onHoverItem: (item) => {
        uiState.hoveredItem = item;
        renderInspector();
      },
      onSelectItem: (item) => {
        uiState.pinnedItem = uiState.pinnedItem && uiState.pinnedItem.id === item.id ? null : item;
        syncSelectionHighlight();
        renderInspector();
      },
    };

    renderPlan(svg, ESTADO_ACTUAL_DATA, callbacks);
    if (renderSanitaryPlanLayer && PLANO_SANITARIO_DATA) {
      renderSanitaryPlanLayer(svg, PLANO_SANITARIO_DATA, callbacks);
    }
    if (renderElectricPlanLayer && PLANO_ELECTRICO_DATA) {
      renderElectricPlanLayer(svg, PLANO_ELECTRICO_DATA, callbacks);
    }

    const panZoom = initPanZoom(svg, {
      zoomInBtn: document.getElementById("zoom-in"),
      zoomOutBtn: document.getElementById("zoom-out"),
      resetBtn: document.getElementById("zoom-reset"),
      labelEl: document.getElementById("zoom-level"),
    });

    const measureTool = initMeasureTool(svg, {
      panZoom,
      toggleBtn: document.getElementById("tool-measure"),
      coordsEl: document.getElementById("hud-coords"),
      statusEl: document.getElementById("hud-status"),
    });

    const coordPicker = initCoordPicker
      ? initCoordPicker(svg, {
          panZoom,
          toggleBtn: document.getElementById("tool-pin"),
          pinnedHudEl: document.getElementById("hud-pinned-coord"),
          trayEl: document.getElementById("pin-tray"),
          statusEl: document.getElementById("hud-status"),
          onActivate: () => {
            if (measureTool && measureTool.isActive()) measureTool.deactivate();
          },
        })
      : null;

    const measureBtn = document.getElementById("tool-measure");
    if (measureBtn && coordPicker) {
      measureBtn.addEventListener("click", () => {
        if (coordPicker.isActive()) coordPicker.deactivate();
      });
    }

    svg.addEventListener("click", (e) => {
      if (e.defaultPrevented) return;
      if (uiState.pinnedItem) {
        uiState.pinnedItem = null;
        syncSelectionHighlight();
        renderInspector();
      }
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (measureTool && measureTool.isActive()) {
          measureTool.deactivate();
          return;
        }
        if (coordPicker && coordPicker.isActive()) {
          coordPicker.deactivate();
          return;
        }
        if (uiState.pinnedItem) {
          uiState.pinnedItem = null;
          uiState.hoveredItem = null;
          syncSelectionHighlight();
          renderInspector();
        }
      }
    });

    const printBtn = document.getElementById("btn-print");
    if (printBtn) {
      printBtn.addEventListener("click", () => window.print());
    }

    wireControls();
    setViewMode("arch");
  }

  init();
})();
