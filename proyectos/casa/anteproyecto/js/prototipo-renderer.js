/**
 * Renderizador SVG modular para el Prototipo Propuesto (3 plantas).
 * Expone window.CasaPlan.COORDS (compatible con pan-zoom.js, measure-tool.js y coord-picker.js)
 * y window.CasaPlan.renderPrototipoFloor.
 *
 * IMPORTANTE: nunca vacía svgEl.innerHTML al cambiar de planta; solo reemplaza #layer-floor-root
 * para preservar #layer-measure y #layer-pins usados por las herramientas interactivas.
 */
(function () {
  const SVG_NS = "http://www.w3.org/2000/svg";
  const SCALE = 58; // px por metro
  const PAD_X = 110;
  const PAD_Y = 116;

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

  function tx(xm) {
    return PAD_X + xm * SCALE;
  }

  function ty(ym) {
    return PAD_Y + ym * SCALE;
  }

  function toMeters(svgX, svgY) {
    return {
      x: (svgX - PAD_X) / SCALE,
      y: (svgY - PAD_Y) / SCALE,
    };
  }

  function wireInteractive(node, item, { onHoverItem, onSelectItem }) {
    node.classList.add("interactive-item");
    node.setAttribute("data-item-id", item.id);
    addTitle(node, item.title || item.name || item.label);
    node.addEventListener("mouseenter", () => onHoverItem && onHoverItem(item));
    node.addEventListener("mouseleave", () => onHoverItem && onHoverItem(null));
    node.addEventListener("click", (e) => {
      if (e.defaultPrevented) return;
      e.stopPropagation();
      if (onSelectItem) onSelectItem(item);
    });
  }

  function pointsAttr(pts) {
    return pts.map((p) => `${tx(p.x)},${ty(p.y)}`).join(" ");
  }

  function ensureShell(svgEl, lot) {
    const totalW = lot.widthM * SCALE + PAD_X * 2 + 24;
    const totalH = lot.heightM * SCALE + PAD_Y * 2 + 12;
    if (!svgEl.getAttribute("viewBox")) {
      svgEl.setAttribute("viewBox", `0 0 ${totalW} ${totalH}`);
    }

    if (svgEl.querySelector("#layer-floor-root")) {
      return svgEl.querySelector("#layer-floor-root");
    }

    // Defs compartidos
    const defs = el("defs", {}, svgEl);

    const shadow = el("filter", { id: "house-shadow", x: "-10%", y: "-10%", width: "125%", height: "125%" }, defs);
    el("feDropShadow", { dx: 0, dy: 2, stdDeviation: 3, "flood-color": "#0f172a", "flood-opacity": 0.11 }, shadow);

    const wallExisting = el("pattern", {
      id: "wall-existing-hatch", width: 6, height: 6,
      patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)",
    }, defs);
    el("rect", { width: 6, height: 6, fill: "#1e293b" }, wallExisting);
    el("line", { x1: 0, y1: 0, x2: 0, y2: 6, stroke: "#334155", "stroke-width": 1.6 }, wallExisting);

    const wallNew = el("pattern", {
      id: "wall-new-hatch", width: 6, height: 6,
      patternUnits: "userSpaceOnUse", patternTransform: "rotate(-45)",
    }, defs);
    el("rect", { width: 6, height: 6, fill: "#0f766e" }, wallNew);
    el("line", { x1: 0, y1: 0, x2: 0, y2: 6, stroke: "#14b8a6", "stroke-width": 1.3 }, wallNew);

    const retiroPat = el("pattern", {
      id: "retiro-hatch", width: 8, height: 8,
      patternUnits: "userSpaceOnUse", patternTransform: "rotate(-45)",
    }, defs);
    el("rect", { width: 8, height: 8, fill: "#eaf2e0" }, retiroPat);
    el("line", { x1: 0, y1: 0, x2: 0, y2: 8, stroke: "#d4e3c3", "stroke-width": 1.2 }, retiroPat);

    const cadastrePat = el("pattern", {
      id: "cadastre-shadow-hatch", width: 10, height: 10,
      patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)",
    }, defs);
    el("rect", { width: 10, height: 10, fill: "#7c3aed", "fill-opacity": 0.08 }, cadastrePat);
    el("line", { x1: 0, y1: 0, x2: 0, y2: 10, stroke: "#7c3aed", "stroke-opacity": 0.22, "stroke-width": 1.4 }, cadastrePat);

    const voidPat = el("pattern", {
      id: "void-hatch", width: 8, height: 8,
      patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)",
    }, defs);
    el("rect", { width: 8, height: 8, fill: "#f8fafc" }, voidPat);
    el("line", { x1: 0, y1: 0, x2: 0, y2: 8, stroke: "#cbd5e1", "stroke-width": 1.2 }, voidPat);

    const floorRoot = el("g", { id: "layer-floor-root" }, svgEl);
    el("g", { id: "layer-measure", "pointer-events": "none" }, svgEl);
    el("g", { id: "layer-pins", "pointer-events": "none" }, svgEl);
    return floorRoot;
  }

  function drawContextStrips(root, lot) {
    const g = el("g", { id: "layer-context" }, root);
    el("rect", {
      x: tx(-1.25), y: ty(-1.35),
      width: (lot.widthM + 1.45) * SCALE, height: 1.25 * SCALE,
      rx: 6, fill: "#f1f5f9", stroke: "#e2e8f0", "stroke-width": 1,
    }, g);
    el("rect", {
      x: tx(-1.25), y: ty(-0.10),
      width: 1.15 * SCALE, height: (lot.heightM + 0.35) * SCALE,
      rx: 6, fill: "#f1f5f9", stroke: "#e2e8f0", "stroke-width": 1,
    }, g);
  }

  function drawGrid(root, widthM, heightM) {
    const g = el("g", { id: "layer-grid" }, root);
    for (let x = 0.5; x < widthM; x += 1) {
      el("line", { x1: tx(x), y1: ty(0), x2: tx(x), y2: ty(heightM), stroke: "#eef2f6", "stroke-width": 0.75 }, g);
    }
    for (let y = 0.5; y < heightM; y += 1) {
      el("line", { x1: tx(0), y1: ty(y), x2: tx(widthM), y2: ty(y), stroke: "#eef2f6", "stroke-width": 0.75 }, g);
    }
    for (let x = 0; x <= Math.floor(widthM); x++) {
      el("line", { x1: tx(x), y1: ty(0), x2: tx(x), y2: ty(heightM), stroke: "#dde5ee", "stroke-width": 1 }, g);
    }
    for (let y = 0; y <= Math.floor(heightM); y++) {
      el("line", { x1: tx(0), y1: ty(y), x2: tx(widthM), y2: ty(y), stroke: "#dde5ee", "stroke-width": 1 }, g);
    }
    el("line", { x1: tx(widthM), y1: ty(0), x2: tx(widthM), y2: ty(heightM), stroke: "#dde5ee", "stroke-width": 1 }, g);
    el("line", { x1: tx(0), y1: ty(heightM), x2: tx(widthM), y2: ty(heightM), stroke: "#dde5ee", "stroke-width": 1 }, g);
  }

  function drawLot(root, lot) {
    const g = el("g", { id: "layer-lot" }, root);
    if (lot.nwCurveRadiusM && lot.points.length >= 5) {
      const rPx = lot.nwCurveRadiusM * SCALE;
      const [p0, p1, p2, p3, p4] = lot.points;
      const d = [
        `M ${tx(p0.x)} ${ty(p0.y)}`,
        `L ${tx(p1.x)} ${ty(p1.y)}`,
        `L ${tx(p2.x)} ${ty(p2.y)}`,
        `L ${tx(p3.x)} ${ty(p3.y)}`,
        `L ${tx(p4.x)} ${ty(p4.y)}`,
        `A ${rPx} ${rPx} 0 0 1 ${tx(p0.x)} ${ty(p0.y)}`,
        "Z",
      ].join(" ");
      el("path", {
        d, fill: "#edf5e3", stroke: "#334155",
        "stroke-width": 2.1, "stroke-dasharray": "9 4", "stroke-linejoin": "round",
      }, g);
    } else {
      el("polygon", {
        points: pointsAttr(lot.points),
        fill: "#edf5e3", stroke: "#334155",
        "stroke-width": 2.1, "stroke-dasharray": "9 4", "stroke-linejoin": "round",
      }, g);
    }

    for (const pl of lot.patioLabels || []) {
      const grp = el("g", {
        transform: pl.rotate ? `rotate(${pl.rotate} ${tx(pl.x)} ${ty(pl.y)})` : "",
        "pointer-events": "none",
      }, g);
      const t1 = el("text", {
        x: tx(pl.x), y: ty(pl.y), fill: "#3f6212",
        "font-size": 10.5, "font-weight": 650, "text-anchor": "middle",
      }, grp);
      t1.textContent = pl.text;
      if (pl.sub) {
        const t2 = el("text", {
          x: tx(pl.x), y: ty(pl.y) + 12, fill: "#65803c",
          "font-size": 8.8, "text-anchor": "middle",
        }, grp);
        t2.textContent = pl.sub;
      }
    }

    if (lot.chamferLabel) {
      const ch = el("text", {
        x: tx(lot.chamferLabel.x), y: ty(lot.chamferLabel.y),
        fill: "#475569", "font-size": 8.8, "font-style": "italic", "font-weight": 600,
        "text-anchor": "middle",
        transform: `rotate(-45 ${tx(lot.chamferLabel.x)} ${ty(lot.chamferLabel.y)})`,
      }, g);
      ch.textContent = lot.chamferLabel.text;
    }

    for (const l of lot.labels) {
      const t = el("text", {
        x: tx(l.x), y: ty(l.y),
        fill: l.kind === "street" ? "#334155" : "#475569",
        "font-size": 10.8, "font-weight": 700, "letter-spacing": "0.03em",
        "text-anchor": l.anchor,
        transform: l.rotate ? `rotate(${l.rotate} ${tx(l.x)} ${ty(l.y)})` : "",
      }, g);
      t.textContent = l.text;
    }
  }

  const REF_FLOOR_WATERMARK_OPACITY = 0.44;

  const REF_FLOOR_STYLES = {
    p1: {
      tag: "P1",
      caption: "Proyección 1.ª planta",
      stroke: "#0284c7",
      wallStroke: "#0369a1",
      wallFill: "#0ea5e9",
      wetFill: "#0284c7",
      labelFill: "#0369a1",
      footprintDash: "8 4",
      wallDash: "4 3",
      captionPos: { x: 3.55, y: 10.82 },
      labelOffsetY: 14,
    },
    p2: {
      tag: "P2",
      caption: "Proyección 2.ª planta",
      stroke: "#ea580c",
      wallStroke: "#c2410c",
      wallFill: "#f97316",
      wetFill: "#ea580c",
      labelFill: "#9a3412",
      footprintDash: "6 3 1.5 3",
      wallDash: "4 2.5 1.5 2.5",
      captionPos: { x: 2.95, y: 0.38 },
      labelOffsetY: -13,
    },
  };

  function getRefFloorStyle(refData) {
    const id = refData && refData.id;
    if (id && REF_FLOOR_STYLES[id]) return REF_FLOOR_STYLES[id];
    const upper = String(id || "REF").toUpperCase();
    return {
      tag: upper,
      caption: `Proyección ${refData && refData.shortLabel ? refData.shortLabel : upper}`,
      stroke: "#64748b",
      wallStroke: "#475569",
      wallFill: "#94a3b8",
      wetFill: "#64748b",
      labelFill: "#334155",
      footprintDash: "6 4",
      wallDash: "3 3",
      captionPos: { x: 3.5, y: 10.82 },
      labelOffsetY: 12,
    };
  }

  function drawRefFloorLayer(parent, refFloorData) {
    if (!refFloorData || !refFloorData.id) return;
    const style = getRefFloorStyle(refFloorData);
    const g = el(
      "g",
      {
        id: `layer-ref-${refFloorData.id}`,
        class: "layer-ref-floor",
        "data-ref-floor": refFloorData.id,
        "pointer-events": "none",
        opacity: REF_FLOOR_WATERMARK_OPACITY,
      },
      parent
    );

    // Zonas húmedas (baños) de la planta inferior
    for (const r of refFloorData.rooms || []) {
      if (!/bano/i.test(r.id || "")) continue;
      const wetAttrs = {
        fill: style.wetFill,
        "fill-opacity": 0.10,
        stroke: style.wallStroke,
        "stroke-width": 0.8,
        "stroke-dasharray": "3 3",
        "stroke-opacity": 0.45,
      };
      if (r.points) {
        el("polygon", { ...wetAttrs, points: pointsAttr(r.points) }, g);
      } else {
        el("rect", {
          ...wetAttrs,
          x: tx(r.x), y: ty(r.y), width: r.w * SCALE, height: r.h * SCALE,
        }, g);
      }
    }

    // Muros de la planta inferior
    for (const w of refFloorData.walls || []) {
      if (w.kind === "railing") {
        el("rect", {
          x: tx(w.x), y: ty(w.y), width: w.w * SCALE, height: w.h * SCALE,
          fill: style.wallFill, "fill-opacity": 0.06,
          stroke: style.wallStroke, "stroke-width": 0.75,
          "stroke-dasharray": "3 3", "stroke-opacity": 0.40,
        }, g);
      } else {
        el("rect", {
          x: tx(w.x), y: ty(w.y), width: w.w * SCALE, height: w.h * SCALE,
          fill: style.wallFill, "fill-opacity": 0.12,
          stroke: style.wallStroke, "stroke-width": 0.9,
          "stroke-dasharray": style.wallDash, "stroke-opacity": 0.65,
        }, g);
      }
    }

    // Contorno exterior nítido con sub-trazo blanco para legibilidad
    if (refFloorData.houseFootprint && refFloorData.houseFootprint.length) {
      const pts = pointsAttr(refFloorData.houseFootprint);
      el("polygon", {
        points: pts,
        fill: "none",
        stroke: "rgba(255,255,255,0.55)",
        "stroke-width": 2.8,
        "stroke-linejoin": "round",
      }, g);
      el("polygon", {
        points: pts,
        fill: "none",
        stroke: style.stroke,
        "stroke-width": 1.9,
        "stroke-dasharray": style.footprintDash,
        "stroke-linejoin": "round",
        opacity: 0.95,
      }, g);
    }

    // Etiquetas discretas de ambientes de la planta inferior
    for (const r of refFloorData.rooms || []) {
      const showRoom =
        (!r.exterior || /cochera|balcon/i.test(r.id || "")) &&
        (!r.compact || /bano/i.test(r.id || ""));
      if (!showRoom) continue;
      const cx = r.labelPos ? tx(r.labelPos.x) : tx(r.x + r.w / 2);
      const cy =
        (r.labelPos
          ? ty(r.labelPos.y)
          : ty(r.y + r.h / 2) + (r.labelOffsetY ? r.labelOffsetY * SCALE : 0)) +
        style.labelOffsetY;
      const t = el("text", {
        x: cx, y: cy,
        fill: style.labelFill,
        "font-size": 7.2, "font-weight": 650, "font-style": "italic",
        "text-anchor": "middle", opacity: 0.78,
        "paint-order": "stroke", stroke: "rgba(255,255,255,0.75)",
        "stroke-width": 2.0, "stroke-linejoin": "round",
      }, g);
      t.textContent = `${style.tag} · ${r.name}`;
    }

    // Rótulo principal de la proyección
    const lbl = el("text", {
      x: tx(style.captionPos.x), y: ty(style.captionPos.y),
      fill: style.stroke, "font-size": 8.2, "font-weight": 700,
      "text-anchor": "middle", opacity: 0.90,
      "paint-order": "stroke", stroke: "rgba(255,255,255,0.75)",
      "stroke-width": 2.2, "stroke-linejoin": "round",
    }, g);
    lbl.textContent = style.caption;
  }

  function drawRefFloors(root, refFloors) {
    const g = el("g", { id: "layer-ref-floors", "pointer-events": "none" }, root);
    for (const rf of refFloors || []) {
      if (rf) drawRefFloorLayer(g, rf);
    }
  }

  function getRoomLabelAnchor(r) {
    return {
      cx: r.labelPos ? tx(r.labelPos.x) : tx(r.x + r.w / 2),
      cy: r.labelPos
        ? ty(r.labelPos.y)
        : ty(r.y + r.h / 2) + (r.labelOffsetY ? r.labelOffsetY * SCALE : 0),
    };
  }

  function drawRooms(root, data, callbacks) {
    const g = el("g", { id: "layer-rooms" }, root);

    if (data.houseFootprint && data.houseFootprint.length) {
      el("polygon", {
        points: pointsAttr(data.houseFootprint),
        fill: "#ffffff", filter: "url(#house-shadow)", "pointer-events": "none",
      }, g);
    }

    for (const r of data.rooms || []) {
      const areaVal = r.areaOverride != null ? r.areaOverride : r.w * r.h;
      const area = areaVal.toFixed(2);
      const fillAttr = r.exterior ? (r.zone === "exterior" ? r.fill : "url(#retiro-hatch)") : r.fill;
      const commonAttrs = {
        fill: fillAttr,
        stroke: r.exterior ? "#b8cca2" : "#cbd5e1",
        "stroke-width": 1,
        "stroke-dasharray": r.exterior ? "4 3" : "",
        class: "room-shape",
      };

      const shape = r.points
        ? el("polygon", { ...commonAttrs, points: pointsAttr(r.points) }, g)
        : el("rect", {
            ...commonAttrs,
            x: tx(r.x), y: ty(r.y), width: r.w * SCALE, height: r.h * SCALE,
          }, g);

      wireInteractive(
        shape,
        {
          id: r.id,
          category: r.exterior ? "Área exterior / cochera" : "Ambiente interior",
          badgeColor: r.exterior ? "#4d7c0f" : "#1d4ed8",
          name: r.name,
          dimensions: r.points ? `Área irregular (${area} m²)` : `${r.w.toFixed(2)} m (E–O) × ${r.h.toFixed(2)} m (N–S)`,
          areaM2: area,
          exterior: !!r.exterior,
          note: r.note,
        },
        callbacks
      );

      const { cx, cy } = getRoomLabelAnchor(r);

      const halo = { "paint-order": "stroke", stroke: "rgba(255,255,255,0.78)", "stroke-width": 2.6, "stroke-linejoin": "round" };

      if (r.compact) {
        const t = el("text", { x: cx, y: cy - 3, fill: "#0f172a", "font-size": 8.6, "font-weight": 700, "text-anchor": "middle", "pointer-events": "none", ...halo }, g);
        t.textContent = r.name;
        const s = el("text", { x: cx, y: cy + 8, fill: "#475569", "font-size": 7.8, "font-weight": 600, "text-anchor": "middle", "pointer-events": "none", ...halo }, g);
        s.textContent = `${area} m²`;
      } else {
        const t = el("text", { x: cx, y: cy - 4, fill: "#0f172a", "font-size": 10.2, "font-weight": 750, "text-anchor": "middle", "pointer-events": "none", ...halo }, g);
        t.textContent = r.name;
        const sub = el("text", { x: cx, y: cy + 8, fill: "#475569", "font-size": 8.5, "font-weight": 600, "text-anchor": "middle", "pointer-events": "none", ...halo }, g);
        sub.textContent = r.areaLabel ? `${area} m² · ${r.areaLabel}` : `${area} m²`;
      }
    }

    // Zonas sugeridas futuras (ej. futuro ½ baño en 3.ª planta)
    for (const fz of data.futureZones || []) {
      const grp = el("g", {}, g);
      el("rect", {
        x: tx(fz.x), y: ty(fz.y), width: fz.w * SCALE, height: fz.h * SCALE,
        rx: 4, fill: "rgba(14,165,233,0.06)", stroke: "#0284c7",
        "stroke-width": 1.4, "stroke-dasharray": "5 4",
      }, grp);
      const t1 = el("text", {
        x: tx(fz.x + fz.w / 2), y: ty(fz.y + fz.h / 2) - 2,
        fill: "#0369a1", "font-size": 9.2, "font-weight": 700, "text-anchor": "middle", "pointer-events": "none",
      }, grp);
      t1.textContent = fz.title;
      const t2 = el("text", {
        x: tx(fz.x + fz.w / 2), y: ty(fz.y + fz.h / 2) + 10,
        fill: "#0284c7", "font-size": 8, "font-weight": 600, "text-anchor": "middle", "pointer-events": "none",
      }, grp);
      t2.textContent = fz.sub;
      wireInteractive(
        grp,
        {
          id: fz.id,
          category: "Previsión futura",
          badgeColor: "#0284c7",
          name: fz.title,
          dimensions: `${fz.w.toFixed(2)} m × ${fz.h.toFixed(2)} m`,
          note: fz.note,
        },
        callbacks
      );
    }
  }

  function drawStairs(root, stairs, callbacks) {
    const g = el("g", { id: "layer-stairs" }, root);
    if (!stairs) return;
    const grp = el("g", { class: "symbol-item" }, g);

    // En 3.ª planta, marcar claramente el hueco del entrepiso (poligonal en C o rectangular)
    if (stairs.voidPolygon && stairs.voidPolygon.length >= 3) {
      el("polygon", {
        points: pointsAttr(stairs.voidPolygon),
        fill: "url(#void-hatch)", stroke: "#64748b", "stroke-width": 1.2,
      }, grp);
    } else if (stairs.voidBox) {
      const vb = stairs.voidBox;
      el("rect", {
        x: tx(vb.x), y: ty(vb.y), width: vb.w * SCALE, height: vb.h * SCALE,
        fill: "url(#void-hatch)", stroke: "#64748b", "stroke-width": 1.2,
      }, grp);
    }

    // Descanso(s)
    const landings = Array.isArray(stairs.landings)
      ? stairs.landings
      : stairs.landing
      ? [stairs.landing]
      : [];
    for (const l of landings) {
      el("rect", {
        x: tx(l.x), y: ty(l.y), width: l.w * SCALE, height: l.h * SCALE,
        fill: l.winder ? "#eef2f6" : "#e2e8f0", stroke: "#475569", "stroke-width": 1.2,
      }, grp);
      if (l.winder) {
        const tan30 = Math.tan(Math.PI / 6);
        const wLines = [];
        if (l.winder.pivot === "sw") {
          const px = l.x;
          const py = l.y + l.h;
          if (l.winder.steps === 3) {
            wLines.push([px, py, l.x + l.h * tan30, l.y]);
            wLines.push([px, py, l.x + l.w, l.y + l.h - l.w * tan30]);
          } else if (l.winder.steps === 2) {
            wLines.push([px, py, l.x + l.w, l.y]);
          }
        } else if (l.winder.pivot === "nw") {
          const px = l.x;
          const py = l.y;
          if (l.winder.steps === 3) {
            wLines.push([px, py, l.x + l.w, l.y + l.w * tan30]);
            wLines.push([px, py, l.x + l.h * tan30, l.y + l.h]);
          } else if (l.winder.steps === 2) {
            wLines.push([px, py, l.x + l.w, l.y + l.h]);
          }
        }
        for (const [x1, y1, x2, y2] of wLines) {
          el("line", {
            x1: tx(x1), y1: ty(y1), x2: tx(x2), y2: ty(y2),
            stroke: "#64748b", "stroke-width": 0.9,
          }, grp);
        }
      }
      if (l.elevationLabel) {
        const lx = l.labelPos ? tx(l.labelPos.x) : tx(l.x + l.w - 0.06);
        const ly = l.labelPos ? ty(l.labelPos.y) : ty(l.y + (l.labelAtBottom ? l.h - 0.08 : 0.19));
        const elbl = el("text", {
          x: lx, y: ly,
          fill: "#334155", "font-size": 7.4, "font-weight": 750,
          "text-anchor": l.labelPos ? "middle" : "end",
          "paint-order": "stroke", stroke: "rgba(255,255,255,0.9)", "stroke-width": 2.4,
          "pointer-events": "none",
        }, grp);
        elbl.textContent = l.elevationLabel;
      }
    }

    // Tramos con peldaños
    for (const run of stairs.runs || []) {
      el("rect", {
        x: tx(run.x), y: ty(run.y), width: run.w * SCALE, height: run.h * SCALE,
        fill: stairs.mode === "arrival" ? "#f1f5f9" : "#f8fafc",
        stroke: "#475569", "stroke-width": 1.2,
      }, grp);
      if (run.dir === "east" || run.dir === "west") {
        const stepW = (run.w * SCALE) / run.steps;
        for (let i = 1; i < run.steps; i++) {
          const sx = tx(run.x) + i * stepW;
          el("line", { x1: sx, y1: ty(run.y), x2: sx, y2: ty(run.y + run.h), stroke: "#64748b", "stroke-width": 0.9 }, grp);
        }
      } else {
        const stepH = (run.h * SCALE) / run.steps;
        for (let i = 1; i < run.steps; i++) {
          const sy = ty(run.y) + i * stepH;
          el("line", { x1: tx(run.x), y1: sy, x2: tx(run.x + run.w), y2: sy, stroke: "#64748b", "stroke-width": 0.9 }, grp);
        }
      }
    }

    // Barandas de seguridad
    for (const rl of stairs.railingLines || []) {
      el("line", {
        x1: tx(rl.x1), y1: ty(rl.y1), x2: tx(rl.x2), y2: ty(rl.y2),
        stroke: "#0f172a", "stroke-width": 3, "stroke-linecap": "round",
      }, grp);
      el("line", {
        x1: tx(rl.x1), y1: ty(rl.y1), x2: tx(rl.x2), y2: ty(rl.y2),
        stroke: "#f8fafc", "stroke-width": 1.2, "stroke-dasharray": "4 4",
      }, grp);
    }

    // Línea de recorrido y flecha orientada dinámicamente
    if (stairs.arrowPoints && stairs.arrowPoints.length >= 2) {
      const pts = stairs.arrowPoints.map((p) => `${tx(p[0])},${ty(p[1])}`).join(" ");
      el("polyline", {
        points: pts, fill: "none",
        stroke: "#1d4ed8", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round",
      }, grp);
      const prev = stairs.arrowPoints[stairs.arrowPoints.length - 2];
      const last = stairs.arrowPoints[stairs.arrowPoints.length - 1];
      const lx = tx(last[0]);
      const ly = ty(last[1]);
      const dx = lx - tx(prev[0]);
      const dy = ly - ty(prev[1]);
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;
      const px = -uy;
      const py = ux;
      el("polygon", {
        points: `${lx + ux * 4},${ly + uy * 4} ${lx - ux * 5 + px * 4.5},${ly - uy * 5 + py * 4.5} ${lx - ux * 5 - px * 4.5},${ly - uy * 5 - py * 4.5}`,
        fill: "#1d4ed8",
      }, grp);
    }

    if (stairs.label) {
      const lbl = el("text", {
        x: tx(stairs.label.x), y: ty(stairs.label.y),
        fill: "#1e3a8a", "font-size": 8.4, "font-weight": 800,
        "text-anchor": "middle",
        "paint-order": "stroke", stroke: "rgba(255,255,255,0.92)", "stroke-width": 3,
      }, grp);
      lbl.textContent = stairs.label.text;
    }

    let stairDims = "Escalera en L · Eje común (x 5.12→7.94 · y 6.26→9.35)";
    if (stairs.specs) {
      const s = stairs.specs;
      stairDims = `Ancho ${s.anchoLibreM.toFixed(2)} m · ${s.contrahuellas}C × ${s.contrahuellaCm} cm · H ${s.huellaCm} cm · Blondel ${s.blondelCm} cm · Caja 2.82×3.09 m`;
    } else if (stairs.runs && stairs.runs.length >= 2 && landings.length >= 1) {
      const r1 = stairs.runs[0];
      const r2 = stairs.runs[1];
      const ld = landings[0];
      const totalW = (r1.w + ld.w).toFixed(2);
      const totalH = (ld.h + r2.h).toFixed(2);
      stairDims = `Ancho ${r1.h.toFixed(2)} m · Tramo 1: ${r1.w.toFixed(2)} m (${r1.steps}p) · Descanso: ${ld.w.toFixed(2)}×${ld.h.toFixed(2)} m · Tramo 2: ${r2.h.toFixed(2)} m (${r2.steps}p) · Total: ${totalW}×${totalH} m`;
    }

    wireInteractive(
      grp,
      {
        id: stairs.id,
        category: "Circulación vertical",
        badgeColor: "#1d4ed8",
        name: stairs.name,
        dimensions: stairDims,
        note: stairs.note,
      },
      callbacks
    );
  }

  function drawFurniture(root, furniture, callbacks) {
    const g = el("g", { id: "layer-furniture" }, root);
    for (const f of furniture || []) {
      const grp = el("g", { class: f.id ? "symbol-item" : "" }, g);
      const x = tx(f.x);
      const y = ty(f.y);
      const w = (f.w || 0) * SCALE;
      const h = (f.h || 0) * SCALE;

      if (f.type === "car") {
        // Silueta esquemática de vehículo
        el("rect", { x, y, width: w, height: h, rx: 14, fill: "rgba(180,83,9,0.20)", stroke: "#9a3412", "stroke-width": 2 }, grp);
        el("rect", { x: x + w * 0.14, y: y + h * 0.22, width: w * 0.72, height: h * 0.56, rx: 9, fill: "rgba(15,23,42,0.18)", stroke: "#7c2d12", "stroke-width": 1.2 }, grp);
        // Parabrisas delantero y trasero
        el("rect", { x: x + w * 0.18, y: y + h * 0.26, width: w * 0.64, height: h * 0.14, rx: 3, fill: "#334155", opacity: 0.55 }, grp);
        el("rect", { x: x + w * 0.20, y: y + h * 0.64, width: w * 0.60, height: h * 0.10, rx: 3, fill: "#334155", opacity: 0.45 }, grp);
        // Espejos
        el("rect", { x: x - 5, y: y + h * 0.26, width: 5, height: 10, rx: 2, fill: "#9a3412" }, grp);
        el("rect", { x: x + w, y: y + h * 0.26, width: 5, height: 10, rx: 2, fill: "#9a3412" }, grp);
        const t = el("text", { x: x + w / 2, y: y + h / 2 + 2, fill: "#7c2d12", "font-size": 8.6, "font-weight": 800, "text-anchor": "middle" }, grp);
        t.textContent = "AUTO";
      } else if (f.type === "bed") {
        el("rect", { x, y, width: w, height: h, rx: 3, fill: "#e2e8f0", stroke: "#64748b", "stroke-width": 1.2 }, grp);
        // Cobija y almohadas según orientación
        if (f.orient === "n" || f.orient === "s") {
          const pY = f.orient === "n" ? y + 4 : y + h - 18;
          el("rect", { x: x + 6, y: pY, width: w / 2 - 9, height: 13, rx: 2, fill: "#ffffff", stroke: "#94a3b8", "stroke-width": 0.9 }, grp);
          if (f.size !== "single") {
            el("rect", { x: x + w / 2 + 3, y: pY, width: w / 2 - 9, height: 13, rx: 2, fill: "#ffffff", stroke: "#94a3b8", "stroke-width": 0.9 }, grp);
          }
          const bY = f.orient === "n" ? y + h * 0.30 : y + 4;
          el("rect", { x: x + 3, y: bY, width: w - 6, height: h * 0.66, rx: 2, fill: "#bfdbfe", opacity: 0.7 }, grp);
        } else {
          const pX = f.orient === "w" ? x + 4 : x + w - 18;
          el("rect", { x: pX, y: y + 6, width: 13, height: h / 2 - 9, rx: 2, fill: "#ffffff", stroke: "#94a3b8", "stroke-width": 0.9 }, grp);
          if (f.size !== "single") {
            el("rect", { x: pX, y: y + h / 2 + 3, width: 13, height: h / 2 - 9, rx: 2, fill: "#ffffff", stroke: "#94a3b8", "stroke-width": 0.9 }, grp);
          }
          const bX = f.orient === "w" ? x + w * 0.30 : x + 4;
          el("rect", { x: bX, y: y + 3, width: w * 0.66, height: h - 6, rx: 2, fill: "#bfdbfe", opacity: 0.7 }, grp);
        }
      } else if (f.type === "sofa-l") {
        const d = f.orient === "se"
          ? `M ${x} ${y + h - 24} L ${x + w - 26} ${y + h - 24} L ${x + w - 26} ${y} L ${x + w} ${y} L ${x + w} ${y + h} L ${x} ${y + h} Z`
          : `M ${x} ${y} L ${x + w} ${y} L ${x + w} ${y + h} L ${x + w - 28} ${y + h} L ${x + w - 28} ${y + 28} L ${x} ${y + 28} Z`;
        el("path", { d, fill: "#e2e8f0", stroke: "#64748b", "stroke-width": 1.3, "stroke-linejoin": "round" }, grp);
      } else if (f.type === "armchair") {
        el("rect", { x, y, width: w, height: h, rx: 6, fill: "#cbd5e1", stroke: "#475569", "stroke-width": 1.2 }, grp);
        el("rect", { x: x + 6, y: y + 6, width: w - 12, height: h - 12, rx: 4, fill: "#f1f5f9", stroke: "#94a3b8", "stroke-width": 0.9 }, grp);
      } else if (f.type === "table-round") {
        el("circle", { cx: x, cy: y, r: f.r * SCALE, fill: "#f1f5f9", stroke: "#64748b", "stroke-width": 1.2 }, grp);
      } else if (f.type === "tv-console") {
        el("rect", { x, y, width: w, height: h, rx: 2, fill: "#fef3c7", stroke: "#92400e", "stroke-width": 1 }, grp);
      } else if (f.type === "dining") {
        el("rect", { x, y, width: w, height: h, rx: 4, fill: "#d6b38b", stroke: "#78350f", "stroke-width": 1.2 }, grp);
        for (let i = 0; i < 2; i++) {
          const cx = x + w * (0.28 + i * 0.44) - 9;
          el("rect", { x: cx, y: y - 10, width: 18, height: 8, rx: 2, fill: "#a16207", opacity: 0.75 }, grp);
          el("rect", { x: cx, y: y + h + 2, width: 18, height: 8, rx: 2, fill: "#a16207", opacity: 0.75 }, grp);
        }
      } else if (f.type === "kitchen-counter-l") {
        const tPx = 0.56 * SCALE;
        const d = `M ${x} ${y} L ${x + tPx} ${y} L ${x + tPx} ${y + h - tPx} L ${x + w} ${y + h - tPx} L ${x + w} ${y + h} L ${x} ${y + h} Z`;
        el("path", { d, fill: "#f3ead8", stroke: "#78716c", "stroke-width": 1.2 }, grp);
        // Cocina (4 quemadores)
        el("rect", { x: x + 4, y: y + 8, width: tPx - 8, height: 24, rx: 2, fill: "#475569", opacity: 0.75 }, grp);
        // Fregadero
        el("rect", { x: x + w * 0.46, y: y + h - tPx + 6, width: 26, height: tPx - 12, rx: 2, fill: "#bae6fd", stroke: "#0284c7", "stroke-width": 1 }, grp);
      } else if (f.type === "fridge") {
        el("rect", { x, y, width: w, height: h, rx: 3, fill: "#334155", stroke: "#0f172a", "stroke-width": 1.2 }, grp);
        const t = el("text", { x: x + w / 2, y: y + h / 2 + 3, fill: "#f8fafc", "font-size": 7.5, "font-weight": 700, "text-anchor": "middle" }, grp);
        t.textContent = "REF";
      } else if (f.type === "bar-stools") {
        for (let i = 0; i < (f.count || 2); i++) {
          el("circle", { cx: x + i * 24 + 12, cy: y + 8, r: 8, fill: "#ffffff", stroke: "#475569", "stroke-width": 1.2 }, grp);
        }
      } else if (f.type === "breakfast-bar") {
        const r = h / 2;
        if (f.roundSide === "w" || !f.roundSide) {
          const d = `M ${x + r} ${y} L ${x + w} ${y} L ${x + w} ${y + h} L ${x + r} ${y + h} A ${r} ${r} 0 0 1 ${x + r} ${y} Z`;
          el("path", { d, fill: "#1e293b", stroke: "#0f172a", "stroke-width": 1.2, "stroke-linejoin": "round" }, grp);
        } else {
          el("rect", { x, y, width: w, height: h, rx: 4, fill: "#1e293b", stroke: "#0f172a", "stroke-width": 1.2 }, grp);
        }
        el("circle", { cx: x + r, cy: y + h / 2, r: 2.6, fill: "#cbd5e1", stroke: "#64748b", "stroke-width": 0.9 }, grp);
        const count = f.stools || 2;
        const isNorth = f.stoolSide !== "s";
        const sy = isNorth ? y - 9.5 : y + h + 9.5;
        for (let i = 0; i < count; i++) {
          const sx = count === 2 ? x + w * (i === 0 ? 0.28 : 0.72) : x + (w / (count + 1)) * (i + 1);
          el("circle", { cx: sx, cy: sy, r: 7.5, fill: "#e2e8f0", stroke: "#94a3b8", "stroke-width": 0.8 }, grp);
          el("circle", { cx: sx, cy: sy, r: 6, fill: "#ffffff", stroke: "#475569", "stroke-width": 1.1 }, grp);
          const backY = isNorth ? sy - 5.2 : sy + 5.2;
          const sweep = isNorth ? 1 : 0;
          el("path", {
            d: `M ${sx - 4.5} ${backY} A 5.2 5.2 0 0 ${sweep} ${sx + 4.5} ${backY}`,
            fill: "none", stroke: "#475569", "stroke-width": 1.4, "stroke-linecap": "round",
          }, grp);
        }
      } else if (f.type === "toilet") {
        el("rect", { x: x + 2, y: f.orient === "s" ? y : y + h * 0.65, width: w - 4, height: h * 0.32, rx: 2, fill: "#ffffff", stroke: "#0284c7", "stroke-width": 1.1 }, grp);
        el("ellipse", { cx: x + w / 2, cy: f.orient === "s" ? y + h * 0.65 : y + h * 0.34, rx: w * 0.40, ry: h * 0.30, fill: "#f0f9ff", stroke: "#0284c7", "stroke-width": 1.1 }, grp);
      } else if (f.type === "basin") {
        el("rect", { x, y, width: w, height: h, rx: 3, fill: "#e0f2fe", stroke: "#0284c7", "stroke-width": 1.1 }, grp);
        el("ellipse", { cx: x + w / 2, cy: y + h / 2, rx: w * 0.34, ry: h * 0.32, fill: "#ffffff", stroke: "#38bdf8", "stroke-width": 0.9 }, grp);
      } else if (f.type === "shower") {
        el("rect", { x, y, width: w, height: h, rx: 2, fill: "#e0f2fe", stroke: "#0284c7", "stroke-width": 1.2 }, grp);
        el("line", { x1: x, y1: y, x2: x + w, y2: y + h, stroke: "#7dd3fc", "stroke-width": 1 }, grp);
        el("line", { x1: x + w, y1: y, x2: x, y2: y + h, stroke: "#7dd3fc", "stroke-width": 1 }, grp);
        el("circle", { cx: x + w / 2, cy: y + h / 2, r: 3, fill: "#0284c7" }, grp);
      } else if (f.type === "tub") {
        el("rect", { x, y, width: w, height: h, rx: 6, fill: "#e0f2fe", stroke: "#0284c7", "stroke-width": 1.3 }, grp);
        el("rect", { x: x + 5, y: y + 6, width: w - 10, height: h - 12, rx: 10, fill: "#ffffff", stroke: "#38bdf8", "stroke-width": 1 }, grp);
      } else if (f.type === "closet") {
        el("rect", { x, y, width: w, height: h, rx: 2, fill: "#f1f5f9", stroke: "#64748b", "stroke-width": 1.1 }, grp);
        el("line", { x1: x + w / 2, y1: y, x2: x + w / 2, y2: y + h, stroke: "#94a3b8", "stroke-width": 1, "stroke-dasharray": "4 3" }, grp);
      } else if (f.type === "desk") {
        el("rect", { x, y, width: w, height: h, rx: 2, fill: "#fef3c7", stroke: "#92400e", "stroke-width": 1.1 }, grp);
      } else if (f.type === "laundry") {
        el("rect", { x, y, width: w, height: h, rx: 3, fill: "#e0f2fe", stroke: "#0284c7", "stroke-width": 1.4 }, grp);
        el("rect", { x: x + 5, y: y + 5, width: w * 0.45, height: h - 10, rx: 2, fill: "#ffffff", stroke: "#0284c7", "stroke-width": 1 }, grp);
      } else if (f.type === "washer") {
        el("rect", { x, y, width: w, height: h, rx: 4, fill: "#ffffff", stroke: "#475569", "stroke-width": 1.3 }, grp);
        el("circle", { cx: x + w / 2, cy: y + h / 2, r: Math.min(w, h) * 0.28, fill: "#e0f2fe", stroke: "#0284c7", "stroke-width": 1 }, grp);
      } else if (f.type === "gym-bench") {
        el("rect", { x, y: y + h * 0.30, width: w * 0.72, height: h * 0.40, rx: 4, fill: "#be123c", stroke: "#881337", "stroke-width": 1.2 }, grp);
        // Barra y discos
        const bx = x + w * 0.76;
        el("line", { x1: bx, y1: y - 4, x2: bx, y2: y + h + 4, stroke: "#1e293b", "stroke-width": 2.4 }, grp);
        el("rect", { x: bx - 4, y: y - 2, width: 8, height: 10, rx: 1, fill: "#0f172a" }, grp);
        el("rect", { x: bx - 4, y: y + h - 8, width: 8, height: 10, rx: 1, fill: "#0f172a" }, grp);
      } else if (f.type === "kitchenette") {
        el("rect", { x, y, width: w, height: h, rx: 2, fill: "#f3ead8", stroke: "#78716c", "stroke-width": 1.2 }, grp);
        el("rect", { x: x + 8, y: y + 6, width: 28, height: h - 12, rx: 2, fill: "#475569", opacity: 0.78 }, grp);
        el("rect", { x: x + w - 42, y: y + 6, width: 32, height: h - 12, rx: 2, fill: "#bae6fd", stroke: "#0284c7", "stroke-width": 1 }, grp);
      } else if (f.type === "bar-island") {
        el("rect", { x, y, width: w, height: h, rx: 4, fill: "#ffffff", stroke: "#78716c", "stroke-width": 1.3 }, grp);
      }

      if (f.id) {
        wireInteractive(
          grp,
          {
            id: f.id,
            category: "Equipamiento",
            badgeColor: "#b45309",
            name: f.label,
            dimensions: f.w ? `${f.w.toFixed(2)} m × ${f.h.toFixed(2)} m` : "",
            note: f.note || "",
          },
          callbacks
        );
      } else if (f.label) {
        addTitle(grp, f.label);
      }
    }
  }

  function drawWalls(root, walls) {
    const g = el("g", { id: "layer-walls" }, root);
    for (const w of walls || []) {
      const fill =
        w.kind === "existing"
          ? "url(#wall-existing-hatch)"
          : w.kind === "railing"
          ? "#64748b"
          : "url(#wall-new-hatch)";
      el("rect", {
        x: tx(w.x), y: ty(w.y),
        width: w.w * SCALE, height: w.h * SCALE,
        fill,
        stroke: w.kind === "railing" ? "#334155" : w.kind === "existing" ? "#0f172a" : "#0f766e",
        "stroke-width": 0.8,
      }, g);
    }
  }

  function drawOpenings(root, openings, callbacks) {
    const g = el("g", { id: "layer-openings" }, root);
    for (const o of openings || []) {
      if (o.type === "window") {
        const len = o.width * SCALE;
        if (o.orient === "h") {
          el("rect", { x: tx(o.x), y: ty(o.y) - 0.5, width: len, height: 6.5, fill: "#e0f2fe", stroke: "#0284c7", "stroke-width": 1.1 }, g);
          el("line", { x1: tx(o.x), y1: ty(o.y) + 2.75, x2: tx(o.x) + len, y2: ty(o.y) + 2.75, stroke: "#0284c7", "stroke-width": 1 }, g);
        } else {
          el("rect", { x: tx(o.x) - 0.5, y: ty(o.y), width: 6.5, height: len, fill: "#e0f2fe", stroke: "#0284c7", "stroke-width": 1.1 }, g);
          el("line", { x1: tx(o.x) + 2.75, y1: ty(o.y), x2: tx(o.x) + 2.75, y2: ty(o.y) + len, stroke: "#0284c7", "stroke-width": 1 }, g);
        }
      } else if (o.type === "door") {
        const r = o.width * SCALE;
        const x = tx(o.x);
        const y = ty(o.y);
        // Hoja y arco de abatimiento simplificado
        let leafX2 = x, leafY2 = y, arcEndX = x, arcEndY = y, sweep = 1;
        if (o.orient === "h") {
          const dirY = o.swing && o.swing.includes("s") ? 1 : -1;
          leafX2 = x;
          leafY2 = y + dirY * r;
          arcEndX = x + r;
          arcEndY = y;
          sweep = dirY > 0 ? 0 : 1;
        } else {
          const dirX = o.swing && o.swing.includes("e") ? 1 : -1;
          leafX2 = x + dirX * r;
          leafY2 = y;
          arcEndX = x;
          arcEndY = y + r;
          sweep = dirX > 0 ? 1 : 0;
        }
        el("line", { x1: x, y1: y, x2: leafX2, y2: leafY2, stroke: "#92400e", "stroke-width": 2.1, "stroke-linecap": "round" }, g);
        el("path", {
          d: `M ${leafX2} ${leafY2} A ${r} ${r} 0 0 ${sweep} ${arcEndX} ${arcEndY}`,
          fill: "none", stroke: "#b45309", "stroke-width": 1, "stroke-dasharray": "3 3",
        }, g);
      } else if (o.type === "railing-diag") {
        el("line", {
          x1: tx(o.x1), y1: ty(o.y1), x2: tx(o.x2), y2: ty(o.y2),
          stroke: "#334155", "stroke-width": 3, "stroke-linecap": "round",
        }, g);
      } else if (o.type === "l-gate") {
        const grp = el("g", { class: "symbol-item" }, g);
        const gatePts = [o.p0, o.p1, o.p2, o.p3].filter(Boolean);
        el("polyline", {
          points: gatePts.map((p) => `${tx(p.x)},${ty(p.y)}`).join(" "),
          fill: "none", stroke: "#b45309", "stroke-width": 4.2, "stroke-linejoin": "round",
        }, grp);
        // Representación apertura exterior
        if (o.swingOuter && o.swingOuter.length === 2) {
          el("line", {
            x1: tx(o.p1.x), y1: ty(o.p1.y), x2: tx(o.swingOuter[0].x), y2: ty(o.swingOuter[0].y),
            stroke: "#d97706", "stroke-width": 1.6, "stroke-dasharray": "4 3",
          }, grp);
          el("line", {
            x1: tx(o.p2.x), y1: ty(o.p2.y), x2: tx(o.swingOuter[1].x), y2: ty(o.swingOuter[1].y),
            stroke: "#d97706", "stroke-width": 1.6, "stroke-dasharray": "4 3",
          }, grp);
        }
        wireInteractive(
          grp,
          {
            id: o.id,
            category: "Acceso vehicular",
            badgeColor: "#d97706",
            name: o.label,
            dimensions: "Portón en L (chaflán NO + tramo Oeste)",
            note: o.note,
          },
          callbacks
        );
      }
    }
  }

  function drawBeams(structGroup, beams, callbacks) {
    for (const b of beams || []) {
      const grp = el("g", { class: "symbol-item" }, structGroup);
      const x1 = tx(b.x1);
      const y1 = ty(b.y1);
      const x2 = tx(b.x2);
      const y2 = ty(b.y2);

      // Hitbox transparente para clic cómodo
      el("line", {
        x1, y1, x2, y2,
        stroke: "transparent", "stroke-width": 11, "stroke-linecap": "round",
      }, grp);

      el("line", {
        x1, y1, x2, y2,
        stroke: "#0284c7", "stroke-width": 3.2, "stroke-linecap": "round", opacity: 0.82,
      }, grp);

      if (b.shortLabel) {
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;
        const isVert = Math.abs(y2 - y1) > Math.abs(x2 - x1);
        const lbl = el("text", {
          x: isVert ? mx - 7 : mx,
          y: isVert ? my : my - 6,
          fill: "#0369a1", "font-size": 7.9, "font-weight": 800,
          "text-anchor": "middle", "pointer-events": "none",
          transform: isVert ? `rotate(-90 ${mx - 7} ${my})` : "",
          "paint-order": "stroke", stroke: "rgba(255,255,255,0.95)", "stroke-width": 3, "stroke-linejoin": "round",
        }, grp);
        lbl.textContent = b.shortLabel;
      }

      wireInteractive(
        grp,
        {
          id: b.id,
          category: "Estructura · Viga aprobada",
          badgeColor: "#0284c7",
          name: b.label,
          dimensions: b.spanM ? `Luz aprox.: ${b.spanM.toFixed(2)} m · Tipo: ${b.kind || "viga"}` : `Tipo: ${b.kind || "viga"}`,
          note: b.note,
          specs: b.specs,
        },
        callbacks
      );
    }
  }

  function drawColumns(root, columns, beams, callbacks) {
    const g = el("g", { id: "layer-structure" }, root);
    drawBeams(g, beams, callbacks);
    const size = 13;
    for (const c of columns || []) {
      const grp = el("g", { class: "symbol-item" }, g);
      const cx = tx(c.x);
      const cy = ty(c.y);

      let fill = "#dc2626";
      let stroke = "#7f1d1d";
      let dash = "";
      let category = "Estructura · Existente";
      if (c.status === "relocate") {
        fill = "#fef3c7";
        stroke = "#d97706";
        dash = "3 2";
        category = "Estructura · REUBICAR";
      } else if (c.status === "new") {
        fill = "#0284c7";
        stroke = "#075985";
        category = "Estructura · Nueva / Metálica";
      }

      el("rect", {
        x: cx - size / 2, y: cy - size / 2, width: size, height: size, rx: 1.5,
        fill, stroke, "stroke-width": 1.8, "stroke-dasharray": dash,
      }, grp);

      if (c.shortLabel) {
        const lbl = el("text", {
          x: cx + 9, y: cy - 7,
          fill: stroke, "font-size": 8.4, "font-weight": 800,
          "paint-order": "stroke", stroke: "rgba(255,255,255,0.92)", "stroke-width": 2.8,
        }, grp);
        lbl.textContent = c.shortLabel;
      }

      wireInteractive(
        grp,
        {
          id: c.id,
          category,
          badgeColor: c.status === "relocate" ? "#d97706" : c.status === "new" ? "#0284c7" : "#dc2626",
          name: c.label,
          dimensions: `Eje: X ${c.x.toFixed(2)} m · Y ${c.y.toFixed(2)} m`,
          note: c.note,
          specs: c.specs,
        },
        callbacks
      );
    }
  }

  function drawExteriorObjects(root, objects, callbacks) {
    const g = el("g", { id: "layer-exterior" }, root);
    for (const obj of objects || []) {
      const grp = el("g", { class: "symbol-item" }, g);
      const cx = tx(obj.x);
      const cy = ty(obj.y);
      el("circle", { cx, cy, r: 9, fill: "#475569", stroke: "#0f172a", "stroke-width": 1.6 }, grp);
      el("line", { x1: cx - 5, y1: cy - 5, x2: cx + 5, y2: cy + 5, stroke: "#f8fafc", "stroke-width": 1.5 }, grp);
      el("line", { x1: cx + 5, y1: cy - 5, x2: cx - 5, y2: cy + 5, stroke: "#f8fafc", "stroke-width": 1.5 }, grp);
      const t = el("text", {
        x: cx + 12, y: cy + 3, fill: "#334155", "font-size": 8.6, "font-weight": 700,
        "paint-order": "stroke", stroke: "rgba(255,255,255,0.9)", "stroke-width": 2.5,
      }, grp);
      t.textContent = "Poste";

      wireInteractive(
        grp,
        {
          id: obj.id,
          category: "Contexto vial",
          badgeColor: "#475569",
          name: obj.label,
          dimensions: `Coordenada: X ${obj.x.toFixed(2)} m · Y ${obj.y.toFixed(2)} m`,
          note: obj.note,
        },
        callbacks
      );
    }
  }

  function drawOfficialCadastreShadow(root, cadastre, callbacks) {
    const g = el("g", { id: "layer-cadastre" }, root);
    if (!cadastre) return;

    const poly = el("polygon", {
      points: pointsAttr(cadastre.points),
      fill: "url(#cadastre-shadow-hatch)",
      stroke: "#7c3aed",
      "stroke-width": 2,
      "stroke-dasharray": "7 4",
      "stroke-linejoin": "round",
    }, g);

    wireInteractive(
      poly,
      {
        id: cadastre.id,
        category: "Registro oficial",
        badgeColor: "#7c3aed",
        name: cadastre.name,
        dimensions: cadastre.dimensions,
        areaM2: cadastre.areaM2,
        exterior: true,
        note: cadastre.note,
      },
      callbacks
    );

    if (cadastre.eastGap) {
      const gap = cadastre.eastGap;
      el("rect", {
        x: tx(gap.x), y: ty(gap.y), width: gap.w * SCALE, height: gap.h * SCALE,
        fill: "#7c3aed", "fill-opacity": 0.14, stroke: "#7c3aed", "stroke-width": 1.2, "stroke-dasharray": "4 3",
        "pointer-events": "none",
      }, g);
      const gl = el("text", {
        x: tx(gap.x + gap.w / 2), y: ty(gap.h / 2),
        fill: "#5b21b6", "font-size": 8.6, "font-weight": 800,
        "text-anchor": "middle", "pointer-events": "none",
        transform: `rotate(90 ${tx(gap.x + gap.w / 2)} ${ty(gap.h / 2)})`,
        "paint-order": "stroke", stroke: "rgba(255,255,255,0.92)", "stroke-width": 2.6,
      }, g);
      gl.textContent = gap.label;
    }

    for (const elbl of cadastre.edgeLabels || []) {
      const t = el("text", {
        x: tx(elbl.x), y: ty(elbl.y),
        fill: "#6d28d9", "font-size": 8.5, "font-weight": 700,
        "text-anchor": "middle", "pointer-events": "none",
        transform: elbl.rotate ? `rotate(${elbl.rotate} ${tx(elbl.x)} ${ty(elbl.y)})` : "",
        "paint-order": "stroke", stroke: "rgba(255,255,255,0.88)", "stroke-width": 2.4,
      }, g);
      t.textContent = elbl.text;
    }
  }

  function drawTick(parent, x, y) {
    el("line", { x1: x - 3.5, y1: y + 3.5, x2: x + 3.5, y2: y - 3.5, stroke: "#475569", "stroke-width": 1.2 }, parent);
  }

  function drawRoomSizeDimensions(g, rooms, futureZones) {
    const halo = { "paint-order": "stroke", stroke: "rgba(255,255,255,0.92)", "stroke-width": 2.8, "stroke-linejoin": "round" };
    for (const r of rooms || []) {
      if (r.hideDims) continue;
      const dimText = r.dimsLabel || (!r.points && r.w && r.h ? `${r.w.toFixed(2)} × ${r.h.toFixed(2)} m` : "");
      if (!dimText) continue;
      const { cx, cy } = getRoomLabelAnchor(r);
      const t = el("text", {
        x: cx, y: cy + (r.compact ? 17.5 : 19),
        fill: "#0369a1", "font-size": r.compact ? 7.4 : 8.1, "font-weight": 700,
        "text-anchor": "middle", "pointer-events": "none", ...halo,
      }, g);
      t.textContent = dimText;
    }
    for (const fz of futureZones || []) {
      if (!fz.w || !fz.h) continue;
      const t = el("text", {
        x: tx(fz.x + fz.w / 2), y: ty(fz.y + fz.h / 2) + 21,
        fill: "#0369a1", "font-size": 7.5, "font-weight": 700,
        "text-anchor": "middle", "pointer-events": "none", ...halo,
      }, g);
      t.textContent = `${fz.w.toFixed(2)} × ${fz.h.toFixed(2)} m`;
    }
  }

  function drawDimensions(root, dimensions, rooms, futureZones) {
    const g = el("g", { id: "layer-dims", "pointer-events": "none" }, root);
    for (const d of dimensions || []) {
      if (d.axis === "h") {
        const y = ty(d.y), x1 = tx(d.x1), x2 = tx(d.x2);
        el("line", { x1, y1: y, x2, y2: y, stroke: "#64748b", "stroke-width": 1 }, g);
        el("line", { x1, y1: y - 4, x2: x1, y2: y + 4, stroke: "#94a3b8", "stroke-width": 0.9 }, g);
        el("line", { x1: x2, y1: y - 4, x2: x2, y2: y + 4, stroke: "#94a3b8", "stroke-width": 0.9 }, g);
        drawTick(g, x1, y);
        drawTick(g, x2, y);
        const lbl = el("text", {
          x: (x1 + x2) / 2, y: d.side === "bottom" ? y + 12 : y - 5,
          fill: "#334155", "font-size": 8.9, "font-weight": 650, "text-anchor": "middle",
          "paint-order": "stroke", stroke: "rgba(255,255,255,0.88)", "stroke-width": 3, "stroke-linejoin": "round",
        }, g);
        lbl.textContent = d.text;
      } else {
        const x = tx(d.x), y1 = ty(d.y1), y2 = ty(d.y2);
        el("line", { x1: x, y1, x2: x, y2, stroke: "#64748b", "stroke-width": 1 }, g);
        el("line", { x1: x - 4, y1, x2: x + 4, y2: y1, stroke: "#94a3b8", "stroke-width": 0.9 }, g);
        el("line", { x1: x - 4, y1: y2, x2: x + 4, y2: y2, stroke: "#94a3b8", "stroke-width": 0.9 }, g);
        drawTick(g, x, y1);
        drawTick(g, x, y2);
        const lbl = el("text", {
          x: x + (d.side === "left" ? -7 : 7), y: (y1 + y2) / 2 + 3,
          fill: "#334155", "font-size": 8.9, "font-weight": 650,
          "text-anchor": d.side === "left" ? "end" : "start",
          "paint-order": "stroke", stroke: "rgba(255,255,255,0.88)", "stroke-width": 3, "stroke-linejoin": "round",
        }, g);
        lbl.textContent = d.text;
      }
    }
    drawRoomSizeDimensions(g, rooms, futureZones);
  }

  function drawAnnotations(root, lot) {
    const g = el("g", { id: "layer-annotations", "pointer-events": "none" }, root);
    // Flecha Norte
    const cx = PAD_X + lot.widthM * SCALE + 62;
    const cy = 46;
    const ng = el("g", { transform: `translate(${cx}, ${cy})` }, g);
    el("circle", { cx: 0, cy: 0, r: 20, fill: "#ffffff", stroke: "#cbd5e1", "stroke-width": 1.2 }, ng);
    el("polygon", { points: "0,-15 5.5,5 0,1.5", fill: "#0f172a" }, ng);
    el("polygon", { points: "0,-15 -5.5,5 0,1.5", fill: "#94a3b8" }, ng);
    const nt = el("text", { x: 0, y: 31, "text-anchor": "middle", fill: "#0f172a", "font-size": 10.5, "font-weight": 800 }, ng);
    nt.textContent = "N";

    // Barra de escala
    const startX = PAD_X;
    const baseY = PAD_Y + lot.heightM * SCALE + 64;
    for (let i = 0; i < 3; i++) {
      el("rect", {
        x: startX + i * SCALE, y: baseY, width: SCALE, height: 6,
        fill: i % 2 === 0 ? "#1e293b" : "#ffffff", stroke: "#1e293b", "stroke-width": 1,
      }, g);
    }
    for (let i = 0; i <= 3; i++) {
      const lbl = el("text", { x: startX + i * SCALE, y: baseY - 4, fill: "#475569", "font-size": 8.5, "font-weight": 650, "text-anchor": "middle" }, g);
      lbl.textContent = i === 3 ? "3 m" : `${i}`;
    }
    const cap = el("text", { x: startX + 3 * SCALE + 10, y: baseY + 5, fill: "#64748b", "font-size": 8.5, "font-weight": 600 }, g);
    cap.textContent = "Escala gráfica (1 cuadro = 1.00 m)";
  }

  window.CasaPlan = window.CasaPlan || {};
  window.CasaPlan.COORDS = { SCALE, PAD_X, PAD_Y, tx, ty, toMeters };
  window.CasaPlan.svgUtils = { el, addTitle, wireInteractive };
  window.CasaPlan.renderPrototipoFloor = function renderPrototipoFloor(svgEl, data, callbacks = {}, options = {}) {
    const floorRoot = ensureShell(svgEl, data.lot);
    floorRoot.innerHTML = "";

    const refFloors = Array.isArray(options.refFloors) ? options.refFloors : [];

    drawContextStrips(floorRoot, data.lot);
    drawGrid(floorRoot, data.lot.widthM, data.lot.heightM);
    drawLot(floorRoot, data.lot);
    drawRooms(floorRoot, data, callbacks);
    drawFurniture(floorRoot, data.furniture, callbacks);
    drawStairs(floorRoot, data.stairs, callbacks);
    drawWalls(floorRoot, data.walls);
    drawOpenings(floorRoot, data.openings, callbacks);
    drawRefFloors(floorRoot, refFloors);
    drawOfficialCadastreShadow(floorRoot, data.officialCadastre, callbacks);
    drawColumns(floorRoot, data.columns, data.beams, callbacks);
    drawExteriorObjects(floorRoot, data.exteriorObjects, callbacks);
    drawDimensions(floorRoot, data.dimensions, data.rooms, data.futureZones);
    drawAnnotations(floorRoot, data.lot);
  };
})();
