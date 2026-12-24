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
    PROTOTIPO_PROPUESTAS_DATA,
    PROTOTIPO_SANITARIO_DATA,
    renderPrototipoFloor,
    renderTransicionLayer,
    applyTransicionBlend,
    renderPropuestasLayer,
    syncProposalDraftStyles,
    renderPrototipoSanitaryLayer,
    initPanZoom,
    initMeasureTool,
    initCoordPicker,
    initWallSketcher,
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
      { color: "#0284c7", text: "Nueva columna aprobada (C1', C1b, C3b, P-O0–P-O3)" },
      { color: "#bae6fd", border: "#0284c7", text: "Viga / pórtico estructural aprobado" },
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
    sanitary: [
      { color: "#0284c7", text: "Agua potable fría (Ø 3/4\"–1/2\" · presión)" },
      { color: "#ef4444", text: "Agua caliente (CPVC/PPR Ø 1/2\")" },
      { color: "#0d9488", text: "Aguas grises / jabonosas (Ø 2\"–3\" · S=2%)" },
      { color: "#b45309", text: "Aguas negras / vent. (Ø 4\" · vent. Ø 2\")" },
      { color: "#6366f1", text: "Aguas lluvias indep. (BP-1..3 Ø 3\")" },
      { color: "#fee2e2", border: "#991b1b", text: "Ducto húmedo vertical (DH-O, C, SE, SO)" },
      { color: "rgba(14,165,233,0.18)", border: "#0284c7", text: "Muro húmedo / mocheta 15 cm (empotrados)" },
      { color: "#f8fafc", border: "#64748b", text: "Trazo punteado: previsión futura (½ baño P3)" },
    ],
  };

  const state = {
    floorId: "p1",
    planMode: "arch", // "arch" | "sanitary"
    transMode: "proposed", // "existing" | "compare" | "proposed"
    transBlend: 50,
    pinnedItem: null,
    hoveredItem: null,
    approvedDraft: new Set(),
    proposalsVisible: true,
  };

  const toolState = { measure: null, picker: null, sketcher: null };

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
    document.querySelectorAll("#summary-body tr.is-selected, #proposals-body tr.is-selected").forEach((n) => n.classList.remove("is-selected"));
    if (!activeId) return;
    const svgNode = document.querySelector(`[data-item-id="${activeId}"]`);
    if (svgNode) svgNode.classList.add("is-selected");
    const rowNode = document.querySelector(`#summary-body tr[data-row-id="${activeId}"], #proposals-body tr[data-row-id="${activeId}"]`);
    if (rowNode) rowNode.classList.add("is-selected");
  }

  function renderInspector() {
    const box = document.getElementById("inspector");
    const item = state.hoveredItem || state.pinnedItem;
    const floor = FLOORS[state.floorId];

    if (!item) {
      if (state.planMode === "sanitary") {
        box.style.borderLeftColor = "#0284c7";
        box.innerHTML = `
        <strong>Inspector hidrosanitario — ${floor.shortLabel}</strong>
        <div class="info-note">Pasa el cursor o haz clic sobre cualquier tubería, ducto vertical (DH), bajante pluvial (BP), cisterna, calefón o caja de registro. Atajos: <strong>1 / 2 / 3</strong> cambian de planta · <strong>S</strong> vuelve a Arquitectónico.</div>
      `;
        return;
      }
      const isTrans = state.floorId === "p1" && state.transMode !== "proposed";
      box.style.borderLeftColor = isTrans ? "#b45309" : "#0f766e";
      box.innerHTML = isTrans
        ? `
        <strong>Inspector de transición — Actual → Propuesto</strong>
        <div class="info-note">Pasa el cursor o haz clic sobre un muro gris (se mantiene), rojo (demoler), naranja (ahorro opcional) o pin de instalación. Tecla <strong>T</strong> alterna Transición.</div>
      `
        : `
        <strong>Inspector — ${floor.shortLabel}</strong>
        <div class="info-note">Pasa el cursor o haz clic sobre cualquier ambiente, columna, escalera o portón para ver detalles. Atajos: <strong>1 / 2 / 3</strong> cambian de planta · <strong>S</strong> plano sanitario · <strong>T</strong> transición P1 · <strong>C</strong> copia X,Y.</div>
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

  function getProposalEntries(floorId) {
    const fp = PROTOTIPO_PROPUESTAS_DATA && PROTOTIPO_PROPUESTAS_DATA[floorId];
    if (!fp) return [];
    const out = [];
    for (const z of fp.zones || []) {
      out.push({
        id: z.id,
        floorId,
        name: z.label,
        status: z.status || "pending",
        item: {
          id: z.id,
          category: z.status === "optional" ? "Propuesta IA · Opcional" : "Propuesta IA · Zona",
          badgeColor: z.status === "optional" ? "#a21caf" : "#db2777",
          name: z.label,
          dimensions: `${z.w.toFixed(2)} m × ${z.h.toFixed(2)} m`,
          note: z.note,
        },
      });
    }
    for (const b of fp.beams || []) {
      out.push({
        id: b.id,
        floorId,
        name: b.label,
        status: b.status || "pending",
        item: {
          id: b.id,
          category: b.status === "optional" ? "Propuesta IA · Viga opcional" : "Propuesta IA · Viga",
          badgeColor: b.status === "optional" ? "#a21caf" : "#db2777",
          name: b.label,
          dimensions: b.spanM ? `Luz aprox.: ${b.spanM.toFixed(2)} m · Tipo: ${b.kind || "viga"}` : `Tipo: ${b.kind || "viga"}`,
          note: b.note,
        },
      });
    }
    for (const c of fp.columns || []) {
      out.push({
        id: c.id,
        floorId,
        name: c.label,
        status: c.status || "pending",
        item: {
          id: c.id,
          category: c.status === "optional" ? "Propuesta IA · Pilar opcional" : "Propuesta IA · Pilar",
          badgeColor: c.status === "optional" ? "#a21caf" : "#db2777",
          name: c.label,
          dimensions: `Eje: X ${c.x.toFixed(2)} m · Y ${c.y.toFixed(2)} m`,
          note: c.note,
        },
      });
    }
    for (const m of fp.markers || []) {
      out.push({
        id: m.id,
        floorId,
        name: m.label,
        status: m.status || "pending",
        item: {
          id: m.id,
          category: m.status === "optional" ? "Propuesta IA · Nota opcional" : "Propuesta IA · Nota",
          badgeColor: m.status === "optional" ? "#a21caf" : "#db2777",
          name: m.label,
          dimensions: `Coordenada: X ${m.x.toFixed(2)} m · Y ${m.y.toFixed(2)} m`,
          note: m.note,
        },
      });
    }
    return out;
  }

  function appendProposalLegendItems(legendEl) {
    if (!legendEl || !state.proposalsVisible) return;
    const extras = [
      { color: "#fce7f3", border: "#db2777", text: "Propuesta IA (pendiente de aprobación)" },
      { color: "#f3e8ff", border: "#a21caf", text: "Alternativa opcional IA" },
    ];
    if (state.approvedDraft.size > 0) {
      extras.push({ color: "#d1fae5", border: "#059669", text: "Pre-aprobada (borrador)" });
    }
    legendEl.insertAdjacentHTML(
      "beforeend",
      extras
        .map((item) => `<li><span class="swatch" style="background:${item.color};border-color:${item.border}"></span>${item.text}</li>`)
        .join("")
    );
  }

  function refreshLegend() {
    const isSanitary = state.planMode === "sanitary";
    const isTrans = !isSanitary && state.floorId === "p1" && state.transMode !== "proposed";
    const key = isSanitary ? "sanitary" : isTrans ? "transicion" : state.floorId;
    const legendEl = document.getElementById("legend-list");
    if (!legendEl) return;
    legendEl.innerHTML = (LEGENDS[key] || [])
      .map((item) => {
        const borderRule = item.border ? `;border-color:${item.border}` : "";
        return `<li><span class="swatch" style="background:${item.color}${borderRule}"></span>${item.text}</li>`;
      })
      .join("");
    if (!isSanitary) {
      appendProposalLegendItems(legendEl);
    }
  }

  function updateCopyApprovedButton() {
    const btn = document.getElementById("btn-copy-approved");
    if (!btn) return;
    const count = state.approvedDraft.size;
    btn.textContent = `Copiar aprobadas (${count})`;
    btn.disabled = count === 0;
  }

  function renderProposalsSidebar(floorId) {
    const heading = document.getElementById("proposals-heading");
    const tbody = document.getElementById("proposals-body");
    const floor = FLOORS[floorId];
    if (heading && floor) {
      heading.textContent = `Propuestas IA — ${floor.shortLabel}`;
    }
    if (!tbody) return;

    const entries = getProposalEntries(floorId);
    if (!entries.length) {
      tbody.innerHTML = '<tr><td colspan="3" style="color:var(--muted);text-align:center">Sin propuestas en esta planta</td></tr>';
      updateCopyApprovedButton();
      return;
    }

    tbody.innerHTML = entries
      .map((entry) => {
        const isApproved = state.approvedDraft.has(entry.id);
        const tag = isApproved
          ? '<span class="prop-tag is-approved-draft">Aprobada*</span>'
          : entry.status === "optional"
          ? '<span class="prop-tag is-optional">Opcional</span>'
          : '<span class="prop-tag is-pending">Propuesta</span>';
        const rowCls = isApproved ? ' class="is-approved-draft"' : "";
        return `<tr data-row-id="${entry.id}"${rowCls}><td><input type="checkbox" data-prop-check="${entry.id}"${isApproved ? " checked" : ""} aria-label="Pre-aprobar ${entry.name}" /></td><td>${entry.name}</td><td>${tag}</td></tr>`;
      })
      .join("");

    tbody.querySelectorAll("tr").forEach((tr) => {
      const entry = entries.find((e) => e.id === tr.dataset.rowId);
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

    tbody.querySelectorAll("input[data-prop-check]").forEach((chk) => {
      chk.addEventListener("click", (e) => e.stopPropagation());
      chk.addEventListener("change", () => {
        const id = chk.getAttribute("data-prop-check");
        const hadAny = state.approvedDraft.size > 0;
        if (chk.checked) state.approvedDraft.add(id);
        else state.approvedDraft.delete(id);
        const hasAny = state.approvedDraft.size > 0;

        const tr = chk.closest("tr");
        const entry = entries.find((e) => e.id === id);
        if (tr && entry) {
          tr.classList.toggle("is-approved-draft", chk.checked);
          const statusCell = tr.lastElementChild;
          if (statusCell) {
            statusCell.innerHTML = chk.checked
              ? '<span class="prop-tag is-approved-draft">Aprobada*</span>'
              : entry.status === "optional"
              ? '<span class="prop-tag is-optional">Opcional</span>'
              : '<span class="prop-tag is-pending">Propuesta</span>';
          }
        }

        if (syncProposalDraftStyles) {
          syncProposalDraftStyles(document.getElementById("plan-svg"), state.approvedDraft);
        }
        updateCopyApprovedButton();
        if (hadAny !== hasAny) refreshLegend();
      });
    });

    updateCopyApprovedButton();
  }

  function copyApprovedProposals() {
    if (state.approvedDraft.size === 0) return;
    const batch = (PROTOTIPO_PROPUESTAS_DATA && PROTOTIPO_PROPUESTAS_DATA.meta && PROTOTIPO_PROPUESTAS_DATA.meta.batchTitle) || "Propuestas IA";
    const lines = [`Propuestas aprobadas para pasar al diseño base (${batch}):`];
    for (const fid of ["p1", "p2", "p3"]) {
      const picked = getProposalEntries(fid).filter((e) => state.approvedDraft.has(e.id));
      if (!picked.length) continue;
      lines.push(`\n${FLOORS[fid].shortLabel}:`);
      for (const e of picked) {
        lines.push(`- [${e.id}] ${e.name}`);
      }
    }
    const text = lines.join("\n");
    const statusEl = document.getElementById("hud-status");
    const notify = () => {
      const btn = document.getElementById("btn-copy-approved");
      if (btn) {
        const prev = btn.textContent;
        btn.textContent = "¡Copiado!";
        setTimeout(() => {
          btn.textContent = prev;
          updateCopyApprovedButton();
        }, 1600);
      }
      if (statusEl) {
        statusEl.textContent = `Copiadas ${state.approvedDraft.size} propuesta(s) aprobada(s) al portapapeles.`;
      }
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(notify).catch(() => fallbackCopy(text, notify));
    } else {
      fallbackCopy(text, notify);
    }
  }

  function fallbackCopy(text, onDone) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
    } catch (_) {
      /* noop */
    }
    ta.remove();
    if (onDone) onDone();
  }

  function applyLayerToggles() {
    const isSanitary = state.planMode === "sanitary";
    const mapping = [
      ["toggle-dims", "#layer-dims"],
      ["toggle-structure", "#layer-structure"],
      ["toggle-furniture", "#layer-furniture"],
      ["toggle-grid", "#layer-grid"],
      ["toggle-cadastre", "#layer-cadastre"],
      ["toggle-proposals", "#layer-proposals"],
      ["toggle-ref-p1", "#layer-ref-p1"],
    ];
    for (const [inputId, selector] of mapping) {
      const input = document.getElementById(inputId);
      const layer = document.querySelector(selector);
      if (!layer) continue;
      if (isSanitary) {
        if (selector === "#layer-structure" || selector === "#layer-cadastre" || selector === "#layer-proposals" || selector === "#layer-ref-p1") {
          layer.style.display = "none";
          continue;
        }
        if (selector === "#layer-furniture") {
          layer.style.display = "";
          continue;
        }
      }
      if (input) {
        layer.style.display = input.checked ? "" : "none";
      }
    }

    const sanRoot = document.getElementById("layer-sanitary-plan");
    if (sanRoot) {
      sanRoot.style.display = isSanitary ? "" : "none";
    }
    const transLayer = document.getElementById("layer-transicion");
    if (transLayer && isSanitary) {
      transLayer.style.display = "none";
    }

    const sanSubMap = [
      ["toggle-san-potable", "#layer-san-potable"],
      ["toggle-san-hotwater", "#layer-san-hotwater"],
      ["toggle-san-greywater", "#layer-san-greywater"],
      ["toggle-san-blackwater", "#layer-san-blackwater"],
      ["toggle-san-stormwater", "#layer-san-stormwater"],
      ["toggle-san-nodes", "#layer-san-nodes"],
      ["toggle-san-wetwalls", "#layer-san-wetwalls"],
    ];
    for (const [inputId, selector] of sanSubMap) {
      const input = document.getElementById(inputId);
      const layer = document.querySelector(selector);
      if (input && layer) {
        layer.style.display = input.checked ? "" : "none";
      }
    }

    const dimSanInput = document.getElementById("toggle-san-dim-arch");
    document.body.classList.toggle("sanitary-dim-arch", isSanitary && (!dimSanInput || dimSanInput.checked));

    const propToggle = document.getElementById("toggle-proposals");
    const propPanel = document.getElementById("panel-proposals");
    const nextVis = propToggle ? propToggle.checked : true;
    state.proposalsVisible = nextVis;
    if (propPanel) propPanel.classList.toggle("is-hidden", isSanitary || !nextVis);
    const heightsPanel = document.getElementById("panel-san-heights");
    if (heightsPanel) heightsPanel.classList.toggle("is-hidden", !isSanitary);
    refreshLegend();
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

    refreshLegend();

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

    refreshLegend();

    document.getElementById("notes-heading").textContent = "Cómo conservar sin dañar";
    document.getElementById("notes-list").innerHTML = (td.notes || []).map((n) => `<li>${n}</li>`).join("");
  }

  function buildSanitaryItem(entry) {
    const routingLabels = (PROTOTIPO_SANITARIO_DATA && PROTOTIPO_SANITARIO_DATA.meta && PROTOTIPO_SANITARIO_DATA.meta.routingLabels) || {};
    if (entry.points) {
      const netColorMap = {
        potable: "#0284c7",
        hotwater: "#ef4444",
        greywater: "#0d9488",
        blackwater: "#b45309",
        stormwater: "#6366f1",
      };
      const rTxt = entry.routing ? routingLabels[entry.routing] || entry.routing : "";
      return {
        id: entry.id,
        category: `Red sanitaria · ${entry.status === "existente" ? "Existente" : entry.status === "previsto" ? "Previsión" : "Propuesto"}`,
        badgeColor: netColorMap[entry.network] || "#0284c7",
        name: entry.name,
        dimensions: `${entry.diameter} · ${entry.material}${rTxt ? ` · ${rTxt}` : ""}`,
        note: entry.note,
      };
    }
    const isPluvial = (entry.code || "").startsWith("BP") || entry.kind === "storm-drain";
    const kindColorMap = {
      meter: "#0284c7",
      valve: "#0284c7",
      cistern: "#0284c7",
      heater: "#ef4444",
      "grease-trap": "#0d9488",
      manhole: "#b45309",
      "manhole-square": "#b45309",
      cleanout: "#b45309",
      "wc-point": "#b45309",
      vent: "#4f46e5",
      "storm-drain": "#6366f1",
      trap: "#0d9488",
      drain: "#0d9488",
      laundry: "#0d9488",
      washer: "#0d9488",
      "patio-drain": "#0d9488",
    };
    return {
      id: entry.id,
      category: `Sanitario · ${entry.status === "existente" ? "Existente" : entry.status === "previsto" ? "Reserva futura" : "Propuesto"}`,
      badgeColor: isPluvial ? "#6366f1" : kindColorMap[entry.kind] || "#991b1b",
      name: entry.name,
      dimensions: `${entry.code} · ${entry.diameter}${entry.heightM ? ` · ${entry.heightM}` : ""}`,
      note: entry.note,
    };
  }

  function populateSanitarySidebar(floorId) {
    const sanFloor = PROTOTIPO_SANITARIO_DATA && PROTOTIPO_SANITARIO_DATA[floorId];
    const floor = FLOORS[floorId];
    if (!sanFloor || !floor) return;

    const kpiStrip = document.getElementById("kpi-strip");
    if (kpiStrip) {
      kpiStrip.innerHTML = (sanFloor.kpis || [])
        .map(
          (k) => `
          <div class="kpi-card">
            <span class="kpi-val">${k.val}</span>
            <span class="kpi-lbl">${k.lbl}</span>
          </div>`
        )
        .join("");
    }

    document.getElementById("summary-heading").textContent = `Red hidrosanitaria — ${floor.shortLabel}`;
    document.getElementById("summary-head").innerHTML = "<tr><th>Elemento</th><th>Diám./Esp.</th><th>Red</th></tr>";

    const lookup = new Map();
    for (const n of sanFloor.nodes || []) lookup.set(n.id, n);
    for (const p of sanFloor.pipes || []) lookup.set(p.id, p);

    const tbody = document.getElementById("summary-body");
    tbody.innerHTML = (sanFloor.summaryRows || [])
      .map((row) => {
        const netCls = (row.net || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        return `<tr data-row-id="${row.id}"><td>${row.name}</td><td>${row.spec}</td><td><span class="san-net-tag is-${netCls}">${row.net}</span></td></tr>`;
      })
      .join("");

    tbody.querySelectorAll("tr").forEach((tr) => {
      const raw = lookup.get(tr.dataset.rowId);
      if (!raw) return;
      const item = buildSanitaryItem(raw);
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

    document.getElementById("summary-foot").innerHTML =
      `<tr><td>Total listados</td><td>${(sanFloor.summaryRows || []).length} elem.</td><td>${floor.shortLabel}</td></tr>`;

    refreshLegend();

    const heightsBody = document.getElementById("san-heights-body");
    const heights = (PROTOTIPO_SANITARIO_DATA && PROTOTIPO_SANITARIO_DATA.meta && PROTOTIPO_SANITARIO_DATA.meta.fixtureHeights) || [];
    if (heightsBody) {
      heightsBody.innerHTML = heights
        .map((h) => `<tr><td>${h.item}</td><td><strong>${h.height}</strong></td></tr>`)
        .join("");
    }

    document.getElementById("notes-heading").textContent = `Notas sanitarias — ${floor.shortLabel}`;
    document.getElementById("notes-list").innerHTML = (sanFloor.notes || []).map((n) => `<li>${n}</li>`).join("");
  }

  function syncTopbarText() {
    const floor = FLOORS[state.floorId];
    const titleEl = document.getElementById("topbar-title");
    const subEl = document.getElementById("topbar-subtitle");
    if (!titleEl || !subEl || !floor) return;

    if (state.planMode === "sanitary") {
      const sanFloor = PROTOTIPO_SANITARIO_DATA && PROTOTIPO_SANITARIO_DATA[state.floorId];
      titleEl.innerHTML = 'Plano Hidrosanitario — 3 Plantas <span class="badge-sub badge-sanitary">AP · AC · AG · AN · Pluvial</span>';
      subEl.textContent = (sanFloor && sanFloor.subtitle) || floor.subtitle;
    } else {
      titleEl.innerHTML = 'Prototipo Propuesto — 3 Plantas <span class="badge-sub badge-proto">Sobre terreno real</span>';
      subEl.textContent = `${floor.subtitle} · Sistema: ${floor.meta.sistemaEstructural}`;
    }
  }

  function setPlanMode(mode) {
    const nextMode = mode === "sanitary" ? "sanitary" : "arch";
    if (state.planMode === nextMode) return;
    state.planMode = nextMode;
    state.pinnedItem = null;
    state.hoveredItem = null;

    const isSanitary = nextMode === "sanitary";
    document.body.classList.toggle("view-sanitary", isSanitary);

    document.querySelectorAll(".view-btn[data-plan-mode]").forEach((btn) => {
      const active = btn.dataset.planMode === nextMode;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    document.querySelectorAll("[data-plan-only]").forEach((el) => {
      const target = el.getAttribute("data-plan-only");
      if (el.id === "wrap-ref-p1") {
        el.classList.toggle("is-hidden", isSanitary || state.floorId === "p1");
      } else {
        el.classList.toggle("is-hidden", target !== nextMode);
      }
    });

    syncTopbarText();
    syncTransitionUI();
    applyLayerToggles();

    if (isSanitary) {
      populateSanitarySidebar(state.floorId);
    } else if (state.floorId === "p1" && state.transMode !== "proposed") {
      populateTransicionSidebar();
    } else {
      populateSidebar(FLOORS[state.floorId]);
    }
    syncSelectionHighlight();
    renderInspector();
  }

  function syncTransitionUI() {
    const isSanitary = state.planMode === "sanitary";
    const isP1 = state.floorId === "p1";
    const bar = document.getElementById("transition-bar");
    const card = document.getElementById("canvas-card");
    const slider = document.getElementById("trans-slider");
    const pct = document.getElementById("trans-pct");
    const sliderWrap = document.getElementById("trans-slider-wrap");

    if (bar) bar.classList.toggle("is-hidden", isSanitary || !isP1);
    if (card) card.classList.toggle("has-transition-bar", !isSanitary && isP1);

    document.querySelectorAll(".trans-btn[data-trans-mode]").forEach((btn) => {
      const active = btn.dataset.transMode === state.transMode;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    if (slider) slider.value = String(state.transBlend);
    if (pct) pct.textContent = `${state.transBlend}%`;
    if (sliderWrap) sliderWrap.style.opacity = state.transMode === "compare" ? "1" : "0.45";

    const svgEl = document.getElementById("plan-svg");
    applyTransicionBlend(svgEl, !isSanitary && isP1 ? state.transMode : "proposed", isSanitary ? 100 : state.transBlend);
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

    if (renderPropuestasLayer && PROTOTIPO_PROPUESTAS_DATA) {
      renderPropuestasLayer(
        svgEl.querySelector("#layer-floor-root"),
        PROTOTIPO_PROPUESTAS_DATA[floorId],
        callbacks,
        state.approvedDraft
      );
    }

    if (renderPrototipoSanitaryLayer && PROTOTIPO_SANITARIO_DATA && PROTOTIPO_SANITARIO_DATA[floorId]) {
      renderPrototipoSanitaryLayer(
        svgEl.querySelector("#layer-floor-root"),
        PROTOTIPO_SANITARIO_DATA[floorId],
        callbacks
      );
    }

    // Actualizar botones y encabezado
    document.querySelectorAll(".view-btn[data-floor]").forEach((btn) => {
      const active = btn.dataset.floor === floorId;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    syncTopbarText();
    const refToggleWrap = document.getElementById("wrap-ref-p1");
    if (refToggleWrap) {
      refToggleWrap.classList.toggle("is-hidden", state.planMode === "sanitary" || floorId === "p1");
    }

    renderProposalsSidebar(floorId);
    if (toolState.sketcher) toolState.sketcher.setFloor(floorId);
    applyLayerToggles();
    syncTransitionUI();
    if (state.planMode === "sanitary") {
      populateSanitarySidebar(floorId);
    } else if (floorId === "p1" && state.transMode !== "proposed") {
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
    const panZoom = initPanZoom(svgEl, {
      zoomInBtn: document.getElementById("zoom-in"),
      zoomOutBtn: document.getElementById("zoom-out"),
      resetBtn: document.getElementById("zoom-reset"),
      labelEl: document.getElementById("zoom-level"),
      isPanBlocked: () =>
        (toolState.measure && toolState.measure.isActive()) ||
        (toolState.picker && toolState.picker.isActive()) ||
        (toolState.sketcher && toolState.sketcher.isActive()),
    });

    toolState.measure = initMeasureTool(svgEl, {
      panZoom,
      toggleBtn: document.getElementById("tool-measure"),
      coordsEl: document.getElementById("hud-coords"),
      statusEl: document.getElementById("hud-status"),
      onActivate: () => {
        if (toolState.picker && toolState.picker.isActive()) toolState.picker.deactivate();
        if (toolState.sketcher && toolState.sketcher.isActive()) toolState.sketcher.deactivate();
      },
    });

    toolState.picker = initCoordPicker(svgEl, {
      panZoom,
      toggleBtn: document.getElementById("tool-pin"),
      pinnedHudEl: document.getElementById("hud-pinned-coord"),
      trayEl: document.getElementById("pin-tray"),
      statusEl: document.getElementById("hud-status"),
      isBlocked: () => !!(toolState.sketcher && toolState.sketcher.isActive()),
      onActivate: () => {
        if (toolState.measure && toolState.measure.isActive()) toolState.measure.deactivate();
        if (toolState.sketcher && toolState.sketcher.isActive()) toolState.sketcher.deactivate();
      },
    });

    if (initWallSketcher) {
      toolState.sketcher = initWallSketcher(svgEl, {
        panZoom,
        toggleBtn: document.getElementById("tool-sketch"),
        trayEl: document.getElementById("sketch-tray"),
        statusEl: document.getElementById("hud-status"),
        getFloorInfo: () => ({
          id: state.floorId,
          label: FLOORS[state.floorId].shortLabel,
          data: FLOORS[state.floorId],
          proposals:
            state.proposalsVisible && PROTOTIPO_PROPUESTAS_DATA
              ? PROTOTIPO_PROPUESTAS_DATA[state.floorId]
              : null,
        }),
        getFloorLabel: (fid) => (FLOORS[fid] && FLOORS[fid].shortLabel) || fid,
        onActivate: () => {
          if (toolState.measure && toolState.measure.isActive()) toolState.measure.deactivate();
          if (toolState.picker && toolState.picker.isActive()) toolState.picker.deactivate();
        },
      });
    }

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

    // Botones de cambio de tipo de plano (Arquitectónico / Plano Sanitario)
    document.querySelectorAll(".view-btn[data-plan-mode]").forEach((btn) => {
      btn.addEventListener("click", () => setPlanMode(btn.dataset.planMode));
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

    // Checkboxes de capas (arquitectónicas y sanitarias)
    [
      "toggle-dims",
      "toggle-structure",
      "toggle-furniture",
      "toggle-grid",
      "toggle-cadastre",
      "toggle-proposals",
      "toggle-ref-p1",
      "toggle-san-potable",
      "toggle-san-hotwater",
      "toggle-san-greywater",
      "toggle-san-blackwater",
      "toggle-san-stormwater",
      "toggle-san-nodes",
      "toggle-san-wetwalls",
      "toggle-san-dim-arch",
    ].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("change", applyLayerToggles);
    });

    // Botón copiar propuestas pre-aprobadas
    const copyApprovedBtn = document.getElementById("btn-copy-approved");
    if (copyApprovedBtn) copyApprovedBtn.addEventListener("click", copyApprovedProposals);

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
      else if ((e.key === "s" || e.key === "S") && !e.ctrlKey && !e.metaKey && !e.altKey) {
        setPlanMode(state.planMode === "sanitary" ? "arch" : "sanitary");
      } else if (e.key === "p" || e.key === "P") {
        if (state.planMode !== "arch") return;
        const pt = document.getElementById("toggle-proposals");
        if (pt) {
          pt.checked = !pt.checked;
          applyLayerToggles();
        }
      } else if ((e.key === "m" || e.key === "M") && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (toolState.sketcher) toolState.sketcher.toggle();
      } else if ((e.key === "t" || e.key === "T") && state.floorId === "p1" && state.planMode === "arch") {
        setTransitionMode(state.transMode === "compare" ? "proposed" : "compare");
      } else if (e.key === "Escape") {
        if (toolState.sketcher && toolState.sketcher.handleEscape()) return;
        if (toolState.measure && toolState.measure.isActive()) {
          toolState.measure.deactivate();
          return;
        }
        if (toolState.picker && toolState.picker.isActive()) {
          toolState.picker.deactivate();
          return;
        }
        if (state.pinnedItem) {
          state.pinnedItem = null;
          state.hoveredItem = null;
          syncSelectionHighlight();
          renderInspector();
        }
      }
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
