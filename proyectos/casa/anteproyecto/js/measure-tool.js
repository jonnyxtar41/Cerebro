/**
 * Módulo de coordenadas en vivo (X, Y en metros) y herramienta de medición 2-puntos.
 * Totalmente independiente del renderizador; usa window.CasaPlan.COORDS y panZoom.screenToSvg.
 */
(function () {
  const SVG_NS = "http://www.w3.org/2000/svg";

  function el(tag, attrs = {}, parent = null) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      node.setAttribute(k, v);
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  window.CasaPlan = window.CasaPlan || {};
  window.CasaPlan.initMeasureTool = function initMeasureTool(svgEl, { panZoom, toggleBtn, coordsEl, statusEl, onActivate }) {
    const { COORDS } = window.CasaPlan;
    const layer = svgEl.querySelector("#layer-measure");
    if (!layer || !panZoom || !COORDS) return null;

    const state = {
      active: false,
      p1: null,
      p2: null,
      hover: null,
    };

    function clearDrawing() {
      layer.innerHTML = "";
    }

    function updateStatus() {
      if (!statusEl) return;
      if (!state.active) {
        statusEl.textContent = "Rueda: zoom · Arrastrar: mover · Clic: inspeccionar";
        return;
      }
      if (!state.p1) {
        statusEl.textContent = "Regla activa: haz clic en el punto inicial (Esc para salir)";
      } else if (!state.p2) {
        statusEl.textContent = "Haz clic en el punto final para fijar la medida (Esc para cancelar)";
      } else {
        const dx = Math.abs(state.p2.x - state.p1.x);
        const dy = Math.abs(state.p2.y - state.p1.y);
        const dist = Math.hypot(dx, dy);
        statusEl.textContent = `Medida: ${dist.toFixed(2)} m (ΔX ${dx.toFixed(2)} m · ΔY ${dy.toFixed(2)} m) — Clic para nueva medida`;
      }
    }

    function renderMeasurement() {
      clearDrawing();
      if (!state.active || !state.p1) return;
      const end = state.p2 || state.hover;
      if (!end) {
        el("circle", {
          cx: COORDS.tx(state.p1.x), cy: COORDS.ty(state.p1.y), r: 4.5,
          fill: "#e11d48", stroke: "#ffffff", "stroke-width": 1.5,
        }, layer);
        return;
      }

      const x1 = COORDS.tx(state.p1.x);
      const y1 = COORDS.ty(state.p1.y);
      const x2 = COORDS.tx(end.x);
      const y2 = COORDS.ty(end.y);

      // Guías ortogonales sutiles
      el("line", {
        x1, y1, x2, y2: y1,
        stroke: "#fda4af", "stroke-width": 1, "stroke-dasharray": "3 3",
      }, layer);
      el("line", {
        x1: x2, y1, x2, y2,
        stroke: "#fda4af", "stroke-width": 1, "stroke-dasharray": "3 3",
      }, layer);

      // Línea principal de medición
      el("line", {
        x1, y1, x2, y2,
        stroke: "#e11d48", "stroke-width": 2,
        "stroke-dasharray": state.p2 ? "" : "6 3",
      }, layer);

      // Puntos extremos
      el("circle", { cx: x1, cy: y1, r: 4.5, fill: "#e11d48", stroke: "#ffffff", "stroke-width": 1.5 }, layer);
      el("circle", { cx: x2, cy: y2, r: 4.5, fill: "#e11d48", stroke: "#ffffff", "stroke-width": 1.5 }, layer);

      // Etiqueta flotante con distancia exacta
      const dx = Math.abs(end.x - state.p1.x);
      const dy = Math.abs(end.y - state.p1.y);
      const dist = Math.hypot(dx, dy);
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2 - 12;
      const labelText = `${dist.toFixed(2)} m`;
      const pillW = Math.max(54, labelText.length * 7.2 + 12);

      el("rect", {
        x: mx - pillW / 2, y: my - 11, width: pillW, height: 18, rx: 4,
        fill: "#be123c", stroke: "#ffffff", "stroke-width": 1,
      }, layer);
      const txt = el("text", {
        x: mx, y: my + 1.5,
        fill: "#ffffff", "font-size": 10, "font-weight": 700, "text-anchor": "middle",
      }, layer);
      txt.textContent = labelText;
    }

    function setActive(next) {
      state.active = next;
      if (state.active && typeof onActivate === "function") {
        onActivate();
      }
      state.p1 = null;
      state.p2 = null;
      state.hover = null;
      clearDrawing();
      svgEl.classList.toggle("is-measuring", state.active);
      if (toggleBtn) {
        toggleBtn.classList.toggle("is-active", state.active);
        toggleBtn.setAttribute("aria-pressed", String(state.active));
      }
      updateStatus();
    }

    function getMeterPoint(e) {
      const svgPt = panZoom.screenToSvg(e.clientX, e.clientY);
      const m = COORDS.toMeters(svgPt.x, svgPt.y);
      // Redondeo a 1 cm (0.01 m) para lectura limpia
      return {
        x: Math.round(m.x * 100) / 100,
        y: Math.round(m.y * 100) / 100,
      };
    }

    svgEl.addEventListener("pointermove", (e) => {
      const pt = getMeterPoint(e);
      if (coordsEl) {
        coordsEl.textContent = `X ${pt.x.toFixed(2)} m · Y ${pt.y.toFixed(2)} m`;
      }
      if (state.active && state.p1 && !state.p2) {
        state.hover = pt;
        renderMeasurement();
      }
    });

    svgEl.addEventListener("pointerleave", () => {
      if (coordsEl) coordsEl.textContent = "X — · Y —";
    });

    svgEl.addEventListener("click", (e) => {
      if (!state.active || e.defaultPrevented) return;
      e.preventDefault();
      e.stopPropagation();
      const pt = getMeterPoint(e);
      if (!state.p1 || state.p2) {
        state.p1 = pt;
        state.p2 = null;
        state.hover = pt;
      } else {
        state.p2 = pt;
        state.hover = null;
      }
      renderMeasurement();
      updateStatus();
    }, true);

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => setActive(!state.active));
    }

    updateStatus();

    return {
      isActive: () => state.active,
      deactivate: () => setActive(false),
    };
  };
})();
