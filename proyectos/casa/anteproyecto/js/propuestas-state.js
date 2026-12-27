/**
 * Módulo de estado persistente para decisiones sobre Propuestas IA (aprobar / rechazar / restaurar).
 * Mantiene exclusión mutua entre aprobadas y rechazadas, poda IDs obsoletos al cargar
 * y falla silenciosamente si el navegador bloquea localStorage (ej. file:// estricto).
 *
 * Expone: window.CasaPlan.createProposalsStore
 */
(function () {
  const FLOOR_IDS = ["p1", "p2", "p3"];
  const GROUP_KEYS = ["zones", "beams", "columns", "markers"];
  const DEFAULT_STORAGE_KEY = "casa-prototipo-propuestas-v1";

  const PROPOSAL_RECOMMENDATION_SCALE = [
    {
      id: "critical",
      min: 85,
      max: 100,
      shortLabel: "Indispensable",
      rangeLabel: "85–100%",
      description: "Clave estructural o constructiva: necesaria para seguridad, descarga de cargas o cierre de huecos.",
      color: "#b91c1c",
      bg: "#fef2f2",
      border: "#fca5a5",
      barColor: "#dc2626",
    },
    {
      id: "high",
      min: 65,
      max: 84,
      shortLabel: "Muy recom.",
      rangeLabel: "65–84%",
      description: "Muy recomendable: mejora rigidez, ordena pórticos o resuelve un punto clave de obra.",
      color: "#c2410c",
      bg: "#fff7ed",
      border: "#fdba74",
      barColor: "#ea580c",
    },
    {
      id: "medium",
      min: 40,
      max: 64,
      shortLabel: "Condicional",
      rangeLabel: "40–64%",
      description: "Depende de tu decisión de obra o diseño (ej. ampliar ambiente o usar mampostería pesada).",
      color: "#0369a1",
      bg: "#f0f9ff",
      border: "#7dd3fc",
      barColor: "#0284c7",
    },
    {
      id: "low",
      min: 0,
      max: 39,
      shortLabel: "Opcional",
      rangeLabel: "0–39%",
      description: "Refuerzo extra o mejora secundaria; puede descartarse sin comprometer el diseño base.",
      color: "#475569",
      bg: "#f8fafc",
      border: "#cbd5e1",
      barColor: "#94a3b8",
    },
  ];

  function getRecommendationTier(pct) {
    const raw = typeof pct === "number" && Number.isFinite(pct) ? pct : 50;
    const value = Math.round(Math.max(0, Math.min(100, raw)));
    const tier =
      PROPOSAL_RECOMMENDATION_SCALE.find((t) => value >= t.min && value <= t.max) ||
      PROPOSAL_RECOMMENDATION_SCALE[PROPOSAL_RECOMMENDATION_SCALE.length - 1];
    return { ...tier, pct: value };
  }

  function collectValidIds(proposalsData) {
    const valid = new Set();
    if (!proposalsData) return valid;
    for (const fid of FLOOR_IDS) {
      const fp = proposalsData[fid];
      if (!fp) continue;
      for (const gk of GROUP_KEYS) {
        for (const item of fp[gk] || []) {
          if (item && item.id) valid.add(item.id);
        }
      }
    }
    return valid;
  }

  function safeRead(storageKey) {
    try {
      if (typeof localStorage === "undefined") return null;
      const raw = localStorage.getItem(storageKey);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (_) {
      return null;
    }
  }

  function safeWrite(storageKey, payload) {
    try {
      if (typeof localStorage === "undefined") return;
      localStorage.setItem(storageKey, JSON.stringify(payload));
    } catch (_) {
      /* noop si localStorage no está disponible */
    }
  }

  function createProposalsStore(proposalsData, storageKey = DEFAULT_STORAGE_KEY) {
    const validIds = collectValidIds(proposalsData);
    const approved = new Set();
    const rejected = new Set();

    const saved = safeRead(storageKey);
    if (saved && typeof saved === "object") {
      if (Array.isArray(saved.rejected)) {
        for (const id of saved.rejected) {
          if (validIds.has(id)) rejected.add(id);
        }
      }
      if (Array.isArray(saved.approved)) {
        for (const id of saved.approved) {
          // Si un ID apareciera en ambos, prevalece rejected
          if (validIds.has(id) && !rejected.has(id)) approved.add(id);
        }
      }
    }

    function persist() {
      safeWrite(storageKey, {
        approved: Array.from(approved),
        rejected: Array.from(rejected),
      });
    }

    function isApproved(id) {
      return approved.has(id);
    }

    function isRejected(id) {
      return rejected.has(id);
    }

    function getApprovedSet() {
      return approved;
    }

    function getRejectedSet() {
      return rejected;
    }

    function getCounts() {
      return {
        approved: approved.size,
        rejected: rejected.size,
        total: approved.size + rejected.size,
      };
    }

    function toggleApprove(id, forceChecked) {
      const next = typeof forceChecked === "boolean" ? forceChecked : !approved.has(id);
      if (next) {
        rejected.delete(id);
        approved.add(id);
      } else {
        approved.delete(id);
      }
      persist();
      return next;
    }

    function reject(id) {
      approved.delete(id);
      rejected.add(id);
      persist();
    }

    function restore(id) {
      rejected.delete(id);
      persist();
    }

    function restoreAll() {
      rejected.clear();
      persist();
    }

    function filterFloorProposals(floorId) {
      const fp = proposalsData && proposalsData[floorId];
      if (!fp) return { zones: [], beams: [], columns: [], markers: [] };
      const out = {};
      for (const gk of GROUP_KEYS) {
        out[gk] = (fp[gk] || []).filter((item) => item && !rejected.has(item.id));
      }
      return out;
    }

    function buildDecisionReport(floorsMap, getEntriesFn) {
      const counts = getCounts();
      if (counts.total === 0) return "";
      const batch = (proposalsData && proposalsData.meta && proposalsData.meta.batchTitle) || "Propuestas IA";
      const sections = [];

      if (counts.approved > 0) {
        const lines = [`Propuestas aprobadas para pasar al diseño base (${batch}):`];
        for (const fid of FLOOR_IDS) {
          const picked = getEntriesFn(fid).filter((e) => approved.has(e.id));
          if (!picked.length) continue;
          const floorLabel = (floorsMap && floorsMap[fid] && floorsMap[fid].shortLabel) || fid;
          lines.push(`\n${floorLabel}:`);
          for (const e of picked) {
            const pctTag = typeof e.recommendationPct === "number" ? ` (${e.recommendationPct}%)` : "";
            lines.push(`- [${e.id}]${pctTag} ${e.name}`);
          }
        }
        sections.push(lines.join("\n"));
      }

      if (counts.rejected > 0) {
        const lines = [`Propuestas rechazadas / descartadas para eliminar (${batch}):`];
        for (const fid of FLOOR_IDS) {
          const picked = getEntriesFn(fid).filter((e) => rejected.has(e.id));
          if (!picked.length) continue;
          const floorLabel = (floorsMap && floorsMap[fid] && floorsMap[fid].shortLabel) || fid;
          lines.push(`\n${floorLabel}:`);
          for (const e of picked) {
            const pctTag = typeof e.recommendationPct === "number" ? ` (${e.recommendationPct}%)` : "";
            lines.push(`- [${e.id}]${pctTag} ${e.name}`);
          }
        }
        sections.push(lines.join("\n"));
      }

      return sections.join("\n\n");
    }

    return {
      isApproved,
      isRejected,
      getApprovedSet,
      getRejectedSet,
      getCounts,
      toggleApprove,
      reject,
      restore,
      restoreAll,
      filterFloorProposals,
      buildDecisionReport,
    };
  }

  window.CasaPlan = window.CasaPlan || {};
  window.CasaPlan.PROPOSAL_RECOMMENDATION_SCALE = PROPOSAL_RECOMMENDATION_SCALE;
  window.CasaPlan.getRecommendationTier = getRecommendationTier;
  window.CasaPlan.createProposalsStore = createProposalsStore;
})();
