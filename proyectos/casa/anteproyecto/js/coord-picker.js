/**
 * Módulo de captura y fijación de coordenadas (X, Y en metros).
 * Permite:
 *   1. Presionar tecla 'C' sobre el plano para congelar y copiar la coordenada bajo el cursor.
 *   2. Activar modo "Fijar X,Y" (o Shift+Clic) para colocar pines numerados (P1, P2...)
 *      y copiar toda la lista de una sola vez.
 * Independiente del renderizador; usa window.CasaPlan.COORDS y panZoom.screenToSvg.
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

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    }
    fallbackCopy(text);
    return Promise.resolve();
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
    } catch (_) {
      // Ignorar si el navegador bloquea execCommand
    }
    document.body.removeChild(ta);
  }

  function formatCoord(pt) {
    return `x: ${pt.x.toFixed(2)}, y: ${pt.y.toFixed(2)}`;
  }

  window.CasaPlan = window.CasaPlan || {};
  window.CasaPlan.initCoordPicker = function initCoordPicker(
    svgEl,
    { panZoom, toggleBtn, pinnedHudEl, trayEl, statusEl, onActivate, isBlocked }
  ) {
    const { COORDS } = window.CasaPlan;
    if (!svgEl || !panZoom || !COORDS) return null;

    let layer = svgEl.querySelector("#layer-pins");
    if (!layer) {
      layer = el("g", { id: "layer-pins", "pointer-events": "none" }, svgEl);
    }

    const state = {
      active: false,
      lastHover: null,
      frozen: null,
      pins: [],
      nextIndex: 1,
      toastTimer: null,
    };

    function getMeterPoint(e) {
      const svgPt = panZoom.screenToSvg(e.clientX, e.clientY);
      const m = COORDS.toMeters(svgPt.x, svgPt.y);
      return {
        x: Math.round(m.x * 100) / 100,
        y: Math.round(m.y * 100) / 100,
      };
    }

    function showFrozenHud(pt, copied = false) {
      if (!pinnedHudEl) return;
      pinnedHudEl.classList.remove("is-hidden");
      const badge = copied ? ' <span class="hud-copied">Copiado</span>' : "";
      pinnedHudEl.innerHTML = `Fijada: <strong>${formatCoord(pt)}</strong>${badge}`;
      pinnedHudEl.title = "Clic para copiar nuevamente esta coordenada";
      if (state.toastTimer) clearTimeout(state.toastTimer);
      if (copied) {
        state.toastTimer = setTimeout(() => {
          if (state.frozen) showFrozenHud(state.frozen, false);
        }, 1600);
      }
    }

    function renderPinsOnSvg() {
      layer.innerHTML = "";
      for (const pin of state.pins) {
        const cx = COORDS.tx(pin.x);
        const cy = COORDS.ty(pin.y);
        const g = el("g", { class: "coord-pin-marker" }, layer);

        el("circle", {
          cx,
          cy,
          r: 4.5,
          fill: "#7c3aed",
          stroke: "#ffffff",
          "stroke-width": 1.6,
        }, g);

        const tagW = Math.max(22, pin.label.length * 6.5 + 8);
        el("rect", {
          x: cx + 6,
          y: cy - 14,
          width: tagW,
          height: 14,
          rx: 4,
          fill: "#5b21b6",
          stroke: "#ffffff",
          "stroke-width": 0.9,
        }, g);

        const txt = el("text", {
          x: cx + 6 + tagW / 2,
          y: cy - 4,
          fill: "#ffffff",
          "font-size": 9,
          "font-weight": 700,
          "text-anchor": "middle",
        }, g);
        txt.textContent = pin.label;
      }
    }

    function renderTray() {
      if (!trayEl) return;
      if (state.pins.length === 0) {
        trayEl.classList.add("is-hidden");
        trayEl.innerHTML = "";
        return;
      }

      trayEl.classList.remove("is-hidden");
      const chips = state.pins
        .map(
          (p) => `
          <span class="pin-chip" data-pin-id="${p.id}" title="Clic para copiar ${p.label}">
            <strong>${p.label}</strong> ${formatCoord(p)}
            <button type="button" class="pin-del" data-del-id="${p.id}" aria-label="Quitar ${p.label}">×</button>
          </span>`
        )
        .join("");

      trayEl.innerHTML = `
        <div class="pin-tray-list">${chips}</div>
        <div class="pin-tray-actions">
          <button type="button" id="btn-pins-copy-all" class="pin-action-btn is-primary">Copiar todos (${state.pins.length})</button>
          <button type="button" id="btn-pins-clear" class="pin-action-btn">Limpiar</button>
        </div>
      `;

      trayEl.querySelectorAll(".pin-chip").forEach((chip) => {
        chip.addEventListener("click", (ev) => {
          if (ev.target.closest(".pin-del")) return;
          const id = Number(chip.dataset.pinId);
          const pin = state.pins.find((p) => p.id === id);
          if (!pin) return;
          const text = `${pin.label}: ${formatCoord(pin)}`;
          copyText(text);
          showFrozenHud(pin, true);
        });
      });

      trayEl.querySelectorAll(".pin-del").forEach((btn) => {
        btn.addEventListener("click", (ev) => {
          ev.stopPropagation();
          const id = Number(btn.dataset.delId);
          state.pins = state.pins.filter((p) => p.id !== id);
          renderPinsOnSvg();
          renderTray();
        });
      });

      const copyAllBtn = trayEl.querySelector("#btn-pins-copy-all");
      if (copyAllBtn) {
        copyAllBtn.addEventListener("click", () => {
          const lines = state.pins.map((p) => `${p.label}: ${formatCoord(p)}`).join("\n");
          copyText(lines);
          copyAllBtn.textContent = "¡Copiado!";
          setTimeout(() => {
            if (copyAllBtn) copyAllBtn.textContent = `Copiar todos (${state.pins.length})`;
          }, 1400);
        });
      }

      const clearBtn = trayEl.querySelector("#btn-pins-clear");
      if (clearBtn) {
        clearBtn.addEventListener("click", clearPins);
      }
    }

    function addPin(pt) {
      const pin = {
        id: Date.now() + Math.random(),
        label: `P${state.nextIndex++}`,
        x: pt.x,
        y: pt.y,
      };
      state.pins.push(pin);
      state.frozen = pt;
      showFrozenHud(pt, true);
      copyText(`${pin.label}: ${formatCoord(pin)}`);
      renderPinsOnSvg();
      renderTray();
    }

    function clearPins() {
      state.pins = [];
      state.nextIndex = 1;
      renderPinsOnSvg();
      renderTray();
    }

    function setActive(next) {
      state.active = next;
      if (state.active && typeof onActivate === "function") {
        onActivate();
      }
      svgEl.classList.toggle("is-pinning", state.active);
      if (toggleBtn) {
        toggleBtn.classList.toggle("is-active", state.active);
        toggleBtn.setAttribute("aria-pressed", String(state.active));
      }
      if (statusEl) {
        statusEl.textContent = state.active
          ? "Modo Fijar X,Y: clic para poner pin (P1, P2...) · Tecla C copia sin clic · Esc para salir"
          : "Rueda: zoom · Arrastrar: mover · Clic: inspeccionar · Tecla C: fijar y copiar X,Y";
      }
    }

    svgEl.addEventListener("pointermove", (e) => {
      state.lastHover = getMeterPoint(e);
    });

    svgEl.addEventListener("pointerleave", () => {
      state.lastHover = null;
    });

    svgEl.addEventListener(
      "click",
      (e) => {
        const shouldPin = state.active || e.shiftKey;
        if (!shouldPin || e.defaultPrevented) return;
        if (typeof isBlocked === "function" && isBlocked()) return;
        e.preventDefault();
        e.stopPropagation();
        addPin(getMeterPoint(e));
      },
      true
    );

    if (pinnedHudEl) {
      pinnedHudEl.addEventListener("click", () => {
        if (!state.frozen) return;
        copyText(formatCoord(state.frozen));
        showFrozenHud(state.frozen, true);
      });
    }

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => setActive(!state.active));
    }

    window.addEventListener("keydown", (e) => {
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if ((e.key === "c" || e.key === "C") && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (!state.lastHover) return;
        state.frozen = { ...state.lastHover };
        copyText(formatCoord(state.frozen));
        showFrozenHud(state.frozen, true);
      }
    });

    return {
      isActive: () => state.active,
      deactivate: () => setActive(false),
      clearPins,
    };
  };
})();
