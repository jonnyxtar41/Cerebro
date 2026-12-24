/**
 * Renderizador SVG modular para el Plano Hidrosanitario del Prototipo (3 plantas).
 * Reutiliza window.CasaPlan.COORDS y window.CasaPlan.svgUtils de prototipo-renderer.js.
 * Expone window.CasaPlan.renderPrototipoSanitaryLayer.
 */
(function () {
  const NETWORK_STYLES = {
    potable: {
      layerId: "layer-san-potable",
      label: "Agua potable (fría)",
      color: "#0284c7",
      strokeWidth: 2.6,
    },
    hotwater: {
      layerId: "layer-san-hotwater",
      label: "Agua caliente (CPVC/PPR)",
      color: "#ef4444",
      strokeWidth: 2.3,
    },
    greywater: {
      layerId: "layer-san-greywater",
      label: "Aguas grises / jabonosas",
      color: "#0d9488",
      strokeWidth: 3.0,
    },
    blackwater: {
      layerId: "layer-san-blackwater",
      label: "Aguas negras / ventilación",
      color: "#b45309",
      strokeWidth: 3.8,
    },
    stormwater: {
      layerId: "layer-san-stormwater",
      label: "Aguas lluvias (indep.)",
      color: "#6366f1",
      strokeWidth: 2.8,
    },
  };

  function statusTag(status) {
    if (status === "existente") return "Existente reutilizado";
    if (status === "previsto") return "Reserva futura";
    return "Propuesto";
  }

  function toPolylinePoints(points, tx, ty) {
    return points.map((p) => `${tx(p[0])},${ty(p[1])}`).join(" ");
  }

  function drawFlowArrow(parent, p1, p2, color, tx, ty, el) {
    const x1 = tx(p1[0]);
    const y1 = ty(p1[1]);
    const x2 = tx(p2[0]);
    const y2 = ty(p2[1]);
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 22) return;

    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI;

    el("polygon", {
      points: "4.8,0 -3.2,-3.0 -1.8,0 -3.2,3.0",
      fill: color,
      stroke: "#ffffff",
      "stroke-width": 0.7,
      transform: `translate(${mx}, ${my}) rotate(${angle})`,
      "pointer-events": "none",
    }, parent);
  }

  function getRoutingLabel(routing) {
    if (!routing) return "";
    const meta = window.CasaPlan && window.CasaPlan.PROTOTIPO_SANITARIO_DATA && window.CasaPlan.PROTOTIPO_SANITARIO_DATA.meta;
    const labels = (meta && meta.routingLabels) || {};
    return labels[routing] || routing;
  }

  function drawWetWall(parent, ww, coords, utils, callbacks) {
    const { tx, ty, SCALE } = coords;
    const { el, wireInteractive } = utils;
    const grp = el("g", { class: "symbol-item san-wetwall" }, parent);
    const x = tx(ww.x);
    const y = ty(ww.y);
    const w = ww.w * SCALE;
    const h = ww.h * SCALE;

    el("rect", {
      x, y, width: w, height: h, rx: 1.5,
      fill: "rgba(14,165,233,0.18)",
      stroke: "#0284c7",
      "stroke-width": 1.3,
      "stroke-dasharray": "4 2.5",
    }, grp);

    if (ww.shortLabel) {
      const isVert = h > w;
      const cx = x + w / 2;
      const cy = y + h / 2;
      const t = el("text", {
        x: cx,
        y: cy + 2.5,
        fill: "#0369a1",
        "font-size": 7.0,
        "font-weight": 800,
        "text-anchor": "middle",
        "paint-order": "stroke",
        stroke: "rgba(255,255,255,0.92)",
        "stroke-width": 2.4,
        transform: isVert ? `rotate(-90 ${cx} ${cy})` : "",
        "pointer-events": "none",
      }, grp);
      t.textContent = ww.shortLabel;
    }

    wireInteractive(grp, {
      id: ww.id,
      category: "Pared húmeda / mocheta · 15 cm",
      badgeColor: "#0284c7",
      name: ww.label,
      dimensions: `${ww.w.toFixed(2)} m × ${ww.h.toFixed(2)} m (espesor recom. 15 cm)`,
      note: ww.note,
    }, callbacks);
  }

  function drawPipe(parent, pipe, netStyle, coords, utils, callbacks) {
    const { tx, ty } = coords;
    const { el, wireInteractive } = utils;
    const grp = el("g", { class: "symbol-item san-pipe" }, parent);
    const dash = pipe.status === "previsto" ? "6 4" : "";

    const pts = toPolylinePoints(pipe.points, tx, ty);
    el("polyline", {
      points: pts,
      fill: "none",
      stroke: "transparent",
      "stroke-width": 12,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
    }, grp);

    el("polyline", {
      points: pts,
      fill: "none",
      stroke: "rgba(255,255,255,0.88)",
      "stroke-width": netStyle.strokeWidth + 2.4,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "pointer-events": "none",
    }, grp);

    el("polyline", {
      points: pts,
      fill: "none",
      stroke: netStyle.color,
      "stroke-width": netStyle.strokeWidth,
      "stroke-dasharray": dash,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
    }, grp);

    for (const branch of pipe.branches || []) {
      const bPts = toPolylinePoints(branch, tx, ty);
      el("polyline", {
        points: bPts,
        fill: "none",
        stroke: "rgba(255,255,255,0.82)",
        "stroke-width": Math.max(netStyle.strokeWidth - 0.3, 2) + 1.8,
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        "pointer-events": "none",
      }, grp);
      el("polyline", {
        points: bPts,
        fill: "none",
        stroke: netStyle.color,
        "stroke-width": Math.max(netStyle.strokeWidth - 0.5, 1.9),
        "stroke-dasharray": dash,
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
      }, grp);
    }

    for (let i = 0; i < pipe.points.length - 1; i++) {
      drawFlowArrow(grp, pipe.points[i], pipe.points[i + 1], netStyle.color, tx, ty, el);
    }

    if (pipe.label) {
      const lx = tx(pipe.label.x);
      const ly = ty(pipe.label.y);
      const t = el("text", {
        x: lx,
        y: ly,
        fill: netStyle.color,
        "font-size": 7.9,
        "font-weight": 800,
        "text-anchor": "middle",
        "paint-order": "stroke",
        stroke: "rgba(255,255,255,0.96)",
        "stroke-width": 3,
        "stroke-linejoin": "round",
        transform: pipe.label.rotate ? `rotate(${pipe.label.rotate} ${lx} ${ly})` : "",
        "pointer-events": "none",
      }, grp);
      t.textContent = pipe.label.text;
    }

    const routingTxt = getRoutingLabel(pipe.routing);
    wireInteractive(grp, {
      id: pipe.id,
      category: `${netStyle.label} · ${statusTag(pipe.status)}`,
      badgeColor: netStyle.color,
      name: pipe.name,
      dimensions: `${pipe.diameter} · ${pipe.material}${routingTxt ? ` · ${routingTxt}` : ""}`,
      note: pipe.note,
    }, callbacks);
  }

  function addHaloLabel(parent, el, x, y, text, color, anchor = "middle", size = 7.6) {
    const lbl = el("text", {
      x, y,
      fill: color,
      "font-size": size,
      "font-weight": 800,
      "text-anchor": anchor,
      "paint-order": "stroke",
      stroke: "rgba(255,255,255,0.96)",
      "stroke-width": 2.8,
      "stroke-linejoin": "round",
      "pointer-events": "none",
    }, parent);
    lbl.textContent = text;
  }

  function drawNode(parent, node, coords, utils, callbacks) {
    const { tx, ty } = coords;
    const { el, wireInteractive } = utils;
    const cx = tx(node.x);
    const cy = ty(node.y);
    const grp = el("g", { class: "symbol-item san-node" }, parent);
    const isPrev = node.status === "previsto";
    const dash = isPrev ? "3 2" : "";

    let badgeColor = "#0284c7";
    let category = `Punto sanitario · ${statusTag(node.status)}`;

    switch (node.kind) {
      case "meter": {
        badgeColor = "#0284c7";
        category = `Medidor agua · ${statusTag(node.status)}`;
        el("rect", {
          x: cx - 9, y: cy - 7, width: 18, height: 14, rx: 3,
          fill: "#0284c7", stroke: "#ffffff", "stroke-width": 1.6,
        }, grp);
        el("text", { x: cx, y: cy + 3, fill: "#ffffff", "font-size": 7.5, "font-weight": 800, "text-anchor": "middle" }, grp).textContent = "M";
        addHaloLabel(grp, el, cx + 13, cy + 3, "MED", "#0369a1", "start", 8);
        break;
      }
      case "manhole": {
        badgeColor = "#b45309";
        category = `Registro exterior · ${statusTag(node.status)}`;
        el("circle", { cx, cy, r: 8.5, fill: "#ffffff", stroke: "#b45309", "stroke-width": 2.2 }, grp);
        el("circle", { cx, cy, r: 4, fill: "#fef3c7", stroke: "#b45309", "stroke-width": 1 }, grp);
        addHaloLabel(grp, el, cx, cy + 17, node.code, "#92400e", "middle", 7.8);
        break;
      }
      case "manhole-square": {
        badgeColor = "#b45309";
        category = `Registro patio · ${statusTag(node.status)}`;
        el("rect", { x: cx - 8.5, y: cy - 8.5, width: 17, height: 17, rx: 2, fill: "#ffffff", stroke: "#b45309", "stroke-width": 2.2 }, grp);
        el("rect", { x: cx - 4, y: cy - 4, width: 8, height: 8, rx: 1, fill: "#fef3c7", stroke: "#b45309", "stroke-width": 1 }, grp);
        addHaloLabel(grp, el, cx, cy + 17, node.code, "#92400e", "middle", 7.6);
        break;
      }
      case "grease-trap": {
        badgeColor = "#0d9488";
        category = `Trampa de grasa · ${statusTag(node.status)}`;
        el("rect", { x: cx - 10, y: cy - 7, width: 20, height: 14, rx: 2, fill: "#ccfbf1", stroke: "#0f766e", "stroke-width": 1.8 }, grp);
        el("line", { x1: cx, y1: cy - 7, x2: cx, y2: cy + 7, stroke: "#0f766e", "stroke-width": 1.1, "stroke-dasharray": "2 1.5" }, grp);
        el("text", { x: cx, y: cy + 2.7, fill: "#0f766e", "font-size": 6.6, "font-weight": 800, "text-anchor": "middle" }, grp).textContent = "TG";
        addHaloLabel(grp, el, cx, cy - 11, node.code, "#0f766e", "middle", 7.2);
        break;
      }
      case "cistern": {
        badgeColor = "#0284c7";
        category = `Cisterna / bomba · ${statusTag(node.status)}`;
        el("rect", { x: cx - 19, y: cy - 11, width: 38, height: 22, rx: 4, fill: "#e0f2fe", stroke: "#0369a1", "stroke-width": 2 }, grp);
        el("path", {
          d: `M ${cx - 13} ${cy + 5} Q ${cx - 6} ${cy + 2} ${cx} ${cy + 5} T ${cx + 13} ${cy + 5}`,
          fill: "none", stroke: "#0284c7", "stroke-width": 1.2,
        }, grp);
        el("text", { x: cx, y: cy - 1.5, fill: "#0369a1", "font-size": 7.5, "font-weight": 850, "text-anchor": "middle" }, grp).textContent = "CIS";
        addHaloLabel(grp, el, cx, cy + 20, "2.5 m³ + bomba", "#0369a1", "middle", 7.2);
        break;
      }
      case "heater": {
        badgeColor = "#ef4444";
        category = `Calefón exterior · ${statusTag(node.status)}`;
        el("rect", { x: cx - 10, y: cy - 8, width: 20, height: 16, rx: 3, fill: "#fee2e2", stroke: "#dc2626", "stroke-width": 1.8 }, grp);
        el("text", { x: cx, y: cy + 3, fill: "#b91c1c", "font-size": 6.8, "font-weight": 850, "text-anchor": "middle" }, grp).textContent = "CAL";
        break;
      }
      case "valve": {
        badgeColor = "#0284c7";
        category = `Válvula / llave · ${statusTag(node.status)}`;
        el("polygon", {
          points: `${cx - 8},${cy - 5} ${cx},${cy} ${cx - 8},${cy + 5} ${cx + 8},${cy - 5} ${cx + 8},${cy + 5} ${cx},${cy}`,
          fill: "#0284c7", stroke: "#ffffff", "stroke-width": 1,
        }, grp);
        el("circle", { cx, cy, r: 2.3, fill: "#ffffff", stroke: "#0369a1", "stroke-width": 1 }, grp);
        addHaloLabel(grp, el, cx - 12, cy + 3, node.code, "#0369a1", "end", 7.5);
        break;
      }
      case "cleanout": {
        badgeColor = "#b45309";
        category = `Tapón limpieza · ${statusTag(node.status)}`;
        el("rect", { x: cx - 6, y: cy - 6, width: 12, height: 12, rx: 2, fill: "#fef3c7", stroke: "#92400e", "stroke-width": 1.6 }, grp);
        el("text", { x: cx, y: cy + 2.5, fill: "#92400e", "font-size": 6.2, "font-weight": 850, "text-anchor": "middle" }, grp).textContent = "TL";
        break;
      }
      case "shaft":
      case "stack-down":
      case "stack-up": {
        const isPluvial = (node.code || "").startsWith("BP");
        badgeColor = isPluvial ? "#6366f1" : isPrev ? "#64748b" : "#991b1b";
        category = isPluvial
          ? `Bajante pluvial · ${statusTag(node.status)}`
          : `Ducto / bajante · ${statusTag(node.status)}`;
        const fill = isPluvial ? "#e0e7ff" : isPrev ? "#f8fafc" : "#fee2e2";
        el("rect", {
          x: cx - 10, y: cy - 10, width: 20, height: 20, rx: 3,
          fill, stroke: badgeColor, "stroke-width": 2, "stroke-dasharray": dash,
        }, grp);
        const arrow = node.kind === "stack-up" ? "↑" : node.kind === "stack-down" ? "↓" : "↕";
        el("text", { x: cx, y: cy + 3.2, fill: badgeColor, "font-size": 10.5, "font-weight": 900, "text-anchor": "middle" }, grp).textContent = arrow;
        addHaloLabel(grp, el, cx, cy - 13, node.code, badgeColor, "middle", 7.6);
        break;
      }
      case "vent": {
        badgeColor = "#4f46e5";
        category = `Ventilación sanitaria · ${statusTag(node.status)}`;
        el("circle", { cx, cy, r: 7.5, fill: "#eef2ff", stroke: "#4f46e5", "stroke-width": 1.8 }, grp);
        el("circle", { cx, cy, r: 4.5, fill: "none", stroke: "#4f46e5", "stroke-width": 1, "stroke-dasharray": "2 1.5" }, grp);
        el("text", { x: cx, y: cy + 2.8, fill: "#4338ca", "font-size": 6.8, "font-weight": 900, "text-anchor": "middle" }, grp).textContent = node.code;
        break;
      }
      case "wc-point": {
        badgeColor = isPrev ? "#92400e" : "#b45309";
        category = `Descarga inodoro · ${statusTag(node.status)}`;
        el("circle", { cx, cy, r: 6.5, fill: "#fef3c7", stroke: "#b45309", "stroke-width": 2, "stroke-dasharray": dash }, grp);
        el("circle", { cx, cy, r: 2.5, fill: "#b45309" }, grp);
        if (node.code) addHaloLabel(grp, el, cx, cy + 14, node.code, "#92400e", "middle", 6.8);
        break;
      }
      case "storm-drain": {
        badgeColor = "#6366f1";
        category = `Sumidero pluvial · ${statusTag(node.status)}`;
        el("rect", { x: cx - 7, y: cy - 7, width: 14, height: 14, rx: 2, fill: "#e0e7ff", stroke: "#4f46e5", "stroke-width": 1.8 }, grp);
        el("line", { x1: cx - 4.5, y1: cy, x2: cx + 4.5, y2: cy, stroke: "#4f46e5", "stroke-width": 1.1 }, grp);
        el("line", { x1: cx, y1: cy - 4.5, x2: cx, y2: cy + 4.5, stroke: "#4f46e5", "stroke-width": 1.1 }, grp);
        addHaloLabel(grp, el, cx, cy - 10, node.code, "#4338ca", "middle", 7.2);
        break;
      }
      case "patio-drain":
      case "drain": {
        badgeColor = "#0d9488";
        category = `Rejilla / desagüe · ${statusTag(node.status)}`;
        el("circle", { cx, cy, r: 6.0, fill: "#ccfbf1", stroke: "#0d9488", "stroke-width": 1.7 }, grp);
        el("line", { x1: cx - 3.8, y1: cy, x2: cx + 3.8, y2: cy, stroke: "#0d9488", "stroke-width": 1.1 }, grp);
        el("line", { x1: cx, y1: cy - 3.8, x2: cx, y2: cy + 3.8, stroke: "#0d9488", "stroke-width": 1.1 }, grp);
        if (node.kind === "patio-drain") addHaloLabel(grp, el, cx + 10, cy + 3, "RP", "#0f766e", "start", 7.2);
        break;
      }
      case "laundry":
      case "washer":
      case "trap":
      default: {
        badgeColor = isPrev ? "#0f766e" : "#0d9488";
        category = `Sifón / aparato · ${statusTag(node.status)}`;
        el("circle", { cx, cy, r: 5.8, fill: "#ccfbf1", stroke: "#0d9488", "stroke-width": 1.7, "stroke-dasharray": dash }, grp);
        el("text", { x: cx, y: cy + 2.5, fill: "#0f766e", "font-size": 6.4, "font-weight": 850, "text-anchor": "middle" }, grp).textContent =
          node.kind === "washer" ? "LV" : "S";
        break;
      }
    }

    wireInteractive(grp, {
      id: node.id,
      category,
      badgeColor,
      name: node.name,
      dimensions: `${node.code} · ${node.diameter}${node.heightM ? ` · ${node.heightM}` : ""}`,
      note: node.note,
    }, callbacks);
  }

  window.CasaPlan = window.CasaPlan || {};
  window.CasaPlan.renderPrototipoSanitaryLayer = function renderPrototipoSanitaryLayer(floorRoot, floorSanData, callbacks = {}) {
    if (!floorRoot || !floorSanData) return null;
    const coords = window.CasaPlan.COORDS;
    const utils = window.CasaPlan.svgUtils;
    if (!coords || !utils) return null;

    const existing = floorRoot.querySelector("#layer-sanitary-plan");
    if (existing) existing.remove();

    const rootLayer = utils.el("g", { id: "layer-sanitary-plan", style: "display:none" });
    const annotationsLayer = floorRoot.querySelector("#layer-annotations");
    if (annotationsLayer) {
      floorRoot.insertBefore(rootLayer, annotationsLayer);
    } else {
      floorRoot.appendChild(rootLayer);
    }

    const wetWallsGroup = utils.el("g", { id: "layer-san-wetwalls" }, rootLayer);
    for (const ww of floorSanData.wetWalls || []) {
      drawWetWall(wetWallsGroup, ww, coords, utils, callbacks);
    }

    const netGroups = {};
    for (const [netKey, style] of Object.entries(NETWORK_STYLES)) {
      netGroups[netKey] = utils.el("g", { id: style.layerId }, rootLayer);
    }
    const nodesGroup = utils.el("g", { id: "layer-san-nodes" }, rootLayer);

    for (const pipe of floorSanData.pipes || []) {
      const style = NETWORK_STYLES[pipe.network];
      const targetGroup = netGroups[pipe.network];
      if (!style || !targetGroup) continue;
      drawPipe(targetGroup, pipe, style, coords, utils, callbacks);
    }

    for (const node of floorSanData.nodes || []) {
      drawNode(nodesGroup, node, coords, utils, callbacks);
    }

    return rootLayer;
  };
})();
