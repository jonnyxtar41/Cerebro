/**
 * Módulo de zoom y paneo (SVG viewBox) usando getScreenCTM() para precisión 1:1
 * independiente de preserveAspectRatio o letterboxing.
 * Soporta rueda del mouse, arrastrar con umbral de movimiento, botones y atajos (+ / - / 0).
 */
(function () {
  window.CasaPlan = window.CasaPlan || {};
  window.CasaPlan.initPanZoom = function initPanZoom(svgEl, opts = {}) {
    const { zoomInBtn, zoomOutBtn, resetBtn, labelEl, isPanBlocked } = opts;
    const baseAttr = svgEl.getAttribute("viewBox");
    if (!baseAttr) return null;
    const [bx, by, bw, bh] = baseAttr.split(/\s+/).map(Number);

    const DRAG_THRESHOLD_PX = 4;

    const state = {
      scale: 1,
      minScale: 0.65,
      maxScale: 6,
      x: bx,
      y: by,
      w: bw,
      h: bh,
      pointerDown: false,
      dragging: false,
      justDragged: false,
      pointerId: null,
      startClientX: 0,
      startClientY: 0,
      startSvgX: 0,
      startSvgY: 0,
      startX: bx,
      startY: by,
    };

    function screenToSvg(clientX, clientY) {
      const ctm = svgEl.getScreenCTM();
      if (!ctm) return { x: state.x + state.w / 2, y: state.y + state.h / 2 };
      const pt = svgEl.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      const transformed = pt.matrixTransform(ctm.inverse());
      return { x: transformed.x, y: transformed.y };
    }

    function apply() {
      svgEl.setAttribute(
        "viewBox",
        `${state.x.toFixed(2)} ${state.y.toFixed(2)} ${state.w.toFixed(2)} ${state.h.toFixed(2)}`
      );
      if (labelEl) labelEl.textContent = `${Math.round(state.scale * 100)}%`;
    }

    function zoomAt(factor, clientX, clientY) {
      const nextScale = Math.min(state.maxScale, Math.max(state.minScale, state.scale * factor));
      if (Math.abs(nextScale - state.scale) < 1e-4) return;

      const focus = screenToSvg(clientX, clientY);
      const ratio = state.scale / nextScale;

      state.scale = nextScale;
      state.w = bw / state.scale;
      state.h = bh / state.scale;
      state.x = focus.x - (focus.x - state.x) * ratio;
      state.y = focus.y - (focus.y - state.y) * ratio;
      apply();
    }

    function zoomCenter(factor) {
      const rect = svgEl.getBoundingClientRect();
      zoomAt(factor, rect.left + rect.width / 2, rect.top + rect.height / 2);
    }

    function reset() {
      state.scale = 1;
      state.x = bx;
      state.y = by;
      state.w = bw;
      state.h = bh;
      apply();
    }

    svgEl.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.16 : 1 / 1.16;
        zoomAt(factor, e.clientX, e.clientY);
      },
      { passive: false }
    );

    svgEl.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      if (isPanBlocked && isPanBlocked()) return;
      state.pointerDown = true;
      state.dragging = false;
      state.justDragged = false;
      state.pointerId = e.pointerId;
      state.startClientX = e.clientX;
      state.startClientY = e.clientY;
      state.startX = state.x;
      state.startY = state.y;
    });

    svgEl.addEventListener("pointermove", (e) => {
      if (!state.pointerDown) return;
      const dist = Math.hypot(e.clientX - state.startClientX, e.clientY - state.startClientY);

      if (!state.dragging) {
        if (dist < DRAG_THRESHOLD_PX) return;
        state.dragging = true;
        svgEl.classList.add("is-panning");
        try {
          svgEl.setPointerCapture(e.pointerId);
        } catch (_) {
          // Ignorar si el navegador rechaza captura en punteros sintéticos
        }
      }

      // Escala real pantalla → SVG usando la matriz CTM actual (unidades SVG por px pantalla)
      const ctm = svgEl.getScreenCTM();
      if (!ctm || ctm.a === 0 || ctm.d === 0) return;
      const dx = (e.clientX - state.startClientX) / ctm.a;
      const dy = (e.clientY - state.startClientY) / ctm.d;
      state.x = state.startX - dx;
      state.y = state.startY - dy;
      apply();
    });

    function stopDrag(e) {
      if (!state.pointerDown) return;
      const wasDrag = state.dragging;
      state.pointerDown = false;
      state.dragging = false;
      svgEl.classList.remove("is-panning");
      if (e.pointerId != null && svgEl.hasPointerCapture(e.pointerId)) {
        svgEl.releasePointerCapture(e.pointerId);
      }
      if (wasDrag) {
        state.justDragged = true;
        window.setTimeout(() => {
          state.justDragged = false;
        }, 0);
      }
    }

    svgEl.addEventListener("pointerup", stopDrag);
    svgEl.addEventListener("pointercancel", stopDrag);

    // Evitar que soltar tras un paneo dispare clicks en ambientes
    svgEl.addEventListener(
      "click",
      (e) => {
        if (state.justDragged) {
          e.preventDefault();
          e.stopPropagation();
        }
      },
      true
    );

    if (zoomInBtn) zoomInBtn.addEventListener("click", () => zoomCenter(1.25));
    if (zoomOutBtn) zoomOutBtn.addEventListener("click", () => zoomCenter(1 / 1.25));
    if (resetBtn) resetBtn.addEventListener("click", reset);

    // Atajos de teclado cuando no se está escribiendo en un input
    window.addEventListener("keydown", (e) => {
      if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
      if (e.key === "+" || e.key === "=") {
        e.preventDefault();
        zoomCenter(1.25);
      } else if (e.key === "-") {
        e.preventDefault();
        zoomCenter(1 / 1.25);
      } else if (e.key === "0") {
        e.preventDefault();
        reset();
      }
    });

    apply();

    return {
      screenToSvg,
      reset,
      zoomIn: () => zoomCenter(1.25),
      zoomOut: () => zoomCenter(1 / 1.25),
      isDragging: () => state.dragging,
    };
  };
})();
