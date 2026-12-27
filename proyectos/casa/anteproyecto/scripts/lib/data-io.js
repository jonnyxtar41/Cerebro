/**
 * I/O seguro y edición quirúrgica para los archivos de datos de CasaPlan.
 * - Lee variables window.CasaPlan.* en un sandbox vm aislado.
 * - Serializa prototipo-propuestas-data.js con formato consistente.
 * - Inserta/elimina elementos en prototipo-p1/p2/p3-data.js preservando comentarios y estructura.
 */
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ANTEPROYECTO_DIR = path.resolve(__dirname, "..", "..");
const DATA_DIR = path.join(ANTEPROYECTO_DIR, "data");

const BASE_FLOOR_FILES = {
  p1: { filePath: path.join(DATA_DIR, "prototipo-p1-data.js"), varName: "PROTOTIPO_P1_DATA" },
  p2: { filePath: path.join(DATA_DIR, "prototipo-p2-data.js"), varName: "PROTOTIPO_P2_DATA" },
  p3: { filePath: path.join(DATA_DIR, "prototipo-p3-data.js"), varName: "PROTOTIPO_P3_DATA" },
};

const PROPUESTAS_FILE = path.join(DATA_DIR, "prototipo-propuestas-data.js");
const PROPUESTAS_VAR = "PROTOTIPO_PROPUESTAS_DATA";
const BUILD_SCRIPT = path.join(ANTEPROYECTO_DIR, "build-prototipo-standalone.ps1");

const FLOOR_IDS = ["p1", "p2", "p3"];
const PROPOSAL_GROUPS = ["columns", "beams", "zones", "markers"];
const KEY_ORDER = [
  "id",
  "shortLabel",
  "x",
  "y",
  "x1",
  "y1",
  "x2",
  "y2",
  "w",
  "h",
  "kind",
  "status",
  "recommendationPct",
  "recommendationReason",
  "spanM",
  "dependsOn",
  "label",
  "wallOutline",
  "note",
];

function getTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function loadCasaPlanVar(filePath, varName) {
  const code = fs.readFileSync(filePath, "utf8");
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(code, ctx, { filename: filePath });
  const casaPlan = ctx.window && ctx.window.CasaPlan;
  if (!casaPlan || !(varName in casaPlan)) {
    throw new Error(`No se encontró window.CasaPlan.${varName} en ${filePath}`);
  }
  return casaPlan[varName];
}

function loadProposalsData(filePath = PROPUESTAS_FILE) {
  return loadCasaPlanVar(filePath, PROPUESTAS_VAR);
}

function loadBaseFloorData(floorId, overridePath) {
  const info = BASE_FLOOR_FILES[floorId];
  if (!info) throw new Error(`Planta inválida: "${floorId}" (usa p1, p2 o p3)`);
  return loadCasaPlanVar(overridePath || info.filePath, info.varName);
}

function isIdentKey(key) {
  return /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(key);
}

function formatPrimitive(val) {
  if (val === null) return "null";
  if (typeof val === "string") return JSON.stringify(val);
  if (typeof val === "number") return Number.isFinite(val) ? String(val) : "null";
  if (typeof val === "boolean") return val ? "true" : "false";
  return JSON.stringify(val);
}

function formatValue(val, indent) {
  if (val === null || typeof val !== "object") return formatPrimitive(val);
  if (Array.isArray(val)) {
    const isFlatPrimitivesOrCoords = val.every(
      (el) =>
        el === null ||
        typeof el !== "object" ||
        (Array.isArray(el) && el.every((n) => typeof n === "number"))
    );
    if (val.length === 0) return "[]";
    if (isFlatPrimitivesOrCoords) {
      return `[${val.map((el) => (Array.isArray(el) ? `[${el.join(", ")}]` : formatPrimitive(el))).join(", ")}]`;
    }
    const pad = indent + "  ";
    const lines = val.map((el) => `${pad}${formatValue(el, pad)},`);
    return `[\n${lines.join("\n")}\n${indent}]`;
  }
  return formatJsObject(val, indent);
}

