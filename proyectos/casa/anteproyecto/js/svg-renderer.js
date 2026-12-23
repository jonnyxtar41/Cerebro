/**
 * Renderizador SVG arquitectónico a escala.
 * Expone window.CasaPlan.COORDS (transformaciones compartidas) y window.CasaPlan.renderPlan.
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

  function drawDefs(root) {
    const defs = el("defs", {}, root);

    // Sombra sutil para la huella construida
    const shadow = el("filter", { id: "house-shadow", x: "-10%", y: "-10%", width: "125%", height: "125%" }, defs);
    el("feDropShadow", { dx: 0, dy: 2, stdDeviation: 3, "flood-color": "#0f172a", "flood-opacity": 0.12 }, shadow);

    // Trama sutil diagonal para muros existentes de bloque
    const wallHatch = el("pattern", {
      id: "wall-hatch", width: 6, height: 6,
      patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)",
    }, defs);
    el("rect", { width: 6, height: 6, fill: "#1e293b" }, wallHatch);
    el("line", { x1: 0, y1: 0, x2: 0, y2: 6, stroke: "#334155", "stroke-width": 1.6 }, wallHatch);

    // Trama ligera para retiros/zaguán
    const retiroPat = el("pattern", {
      id: "retiro-hatch", width: 8, height: 8,
      patternUnits: "userSpaceOnUse", patternTransform: "rotate(-45)",
    }, defs);
    el("rect", { width: 8, height: 8, fill: "#eaf2e0" }, retiroPat);
    el("line", { x1: 0, y1: 0, x2: 0, y2: 8, stroke: "#d4e3c3", "stroke-width": 1.2 }, retiroPat);

    // Trama semitransparente para la sombra del registro oficial (catastro)
    const cadastrePat = el("pattern", {
      id: "cadastre-shadow-hatch", width: 10, height: 10,
      patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)",
    }, defs);
    el("rect", { width: 10, height: 10, fill: "#7c3aed", "fill-opacity": 0.08 }, cadastrePat);
    el("line", { x1: 0, y1: 0, x2: 0, y2: 10, stroke: "#7c3aed", "stroke-opacity": 0.20, "stroke-width": 1.4 }, cadastrePat);
  }

  function drawGrid(root, widthM, heightM) {
    const g = el("g", { id: "layer-grid" }, root);
    const maxX = Math.floor(widthM);
    const maxY = Math.floor(heightM);

    // Líneas secundarias cada 0.50 m dentro de la caja exacta del predio
    for (let x = 0.5; x < widthM; x += 1) {
      el("line", {
        x1: tx(x), y1: ty(0), x2: tx(x), y2: ty(heightM),
        stroke: "#eef2f6", "stroke-width": 0.75,
      }, g);
    }
    for (let y = 0.5; y < heightM; y += 1) {
      el("line", {
        x1: tx(0), y1: ty(y), x2: tx(widthM), y2: ty(y),
        stroke: "#eef2f6", "stroke-width": 0.75,
      }, g);
    }

    // Líneas principales cada 1.00 m (sin salirse del ancho del solar)
    for (let x = 0; x <= maxX; x++) {
      el("line", {
        x1: tx(x), y1: ty(0), x2: tx(x), y2: ty(heightM),
        stroke: "#dde5ee", "stroke-width": 1,
      }, g);
    }
    for (let y = 0; y <= maxY; y++) {
      el("line", {
        x1: tx(0), y1: ty(y), x2: tx(widthM), y2: ty(y),
        stroke: "#dde5ee", "stroke-width": 1,
      }, g);
    }

    // Líneas exactas de cierre de caja envolvente (9.12 m y 12.00 m)
    el("line", { x1: tx(widthM), y1: ty(0), x2: tx(widthM), y2: ty(heightM), stroke: "#dde5ee", "stroke-width": 1 }, g);
    el("line", { x1: tx(0), y1: ty(heightM), x2: tx(widthM), y2: ty(heightM), stroke: "#dde5ee", "stroke-width": 1 }, g);
  }

  function drawContextStrips(root, lot) {
    const g = el("g", { id: "layer-context" }, root);

    // Franja sutil de calle Norte y calle Oeste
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
        d,
        fill: "#edf5e3",
        stroke: "#334155",
        "stroke-width": 2.2,
        "stroke-dasharray": "9 4",
        "stroke-linejoin": "round",
      }, g);
    } else {
      const pts = lot.points.map((p) => `${tx(p.x)},${ty(p.y)}`).join(" ");
      el("polygon", {
        points: pts,
        fill: "#edf5e3",
        stroke: "#334155",
        "stroke-width": 2.2,
        "stroke-dasharray": "9 4",
        "stroke-linejoin": "round",
      }, g);
    }

    // Etiquetas de patio en L
    for (const pl of lot.patioLabels || []) {
      const grp = el("g", {
        transform: pl.rotate ? `rotate(${pl.rotate} ${tx(pl.x)} ${ty(pl.y)})` : "",
        "pointer-events": "none",
      }, g);
      const t1 = el("text", {
        x: tx(pl.x), y: ty(pl.y),
        fill: "#3f6212", "font-size": 11.5, "font-weight": 650,
        "text-anchor": "middle",
      }, grp);
      t1.textContent = pl.text;
      if (pl.sub) {
        const t2 = el("text", {
          x: tx(pl.x), y: ty(pl.y) + 13,
          fill: "#65803c", "font-size": 9.5,
          "text-anchor": "middle",
        }, grp);
        t2.textContent = pl.sub;
      }
    }

    // Etiqueta del chaflán
    const ch = el("text", {
      x: tx(lot.chamferLabel.x), y: ty(lot.chamferLabel.y),
      fill: "#475569", "font-size": 9.5, "font-style": "italic", "font-weight": 600,
      "text-anchor": "middle",
      transform: `rotate(-45 ${tx(lot.chamferLabel.x)} ${ty(lot.chamferLabel.y)})`,
    }, g);
    ch.textContent = lot.chamferLabel.text;

    // Etiquetas de linderos
    for (const l of lot.labels) {
      const t = el("text", {
        x: tx(l.x), y: ty(l.y),
        fill: l.kind === "street" ? "#334155" : "#475569",
        "font-size": 11,
        "font-weight": 700,
        "letter-spacing": "0.03em",
        "text-anchor": l.anchor,
        transform: l.rotate ? `rotate(${l.rotate} ${tx(l.x)} ${ty(l.y)})` : "",
      }, g);
      t.textContent = l.text;
    }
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

  function drawRooms(root, rooms, houseFootprint, callbacks) {
    const g = el("g", { id: "layer-rooms" }, root);

    // Sombra bajo la huella construida interior
    const fpPoints = (houseFootprint || [
      { x: 2.01, y: 1.00 },
      { x: 5.12, y: 1.00 },
      { x: 5.12, y: 1.53 },
      { x: 8.03, y: 1.53 },
      { x: 8.03, y: 10.55 },
      { x: 2.01, y: 10.55 },
    ])
      .map((p) => `${tx(p.x)},${ty(p.y)}`)
      .join(" ");

    el("polygon", {
      points: fpPoints,
      fill: "#ffffff",
      filter: "url(#house-shadow)",
      "pointer-events": "none",
    }, g);

    for (const r of rooms) {
      const rx = tx(r.x);
      const ry = ty(r.y);
      const rw = r.w * SCALE;
      const rh = r.h * SCALE;

      const rect = el("rect", {
        x: rx, y: ry, width: rw, height: rh,
        fill: r.exterior ? "url(#retiro-hatch)" : r.fill,
        stroke: r.exterior ? "#b8cca2" : "#cbd5e1",
        "stroke-width": 1,
        "stroke-dasharray": r.exterior ? "4 3" : "",
        class: "room-shape",
      }, g);

      const area = (r.w * r.h).toFixed(2);
      const itemPayload = {
        id: r.id,
        category: r.exterior ? "Retiro exterior" : "Ambiente interior",
        badgeColor: r.exterior ? "#4d7c0f" : "#1d4ed8",
        name: r.name,
        dimensions: `${r.w.toFixed(2)} m (E–O) × ${r.h.toFixed(2)} m (N–S)`,
        areaM2: area,
        exterior: !!r.exterior,
        note: r.note,
      };
      wireInteractive(rect, itemPayload, callbacks);

      const cx = rx + rw / 2;
      const cy = ry + rh / 2 + (r.labelOffsetY ? r.labelOffsetY * SCALE : 0);

      if (r.compact) {
        // Etiqueta compacta para pasillo angosto (0.95 m)
        const title = el("text", {
          x: cx, y: cy - 8,
          fill: "#0f172a", "font-size": 9.8, "font-weight": 700,
          "text-anchor": "middle", "pointer-events": "none",
        }, g);
        title.textContent = r.name;

        const sub1 = el("text", {
          x: cx, y: cy + 4,
          fill: "#475569", "font-size": 8.2,
          "text-anchor": "middle", "pointer-events": "none",
        }, g);
        sub1.textContent = `${r.w.toFixed(2)}×${r.h.toFixed(2)}`;

        const sub2 = el("text", {
          x: cx, y: cy + 15,
          fill: "#64748b", "font-size": 8, "font-weight": 600,
          "text-anchor": "middle", "pointer-events": "none",
        }, g);
        sub2.textContent = `${area} m²`;
      } else if (r.inlineArea) {
        // Dos líneas compactas (ideal para baño con aparatos en pared Sur)
        const title = el("text", {
          x: cx, y: cy - 1,
          fill: "#0f172a", "font-size": 11, "font-weight": 700,
          "text-anchor": "middle", "pointer-events": "none",
        }, g);
        title.textContent = r.name;

        const sub = el("text", {
          x: cx, y: cy + 11,
          fill: "#475569", "font-size": 8.8, "font-weight": 600,
          "text-anchor": "middle", "pointer-events": "none",
        }, g);
        sub.textContent = `${r.w.toFixed(2)}×${r.h.toFixed(2)} m · ${area} m²`;
      } else {
        const title = el("text", {
          x: cx, y: cy - (r.exterior ? 2 : 7),
          fill: r.exterior ? "#3f6212" : "#0f172a",
          "font-size": r.exterior ? 10.5 : 12,
          "font-weight": 700,
          "text-anchor": "middle", "pointer-events": "none",
        }, g);
        title.textContent = r.name;

        const sub = el("text", {
          x: cx, y: cy + (r.exterior ? 11 : 8),
          fill: r.exterior ? "#5c7a33" : "#475569",
          "font-size": 9.8,
          "text-anchor": "middle", "pointer-events": "none",
        }, g);
        sub.textContent = r.areaLabel || `${r.w.toFixed(2)} × ${r.h.toFixed(2)} m`;

        if (!r.exterior) {
          const m2 = el("text", {
            x: cx, y: cy + 21,
            fill: "#64748b", "font-size": 9, "font-weight": 600,
            "text-anchor": "middle", "pointer-events": "none",
          }, g);
          m2.textContent = `${area} m²`;
        }
      }
    }
  }

  function drawWalls(root, walls) {
    const g = el("g", { id: "layer-walls", "pointer-events": "none" }, root);
    for (const w of walls) {
      el("rect", {
        x: tx(w.x), y: ty(w.y),
        width: Math.max(w.w * SCALE, 4),
        height: Math.max(w.h * SCALE, 4),
        fill: "url(#wall-hatch)",
        stroke: "#0f172a",
        "stroke-width": 0.6,
      }, g);
    }
  }

  function drawOfficialCadastreShadow(root, cadastre, callbacks) {
    if (!cadastre || !cadastre.points) return;
    const g = el("g", { id: "layer-cadastre" }, root);
    const pts = cadastre.points.map((p) => `${tx(p.x)},${ty(p.y)}`).join(" ");

    // Polígono sombra semitransparente (no bloquea clics en ambientes subyacentes)
    el("polygon", {
      points: pts,
      fill: "url(#cadastre-shadow-hatch)",
      stroke: "#7c3aed",
      "stroke-width": 2.2,
      "stroke-dasharray": "7 4",
      "stroke-linejoin": "round",
      "pointer-events": "none",
    }, g);

    // Resaltado específico de la brecha Este (+0.47 m hacia Solar #11)
    if (cadastre.eastGap) {
      const eg = cadastre.eastGap;
      el("rect", {
        x: tx(eg.x), y: ty(eg.y),
        width: eg.w * SCALE, height: eg.h * SCALE,
        fill: "#7c3aed", "fill-opacity": 0.16,
        stroke: "#7c3aed", "stroke-width": 1.2, "stroke-dasharray": "4 3",
        "pointer-events": "none",
      }, g);
      if (eg.label) {
        const cx = tx(eg.x + eg.w / 2);
        const cy = ty(eg.y + eg.h / 2);
        const gapTxt = el("text", {
          x: cx, y: cy + 3,
          fill: "#5b21b6", "font-size": 8.6, "font-weight": 750,
          "text-anchor": "middle",
          "paint-order": "stroke", stroke: "rgba(255,255,255,0.92)", "stroke-width": 2.8, "stroke-linejoin": "round",
          transform: `rotate(90 ${cx} ${cy})`,
          "pointer-events": "none",
        }, g);
        gapTxt.textContent = eg.label;
      }
    }

    // Vértices oficiales del registro
    for (const p of cadastre.points) {
      el("circle", {
        cx: tx(p.x), cy: ty(p.y), r: 3.4,
        fill: "#ffffff", stroke: "#7c3aed", "stroke-width": 1.8,
        "pointer-events": "none",
      }, g);
    }

    // Cotas breves de los lados oficiales
    for (const lbl of cadastre.edgeLabels || []) {
      const t = el("text", {
        x: tx(lbl.x), y: ty(lbl.y),
        fill: "#6d28d9", "font-size": 8.8, "font-weight": 700,
        "text-anchor": "middle",
        "paint-order": "stroke", stroke: "rgba(255,255,255,0.92)", "stroke-width": 3, "stroke-linejoin": "round",
        transform: lbl.rotate ? `rotate(${lbl.rotate} ${tx(lbl.x)} ${ty(lbl.y)})` : "",
        "pointer-events": "none",
      }, g);
      t.textContent = lbl.text;
    }

    // Insignia interactiva para inspeccionar los datos del registro oficial
    if (cadastre.badge && cadastre.badgePos) {
      const grp = el("g", { class: "symbol-item" }, g);
      const bx = tx(cadastre.badgePos.x);
      const by = ty(cadastre.badgePos.y);
      el("rect", {
        x: bx - 54, y: by - 10, width: 108, height: 19, rx: 9.5,
        fill: "rgba(255, 255, 255, 0.94)", stroke: "#7c3aed", "stroke-width": 1.2,
      }, grp);
      const badgeTxt = el("text", {
        x: bx, y: by + 2.8,
        fill: "#6d28d9", "font-size": 8.4, "font-weight": 750,
        "text-anchor": "middle",
      }, grp);
      badgeTxt.textContent = cadastre.badge;

      wireInteractive(grp, {
        id: cadastre.id,
        category: "Registro oficial",
        badgeColor: "#7c3aed",
        name: cadastre.name,
        dimensions: cadastre.dimensions,
        areaM2: cadastre.areaM2,
        exterior: true,
        note: cadastre.note,
      }, callbacks);
    }
  }

  function drawColumns(root, columns, callbacks) {
    const g = el("g", { id: "layer-structure" }, root);
    for (const c of columns) {
      const grp = el("g", { class: "symbol-item" }, g);
      const cx = tx(c.x);
      const cy = ty(c.y);

      el("rect", {
        x: cx - 6.5, y: cy - 6.5, width: 13, height: 13,
        rx: 1.5, fill: "#dc2626", stroke: "#ffffff", "stroke-width": 1.4,
      }, grp);
      el("line", { x1: cx - 4, y1: cy - 4, x2: cx + 4, y2: cy + 4, stroke: "#fecaca", "stroke-width": 0.9 }, grp);
      el("line", { x1: cx + 4, y1: cy - 4, x2: cx - 4, y2: cy + 4, stroke: "#fecaca", "stroke-width": 0.9 }, grp);

      // Etiqueta limpia con fondo blanco semitransparente
      el("rect", {
        x: cx + 8, y: cy - 7, width: 20, height: 13, rx: 3,
        fill: "rgba(255,255,255,0.92)", stroke: "#fca5a5", "stroke-width": 0.8,
      }, grp);
      const lbl = el("text", {
        x: cx + 18, y: cy + 2.5,
        fill: "#991b1b", "font-size": 9, "font-weight": 700,
        "text-anchor": "middle",
      }, grp);
      lbl.textContent = c.shortLabel || c.label.split(" ")[0];

      wireInteractive(grp, {
        id: c.id,
        category: "Estructura existente",
        badgeColor: "#dc2626",
        name: c.label,
        dimensions: `Coordenada: X ${c.x.toFixed(2)} m · Y ${c.y.toFixed(2)} m`,
        note: c.note,
      }, callbacks);
    }
  }

  function drawExteriorObjects(root, exteriorObjects, callbacks) {
    const g = el("g", { id: "layer-exterior" }, root);
    for (const o of exteriorObjects) {
      if (o.type === "pole") {
        const grp = el("g", { class: "symbol-item" }, g);
        const cx = tx(o.x);
        const cy = ty(o.y);
        el("circle", { cx, cy, r: 9, fill: "#e2e8f0", stroke: "#475569", "stroke-width": 1.2, "stroke-dasharray": "2 2" }, grp);
        el("circle", { cx, cy, r: 5.5, fill: "#334155", stroke: "#0f172a", "stroke-width": 1.2 }, grp);
        const t = el("text", {
          x: cx - 14, y: cy + 3,
          fill: "#334155", "font-size": 9.5, "font-weight": 700,
          "text-anchor": "end",
        }, grp);
        t.textContent = "Poste";

        wireInteractive(grp, {
          id: o.id,
          category: "Entorno exterior",
          badgeColor: "#475569",
          name: o.label,
          dimensions: `Referencia: ~1.50 m desde esquina Norte`,
          note: o.note,
        }, callbacks);
      }
    }
  }

  function drawSanitary(root, sanitary, callbacks) {
    const g = el("g", { id: "layer-sanitary" }, root);
    for (const s of sanitary) {
      const grp = el("g", { class: "symbol-item", "data-san-type": s.type }, g);

      if (s.type === "sink") {
        const x = tx(s.x), y = ty(s.y), w = s.w * SCALE, h = s.h * SCALE;
        el("rect", { x, y, width: w, height: h, rx: 3, fill: "#e0f2fe", stroke: "#0284c7", "stroke-width": 1.4 }, grp);
        el("rect", { x: x + 4, y: y + 4, width: w - 8, height: h - 8, rx: 2, fill: "#f0f9ff", stroke: "#0284c7", "stroke-width": 0.9 }, grp);
        el("circle", { cx: x + w / 2, cy: y + h / 2, r: 2.3, fill: "#0284c7" }, grp);
      } else if (s.type === "basin") {
        const x = tx(s.x), y = ty(s.y), w = s.w * SCALE, h = s.h * SCALE;
        el("rect", { x, y, width: w, height: h, rx: 4, fill: "#e0f2fe", stroke: "#0284c7", "stroke-width": 1.3 }, grp);
        el("ellipse", { cx: x + w / 2, cy: y + h / 2 - 1, rx: w * 0.34, ry: h * 0.3, fill: "#ffffff", stroke: "#0284c7", "stroke-width": 0.9 }, grp);
      } else if (s.type === "toilet") {
        const x = tx(s.x), y = ty(s.y), w = s.w * SCALE, h = s.h * SCALE;
        // Tanque contra pared Sur + taza hacia Norte
        el("rect", { x: x + 2, y: y + h - 8, width: w - 4, height: 8, rx: 2, fill: "#bae6fd", stroke: "#0284c7", "stroke-width": 1.2 }, grp);
        el("ellipse", { cx: x + w / 2, cy: y + (h - 8) / 2 + 1, rx: w * 0.42, ry: (h - 7) * 0.48, fill: "#f0f9ff", stroke: "#0284c7", "stroke-width": 1.2 }, grp);
      } else if (s.type === "shower") {
        const x = tx(s.x), y = ty(s.y), w = s.w * SCALE, h = s.h * SCALE;
        el("rect", { x, y, width: w, height: h, rx: 2, fill: "#e0f2fe", stroke: "#0284c7", "stroke-width": 1.4 }, grp);
        el("line", { x1: x + 2, y1: y + 2, x2: x + w - 2, y2: y + h - 2, stroke: "#7dd3fc", "stroke-width": 0.9 }, grp);
        el("line", { x1: x + w - 2, y1: y + 2, x2: x + 2, y2: y + h - 2, stroke: "#7dd3fc", "stroke-width": 0.9 }, grp);
        el("circle", { cx: x + w / 2, cy: y + h / 2, r: 3, fill: "#ffffff", stroke: "#0284c7", "stroke-width": 1.1 }, grp);
      } else if (s.type === "pipe") {
        const pts = s.points.map((p) => `${tx(p[0])},${ty(p[1])}`).join(" ");
        // Área invisible ancha para clic cómodo
        el("polyline", { points: pts, fill: "none", stroke: "transparent", "stroke-width": 10 }, grp);
        el("polyline", {
          points: pts, fill: "none",
          stroke: "#0284c7", "stroke-width": 2.2, "stroke-dasharray": "6 4", "stroke-linecap": "round",
        }, grp);
      } else if (s.type === "box") {
        const cx = tx(s.x), cy = ty(s.y);
        el("rect", { x: cx - 8, y: cy - 6, width: 16, height: 12, rx: 2, fill: "#0284c7", stroke: "#ffffff", "stroke-width": 1.2 }, grp);
        const t = el("text", { x: cx + 11, y: cy + 3, fill: "#0369a1", "font-size": 9, "font-weight": 700 }, grp);
        t.textContent = "Agua";
      } else if (s.type === "manhole") {
        const cx = tx(s.x), cy = ty(s.y);
        el("circle", { cx, cy, r: 7, fill: "#ffffff", stroke: "#0284c7", "stroke-width": 1.8 }, grp);
        el("circle", { cx, cy, r: 3.5, fill: "none", stroke: "#0284c7", "stroke-width": 1 }, grp);
        const t = el("text", { x: cx, y: cy + 16, fill: "#0369a1", "font-size": 8.5, "font-weight": 700, "text-anchor": "middle" }, grp);
        t.textContent = "Reg.";
      } else if (s.type === "manhole-square") {
        const cx = tx(s.x), cy = ty(s.y);
        el("rect", { x: cx - 7, y: cy - 7, width: 14, height: 14, rx: 1.5, fill: "#ffffff", stroke: "#0284c7", "stroke-width": 1.8 }, grp);
        el("rect", { x: cx - 3.5, y: cy - 3.5, width: 7, height: 7, fill: "none", stroke: "#0284c7", "stroke-width": 1 }, grp);
        const t = el("text", { x: cx, y: cy + 16, fill: "#0369a1", "font-size": 8.2, "font-weight": 700, "text-anchor": "middle" }, grp);
        t.textContent = "Reg. P";
      } else if (s.type === "laundry") {
        const x = tx(s.x), y = ty(s.y), w = s.w * SCALE, h = s.h * SCALE;
        el("rect", { x, y, width: w, height: h, rx: 3, fill: "#e0f2fe", stroke: "#0284c7", "stroke-width": 1.5 }, grp);
        el("rect", { x: x + 5, y: y + 5, width: w * 0.45, height: h - 10, rx: 2, fill: "#f0f9ff", stroke: "#0284c7", "stroke-width": 1 }, grp);
        el("line", { x1: x + w * 0.58, y1: y + 6, x2: x + w - 5, y2: y + 6, stroke: "#7dd3fc", "stroke-width": 1.2 }, grp);
        el("line", { x1: x + w * 0.58, y1: y + 11, x2: x + w - 5, y2: y + 11, stroke: "#7dd3fc", "stroke-width": 1.2 }, grp);
        el("line", { x1: x + w * 0.58, y1: y + 16, x2: x + w - 5, y2: y + 16, stroke: "#7dd3fc", "stroke-width": 1.2 }, grp);
        const t = el("text", { x: x + w / 2, y: y - 4, fill: "#0369a1", "font-size": 8.5, "font-weight": 700, "text-anchor": "middle" }, grp);
        t.textContent = "Lavadero";
      } else if (s.type === "patio-drain") {
        const cx = tx(s.x), cy = ty(s.y);
        el("circle", { cx, cy, r: 5.5, fill: "#e0f2fe", stroke: "#0284c7", "stroke-width": 1.6 }, grp);
        el("line", { x1: cx - 3.5, y1: cy, x2: cx + 3.5, y2: cy, stroke: "#0284c7", "stroke-width": 1 }, grp);
        el("line", { x1: cx, y1: cy - 3.5, x2: cx, y2: cy + 3.5, stroke: "#0284c7", "stroke-width": 1 }, grp);
        const t = el("text", { x: cx + 9, y: cy + 3, fill: "#0369a1", "font-size": 8.2, "font-weight": 700 }, grp);
        t.textContent = "Rejilla";
      }

      wireInteractive(grp, {
        id: s.id,
        category: "Hidrosanitario",
        badgeColor: "#0284c7",
        name: s.label,
        dimensions: s.w ? `${s.w.toFixed(2)} m × ${s.h.toFixed(2)} m` : "Red / punto exterior",
        note: s.note,
      }, callbacks);
    }
  }

  function drawElectric(root, electric, callbacks) {
    const g = el("g", { id: "layer-electric" }, root);
    for (const e of electric) {
      const grp = el("g", { class: "symbol-item" }, g);
      if (e.type === "panel") {
        const x = tx(e.x), y = ty(e.y), w = Math.max(e.w * SCALE, 9), h = e.h * SCALE;
        el("rect", { x, y, width: w, height: h, rx: 2, fill: "#fef3c7", stroke: "#d97706", "stroke-width": 1.6 }, grp);
        el("line", { x1: x + 2, y1: y + h * 0.35, x2: x + w - 2, y2: y + h * 0.35, stroke: "#d97706", "stroke-width": 1 }, grp);
        el("line", { x1: x + 2, y1: y + h * 0.65, x2: x + w - 2, y2: y + h * 0.65, stroke: "#d97706", "stroke-width": 1 }, grp);
        const t = el("text", {
          x: x - 6, y: y + h / 2 + 3,
          fill: "#b45309", "font-size": 9, "font-weight": 700, "text-anchor": "end",
        }, grp);
        t.textContent = "Tablero";
      } else if (e.type === "meter") {
        const cx = tx(e.x), cy = ty(e.y);
        el("circle", { cx, cy, r: 7.5, fill: "#fef3c7", stroke: "#d97706", "stroke-width": 1.8 }, grp);
        const bolt = el("text", { x: cx, y: cy + 3.2, fill: "#b45309", "font-size": 9, "font-weight": 800, "text-anchor": "middle" }, grp);
        bolt.textContent = "⚡";
        const t = el("text", { x: cx + 11, y: cy + 3, fill: "#b45309", "font-size": 9, "font-weight": 700 }, grp);
        t.textContent = "Medidor luz";
      }

      wireInteractive(grp, {
        id: e.id,
        category: "Eléctrico",
        badgeColor: "#d97706",
        name: e.label,
        dimensions: `Coordenada: X ${e.x.toFixed(2)} m · Y ${e.y.toFixed(2)} m`,
        note: e.note,
      }, callbacks);
    }
  }

  function drawTick(parent, x, y) {
    el("line", {
      x1: x - 3.5, y1: y + 3.5, x2: x + 3.5, y2: y - 3.5,
      stroke: "#475569", "stroke-width": 1.2,
    }, parent);
  }

  function drawDimensions(root, dimensions) {
    const g = el("g", { id: "layer-dims", "pointer-events": "none" }, root);
    for (const d of dimensions) {
      if (d.axis === "h") {
        const y = ty(d.y);
        const x1 = tx(d.x1);
        const x2 = tx(d.x2);
        el("line", { x1, y1: y, x2, y2: y, stroke: "#64748b", "stroke-width": 1 }, g);
        el("line", { x1, y1: y - 4, x2: x1, y2: y + 4, stroke: "#94a3b8", "stroke-width": 0.9 }, g);
        el("line", { x1: x2, y1: y - 4, x2: x2, y2: y + 4, stroke: "#94a3b8", "stroke-width": 0.9 }, g);
        drawTick(g, x1, y);
        drawTick(g, x2, y);

        const textY = d.side === "bottom" ? y + 12 : y - 5;
        const lbl = el("text", {
          x: (x1 + x2) / 2, y: textY,
          fill: "#334155", "font-size": 9.2, "font-weight": 650,
          "text-anchor": "middle",
          "paint-order": "stroke", stroke: "rgba(255,255,255,0.85)", "stroke-width": 3, "stroke-linejoin": "round",
        }, g);
        lbl.textContent = d.text;
      } else {
        const x = tx(d.x);
        const y1 = ty(d.y1);
        const y2 = ty(d.y2);
        el("line", { x1: x, y1, x2: x, y2, stroke: "#64748b", "stroke-width": 1 }, g);
        el("line", { x1: x - 4, y1, x2: x + 4, y2: y1, stroke: "#94a3b8", "stroke-width": 0.9 }, g);
        el("line", { x1: x - 4, y1: y2, x2: x + 4, y2: y2, stroke: "#94a3b8", "stroke-width": 0.9 }, g);
        drawTick(g, x, y1);
        drawTick(g, x, y2);

        const lbl = el("text", {
          x: x + (d.side === "left" ? -7 : 7),
          y: (y1 + y2) / 2 + 3,
          fill: "#334155", "font-size": 9.2, "font-weight": 650,
          "text-anchor": d.side === "left" ? "end" : "start",
          "paint-order": "stroke", stroke: "rgba(255,255,255,0.85)", "stroke-width": 3, "stroke-linejoin": "round",
        }, g);
        lbl.textContent = d.text;
      }
    }
  }

  function drawNorthArrow(root, widthM) {
    const cx = PAD_X + widthM * SCALE + 62;
    const cy = 46;
    const g = el("g", { id: "layer-north", transform: `translate(${cx}, ${cy})`, "pointer-events": "none" }, root);
    el("circle", { cx: 0, cy: 0, r: 20, fill: "#ffffff", stroke: "#cbd5e1", "stroke-width": 1.2 }, g);
    el("polygon", { points: "0,-15 5.5,5 0,1.5", fill: "#0f172a" }, g);
    el("polygon", { points: "0,-15 -5.5,5 0,1.5", fill: "#94a3b8" }, g);
    const t = el("text", {
      x: 0, y: 31, "text-anchor": "middle",
      fill: "#0f172a", "font-size": 10.5, "font-weight": 800,
    }, g);
    t.textContent = "N";
  }

  function drawScaleBar(root, heightM) {
    const startX = PAD_X;
    const baseY = PAD_Y + heightM * SCALE + 64;
    const g = el("g", { id: "layer-scale", "pointer-events": "none" }, root);
    const segW = SCALE; // 1 metro

    for (let i = 0; i < 3; i++) {
      el("rect", {
        x: startX + i * segW, y: baseY, width: segW, height: 6,
        fill: i % 2 === 0 ? "#1e293b" : "#ffffff",
        stroke: "#1e293b", "stroke-width": 1,
      }, g);
    }
    for (let i = 0; i <= 3; i++) {
      const lbl = el("text", {
        x: startX + i * segW, y: baseY - 4,
        fill: "#475569", "font-size": 8.5, "font-weight": 650,
        "text-anchor": "middle",
      }, g);
      lbl.textContent = i === 3 ? "3 m" : `${i}`;
    }
    const caption = el("text", {
      x: startX + 3 * segW + 10, y: baseY + 5,
      fill: "#64748b", "font-size": 8.5, "font-weight": 600,
    }, g);
    caption.textContent = "Escala gráfica (1 cuadro = 1.00 m)";
  }

  window.CasaPlan = window.CasaPlan || {};
  window.CasaPlan.COORDS = { SCALE, PAD_X, PAD_Y, tx, ty, toMeters };
  window.CasaPlan.svgUtils = { el, addTitle, wireInteractive };
  window.CasaPlan.renderPlan = function renderPlan(svgEl, data, callbacks = {}) {
    svgEl.innerHTML = "";
    const totalW = data.lot.widthM * SCALE + PAD_X * 2 + 24;
    const totalH = data.lot.heightM * SCALE + PAD_Y * 2 + 12;
    svgEl.setAttribute("viewBox", `0 0 ${totalW} ${totalH}`);

    drawDefs(svgEl);
    drawContextStrips(svgEl, data.lot);
    drawGrid(svgEl, data.lot.widthM, data.lot.heightM);
    drawLot(svgEl, data.lot);
    drawRooms(svgEl, data.rooms, data.houseFootprint, callbacks);
    drawWalls(svgEl, data.walls);
    drawOfficialCadastreShadow(svgEl, data.officialCadastre, callbacks);
    drawColumns(svgEl, data.columns, callbacks);
    drawExteriorObjects(svgEl, data.exteriorObjects, callbacks);
    drawSanitary(svgEl, data.sanitary, callbacks);
    drawElectric(svgEl, data.electric, callbacks);
    drawDimensions(svgEl, data.dimensions);
    drawNorthArrow(svgEl, data.lot.widthM);
    drawScaleBar(svgEl, data.lot.heightM);

    // Capa reservada al tope para herramientas interactivas (regla de medición)
    el("g", { id: "layer-measure", "pointer-events": "none" }, svgEl);
  };
})();
