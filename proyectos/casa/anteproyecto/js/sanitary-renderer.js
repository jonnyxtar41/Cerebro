/**
 * Renderizador SVG modular para el Plano Hidrosanitario.
 * Reutiliza window.CasaPlan.COORDS y window.CasaPlan.svgUtils.
 * Expone window.CasaPlan.renderSanitaryPlanLayer.
 */
(function () {
  const NETWORK_STYLES = {
    potable: {
      layerId: "layer-san-potable",
      label: "Agua potable (fría)",
      color: "#0284c7",
      strokeWidth: 2.6,
      badgeBg: "#e0f2fe",
    },
    greywater: {
      layerId: "layer-san-greywater",
      label: "Aguas grises / jabonosas",
      color: "#0d9488",
      strokeWidth: 3.1,
      badgeBg: "#ccfbf1",
    },
    blackwater: {
      layerId: "layer-san-blackwater",
      label: "Aguas negras / fecales",
      color: "#b45309",
      strokeWidth: 4.0,
      badgeBg: "#fef3c7",
    },
  };

  function statusTag(status) {
    if (status === "confirmado") return "Confirmado en sitio";
    if (status === "pendiente") return "Recomendación / pendiente";
    return "Esquemático (por verificar)";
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
      points: "5,0 -3.5,-3.2 -2,0 -3.5,3.2",
      fill: color,
      stroke: "#ffffff",
      "stroke-width": 0.7,
      transform: `translate(${mx}, ${my}) rotate(${angle})`,
      "pointer-events": "none",
    }, parent);
  }

  function drawPipe(parent, pipe, netStyle, coords, utils, callbacks) {
    const { tx, ty } = coords;
    const { el, wireInteractive } = utils;
    const grp = el("g", { class: "symbol-item san-pipe" }, parent);
    const isDashed = pipe.status !== "confirmado";
    const dash = isDashed ? "7 4" : "";

    const pts = toPolylinePoints(pipe.points, tx, ty);
    // Área invisible amplia para facilitar hover/clic
    el("polyline", {
      points: pts,
      fill: "none",
      stroke: "transparent",
      "stroke-width": 12,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
    }, grp);

    // Halo blanco para legibilidad sobre muros o cotas
    el("polyline", {
      points: pts,
      fill: "none",
      stroke: "rgba(255,255,255,0.85)",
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

    // Ramales secundarios (ej. derivaciones en baño)
    for (const branch of pipe.branches || []) {
      const bPts = toPolylinePoints(branch, tx, ty);
      el("polyline", {
        points: bPts,
        fill: "none",
        stroke: netStyle.color,
        "stroke-width": Math.max(netStyle.strokeWidth - 0.5, 2),
        "stroke-dasharray": dash,
        "stroke-linecap": "round",
      }, grp);
    }

    // Flechas de sentido de flujo en los tramos principales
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
        "font-size": 8.4,
        "font-weight": 750,
        "text-anchor": "middle",
        "paint-order": "stroke",
        stroke: "rgba(255,255,255,0.95)",
        "stroke-width": 3.2,
        "stroke-linejoin": "round",
        transform: pipe.label.rotate ? `rotate(${pipe.label.rotate} ${lx} ${ly})` : "",
        "pointer-events": "none",
      }, grp);
      t.textContent = pipe.label.text;
    }

    wireInteractive(grp, {
      id: pipe.id,
      category: `${netStyle.label} · ${statusTag(pipe.status)}`,
      badgeColor: netStyle.color,
      name: pipe.name,
      dimensions: `${pipe.diameter} · ${pipe.material}`,
      note: pipe.note,
    }, callbacks);
  }

  function drawNode(parent, node, coords, utils, callbacks) {
    const { tx, ty } = coords;
    const { el, wireInteractive } = utils;
    const cx = tx(node.x);
    const cy = ty(node.y);
    const grp = el("g", { class: "symbol-item san-node" }, parent);

    let badgeColor = "#0284c7";
    let category = "Punto sanitario";

    if (node.kind === "meter") {
      badgeColor = "#0284c7";
      category = `Agua potable · ${statusTag(node.status)}`;
      el("rect", {
        x: cx - 9, y: cy - 7, width: 18, height: 14, rx: 3,
        fill: "#0284c7", stroke: "#ffffff", "stroke-width": 1.6,
      }, grp);
      const t = el("text", {
        x: cx, y: cy + 3, fill: "#ffffff", "font-size": 7.5, "font-weight": 800, "text-anchor": "middle",
      }, grp);
      t.textContent = "M";
      const lbl = el("text", {
        x: cx + 12, y: cy + 3, fill: "#0369a1", "font-size": 8.6, "font-weight": 750,
        "paint-order": "stroke", stroke: "rgba(255,255,255,0.94)", "stroke-width": 2.8,
      }, grp);
      lbl.textContent = "Medidor";
    } else if (node.kind === "manhole") {
      badgeColor = "#b45309";
      category = `Registro exterior · ${statusTag(node.status)}`;
      el("circle", { cx, cy, r: 8.5, fill: "#ffffff", stroke: "#b45309", "stroke-width": 2.2 }, grp);
      el("circle", { cx, cy, r: 4, fill: "#fef3c7", stroke: "#b45309", "stroke-width": 1 }, grp);
      const lbl = el("text", {
        x: cx, y: cy + 17, fill: "#92400e", "font-size": 8.5, "font-weight": 800, "text-anchor": "middle",
        "paint-order": "stroke", stroke: "rgba(255,255,255,0.94)", "stroke-width": 2.8,
      }, grp);
      lbl.textContent = node.code;
    } else if (node.kind === "manhole-square") {
      badgeColor = "#b45309";
      category = `Registro en patio · ${statusTag(node.status)}`;
      el("rect", {
        x: cx - 8.5, y: cy - 8.5, width: 17, height: 17, rx: 2,
        fill: "#ffffff", stroke: "#b45309", "stroke-width": 2.2,
      }, grp);
      el("rect", {
        x: cx - 4, y: cy - 4, width: 8, height: 8, rx: 1,
        fill: "#fef3c7", stroke: "#b45309", "stroke-width": 1,
      }, grp);
      const lbl = el("text", {
        x: cx, y: cy + 18, fill: "#92400e", "font-size": 8.2, "font-weight": 800, "text-anchor": "middle",
        "paint-order": "stroke", stroke: "rgba(255,255,255,0.94)", "stroke-width": 2.8,
      }, grp);
      lbl.textContent = node.code;
    } else if (node.kind === "laundry") {
      badgeColor = "#0d9488";
      category = `Lavadero · ${statusTag(node.status)}`;
      el("circle", { cx, cy, r: 6.5, fill: "#ccfbf1", stroke: "#0d9488", "stroke-width": 1.8 }, grp);
      el("text", {
        x: cx, y: cy + 2.5, fill: "#0f766e", "font-size": 6.5, "font-weight": 800, "text-anchor": "middle",
      }, grp).textContent = "S";
    } else if (node.kind === "patio-drain") {
      badgeColor = "#0d9488";
      category = `Rejilla de patio · ${statusTag(node.status)}`;
      el("circle", { cx, cy, r: 6.5, fill: "#ccfbf1", stroke: "#0d9488", "stroke-width": 1.8 }, grp);
      el("line", { x1: cx - 4, y1: cy, x2: cx + 4, y2: cy, stroke: "#0d9488", "stroke-width": 1.1 }, grp);
      el("line", { x1: cx, y1: cy - 4, x2: cx, y2: cy + 4, stroke: "#0d9488", "stroke-width": 1.1 }, grp);
      const lbl = el("text", {
        x: cx + 10, y: cy + 3, fill: "#0f766e", "font-size": 8.2, "font-weight": 750,
        "paint-order": "stroke", stroke: "rgba(255,255,255,0.94)", "stroke-width": 2.8,
      }, grp);
      lbl.textContent = "Rejilla patio";
    } else if (node.kind === "wc-point") {
      badgeColor = "#b45309";
      category = `Descarga Ø 4" · ${statusTag(node.status)}`;
      el("circle", { cx, cy, r: 6.5, fill: "#fef3c7", stroke: "#b45309", "stroke-width": 2 }, grp);
      el("circle", { cx, cy, r: 2.5, fill: "#b45309" }, grp);
    } else if (node.kind === "trap" || node.kind === "drain") {
      badgeColor = "#0d9488";
      category = `Desagüe / Sifón · ${statusTag(node.status)}`;
      el("circle", { cx, cy, r: 5.5, fill: "#ccfbf1", stroke: "#0d9488", "stroke-width": 1.8 }, grp);
      el("text", {
        x: cx, y: cy + 2.5, fill: "#0f766e", "font-size": 6.5, "font-weight": 800, "text-anchor": "middle",
      }, grp).textContent = "S";
    } else if (node.kind === "warning") {
      badgeColor = "#dc2626";
      category = "Pendiente / Recomendación";
      el("circle", { cx, cy, r: 7.5, fill: "#fef2f2", stroke: "#dc2626", "stroke-width": 1.8 }, grp);
      el("text", {
        x: cx, y: cy + 3, fill: "#dc2626", "font-size": 9.5, "font-weight": 900, "text-anchor": "middle",
      }, grp).textContent = "!";
      const lbl = el("text", {
        x: cx - 10, y: cy + 14, fill: "#b91c1c", "font-size": 8, "font-weight": 750, "text-anchor": "end",
        "paint-order": "stroke", stroke: "rgba(255,255,255,0.95)", "stroke-width": 2.8,
      }, grp);
      lbl.textContent = "Sin llave int.";
    }

    wireInteractive(grp, {
      id: node.id,
      category,
      badgeColor,
      name: node.name,
      dimensions: `${node.code} · ${node.diameter}`,
      note: node.note,
    }, callbacks);
  }

  window.CasaPlan = window.CasaPlan || {};
  window.CasaPlan.renderSanitaryPlanLayer = function renderSanitaryPlanLayer(svgEl, sanitaryData, callbacks = {}) {
    if (!svgEl || !sanitaryData) return null;
    const coords = window.CasaPlan.COORDS;
    const utils = window.CasaPlan.svgUtils;
    if (!coords || !utils) return null;

    const existing = svgEl.querySelector("#layer-sanitary-plan");
    if (existing) existing.remove();

    const rootLayer = utils.el("g", { id: "layer-sanitary-plan", style: "display:none" });
    const measureLayer = svgEl.querySelector("#layer-measure");
    if (measureLayer) {
      svgEl.insertBefore(rootLayer, measureLayer);
    } else {
      svgEl.appendChild(rootLayer);
    }

    const netGroups = {};
    for (const [netKey, style] of Object.entries(NETWORK_STYLES)) {
      netGroups[netKey] = utils.el("g", { id: style.layerId }, rootLayer);
    }
    const nodesGroup = utils.el("g", { id: "layer-san-nodes" }, rootLayer);

    for (const pipe of sanitaryData.pipes || []) {
      const style = NETWORK_STYLES[pipe.network];
      const targetGroup = netGroups[pipe.network];
      if (!style || !targetGroup) continue;
      drawPipe(targetGroup, pipe, style, coords, utils, callbacks);
    }

    for (const node of sanitaryData.nodes || []) {
      drawNode(nodesGroup, node, coords, utils, callbacks);
    }

    return rootLayer;
  };
})();
