/**
 * Renderizador SVG de la capa de Transición (Estado Actual → Prototipo Propuesto, 1.ª Planta).
 * Inserta dos capas dentro de #layer-floor-root:
 *   - #layer-transition-existing: ambientes fantasma de la casa actual (antes de #layer-rooms).
 *   - #layer-transition-diff: resalte de muros conservados, muros a demoler (y ahorro opcional)
 *     e instalaciones existentes (CONSERVA / REUBICAR), sobre los muros propuestos.
 * Expone window.CasaPlan.renderTransicionLayer y window.CasaPlan.applyTransicionBlend.
 */
(function () {
  const SVG_NS = "http://www.w3.org/2000/svg";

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

  function ensureTransicionDefs(svgEl) {
    const defs = svgEl.querySelector("defs");
    if (!defs || defs.querySelector("#demolish-hatch")) return;

    const demPat = el("pattern", {
      id: "demolish-hatch", width: 8, height: 8,
      patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)",
    }, defs);
    el("rect", { width: 8, height: 8, fill: "#fecaca", "fill-opacity": 0.78 }, demPat);
    el("line", { x1: 0, y1: 0, x2: 0, y2: 8, stroke: "#dc2626", "stroke-width": 2.1 }, demPat);

    const demOptPat = el("pattern", {
      id: "demolish-opt-hatch", width: 8, height: 8,
      patternUnits: "userSpaceOnUse", patternTransform: "rotate(-45)",
    }, defs);
    el("rect", { width: 8, height: 8, fill: "#ffedd5", "fill-opacity": 0.85 }, demOptPat);
    el("line", { x1: 0, y1: 0, x2: 0, y2: 8, stroke: "#ea580c", "stroke-width": 2 }, demOptPat);
  }

  function renderTransicionLayer(floorRoot, transData, callbacks = {}) {
    const { SCALE, tx, ty } = window.CasaPlan.COORDS;
    if (!floorRoot || !transData) return;

    const svgEl = floorRoot.ownerSVGElement;
    if (svgEl) ensureTransicionDefs(svgEl);

    // Limpiar capas previas si existen
    const oldEx = floorRoot.querySelector("#layer-transition-existing");
    if (oldEx) oldEx.remove();
    const oldDiff = floorRoot.querySelector("#layer-transition-diff");
    if (oldDiff) oldDiff.remove();

    // 1. Capa fantasma de ambientes actuales (debajo de #layer-rooms)
    const gEx = el("g", { id: "layer-transition-existing", "pointer-events": "none" });
    for (const r of transData.existingRooms || []) {
      const rx = tx(r.x);
      const ry = ty(r.y);
      const rw = r.w * SCALE;
      const rh = r.h * SCALE;
      el("rect", {
        x: rx, y: ry, width: rw, height: rh,
        fill: "#f1f5f9", "fill-opacity": 0.88,
        stroke: "#64748b", "stroke-width": 1.4, "stroke-dasharray": "5 3",
      }, gEx);
      const t = el("text", {
        x: rx + rw / 2, y: ry + rh / 2 + 3,
        fill: "#334155", "font-size": 9.4, "font-weight": 700,
        "text-anchor": "middle",
        "paint-order": "stroke", stroke: "rgba(255,255,255,0.92)", "stroke-width": 3,
      }, gEx);
      t.textContent = r.name;
    }

    const roomsLayer = floorRoot.querySelector("#layer-rooms");
    if (roomsLayer) {
      floorRoot.insertBefore(gEx, roomsLayer);
    } else {
      floorRoot.appendChild(gEx);
    }

    // 2. Capa de diferencias: muros conservados, muros a demoler e instalaciones
    const gDiff = el("g", { id: "layer-transition-diff" });

    // Resalte sutil interactivo sobre muros existentes conservados
    for (const kw of transData.keepWalls || []) {
      const grp = el("g", { class: "symbol-item trans-keep-wall" }, gDiff);
      // Halo verde/gris discreto para facilitar hover/clic
      el("rect", {
        x: tx(kw.x) - 2, y: ty(kw.y) - 2,
        width: kw.w * SCALE + 4, height: kw.h * SCALE + 4,
        fill: "rgba(15,23,42,0.08)", stroke: "#334155",
        "stroke-width": 1.3, rx: 1,
      }, grp);
      wireInteractive(
        grp,
        {
          id: kw.id,
          category: "Muro · SE MANTIENE",
          badgeColor: "#334155",
          name: kw.name,
          dimensions: `${kw.lenM.toFixed(2)} m lineales · Sin demolición`,
          note: kw.note,
        },
        callbacks
      );
    }

    // Muros a demoler / recortar (rojo discontinuo; naranja si es ahorro opcional)
    for (const dw of transData.demolishWalls || []) {
      const isOpt = !!dw.optionalSave;
      const strokeCol = isOpt ? "#ea580c" : "#dc2626";
      const fillPat = isOpt ? "url(#demolish-opt-hatch)" : "url(#demolish-hatch)";
      const grp = el("g", { class: "symbol-item trans-demolish-wall" }, gDiff);

      // Área de clic ligeramente más ancha
      el("rect", {
        x: tx(dw.x) - 4, y: ty(dw.y) - 4,
        width: dw.w * SCALE + 8, height: dw.h * SCALE + 8,
        fill: "transparent",
      }, grp);

      el("rect", {
        x: tx(dw.x) - 1.5, y: ty(dw.y) - 1.5,
        width: dw.w * SCALE + 3, height: dw.h * SCALE + 3,
        fill: fillPat, stroke: strokeCol,
        "stroke-width": 2, "stroke-dasharray": "6 3", rx: 1,
      }, grp);

      // Pequeñas marcas "X" en el centro del segmento a demoler
      const cx = tx(dw.x + dw.w / 2);
      const cy = ty(dw.y + dw.h / 2);
      el("line", { x1: cx - 4.5, y1: cy - 4.5, x2: cx + 4.5, y2: cy + 4.5, stroke: strokeCol, "stroke-width": 1.6 }, grp);
      el("line", { x1: cx + 4.5, y1: cy - 4.5, x2: cx - 4.5, y2: cy + 4.5, stroke: strokeCol, "stroke-width": 1.6 }, grp);

      if (isOpt) {
        const badge = el("text", {
          x: cx - 10, y: cy + 3,
          fill: "#9a3412", "font-size": 7.4, "font-weight": 800, "text-anchor": "end",
          "paint-order": "stroke", stroke: "rgba(255,255,255,0.95)", "stroke-width": 2.6,
          "pointer-events": "none",
        }, grp);
        badge.textContent = "OPC.";
      }

      wireInteractive(
        grp,
        {
          id: dw.id,
          category: isOpt ? "Demolición · AHORRO OPCIONAL" : "Muro · DEMOLER / RECORTAR",
          badgeColor: strokeCol,
          name: dw.name,
          dimensions: `${dw.lenM.toFixed(2)} m lineales`,
          note: dw.reason,
        },
        callbacks
      );
    }

    // Marcadores de instalaciones existentes (CONSERVA verde vs REUBICAR ámbar)
    for (const sys of transData.existingSystems || []) {
      const isReloc = sys.status === "relocate";
      const bg = isReloc ? "#fef3c7" : "#dcfce7";
      const border = isReloc ? "#d97706" : "#15803d";
      const txtCol = isReloc ? "#92400e" : "#166534";
      const cx = tx(sys.x);
      const cy = ty(sys.y);
      const label = sys.short;
      const pillW = Math.max(34, label.length * 6.2 + 10);

      const grp = el("g", { class: "symbol-item trans-system-pin" }, gDiff);
      el("circle", { cx, cy, r: 4.5, fill: border, stroke: "#ffffff", "stroke-width": 1.4 }, grp);
      el("rect", {
        x: cx + 6, y: cy - 8, width: pillW, height: 15, rx: 4,
        fill: bg, stroke: border, "stroke-width": 1.3,
      }, grp);
      const t = el("text", {
        x: cx + 6 + pillW / 2, y: cy + 2.5,
        fill: txtCol, "font-size": 7.6, "font-weight": 800, "text-anchor": "middle",
        "pointer-events": "none",
      }, grp);
      t.textContent = label;

      wireInteractive(
        grp,
        {
          id: sys.id,
          category: isReloc ? "Instalación · REUBICAR" : "Instalación · SE CONSERVA",
          badgeColor: border,
          name: sys.name,
          dimensions: `Coordenada: X ${sys.x.toFixed(2)} m · Y ${sys.y.toFixed(2)} m`,
          note: sys.note,
        },
        callbacks
      );
    }

    const openingsLayer = floorRoot.querySelector("#layer-openings");
    if (openingsLayer && openingsLayer.nextSibling) {
      floorRoot.insertBefore(gDiff, openingsLayer.nextSibling);
    } else {
      floorRoot.appendChild(gDiff);
    }
  }

  function applyTransicionBlend(svgEl, mode, blendPct = 50) {
    if (!svgEl) return;
    const gEx = svgEl.querySelector("#layer-transition-existing");
    const gDiff = svgEl.querySelector("#layer-transition-diff");
    const proposedSoft = [
      svgEl.querySelector("#layer-rooms"),
      svgEl.querySelector("#layer-furniture"),
      svgEl.querySelector("#layer-stairs"),
    ].filter(Boolean);
    const proposedWalls = [
      svgEl.querySelector("#layer-walls"),
      svgEl.querySelector("#layer-openings"),
    ].filter(Boolean);

    if (mode === "proposed" || !gEx || !gDiff) {
      if (gEx) gEx.style.display = "none";
      if (gDiff) gDiff.style.display = "none";
      for (const l of [...proposedSoft, ...proposedWalls]) {
        l.style.opacity = "1";
      }
      return;
    }

    gEx.style.display = "";
    gDiff.style.display = "";
    gDiff.style.opacity = "1";

    if (mode === "existing") {
      gEx.style.opacity = "1";
      for (const l of proposedSoft) l.style.opacity = "0.08";
      for (const l of proposedWalls) l.style.opacity = "0.14";
      return;
    }

    // mode === "compare"
    const t = Math.max(0, Math.min(1, Number(blendPct) / 100));
    gEx.style.opacity = (1 - t * 0.85).toFixed(2);
    for (const l of proposedSoft) l.style.opacity = (0.12 + t * 0.88).toFixed(2);
    for (const l of proposedWalls) l.style.opacity = (0.18 + t * 0.82).toFixed(2);
  }

  window.CasaPlan = window.CasaPlan || {};
  window.CasaPlan.renderTransicionLayer = renderTransicionLayer;
  window.CasaPlan.applyTransicionBlend = applyTransicionBlend;
})();
