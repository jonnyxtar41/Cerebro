/**
 * Módulo modular de dibujo rápido de muros, vigas y demoliciones con imán automático.
 * Permite al usuario trazar líneas clic-clic directamente sobre el plano (imantándose a
 * columnas existentes/propuestas, esquinas de muros/lote y cuadrícula de 0.05 m),
 * etiquetarlas y copiar un reporte exacto con coordenadas y ejes al portapapeles.
 *
 * Independiente del renderizador; usa window.CasaPlan.COORDS y panZoom.screenToSvg.
 * Expone: window.CasaPlan.initWallSketcher
 */
(function () {
  const SVG_NS = "http://www.w3.org/2000/svg";
  const COL_SNAP_M = 0.22;
  const CORNER_SNAP_M = 0.16;
  const GRID_STEP_M = 0.05;
  const MIN_LEN_M = 0.05;

  const KINDS = {
    wall: { id: "wall", label: "Muro nuevo", short: "Muro", color: "#0d9488", strokeWidth: 5.5, dash: "" },
    move: { id: "move", label: "Mover / alinear muro", short: "Mover", color: "#ea580c", strokeWidth: 5.5, dash: "10 4" },
    demolish: { id: "demolish", label: "Demoler muro", short: "Demoler", color: "#dc2626", strokeWidth: 5, dash: "6 4" },
    beam: { id: "beam", label: "Viga / eje", short: "Viga", color: "#0284c7", strokeWidth: 4, dash: "8 4" },
  };
  const KIND_ORDER = ["wall", "move", "demolish", "beam"];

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

  function roundGrid(val, step = GRID_STEP_M) {
    return Math.round(val / step) * step;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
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

  function pushUniqueTarget(list, candidate, tol = 0.03) {
    const exists = list.some(
      (item) => Math.hypot(item.x - candidate.x, item.y - candidate.y) <= tol && item.type === candidate.type
    );
    if (!exists) list.push(candidate);
  }

  /**
   * Construye la lista de puntos imantables de la planta activa:
   * columnas (base + propuestas visibles), extremos de eje de muro y vértices del lote.
   */
  function buildSnapTargets(floorInfo) {
    const columns = [];
    const corners = [];
    if (!floorInfo || !floorInfo.data) return { columns, corners };

    const data = floorInfo.data;
    for (const c of data.columns || []) {
      if (typeof c.x !== "number" || typeof c.y !== "number") continue;
      pushUniqueTarget(columns, {
        x: c.x,
        y: c.y,
        label: c.shortLabel || c.id || "Col",
        type: "column",
      });
    }

    const propCols = floorInfo.proposals && floorInfo.proposals.columns;
    for (const c of propCols || []) {
      if (typeof c.x !== "number" || typeof c.y !== "number") continue;
      pushUniqueTarget(columns, {
        x: c.x,
        y: c.y,
        label: c.shortLabel || c.id || "Col",
        type: "column",
      });
    }

    for (const w of data.walls || []) {
      if (typeof w.x !== "number" || typeof w.y !== "number" || typeof w.w !== "number" || typeof w.h !== "number") {
        continue;
      }
      if (w.w >= w.h) {
        const cy = w.y + w.h / 2;
        pushUniqueTarget(corners, { x: w.x, y: cy, label: null, type: "corner" });
        pushUniqueTarget(corners, { x: w.x + w.w, y: cy, label: null, type: "corner" });
      } else {
        const cx = w.x + w.w / 2;
        pushUniqueTarget(corners, { x: cx, y: w.y, label: null, type: "corner" });
        pushUniqueTarget(corners, { x: cx, y: w.y + w.h, label: null, type: "corner" });
      }
    }

    const lotPts = data.lot && data.lot.points;
    for (const p of lotPts || []) {
      if (typeof p.x !== "number" || typeof p.y !== "number") continue;
      pushUniqueTarget(corners, { x: p.x, y: p.y, label: null, type: "corner" });
    }

    return { columns, corners };
  }

  function findNearest(list, pt, maxDist) {
    let best = null;
    let bestDist = maxDist;
    for (const item of list) {
      const d = Math.hypot(item.x - pt.x, item.y - pt.y);
      if (d <= bestDist) {
        bestDist = d;
        best = item;
      }
    }
    return best;
  }

  /**
   * Resuelve la coordenada final aplicando prioridad de imán:
   * 1) Columna <= 0.22 m  2) Esquina <= 0.16 m  3) Orto 90° (opcional)  4) Cuadrícula 0.05 m.
   */
  function resolvePoint(rawPt, startPt, ortho, targets) {
    const colList = (targets && targets.columns) || [];
    const cornerList = (targets && targets.corners) || [];

    const nearCol = findNearest(colList, rawPt, COL_SNAP_M);
    if (nearCol) {
      return {
        x: nearCol.x,
        y: nearCol.y,
        snapLabel: nearCol.label,
        snapType: "column",
      };
    }

    const nearCorner = findNearest(cornerList, rawPt, CORNER_SNAP_M);
    if (nearCorner) {
      return {
        x: nearCorner.x,
        y: nearCorner.y,
        snapLabel: null,
        snapType: "corner",
      };
    }

    if (ortho && startPt) {
      const dx = Math.abs(rawPt.x - startPt.x);
      const dy = Math.abs(rawPt.y - startPt.y);
      if (dx >= dy) {
        return {
          x: roundGrid(rawPt.x),
          y: startPt.y,
          snapLabel: null,
          snapType: "grid",
        };
      }
      return {
        x: startPt.x,
        y: roundGrid(rawPt.y),
        snapLabel: null,
        snapType: "grid",
      };
    }

    return {
      x: roundGrid(rawPt.x),
      y: roundGrid(rawPt.y),
      snapLabel: null,
      snapType: "grid",
    };
  }

  function getOrientationLabel(p1, p2) {
    const dx = Math.abs(p2.x - p1.x);
    const dy = Math.abs(p2.y - p1.y);
    if (dx < 0.03) return "vertical N–S";
    if (dy < 0.03) return "horizontal E–O";
    return "diagonal";
  }

  function formatEndpoint(pt) {
    const coord = `(${pt.x.toFixed(2)}, ${pt.y.toFixed(2)})`;
    return pt.snapLabel ? `${coord} [${pt.snapLabel}]` : coord;
  }

  function formatSketchLine(s) {
    const kind = KINDS[s.kind] || KINDS.wall;
    const len = Math.hypot(s.p2.x - s.p1.x, s.p2.y - s.p1.y).toFixed(2);
    const orient = getOrientationLabel(s.p1, s.p2);
    const noteChunk = s.note ? ` — ${s.note}` : "";
    return `- [${s.code} · ${kind.label}] ${formatEndpoint(s.p1)} → ${formatEndpoint(s.p2)} · ${len} m (${orient})${noteChunk}`;
  }

  function formatSketchesForCopy(sketches, getFloorLabel) {
    if (!sketches || sketches.length === 0) return "";
    const lines = ["Trazos dibujados en el plano:"];
    const groups = new Map();
    for (const s of sketches) {
      const fid = s.floorId || "p1";
      if (!groups.has(fid)) groups.set(fid, []);
      groups.get(fid).push(s);
    }

    for (const [fid, items] of groups.entries()) {
      const lbl = typeof getFloorLabel === "function" ? getFloorLabel(fid) : fid;
      lines.push(`\n${lbl}:`);
      for (const s of items) {
        lines.push(formatSketchLine(s));
      }
    }
    return lines.join("\n");
  }

  function formatChipSpan(s) {
    const a = s.p1.snapLabel || `${s.p1.x.toFixed(2)},${s.p1.y.toFixed(2)}`;
    const b = s.p2.snapLabel || `${s.p2.x.toFixed(2)},${s.p2.y.toFixed(2)}`;
    return `${a}→${b}`;
  }

  window.CasaPlan = window.CasaPlan || {};
  window.CasaPlan.initWallSketcher = function initWallSketcher(
    svgEl,
    { panZoom, toggleBtn, trayEl, statusEl, getFloorInfo, getFloorLabel, onActivate }
  ) {
    const { COORDS } = window.CasaPlan;
    if (!svgEl || !panZoom || !COORDS) return null;

    let layer = svgEl.querySelector("#layer-sketches");
    if (!layer) {
      layer = el("g", { id: "layer-sketches", "pointer-events": "none" }, svgEl);
    }

    const initialFloor = typeof getFloorInfo === "function" ? getFloorInfo() : { id: "p1" };
    const state = {
      active: false,
      floorId: (initialFloor && initialFloor.id) || "p1",
      kind: "wall",
      ortho: true,
      note: "",
      start: null,
      hover: null,
      sketches: [],
      nextIndex: 1,
      toastTimer: null,
    };

    function currentTargets() {
      const info = typeof getFloorInfo === "function" ? getFloorInfo() : null;
      return buildSnapTargets(info);
    }

    function getRawMeterPoint(e) {
      const svgPt = panZoom.screenToSvg(e.clientX, e.clientY);
      return COORDS.toMeters(svgPt.x, svgPt.y);
    }

    function updateStatus(customMsg) {
      if (!statusEl) return;
      if (customMsg) {
        statusEl.textContent = customMsg;
        return;
      }
      if (!state.active) {
        statusEl.textContent = "Teclas 1/2/3: planta · M: dibujar muro · Rueda: zoom · C: copiar X,Y";
        return;
      }
      const kind = KINDS[state.kind] || KINDS.wall;
      if (!state.start) {
        statusEl.textContent = `Dibujar ${kind.label}: clic en punto inicial (imán automático a columnas) · Esc para salir`;
      } else {
        const snapTxt = state.start.snapLabel ? ` [${state.start.snapLabel}]` : "";
        statusEl.textContent = `Inicio${snapTxt}: clic en punto final · Ctrl+Z deshace · Esc cancela trazo`;
      }
    }

    function drawPill(parent, cx, cy, text, bgColor) {
      const pillW = Math.max(48, text.length * 6.2 + 12);
      el("rect", {
        x: cx - pillW / 2,
        y: cy - 9.5,
        width: pillW,
        height: 17,
        rx: 4,
        fill: bgColor,
        stroke: "#ffffff",
        "stroke-width": 1,
      }, parent);
      const t = el("text", {
        x: cx,
        y: cy + 2.5,
        fill: "#ffffff",
        "font-size": 8.8,
        "font-weight": 700,
        "text-anchor": "middle",
      }, parent);
      t.textContent = text;
    }

    function renderSavedSketch(s, parent) {
      const kind = KINDS[s.kind] || KINDS.wall;
      const x1 = COORDS.tx(s.p1.x);
      const y1 = COORDS.ty(s.p1.y);
      const x2 = COORDS.tx(s.p2.x);
      const y2 = COORDS.ty(s.p2.y);

      // Halo blanco para legibilidad sobre cualquier capa del plano
      el("line", {
        x1, y1, x2, y2,
        stroke: "rgba(255,255,255,0.92)",
        "stroke-width": kind.strokeWidth + 2.6,
        "stroke-linecap": "round",
      }, parent);

      el("line", {
        x1, y1, x2, y2,
        stroke: kind.color,
        "stroke-width": kind.strokeWidth,
        "stroke-linecap": "round",
        "stroke-dasharray": kind.dash || "",
      }, parent);

      el("circle", { cx: x1, cy: y1, r: 4.5, fill: kind.color, stroke: "#ffffff", "stroke-width": 1.5 }, parent);
      el("circle", { cx: x2, cy: y2, r: 4.5, fill: kind.color, stroke: "#ffffff", "stroke-width": 1.5 }, parent);

      const len = Math.hypot(s.p2.x - s.p1.x, s.p2.y - s.p1.y).toFixed(2);
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2;
      const isVert = Math.abs(y2 - y1) > Math.abs(x2 - x1);
      drawPill(parent, isVert ? mx : mx, isVert ? my : my - 13, `${s.code} · ${len} m`, kind.color);
    }

    function renderPreview(parent) {
      if (!state.active) return;
      const kind = KINDS[state.kind] || KINDS.wall;

      if (state.start) {
        const x1 = COORDS.tx(state.start.x);
        const y1 = COORDS.ty(state.start.y);
        el("circle", { cx: x1, cy: y1, r: 5.5, fill: kind.color, stroke: "#ffffff", "stroke-width": 1.8 }, parent);

        if (state.hover) {
          const x2 = COORDS.tx(state.hover.x);
          const y2 = COORDS.ty(state.hover.y);

          // Guías ortogonales sutiles
          el("line", { x1, y1, x2, y2: y1, stroke: kind.color, "stroke-opacity": 0.25, "stroke-width": 1, "stroke-dasharray": "3 3" }, parent);
          el("line", { x1: x2, y1, x2, y2, stroke: kind.color, "stroke-opacity": 0.25, "stroke-width": 1, "stroke-dasharray": "3 3" }, parent);

          el("line", {
            x1, y1, x2, y2,
            stroke: kind.color,
            "stroke-width": kind.strokeWidth,
            "stroke-linecap": "round",
            "stroke-dasharray": "8 4",
            opacity: 0.78,
          }, parent);

          const len = Math.hypot(state.hover.x - state.start.x, state.hover.y - state.start.y).toFixed(2);
          const a = state.start.snapLabel;
          const b = state.hover.snapLabel;
          const lbl = a && b ? `${a} → ${b} · ${len} m` : `${len} m`;
          drawPill(parent, (x1 + x2) / 2, (y1 + y2) / 2 - 14, lbl, kind.color);
        }
      }

      if (state.hover) {
        const hx = COORDS.tx(state.hover.x);
        const hy = COORDS.ty(state.hover.y);
        if (state.hover.snapType === "column" && state.hover.snapLabel) {
          el("circle", {
            cx: hx, cy: hy, r: 11,
            fill: "none",
            stroke: kind.color,
            "stroke-width": 2,
            "stroke-dasharray": "3 2",
          }, parent);
          drawPill(parent, hx, hy - 20, `Imán: ${state.hover.snapLabel}`, "#0f172a");
        } else if (state.hover.snapType === "corner") {
          el("rect", {
            x: hx - 5, y: hy - 5, width: 10, height: 10,
            fill: "none", stroke: kind.color, "stroke-width": 1.8,
          }, parent);
        } else {
          el("circle", {
            cx: hx, cy: hy, r: 3.2,
            fill: "#ffffff", stroke: kind.color, "stroke-width": 1.6,
          }, parent);
        }
      }
    }

    function renderSvg() {
      layer.innerHTML = "";
      for (const s of state.sketches) {
        if (s.floorId !== state.floorId) continue;
        renderSavedSketch(s, layer);
      }
      renderPreview(layer);
    }

    function renderTray() {
      if (!trayEl) return;
      const shouldShow = state.active || state.sketches.length > 0;
      if (!shouldShow) {
        trayEl.classList.add("is-hidden");
        trayEl.innerHTML = "";
        return;
      }

      const activeNote = document.activeElement && document.activeElement.id === "sketch-note-input";
      const total = state.sketches.length;
      const currentFloorSketches = state.sketches.filter((s) => s.floorId === state.floorId);
      const otherCount = total - currentFloorSketches.length;

      const kindBtns = KIND_ORDER.map((kid) => {
        const k = KINDS[kid];
        const cls = state.kind === kid ? "sketch-kind-btn is-active" : "sketch-kind-btn";
        return `<button type="button" class="${cls}" data-kind="${k.id}" style="--kind-color:${k.color}" aria-pressed="${state.kind === kid}">${k.label}</button>`;
      }).join("");

      const chipsHtml = currentFloorSketches
        .map((s) => {
          const k = KINDS[s.kind] || KINDS.wall;
          const len = Math.hypot(s.p2.x - s.p1.x, s.p2.y - s.p1.y).toFixed(2);
          return `
            <span class="sketch-chip" data-sketch-id="${s.id}" style="--kind-color:${k.color}" title="Clic para copiar ${s.code}">
              <span class="sketch-dot"></span>
              <strong>${s.code}</strong> · ${k.short} · ${escapeHtml(formatChipSpan(s))} · ${len} m
              <button type="button" class="sketch-del" data-del-id="${s.id}" aria-label="Eliminar ${s.code}">×</button>
            </span>`;
        })
        .join("");

      const otherHint = otherCount > 0
        ? `<span class="sketch-other-count">+${otherCount} en otra(s) planta(s)</span>`
        : "";

      trayEl.classList.remove("is-hidden");
      trayEl.innerHTML = `
        <div class="sketch-controls">
          <div class="sketch-kind-group" role="group" aria-label="Tipo de trazo">${kindBtns}</div>
          <label class="sketch-ortho" title="Bloquear trazos a 0° / 90° cuando no hay imán de columna">
            <input type="checkbox" id="sketch-ortho-chk"${state.ortho ? " checked" : ""} /> Orto 90°
          </label>
          <input type="text" id="sketch-note-input" class="sketch-note-input" placeholder="Nota opcional (ej: muro cocina)..." value="${escapeHtml(state.note)}" />
          <div class="sketch-actions">
            <button type="button" id="btn-sketch-undo" class="sketch-action-btn"${currentFloorSketches.length === 0 ? " disabled" : ""}>Deshacer</button>
            <button type="button" id="btn-sketch-copy" class="sketch-action-btn is-primary"${total === 0 ? " disabled" : ""}>Copiar trazos (${total})</button>
            <button type="button" id="btn-sketch-clear" class="sketch-action-btn"${total === 0 ? " disabled" : ""}>Limpiar</button>
          </div>
        </div>
        ${currentFloorSketches.length > 0 || otherCount > 0 ? `<div class="sketch-chips">${chipsHtml}${otherHint}</div>` : ""}
      `;

      trayEl.querySelectorAll(".sketch-kind-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.kind = btn.dataset.kind;
          renderTray();
          renderSvg();
          updateStatus();
        });
      });

      const orthoChk = trayEl.querySelector("#sketch-ortho-chk");
      if (orthoChk) {
        orthoChk.addEventListener("change", () => {
          state.ortho = orthoChk.checked;
        });
      }

      const noteInput = trayEl.querySelector("#sketch-note-input");
      if (noteInput) {
        noteInput.addEventListener("input", () => {
          state.note = noteInput.value;
        });
        if (activeNote) noteInput.focus();
      }

      const undoBtn = trayEl.querySelector("#btn-sketch-undo");
      if (undoBtn) undoBtn.addEventListener("click", undoLast);

      const copyBtn = trayEl.querySelector("#btn-sketch-copy");
      if (copyBtn) copyBtn.addEventListener("click", () => copyAll(copyBtn));

      const clearBtn = trayEl.querySelector("#btn-sketch-clear");
      if (clearBtn) clearBtn.addEventListener("click", clearAll);

      trayEl.querySelectorAll(".sketch-chip").forEach((chip) => {
        chip.addEventListener("click", (ev) => {
          if (ev.target.closest(".sketch-del")) return;
          const id = Number(chip.dataset.sketchId);
          const s = state.sketches.find((item) => item.id === id);
          if (!s) return;
          const text = formatSketchesForCopy([s], getFloorLabel);
          copyText(text).then(() => {
            updateStatus(`Copiado ${s.code} al portapapeles.`);
          });
        });
      });

      trayEl.querySelectorAll(".sketch-del").forEach((btn) => {
        btn.addEventListener("click", (ev) => {
          ev.stopPropagation();
          const id = Number(btn.dataset.delId);
          state.sketches = state.sketches.filter((item) => item.id !== id);
          renderSvg();
          renderTray();
        });
      });
    }

    function flashCopyButton(btn, total) {
      if (!btn) return;
      if (state.toastTimer) clearTimeout(state.toastTimer);
      btn.textContent = "¡Copiado!";
      state.toastTimer = setTimeout(() => {
        const currentBtn = trayEl && trayEl.querySelector("#btn-sketch-copy");
        if (currentBtn) currentBtn.textContent = `Copiar trazos (${state.sketches.length})`;
      }, 1500);
      updateStatus(`Copiado(s) ${total} trazo(s) con coordenadas exactas al portapapeles.`);
    }

    function copyAll(btn) {
      if (state.sketches.length === 0) return;
      const text = formatSketchesForCopy(state.sketches, getFloorLabel);
      copyText(text).then(() => flashCopyButton(btn, state.sketches.length));
    }

    function undoLast() {
      for (let i = state.sketches.length - 1; i >= 0; i--) {
        if (state.sketches[i].floorId === state.floorId) {
          const removed = state.sketches.splice(i, 1)[0];
          renderSvg();
          renderTray();
          updateStatus(`Eliminado ${removed.code}.`);
          return;
        }
      }
    }

    function clearAll() {
      state.sketches = [];
      state.nextIndex = 1;
      state.start = null;
      renderSvg();
      renderTray();
      updateStatus();
    }

    function setActive(next) {
      state.active = !!next;
      if (state.active && typeof onActivate === "function") {
        onActivate();
      }
      if (!state.active) {
        state.start = null;
        state.hover = null;
      }
      svgEl.classList.toggle("is-sketching", state.active);
      if (toggleBtn) {
        toggleBtn.classList.toggle("is-active", state.active);
        toggleBtn.setAttribute("aria-pressed", String(state.active));
      }
      renderSvg();
      renderTray();
      updateStatus();
    }

    function setFloor(floorId) {
      state.floorId = floorId;
      state.start = null;
      state.hover = null;
      renderSvg();
      renderTray();
      if (state.active) updateStatus();
    }

    function handleEscape() {
      if (!state.active) return false;
      if (state.start) {
        state.start = null;
        renderSvg();
        updateStatus("Trazo cancelado. Clic para iniciar otro o Esc de nuevo para salir.");
        return true;
      }
      setActive(false);
      return true;
    }

    svgEl.addEventListener("pointermove", (e) => {
      if (!state.active) return;
      const raw = getRawMeterPoint(e);
      state.hover = resolvePoint(raw, state.start, state.ortho, currentTargets());
      renderSvg();
    });

    svgEl.addEventListener("pointerleave", () => {
      if (!state.active) return;
      state.hover = null;
      renderSvg();
    });

    svgEl.addEventListener(
      "click",
      (e) => {
        if (!state.active || e.defaultPrevented) return;
        e.preventDefault();
        e.stopPropagation();

        const raw = getRawMeterPoint(e);
        const pt = resolvePoint(raw, state.start, state.ortho, currentTargets());

        if (!state.start) {
          state.start = pt;
          state.hover = pt;
          renderSvg();
          updateStatus();
          return;
        }

        const len = Math.hypot(pt.x - state.start.x, pt.y - state.start.y);
        if (len < MIN_LEN_M) {
          updateStatus("Trazo demasiado corto (< 0.05 m). Haz clic en otro punto.");
          return;
        }

        const sketch = {
          id: Date.now() + Math.floor(Math.random() * 10000),
          code: `T${state.nextIndex++}`,
          floorId: state.floorId,
          kind: state.kind,
          p1: { ...state.start },
          p2: { ...pt },
          note: state.note.trim(),
        };
        state.sketches.push(sketch);
        state.start = null;
        state.note = "";
        renderSvg();
        renderTray();
        updateStatus(`Guardado ${sketch.code} (${len.toFixed(2)} m). Pulsa "Copiar trazos" cuando termines.`);
      },
      true
    );

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => setActive(!state.active));
    }

    window.addEventListener("keydown", (e) => {
      if (!state.active) return;
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if ((e.key === "z" || e.key === "Z") && (e.ctrlKey || e.metaKey) && !e.shiftKey) {
        e.preventDefault();
        undoLast();
      }
    });

    return {
      isActive: () => state.active,
      toggle: () => setActive(!state.active),
      activate: () => setActive(true),
      deactivate: () => setActive(false),
      handleEscape,
      setFloor,
      clearAll,
      _debug: {
        resolvePoint,
        formatSketchesForCopy,
        buildSnapTargets,
      },
    };
  };
})();