function sortKeys(obj) {
  const keys = Object.keys(obj).filter((k) => obj[k] !== undefined);
  const rank = (k) => {
    const idx = KEY_ORDER.indexOf(k);
    return idx === -1 ? KEY_ORDER.length : idx;
  };
  return keys.sort((a, b) => rank(a) - rank(b));
}

function formatJsObject(obj, baseIndent = "      ") {
  const inner = baseIndent + "  ";
  const keys = sortKeys(obj);
  if (keys.length === 0) return "{}";
  const lines = keys.map((k) => {
    const keyText = isIdentKey(k) ? k : JSON.stringify(k);
    return `${inner}${keyText}: ${formatValue(obj[k], inner)},`;
  });
  return `{\n${lines.join("\n")}\n${baseIndent}}`;
}

function serializePropuestasData(data, { updateDate = true } = {}) {
  const meta = {
    batchTitle: (data.meta && data.meta.batchTitle) || "Propuestas IA",
    updatedAt: updateDate ? getTodayIso() : (data.meta && data.meta.updatedAt) || getTodayIso(),
  };

  const floorBlocks = FLOOR_IDS.map((fid) => {
    const fp = (data && data[fid]) || {};
    const groupBlocks = PROPOSAL_GROUPS.map((gk) => {
      const items = Array.isArray(fp[gk]) ? fp[gk] : [];
      if (items.length === 0) return `    ${gk}: [],`;
      const body = items.map((it) => `      ${formatJsObject(it, "      ")},`).join("\n");
      return `    ${gk}: [\n${body}\n    ],`;
    }).join("\n\n");
    return `  ${fid}: {\n${groupBlocks}\n  },`;
  }).join("\n\n");

  return [
    "/**",
    " * Capa modular de Propuestas IA (borradores revisables por planta).",
    " * Nunca modifica el diseño base (prototipo-p1/p2/p3-data.js). Solo lo que el usuario",
    " * aprueba se promueve luego a los archivos base.",
    " *",
    " * Estructura escalable por planta (p1, p2, p3):",
    " *   - columns: pilares propuestos / alternativos",
    " *   - beams:   vigas principales, pórticos, voladizos y brochales",
    " *   - zones:   zonas de atención estructural o funcional",
    " *   - markers: notas puntuales sobre el plano",
    " */",
    "window.CasaPlan = window.CasaPlan || {};",
    "window.CasaPlan.PROTOTIPO_PROPUESTAS_DATA = {",
    "  meta: {",
    `    batchTitle: ${JSON.stringify(meta.batchTitle)},`,
    `    updatedAt: ${JSON.stringify(meta.updatedAt)},`,
    "  },",
    "",
    floorBlocks,
    "};",
    "",
  ].join("\n");
}

function writePropuestasFile(data, { filePath = PROPUESTAS_FILE, dryRun = false } = {}) {
  const out = serializePropuestasData(data);
  if (!dryRun) {
    fs.writeFileSync(filePath, out, "utf8");
  }
  return { filePath, bytes: Buffer.byteLength(out, "utf8"), dryRun };
}

/**
 * Escáner léxico JS básico: avanza saltando cadenas, template literals y comentarios.
 */
function skipStringOrComment(source, i) {
  const ch = source[i];
  const next = source[i + 1];

  if (ch === "/" && next === "/") {
    let j = i + 2;
    while (j < source.length && source[j] !== "\n") j++;
    return j;
  }
  if (ch === "/" && next === "*") {
    let j = i + 2;
    while (j < source.length - 1 && !(source[j] === "*" && source[j + 1] === "/")) j++;
    return Math.min(j + 2, source.length);
  }
  if (ch === '"' || ch === "'" || ch === "`") {
    const quote = ch;
    let j = i + 1;
    while (j < source.length) {
      if (source[j] === "\\") {
        j += 2;
        continue;
      }
      if (source[j] === quote) return j + 1;
      j++;
    }
    return source.length;
  }
  return i;
}

