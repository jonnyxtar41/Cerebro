/**
 * Lógica de dominio pura para Propuestas IA:
 * - Parseo del reporte copiado desde el visor ("Copiar decisiones").
 * - Conversión de propuesta (columna/viga) a elemento del diseño base.
 * - Validación de geometría y escala de recomendación (0..100%).
 * - Altas, bajas y cascada opcional por dependsOn.
 */
"use strict";

const { FLOOR_IDS, PROPOSAL_GROUPS } = require("./data-io");

function parseDecisionText(rawText) {
  const approvedIds = [];
  const rejectedIds = [];
  const seenApproved = new Set();
  const seenRejected = new Set();

  let mode = null;
  const lines = String(rawText || "").split(/\r?\n/);

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (/^Propuestas\s+aprobadas/i.test(line)) {
      mode = "approve";
      continue;
    }
    if (/^Propuestas\s+rechazadas/i.test(line) || /^Propuestas\s+descartadas/i.test(line)) {
      mode = "reject";
      continue;
    }

    const match = /^-\s*\[([^\]]+)\]/.exec(line);
    if (!match || !mode) continue;

    const id = match[1].trim();
    if (!id) continue;

    if (mode === "approve") {
      if (!seenApproved.has(id)) {
        seenApproved.add(id);
        approvedIds.push(id);
        seenRejected.delete(id);
      }
    } else if (mode === "reject") {
      if (!seenRejected.has(id) && !seenApproved.has(id)) {
        seenRejected.add(id);
        rejectedIds.push(id);
      }
    }
  }

  return { approvedIds, rejectedIds };
}

function findProposalById(propData, id) {
  if (!propData || !id) return null;
  for (const floorId of FLOOR_IDS) {
    const fp = propData[floorId];
    if (!fp) continue;
    for (const groupKey of PROPOSAL_GROUPS) {
      const arr = Array.isArray(fp[groupKey]) ? fp[groupKey] : [];
      const index = arr.findIndex((it) => it && it.id === id);
      if (index !== -1) {
        return { floorId, groupKey, index, item: arr[index] };
      }
    }
  }
  return null;
}

function toBaseId(floorId, propId) {
  if (typeof propId === "string" && propId.startsWith("prop-")) {
    return propId.slice(5);
  }
  return `${floorId}-${propId}`;
}

function convertProposalToBaseItem(floorId, groupKey, propItem) {
  if (groupKey === "columns") {
    const out = {
      id: toBaseId(floorId, propItem.id),
      shortLabel: propItem.shortLabel,
      x: propItem.x,
      y: propItem.y,
      status: "new",
      label: propItem.label,
      note: propItem.note,
    };
    return { item: out, skipped: false };
  }

  if (groupKey === "beams") {
    const out = {
      id: toBaseId(floorId, propItem.id),
      x1: propItem.x1,
      y1: propItem.y1,
      x2: propItem.x2,
      y2: propItem.y2,
      kind: propItem.kind || "main",
      shortLabel: propItem.shortLabel,
      spanM: propItem.spanM,
      label: propItem.label,
      note: propItem.note,
    };
    return { item: out, skipped: false };
  }

  return {
    item: null,
    skipped: true,
    reason:
      "Solo columnas y vigas se promueven automáticamente al diseño base; zonas/marcadores requieren edición arquitectónica manual.",
  };
}

function isFiniteNum(v) {
  return typeof v === "number" && Number.isFinite(v);
}

function validateProposalItem(item, groupKey) {
  const errors = [];
  if (!item || typeof item !== "object") {
    return ["El elemento no es un objeto válido."];
  }
  if (!PROPOSAL_GROUPS.includes(groupKey)) {
    errors.push(`Grupo inválido "${groupKey}" (usa columns, beams, zones o markers).`);
  }
  if (!item.id || typeof item.id !== "string" || !item.id.trim()) {
    errors.push("Falta 'id' no vacío.");
  }
  if (!item.label || typeof item.label !== "string" || !item.label.trim()) {
    errors.push(`${item.id || "?"}: falta 'label' no vacío.`);
  }
  if (!item.note || typeof item.note !== "string" || !item.note.trim()) {
    errors.push(`${item.id || "?"}: falta 'note' no vacío.`);
  }
  if (!isFiniteNum(item.recommendationPct) || item.recommendationPct < 0 || item.recommendationPct > 100) {
    errors.push(`${item.id || "?"}: 'recommendationPct' debe ser un número entre 0 y 100.`);
  }
  if (
    !item.recommendationReason ||
    typeof item.recommendationReason !== "string" ||
    !item.recommendationReason.trim()
  ) {
    errors.push(`${item.id || "?"}: falta 'recommendationReason' no vacío.`);
  }

  if (groupKey === "columns" || groupKey === "markers") {
    if (!isFiniteNum(item.x) || !isFiniteNum(item.y)) {
      errors.push(`${item.id || "?"}: '${groupKey}' requiere 'x' e 'y' numéricos.`);
    }
  } else if (groupKey === "beams") {
    if (![item.x1, item.y1, item.x2, item.y2].every(isFiniteNum)) {
      errors.push(`${item.id || "?"}: 'beams' requiere 'x1', 'y1', 'x2' e 'y2' numéricos.`);
    }
  } else if (groupKey === "zones") {
    if (![item.x, item.y, item.w, item.h].every(isFiniteNum)) {
      errors.push(`${item.id || "?"}: 'zones' requiere 'x', 'y', 'w' y 'h' numéricos.`);
    }
  }

  return errors;
}

