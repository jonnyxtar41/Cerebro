/**
 * Renderizador SVG modular para el Plano Eléctrico.
 * Reutiliza window.CasaPlan.COORDS y window.CasaPlan.svgUtils.
 * Soporta canalización en arcos curvos (estándar eléctrico) y offsets de etiquetas.
 * Expone window.CasaPlan.renderElectricPlanLayer.
 */
(function () {
  const ROUTE_STYLES = {
    feeder: { color: "#d97706", width: 2.8, dash: "7 4", label: "Alimentador / Acometida" },
    circuit: { color: "#2563eb", width: 1.9, dash: "5 3", label: "Circuito derivado" },
    power220: { color: "#dc2626", width: 2.1, dash: "6 3", label: "Circuito dedicado 220V" },
    control: { color: "#7c3aed", width: 1.5, dash: "3 3", label: "Retorno interruptor → luz" },
  };

  function statusTag(status) {
    return status === "confirmado" ? "Confirmado en sitio" : "Esquemático (por verificar)";
  }

  /**
   * Construye un path SVG con arcos cuadráticos suaves entre cada par de puntos.
   * `bend` controla la curvatura perpendicular en px (positivo o negativo).
   */
  function buildCurvedPath(points, tx, ty, bend = 18) {
    if (!points || points.length < 2) return "";
    const pts = points.map((p) => ({ x: tx(p[0]), y: ty(p[1]) }));
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;

    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      // Escala suave para tramos cortos vs largos
      const arc = Math.sign(bend) * Math.min(Math.abs(bend), len * 0.28);
      const cx = (a.x + b.x) / 2 + nx * arc;
      const cy = (a.y + b.y) / 2 + ny * arc;
      d += ` Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
    }
    return d;
  }

  function buildStraightPath(points, tx, ty) {
    return points
      .map((p, idx) => `${idx === 0 ? "M" : "L"} ${tx(p[0]).toFixed(1)} ${ty(p[1]).toFixed(1)}`)
      .join(" ");
  }

  function drawRoutes(parent, routes, coords, utils, callbacks) {
    const { tx, ty } = coords;
    const { el, wireInteractive } = utils;

    for (const route of routes || []) {
      const style = ROUTE_STYLES[route.kind] || ROUTE_STYLES.circuit;
      const dash = route.status === "confirmado" ? "" : style.dash;
      const d = route.curved
        ? buildCurvedPath(route.points, tx, ty, route.bend ?? 18)
        : buildStraightPath(route.points, tx, ty);

      const grp = el("g", { class: "symbol-item elec-route" }, parent);

      el("path", {
        d,
        fill: "none",
        stroke: "transparent",
        "stroke-width": 11,
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
      }, grp);

      el("path", {
        d,
        fill: "none",
        stroke: "rgba(255,255,255,0.82)",
        "stroke-width": style.width + 2.0,
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        "pointer-events": "none",
      }, grp);

      el("path", {
        d,
        fill: "none",
        stroke: style.color,
        "stroke-width": style.width,
        "stroke-dasharray": dash,
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
      }, grp);

      wireInteractive(
        grp,
        {
          id: route.id,
          category: `${style.label} · ${statusTag(route.status)}`,
          badgeColor: style.color,
          name: route.name,
          dimensions: route.spec || "",
          note: route.note || "",
        },
        callbacks
      );
    }
  }

  function drawNodes(parent, nodes, coords, utils, callbacks) {
    const { tx, ty } = coords;
    const { el, wireInteractive } = utils;

    for (const node of nodes || []) {
      const cx = tx(node.x);
      const cy = ty(node.y);
      const grp = el("g", { class: "symbol-item elec-node" }, parent);

      if (node.kind === "meter") {
        el("circle", {
          cx, cy, r: 9.5,
          fill: "#fef3c7", stroke: "#b45309", "stroke-width": 2,
        }, grp);
        const t = el("text", {
          x: cx, y: cy + 3.2,
          fill: "#92400e", "font-size": 9, "font-weight": 800, "text-anchor": "middle",
        }, grp);
        t.textContent = node.code || "M";
      } else {
        el("rect", {
          x: cx - 10, y: cy - 7, width: 20, height: 14, rx: 2.5,
          fill: "#fef3c7", stroke: "#d97706", "stroke-width": 2,
        }, grp);
        el("line", {
          x1: cx - 7, y1: cy - 3, x2: cx + 7, y2: cy + 3,
          stroke: "#b45309", "stroke-width": 1.4,
        }, grp);
        const lbl = el("text", {
          x: cx, y: cy - 11,
          fill: "#92400e", "font-size": 8.5, "font-weight": 800, "text-anchor": "middle",
        }, grp);
        lbl.textContent = node.code || "TD";
      }

      wireInteractive(
        grp,
        {
          id: node.id,
          category: `Nodo eléctrico · ${statusTag(node.status)}`,
          badgeColor: "#d97706",
          name: node.name,
          dimensions: `${node.code} · X ${node.x.toFixed(2)} m, Y ${node.y.toFixed(2)} m`,
          note: node.note || "",
        },
        callbacks
      );
    }
  }

  function drawLights(parent, lights, coords, utils, callbacks) {
    const { tx, ty } = coords;
    const { el, wireInteractive } = utils;

    for (const lt of lights || []) {
      const cx = tx(lt.x);
      const cy = ty(lt.y);
      const grp = el("g", { class: "symbol-item elec-light" }, parent);

      el("circle", { cx, cy, r: 10, fill: "rgba(250, 204, 21, 0.25)", stroke: "none" }, grp);
      el("circle", { cx, cy, r: 6.5, fill: "#fef08a", stroke: "#ca8a04", "stroke-width": 1.8 }, grp);
      el("line", { x1: cx - 4.5, y1: cy - 4.5, x2: cx + 4.5, y2: cy + 4.5, stroke: "#a16207", "stroke-width": 1.3 }, grp);
      el("line", { x1: cx + 4.5, y1: cy - 4.5, x2: cx - 4.5, y2: cy + 4.5, stroke: "#a16207", "stroke-width": 1.3 }, grp);

      if (lt.code) {
        const lbl = el("text", {
          x: cx + (lt.labelDx || 0),
          y: cy + (lt.labelDy ?? -9.5),
          fill: "#854d0e", "font-size": 8, "font-weight": 700, "text-anchor": "middle",
        }, grp);
        lbl.textContent = lt.code;
      }

      wireInteractive(
        grp,
        {
          id: lt.id,
          category: `Luminaria · ${lt.circuit || "Sin circuito"}`,
          badgeColor: "#ca8a04",
          name: lt.name,
          dimensions: `${lt.code || "L"} · X ${lt.x.toFixed(2)} m, Y ${lt.y.toFixed(2)} m`,
          note: lt.note || "",
        },
        callbacks
      );
    }
  }

  function drawSwitches(parent, switches, coords, utils, callbacks) {
    const { tx, ty } = coords;
    const { el, wireInteractive } = utils;

    for (const sw of switches || []) {
      const cx = tx(sw.x);
      const cy = ty(sw.y);
      const grp = el("g", { class: "symbol-item elec-switch" }, parent);

      el("circle", { cx, cy, r: 5.5, fill: "#ffffff", stroke: "#7c3aed", "stroke-width": 1.8 }, grp);
      el("line", { x1: cx + 3.5, y1: cy - 3.5, x2: cx + 9, y2: cy - 9, stroke: "#7c3aed", "stroke-width": 1.6 }, grp);
      if (sw.kind === "doble") {
        el("line", { x1: cx + 5.5, y1: cy - 1.5, x2: cx + 10.5, y2: cy - 6.5, stroke: "#7c3aed", "stroke-width": 1.4 }, grp);
      }

      const tag = sw.code || "S";
      const lbl = el("text", {
        x: cx + (sw.labelDx ?? -11),
        y: cy + (sw.labelDy ?? 3),
        fill: "#5b21b6", "font-size": 8, "font-weight": 800, "text-anchor": "middle",
      }, grp);
      lbl.textContent = tag;

      const ctrlText = sw.controls && sw.controls.length ? `Controla: ${sw.controls.join(", ")}` : "";
      wireInteractive(
        grp,
        {
          id: sw.id,
          category: `Encendido (${sw.kind || "simple"})`,
          badgeColor: "#7c3aed",
          name: sw.name,
          dimensions: `${tag} · X ${sw.x.toFixed(2)} m, Y ${sw.y.toFixed(2)} m`,
          note: [ctrlText, sw.note].filter(Boolean).join(" · "),
        },
        callbacks
      );
    }
  }

  function drawOutlets(parent, outlets, coords, utils, callbacks) {
    const { tx, ty } = coords;
    const { el, wireInteractive } = utils;

    for (const out of outlets || []) {
      const cx = tx(out.x);
      const cy = ty(out.y);
      const grp = el("g", { class: "symbol-item elec-outlet" }, parent);
      const color = out.kind === "220v" ? "#dc2626" : "#0284c7";

      el("circle", { cx, cy, r: 5.5, fill: "#ffffff", stroke: color, "stroke-width": 1.8 }, grp);
      el("line", { x1: cx - 2, y1: cy - 2.5, x2: cx - 2, y2: cy + 2.5, stroke: color, "stroke-width": 1.3 }, grp);
      el("line", { x1: cx + 2, y1: cy - 2.5, x2: cx + 2, y2: cy + 2.5, stroke: color, "stroke-width": 1.3 }, grp);

      if (out.code) {
        const lbl = el("text", {
          x: cx + (out.labelDx ?? 12),
          y: cy + (out.labelDy ?? 3),
          fill: color, "font-size": 7.8, "font-weight": 700, "text-anchor": "middle",
        }, grp);
        lbl.textContent = out.code;
      }

      wireInteractive(
        grp,
        {
          id: out.id,
          category: `Tomacorriente (${(out.kind || "110v").toUpperCase()})`,
          badgeColor: color,
          name: out.name,
          dimensions: `${out.code || "T"} · X ${out.x.toFixed(2)} m, Y ${out.y.toFixed(2)} m`,
          note: [out.circuit, out.note].filter(Boolean).join(" · "),
        },
        callbacks
      );
    }
  }

  window.CasaPlan = window.CasaPlan || {};
  window.CasaPlan.renderElectricPlanLayer = function renderElectricPlanLayer(svgEl, data, callbacks = {}) {
    const { COORDS, svgUtils } = window.CasaPlan;
    if (!svgEl || !data || !COORDS || !svgUtils) return;

    const { el } = svgUtils;
    const anchor = svgEl.querySelector("#layer-measure");
    const root = el("g", { id: "layer-electric-plan" }, null);
    if (anchor) {
      svgEl.insertBefore(root, anchor);
    } else {
      svgEl.appendChild(root);
    }

    const routesLayer = el("g", { id: "layer-elec-routes" }, root);
    const lightsLayer = el("g", { id: "layer-elec-lights" }, root);
    const switchesLayer = el("g", { id: "layer-elec-switches" }, root);
    const outletsLayer = el("g", { id: "layer-elec-outlets" }, root);
    const panelLayer = el("g", { id: "layer-elec-panel" }, root);

    drawRoutes(routesLayer, data.routes, COORDS, svgUtils, callbacks);
    drawLights(lightsLayer, data.lights, COORDS, svgUtils, callbacks);
    drawSwitches(switchesLayer, data.switches, COORDS, svgUtils, callbacks);
    drawOutlets(outletsLayer, data.outlets, COORDS, svgUtils, callbacks);
    drawNodes(panelLayer, data.nodes, COORDS, svgUtils, callbacks);
  };
})();