function findRootObjectStart(source) {
  const re = /window\.CasaPlan\.PROTOTIPO_P[123]_DATA\s*=\s*\{/;
  const match = re.exec(source);
  if (!match) {
    throw new Error("No se encontró la asignación window.CasaPlan.PROTOTIPO_P*_DATA = {");
  }
  return match.index + match[0].length - 1;
}

function findMatchingCloser(source, openIdx, openChar, closeChar) {
  let depth = 0;
  for (let i = openIdx; i < source.length; i++) {
    const skipped = skipStringOrComment(source, i);
    if (skipped !== i) {
      i = skipped - 1;
      continue;
    }
    if (source[i] === openChar) depth++;
    else if (source[i] === closeChar) {
      depth--;
      if (depth === 0) return i;
    }
  }
  throw new Error(`No se encontró cierre '${closeChar}' correspondiente a posición ${openIdx}`);
}

function findTopLevelArrayRange(source, arrayName) {
  const rootOpen = findRootObjectStart(source);
  const rootClose = findMatchingCloser(source, rootOpen, "{", "}");

  let depth = 0;
  for (let i = rootOpen + 1; i < rootClose; i++) {
    const skipped = skipStringOrComment(source, i);
    if (skipped !== i) {
      i = skipped - 1;
      continue;
    }
    const ch = source[i];
    if (depth === 0 && (/[A-Za-z_$]/.test(ch) || ch === '"' || ch === "'")) {
      let keyStart = i;
      let key = "";
      let afterKey = i;
      if (ch === '"' || ch === "'") {
        const endQ = skipStringOrComment(source, i);
        key = source.slice(i + 1, endQ - 1);
        afterKey = endQ;
      } else {
        while (afterKey < rootClose && /[A-Za-z0-9_$]/.test(source[afterKey])) afterKey++;
        key = source.slice(keyStart, afterKey);
      }

      if (key === arrayName) {
        let j = afterKey;
        while (j < rootClose) {
          const s = skipStringOrComment(source, j);
          if (s !== j) {
            j = s;
            continue;
          }
          if (/\s/.test(source[j])) {
            j++;
            continue;
          }
          break;
        }
        if (source[j] === ":") {
          j++;
          while (j < rootClose) {
            const s = skipStringOrComment(source, j);
            if (s !== j) {
              j = s;
              continue;
            }
            if (/\s/.test(source[j])) {
              j++;
              continue;
            }
            break;
          }
          if (source[j] === "[") {
            const startBracket = j;
            const endBracket = findMatchingCloser(source, startBracket, "[", "]");
            const items = parseDirectObjectItems(source, startBracket, endBracket);
            return { keyStart, startBracket, endBracket, items };
          }
        }
      }
      i = Math.max(i, afterKey - 1);
      continue;
    }

    if (ch === "{" || ch === "[" || ch === "(") depth++;
    else if (ch === "}" || ch === "]" || ch === ")") depth--;
  }

  return null;
}

function parseDirectObjectItems(source, startBracket, endBracket) {
  const items = [];
  let i = startBracket + 1;
  while (i < endBracket) {
    const skipped = skipStringOrComment(source, i);
    if (skipped !== i) {
      i = skipped;
      continue;
    }
    if (source[i] === "{") {
      const start = i;
      const end = findMatchingCloser(source, start, "{", "}");
      const text = source.slice(start, end + 1);
      items.push({ start, end, text });
      i = end + 1;
      continue;
    }
    i++;
  }
  return items;
}

function extractItemId(itemText) {
  const match = /(?:^|[{,\s])(?:id|"id"|'id')\s*:\s*(["'])([^"']+)\1/.exec(itemText);
  return match ? match[2] : null;
}

function findPrevNonTriviaChar(source, beforeIdx, limitIdx) {
  // Retrocede evitando whitespace (suficiente para detectar ',' tras '}' o '[')
  let i = beforeIdx - 1;
  while (i > limitIdx && /\s/.test(source[i])) i--;
  // Si hay comentario de línea antes, omitirlo de forma segura
  const lineStart = source.lastIndexOf("\n", i);
  if (lineStart >= limitIdx) {
    const segment = source.slice(lineStart + 1, i + 1);
    const sl = segment.indexOf("//");
    if (sl !== -1 && segment.slice(0, sl).trim() === "") {
      return findPrevNonTriviaChar(source, lineStart, limitIdx);
    }
  }
  return i;
}

function insertItemsIntoBaseFloorFile(floorId, groupKey, newItems, options = {}) {
  const info = BASE_FLOOR_FILES[floorId];
  if (!info) throw new Error(`Planta inválida: "${floorId}"`);
  const filePath = options.filePath || info.filePath;
  const dryRun = Boolean(options.dryRun);

  const itemsList = Array.isArray(newItems) ? newItems : [newItems];
  if (itemsList.length === 0) {
    return { filePath, inserted: [], skippedDuplicates: [], createdGroup: false, dryRun };
  }

  let source = fs.readFileSync(filePath, "utf8");
  const eol = source.includes("\r\n") ? "\r\n" : "\n";
  const range = findTopLevelArrayRange(source, groupKey);

  const inserted = [];
  const skippedDuplicates = [];
  let createdGroup = false;

  if (range) {
    const existingIds = new Set(range.items.map((it) => extractItemId(it.text)).filter(Boolean));
    const toAdd = [];
    for (const item of itemsList) {
      if (item && item.id && existingIds.has(item.id)) {
        skippedDuplicates.push(item.id);
        continue;
      }
      toAdd.push(item);
      if (item && item.id) existingIds.add(item.id);
    }

    if (toAdd.length === 0) {
      return { filePath, inserted, skippedDuplicates, createdGroup, dryRun };
    }

    const formatted = toAdd
      .map((it) => `    ${formatJsObject(it, "    ").replace(/\n/g, eol)},`)
      .join(eol);

    const hasExistingItems = range.items.length > 0;
    const prevIdx = hasExistingItems
      ? range.items[range.items.length - 1].end
      : findPrevNonTriviaChar(source, range.endBracket, range.startBracket);

    let updated;
    if (hasExistingItems) {
      const afterLast = source.slice(prevIdx + 1, range.endBracket);
      const needsComma = !/^\s*,/.test(afterLast);
      const commaInsert = needsComma ? "," : "";
      const closeLineStart = source.lastIndexOf("\n", range.endBracket);
      const beforeClose = closeLineStart > prevIdx ? source.slice(0, closeLineStart + 1) : source.slice(0, range.endBracket) + eol;
      const afterClose = closeLineStart > prevIdx ? source.slice(closeLineStart + 1) : source.slice(range.endBracket);

      if (needsComma) {
        const prefix = source.slice(0, prevIdx + 1) + commaInsert + source.slice(prevIdx + 1, closeLineStart + 1);
        updated = prefix + formatted + eol + afterClose;
      } else {
        updated = beforeClose + formatted + eol + afterClose;
      }
    } else {
      updated = source.slice(0, range.startBracket + 1) + eol + formatted + eol + "  " + source.slice(range.endBracket);
    }

    inserted.push(...toAdd.map((it) => it.id || "(sin id)"));
    if (!dryRun) {
      fs.writeFileSync(filePath, updated, "utf8");
    }
    return { filePath, inserted, skippedDuplicates, createdGroup, dryRun };
  }

  // Si beams aún no existe (ej. p2/p3), crearlo justo después de columns: [ ... ],
  if (groupKey === "beams") {
    const colRange = findTopLevelArrayRange(source, "columns");
    if (!colRange) {
      throw new Error(`No existe "${groupKey}" ni "columns" en ${filePath} para insertar el nuevo bloque.`);
    }
    let insertPos = colRange.endBracket + 1;
    while (insertPos < source.length && /[ \t]/.test(source[insertPos])) insertPos++;
    let addLeadingComma = "";
    if (source[insertPos] === ",") {
      insertPos++;
    } else {
      addLeadingComma = ",";
    }
    if (source.slice(insertPos, insertPos + 2) === "\r\n") insertPos += 2;
    else if (source[insertPos] === "\n") insertPos += 1;

    const formatted = itemsList
      .map((it) => `    ${formatJsObject(it, "    ").replace(/\n/g, eol)},`)
      .join(eol);
    const block = `${eol}  // Vigas y pórticos estructurales aprobados${eol}  beams: [${eol}${formatted}${eol}  ],${eol}`;
    const updated = source.slice(0, colRange.endBracket + 1) + addLeadingComma + source.slice(colRange.endBracket + 1, insertPos) + block + source.slice(insertPos);

    createdGroup = true;
    inserted.push(...itemsList.map((it) => it.id || "(sin id)"));
    if (!dryRun) {
      fs.writeFileSync(filePath, updated, "utf8");
    }
    return { filePath, inserted, skippedDuplicates, createdGroup, dryRun };
  }

  throw new Error(`No se encontró el arreglo "${groupKey}" a nivel raíz en ${filePath}`);
}

function removeItemsFromBaseFloorFile(floorId, groupKey, ids, options = {}) {
  const info = BASE_FLOOR_FILES[floorId];
  if (!info) throw new Error(`Planta inválida: "${floorId}"`);
  const filePath = options.filePath || info.filePath;
  const dryRun = Boolean(options.dryRun);
  const idSet = new Set(Array.isArray(ids) ? ids : [ids]);

  const source = fs.readFileSync(filePath, "utf8");
  const range = findTopLevelArrayRange(source, groupKey);
  if (!range) {
    throw new Error(`No se encontró el arreglo "${groupKey}" a nivel raíz en ${filePath}`);
  }

  const targets = [];
  const foundIds = new Set();
  for (const it of range.items) {
    const id = extractItemId(it.text);
    if (id && idSet.has(id)) {
      foundIds.add(id);
      targets.push({ ...it, id });
    }
  }

  const notFound = Array.from(idSet).filter((id) => !foundIds.has(id));
  if (targets.length === 0) {
    return { filePath, removed: [], notFound, dryRun };
  }

  // Eliminar de atrás hacia adelante para no desplazar índices
  let updated = source;
  for (let idx = targets.length - 1; idx >= 0; idx--) {
    const t = targets[idx];
    let delStart = t.start;
    let delEnd = t.end + 1;

    // Extender al inicio de la línea si solo hay espacios antes de '{'
    const lineStart = updated.lastIndexOf("\n", delStart - 1);
    const before = updated.slice(lineStart + 1, delStart);
    if (/^[ \t]*$/.test(before)) {
      delStart = lineStart + 1;
    }

    // Consumir coma y salto de línea final
    while (delEnd < updated.length && /[ \t]/.test(updated[delEnd])) delEnd++;
    if (updated[delEnd] === ",") delEnd++;
    while (delEnd < updated.length && /[ \t]/.test(updated[delEnd])) delEnd++;
    if (updated.slice(delEnd, delEnd + 2) === "\r\n") delEnd += 2;
    else if (updated[delEnd] === "\n") delEnd += 1;

    updated = updated.slice(0, delStart) + updated.slice(delEnd);
  }

  if (!dryRun) {
    fs.writeFileSync(filePath, updated, "utf8");
  }
  return { filePath, removed: targets.map((t) => t.id), notFound, dryRun };
}

module.exports = {
  ANTEPROYECTO_DIR,
  DATA_DIR,
  BASE_FLOOR_FILES,
  PROPUESTAS_FILE,
  PROPUESTAS_VAR,
  BUILD_SCRIPT,
  FLOOR_IDS,
  PROPOSAL_GROUPS,
  loadCasaPlanVar,
  loadProposalsData,
  loadBaseFloorData,
  formatJsObject,
  serializePropuestasData,
  writePropuestasFile,
  findTopLevelArrayRange,
  insertItemsIntoBaseFloorFile,
  removeItemsFromBaseFloorFile,
};