function validateAllProposals(propData) {
  const errors = [];
  const seenIds = new Map();
  const countsByFloor = { p1: 0, p2: 0, p3: 0 };
  let total = 0;

  for (const floorId of FLOOR_IDS) {
    const fp = propData && propData[floorId];
    if (!fp) {
      errors.push(`Falta sección de planta '${floorId}'.`);
      continue;
    }
    for (const groupKey of PROPOSAL_GROUPS) {
      const arr = fp[groupKey];
      if (!Array.isArray(arr)) {
        errors.push(`${floorId}.${groupKey} debe ser un arreglo.`);
        continue;
      }
      for (const item of arr) {
        total++;
        countsByFloor[floorId]++;
        const itemErrors = validateProposalItem(item, groupKey);
        errors.push(...itemErrors);
        if (item && item.id) {
          if (seenIds.has(item.id)) {
            errors.push(`ID duplicado '${item.id}' (en ${seenIds.get(item.id)} y ${floorId}.${groupKey}).`);
          } else {
            seenIds.set(item.id, `${floorId}.${groupKey}`);
          }
        }
      }
    }
  }

  return {
    ok: errors.length === 0,
    total,
    errors,
    countsByFloor,
  };
}

function addProposalItem(propData, floorId, groupKey, item, { replace = false } = {}) {
  if (!FLOOR_IDS.includes(floorId)) {
    throw new Error(`Planta inválida "${floorId}" (usa p1, p2 o p3).`);
  }
  if (!PROPOSAL_GROUPS.includes(groupKey)) {
    throw new Error(`Grupo inválido "${groupKey}" (usa columns, beams, zones o markers).`);
  }
  const errors = validateProposalItem(item, groupKey);
  if (errors.length > 0) {
    throw new Error(`Propuesta inválida:\n- ${errors.join("\n- ")}`);
  }

  const existing = findProposalById(propData, item.id);
  if (existing) {
    if (!replace) {
      throw new Error(
        `Ya existe una propuesta con id "${item.id}" en ${existing.floorId}.${existing.groupKey}. Usa --replace para sobrescribir.`
      );
    }
    if (existing.floorId === floorId && existing.groupKey === groupKey) {
      propData[floorId][groupKey][existing.index] = item;
      return { action: "replaced", floorId, groupKey, id: item.id };
    }
    propData[existing.floorId][existing.groupKey].splice(existing.index, 1);
    propData[floorId][groupKey].push(item);
    return { action: "moved-replaced", floorId, groupKey, id: item.id };
  }

  if (!propData[floorId]) propData[floorId] = {};
  if (!Array.isArray(propData[floorId][groupKey])) propData[floorId][groupKey] = [];
  propData[floorId][groupKey].push(item);
  return { action: "added", floorId, groupKey, id: item.id };
}

function removeProposalIds(propData, ids) {
  const requested = Array.from(new Set((ids || []).filter(Boolean)));
  const removedSet = new Set();
  const removed = [];
  const notFound = [];

  for (const id of requested) {
    const found = findProposalById(propData, id);
    if (!found) {
      notFound.push(id);
      continue;
    }
    propData[found.floorId][found.groupKey].splice(found.index, 1);
    removedSet.add(id);
    removed.push({ id, floorId: found.floorId, groupKey: found.groupKey, label: found.item.label, cascade: false });
  }

  // Eliminación en cascada si alguna propuesta restante declara dependsOn hacia un ID eliminado
  if (removedSet.size > 0) {
    let changed = true;
    while (changed) {
      changed = false;
      for (const floorId of FLOOR_IDS) {
        const fp = propData[floorId];
        if (!fp) continue;
        for (const groupKey of PROPOSAL_GROUPS) {
          const arr = Array.isArray(fp[groupKey]) ? fp[groupKey] : [];
          for (let i = arr.length - 1; i >= 0; i--) {
            const it = arr[i];
            const deps = Array.isArray(it.dependsOn)
              ? it.dependsOn
              : typeof it.dependsOn === "string"
              ? [it.dependsOn]
              : [];
            if (deps.some((d) => removedSet.has(d))) {
              arr.splice(i, 1);
              removedSet.add(it.id);
              removed.push({ id: it.id, floorId, groupKey, label: it.label, cascade: true });
              changed = true;
            }
          }
        }
      }
    }
  }

  return { removed, notFound };
}

module.exports = {
  parseDecisionText,
  findProposalById,
  convertProposalToBaseItem,
  validateProposalItem,
  validateAllProposals,
  addProposalItem,
  removeProposalIds,
};
