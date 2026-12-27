/**
 * Renderizador SVG modular de la capa "Propuestas IA" (#layer-proposals).
 * Dibuja zonas, vigas, pilares y marcadores propuestos sobre el plano sin alterar
 * las capas base del prototipo. Permite alternar estilos de borrador aprobado
 * (magenta/púrpura ↔ verde esmeralda) sin re-renderizar toda la planta.
 *
 * Expone:
 *   - window.CasaPlan.renderPropuestasLayer
 *   - window.CasaPlan.syncProposalDraftStyles
 */
(function () {
  const SVG_NS = "http://www.w3.org/2000/svg";

  const PALETTE = {
    pending: { stroke: "#db2777", fill: "#fce7f3", text: "#9d174d", beamDash: "7 4", colDash: "" },
    optional: { stroke: "#a21caf", fill: "#f3e8ff", text: "#701a75", beamDash: "4 4", colDash: "3 2" },
    approved: { stroke: "#059669", fill: "#d1fae5", text: "#065f46", beamDash: "", colDash: "" },
  };

  function el(tag, attrs = {}, parent = null) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v !== "" && v !== null && v !== undefined) {
        node.setAttribute(k, v);
      }
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  function addTitle(node, text) {
    if (!text) return;
    const t = el("title", {}, node);
    t.textContent = text;
  }

  function wireInteractive(node, item, callbacks = {}) {
    const { onHoverItem, onSelectItem } = callbacks;
    node.classList.add("interactive-item");
    node.setAttribute("data-item-id", item.id);
    addTitle(node, item.name);
    node.addEventListener("mouseenter", () => onHoverItem && onHoverItem(item));
    node.addEventListener("mouseleave", () => onHoverItem && onHoverItem(null));
    node.addEventListener("click", (e) => {
      if (e.defaultPrevented) return;
      e.stopPropagation();
      if (onSelectItem) onSelectItem(item);
    });
  }

  function getVisualState(status, isApproved) {
    if (isApproved) return PALETTE.approved;
    return status === "optional" ? PALETTE.optional : PALETTE.pending;
  }

  function ensureProposalDefs(svgEl) {
    const defs = svgEl.querySelector("defs");
    if (!defs) return;

    if (!defs.querySelector("#proposal-zone-hatch")) {
      const pat = el("pattern", {
        id: "proposal-zone-hatch", width: 9, height: 9,
        patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)",
      }, defs);
      el("rect", { width: 9, height: 9, fill: "#db2777", "fill-opacity": 0.06 }, pat);
      el("line", { x1: 0, y1: 0, x2: 0, y2: 9, stroke: "#db2777", "stroke-opacity": 0.22, "stroke-width": 1.3 }, pat);
    }

    if (!defs.querySelector("#proposal-zone-approved-hatch")) {
      const pat = el("pattern", {
        id: "proposal-zone-approved-hatch", width: 9, height: 9,
        patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)",
      }, defs);
      el("rect", { width: 9, height: 9, fill: "#059669", "fill-opacity": 0.08 }, pat);
      el("line", { x1: 0, y1: 0, x2: 0, y2: 9, stroke: "#059669", "stroke-opacity": 0.24, "stroke-width": 1.3 }, pat);
    }
  }

  function applyNodeStyle(node, approvedSet, rejectedSet) {
    const id = node.getAttribute("data-item-id");
    const kind = node.getAttribute("data-prop-kind");
    const status = node.getAttribute("data-prop-status") || "pending";
    const isRejected = !!(rejectedSet && rejectedSet.has(id));
    const isApproved = !isRejected && !!(approvedSet && approvedSet.has(id));
    const pal = getVisualState(status, isApproved);

    node.classList.toggle("is-rejected-draft", isRejected);
    node.style.display = isRejected ? "none" : "";
    node.classList.toggle("is-approved-draft", !!isApproved);

    if (kind === "zone") {
      const rect = node.querySelector(".prop-zone-rect");
      const wall = node.querySelector(".prop-zone-wall");
      const lbl = node.querySelector(".prop-zone-lbl");
      if (rect) {
        rect.setAttribute("fill", isApproved ? "url(#proposal-zone-approved-hatch)" : "url(#proposal-zone-hatch)");
        rect.setAttribute("stroke", pal.stroke);
      }
      if (wall) wall.setAttribute("stroke", pal.stroke);
      if (lbl) lbl.setAttribute("fill", pal.text);
    } else if (kind === "beam") {
      const line = node.querySelector(".prop-beam-line");
      const lbl = node.querySelector(".prop-beam-lbl");
      if (line) {
        line.setAttribute("stroke", pal.stroke);
        if (pal.beamDash) line.setAttribute("stroke-dasharray", pal.beamDash);
        else line.removeAttribute("stroke-dasharray");
      }
      if (lbl) lbl.setAttribute("fill", pal.text);
    } else if (kind === "column") {
      const halo = node.querySelector(".prop-col-halo");
      const rect = node.querySelector(".prop-col-rect");
      const lbl = node.querySelector(".prop-col-lbl");
      if (halo) halo.setAttribute("stroke", pal.stroke);
      if (rect) {
        rect.setAttribute("fill", pal.fill);
        rect.setAttribute("stroke", pal.stroke);
        if (pal.colDash) rect.setAttribute("stroke-dasharray", pal.colDash);
        else rect.removeAttribute("stroke-dasharray");
      }
      if (lbl) lbl.setAttribute("fill", pal.text);
    } else if (kind === "marker") {
      const dot = node.querySelector(".prop-marker-dot");
      const pill = node.querySelector(".prop-marker-pill");
      const lbl = node.querySelector(".prop-marker-lbl");
      if (dot) dot.setAttribute("fill", pal.stroke);
      if (pill) {
        pill.setAttribute("fill", pal.fill);
        pill.setAttribute("stroke", pal.stroke);
      }
      if (lbl) lbl.setAttribute("fill", pal.text);
    }
  }

  function syncProposalDraftStyles(svgEl, approvedSet, rejectedSet) {
    if (!svgEl) return;
    svgEl.querySelectorAll("#layer-proposals [data-prop-kind]").forEach((node) => {
      applyNodeStyle(node, approvedSet, rejectedSet);
    });
  }

  function renderPropuestasLayer(floorRoot, floorProposals, callbacks = {}, approvedSet = new Set(), rejectedSet = new Set()) {
    const { SCALE, tx, ty } = window.CasaPlan.COORDS;
    if (!floorRoot) return;

    const svgEl = floorRoot.ownerSVGElement;
    if (svgEl) ensureProposalDefs(svgEl);

    const oldLayer = floorRoot.querySelector("#layer-proposals");
    if (oldLayer) oldLayer.remove();

    const g = el("g", { id: "layer-proposals" });
    const data = floorProposals || { zones: [], beams: [], columns: [], markers: [] };

    // 1. Zonas (debajo de vigas y pilares)
    for (const z of data.zones || []) {
      const grp = el("g", {
        class: "symbol-item prop-item",
        "data-prop-kind": "zone",
        "data-prop-status": z.status || "pending",
      }, g);

      const x = tx(z.x);
      const y = ty(z.y);
      const w = z.w * SCALE;
      const h = z.h * SCALE;

      el("rect", {
        class: "prop-zone-rect",
        x, y, width: w, height: h, rx: 4,
        fill: "url(#proposal-zone-hatch)",
        stroke: "#db2777",
        "stroke-width": 1.6,
        "stroke-dasharray": "6 4",
      }, grp);

      if (z.wallOutline && z.wallOutline.length >= 2) {
        const pts = z.wallOutline.map((p) => `${tx(p[0])},${ty(p[1])}`).join(" ");
        el("polyline", {
          class: "prop-zone-wall",
          points: pts,
          fill: "none",
          stroke: "#db2777",
          "stroke-width": 5,
          "stroke-linejoin": "round",
          "stroke-linecap": "round",
          opacity: 0.9,
          "pointer-events": "none",
        }, grp);
      }

      const lbl = el("text", {
        class: "prop-zone-lbl",
        x: x + w / 2,
        y: y + 15,
        fill: "#9d174d",
        "font-size": 8.2,
        "font-weight": 800,
        "text-anchor": "middle",
        "pointer-events": "none",
        "paint-order": "stroke",
        stroke: "rgba(255,255,255,0.92)",
        "stroke-width": 2.8,
      }, grp);
      lbl.textContent = z.shortLabel || z.label;

      applyNodeStyle(grp, approvedSet, rejectedSet);
      wireInteractive(
        grp,
        {
          id: z.id,
          isProposal: true,
          category: z.status === "optional" ? "Propuesta IA · Opcional" : "Propuesta IA · Zona",
          badgeColor: z.status === "optional" ? "#a21caf" : "#db2777",
          name: z.label,
          dimensions: `${z.w.toFixed(2)} m × ${z.h.toFixed(2)} m`,
          note: z.note,
          recommendationPct: z.recommendationPct,
          recommendationReason: z.recommendationReason,
        },
        callbacks
      );
    }

    // 2. Vigas (área de clic ancha + línea estructural + etiqueta media)
    for (const b of data.beams || []) {
      const grp = el("g", {
        class: "symbol-item prop-item",
        "data-prop-kind": "beam",
        "data-prop-status": b.status || "pending",
      }, g);

      const x1 = tx(b.x1);
      const y1 = ty(b.y1);
      const x2 = tx(b.x2);
      const y2 = ty(b.y2);

      // Hitbox invisible para selección cómoda
      el("line", {
        x1, y1, x2, y2,
        stroke: "transparent",
        "stroke-width": 12,
        "stroke-linecap": "round",
      }, grp);

      el("line", {
        class: "prop-beam-line",
        x1, y1, x2, y2,
        stroke: "#db2777",
        "stroke-width": 3.4,
        "stroke-linecap": "round",
        "stroke-dasharray": "7 4",
        opacity: 0.9,
      }, grp);

      if (b.shortLabel) {
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;
        const isVert = Math.abs(y2 - y1) > Math.abs(x2 - x1);
        const lbl = el("text", {
          class: "prop-beam-lbl",
          x: isVert ? mx - 7 : mx,
          y: isVert ? my : my - 6,
          fill: "#9d174d",
          "font-size": 7.7,
          "font-weight": 800,
          "text-anchor": "middle",
          "pointer-events": "none",
          transform: isVert ? `rotate(-90 ${mx - 7} ${my})` : "",
          "paint-order": "stroke",
          stroke: "rgba(255,255,255,0.95)",
          "stroke-width": 3,
          "stroke-linejoin": "round",
        }, grp);
        lbl.textContent = b.shortLabel;
      }

      applyNodeStyle(grp, approvedSet, rejectedSet);
      wireInteractive(
        grp,
        {
          id: b.id,
          isProposal: true,
          category: b.status === "optional" ? "Propuesta IA · Viga opcional" : "Propuesta IA · Viga",
          badgeColor: b.status === "optional" ? "#a21caf" : "#db2777",
          name: b.label,
          dimensions: b.spanM ? `Luz aprox.: ${b.spanM.toFixed(2)} m · Tipo: ${b.kind || "viga"}` : `Tipo: ${b.kind || "viga"}`,
          note: b.note,
          recommendationPct: b.recommendationPct,
          recommendationReason: b.recommendationReason,
        },
        callbacks
      );
    }

    // 3. Columnas / pilares propuestos
    const colSize = 14;
    for (const c of data.columns || []) {
      const grp = el("g", {
        class: "symbol-item prop-item",
        "data-prop-kind": "column",
        "data-prop-status": c.status || "pending",
      }, g);

      const cx = tx(c.x);
      const cy = ty(c.y);

      el("circle", {
        class: "prop-col-halo",
        cx, cy, r: 12,
        fill: "none",
        stroke: "#db2777",
        "stroke-width": 1.3,
        opacity: 0.45,
      }, grp);

      el("rect", {
        class: "prop-col-rect",
        x: cx - colSize / 2,
        y: cy - colSize / 2,
        width: colSize,
        height: colSize,
        rx: 2,
        fill: "#fce7f3",
        stroke: "#db2777",
        "stroke-width": 2,
      }, grp);

      if (c.shortLabel) {
        const suffix = c.status === "optional" ? " (opc.)" : "";
        const lbl = el("text", {
          class: "prop-col-lbl",
          x: cx + 11,
          y: cy + 3,
          fill: "#9d174d",
          "font-size": 8.2,
          "font-weight": 800,
          "paint-order": "stroke",
          stroke: "rgba(255,255,255,0.95)",
          "stroke-width": 3,
          "pointer-events": "none",
        }, grp);
        lbl.textContent = `${c.shortLabel}${suffix}`;
      }

      applyNodeStyle(grp, approvedSet, rejectedSet);
      wireInteractive(
        grp,
        {
          id: c.id,
          isProposal: true,
          category: c.status === "optional" ? "Propuesta IA · Pilar opcional" : "Propuesta IA · Pilar",
          badgeColor: c.status === "optional" ? "#a21caf" : "#db2777",
          name: c.label,
          dimensions: `Eje: X ${c.x.toFixed(2)} m · Y ${c.y.toFixed(2)} m`,
          note: c.note,
          recommendationPct: c.recommendationPct,
          recommendationReason: c.recommendationReason,
        },
        callbacks
      );
    }

    // 4. Marcadores / notas puntuales
    for (const m of data.markers || []) {
      const grp = el("g", {
        class: "symbol-item prop-item",
        "data-prop-kind": "marker",
        "data-prop-status": m.status || "pending",
      }, g);

      const cx = tx(m.x);
      const cy = ty(m.y);
      const text = m.shortLabel || "Nota";
      const pillW = Math.max(46, text.length * 5.6 + 12);

      el("circle", {
        class: "prop-marker-dot",
        cx, cy, r: 4.5,
        fill: "#db2777",
        stroke: "#ffffff",
        "stroke-width": 1.4,
      }, grp);

      el("rect", {
        class: "prop-marker-pill",
        x: cx + 7, y: cy - 8.5,
        width: pillW, height: 16, rx: 4,
        fill: "#fce7f3",
        stroke: "#db2777",
        "stroke-width": 1.3,
      }, grp);

      const lbl = el("text", {
        class: "prop-marker-lbl",
        x: cx + 7 + pillW / 2,
        y: cy + 2.5,
        fill: "#9d174d",
        "font-size": 7.5,
        "font-weight": 800,
        "text-anchor": "middle",
        "pointer-events": "none",
      }, grp);
      lbl.textContent = text;

      applyNodeStyle(grp, approvedSet, rejectedSet);
      wireInteractive(
        grp,
        {
          id: m.id,
          isProposal: true,
          category: m.status === "optional" ? "Propuesta IA · Nota opcional" : "Propuesta IA · Nota",
          badgeColor: m.status === "optional" ? "#a21caf" : "#db2777",
          name: m.label,
          dimensions: `Coordenada: X ${m.x.toFixed(2)} m · Y ${m.y.toFixed(2)} m`,
          note: m.note,
          recommendationPct: m.recommendationPct,
          recommendationReason: m.recommendationReason,
        },
        callbacks
      );
    }

    // Insertar justo después de #layer-structure (y antes de #layer-exterior / #layer-dims)
    const structLayer = floorRoot.querySelector("#layer-structure");
    if (structLayer && structLayer.nextSibling) {
      floorRoot.insertBefore(g, structLayer.nextSibling);
    } else {
      floorRoot.appendChild(g);
    }
  }

  window.CasaPlan = window.CasaPlan || {};
  window.CasaPlan.renderPropuestasLayer = renderPropuestasLayer;
  window.CasaPlan.syncProposalDraftStyles = syncProposalDraftStyles;
})();
