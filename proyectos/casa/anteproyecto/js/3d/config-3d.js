/**
 * Configuración geométrica, cotas de nivel, alturas de vanos y paleta PBR
 * para el visor 3D del anteproyecto (Casa 3 plantas + Estado actual).
 */
(function () {
  const CasaPlan3D = (window.CasaPlan3D = window.CasaPlan3D || {});

  const LEVEL_CONFIG = {
    p1: {
      id: "p1",
      label: "1.ª Planta",
      npt: 0.0,
      wallH: 3.04,
      slabT: 0.16,
      floorToFloor: 3.2,
      beamBottom: 2.8,
      beamTop: 3.04,
      perimeterFenceH: 2.4,
      defaultSillH: 0.95,
      defaultWinH: 1.35,
      doorH: 2.1,
    },
    p2: {
      id: "p2",
      label: "2.ª Planta",
      npt: 3.2,
      wallH: 2.97,
      slabT: 0.18,
      floorToFloor: 3.15,
      beamBottom: 5.95,
      beamTop: 6.17,
      defaultSillH: 0.95,
      defaultWinH: 1.35,
      highSillH: 1.65,
      highWinH: 0.65,
      doorH: 2.1,
      railingH: 1.02,
    },
    p3: {
      id: "p3",
      label: "3.ª Planta",
      npt: 6.35,
      slabT: 0.18,
      roofWestX: 0.81,
      roofEastX: 8.03,
      roofWestY: 9.35,
      roofEastY: 9.75,
      parapetTopY: 9.95,
      defaultSillH: 0.9,
      defaultWinH: 1.8,
      doorH: 2.1,
      railingH: 1.05,
    },
    existing: {
      id: "existing",
      label: "Estado Actual (1.ª Planta)",
      npt: 0.0,
      wallH: 2.5,
      slabT: 0.14,
      perimeterFenceH: 2.2,
      roofWestY: 2.6,
      roofEastY: 2.95,
    },
  };

  function getRoofUndersideY(x, cfg = LEVEL_CONFIG.p3) {
    const t = (x - cfg.roofWestX) / (cfg.roofEastX - cfg.roofWestX);
    const clamped = Math.max(-0.2, Math.min(1.2, t));
    return cfg.roofWestY + clamped * (cfg.roofEastY - cfg.roofWestY);
  }

  function tagInspectable(obj, item) {
    if (!obj || !item) return obj;
    obj.traverse((child) => {
      if (child.isMesh || child.isLine) {
        child.userData.inspectItem = item;
      }
    });
    return obj;
  }

  function makeCanvasLabelTexture(text, bg, fg, size = 128) {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, size, size);
    if (bg) {
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size * 0.42, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = fg || "#0f172a";
    ctx.font = `800 ${Math.round(size * 0.46)}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, size / 2, size / 2 + 2);
    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeBrickTexture() {
    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");

    // Mortero gris-café cálido
    ctx.fillStyle = "#8a8379";
    ctx.fillRect(0, 0, size, size);

    const rows = 8;
    const cols = 4;
    const rowH = size / rows;
    const colW = size / cols;
    const gap = 3;
    const palette = ["#6e6259", "#7b6b5e", "#5f5a55", "#887769", "#655c55", "#76695d", "#6a635c"];

    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let r = 0; r < rows; r++) {
      const offset = r % 2 === 1 ? colW / 2 : 0;
      for (let c = -1; c <= cols; c++) {
        const bx = c * colW + offset + gap / 2;
        const by = r * rowH + gap / 2;
        const bw = colW - gap;
        const bh = rowH - gap;
        const base = palette[Math.floor(rand() * palette.length)];
        ctx.fillStyle = base;
        ctx.fillRect(bx, by, bw, bh);

        // Variación sutil de textura en cada ladrillo
        const shade = (rand() - 0.5) * 0.14;
        ctx.fillStyle = shade >= 0 ? `rgba(255,245,235,${shade.toFixed(3)})` : `rgba(20,18,16,${(-shade).toFixed(3)})`;
        ctx.fillRect(bx, by, bw, bh);
        ctx.fillStyle = "rgba(0,0,0,0.08)";
        ctx.fillRect(bx, by + bh - 2, bw, 2);
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeWpcWoodTexture() {
    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");

    // Fondo ranura oscura entre listones
    ctx.fillStyle = "#3a2517";
    ctx.fillRect(0, 0, size, size);

    const slats = 8;
    const slatH = size / slats;
    const gap = 4;
    const tones = ["#a86f3e", "#9e6638", "#b27947", "#976034", "#ac7341"];

    let seed = 4242;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < slats; i++) {
      const y = i * slatH + gap / 2;
      const h = slatH - gap;
      ctx.fillStyle = tones[Math.floor(rand() * tones.length)];
      ctx.fillRect(0, y, size, h);

      // Vetado horizontal sutil
      for (let g = 0; g < 6; g++) {
        const gy = y + rand() * h;
        ctx.fillStyle = rand() > 0.5 ? "rgba(255,235,205,0.08)" : "rgba(45,24,10,0.12)";
        ctx.fillRect(0, gy, size, 1.5);
      }

      // Borde inferior con sombra para dar relieve
      ctx.fillStyle = "rgba(20,10,4,0.22)";
      ctx.fillRect(0, y + h - 2, size, 2);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createMaterialPalette(clipPlanes) {
    const clip = clipPlanes || [];
    const std = (opts) =>
      new THREE.MeshStandardMaterial({
        clippingPlanes: clip,
        clipShadows: true,
        ...opts,
      });

    // Materiales de muros separados para controlar opacidad (Rayos X)
    const wallExisting = std({
      color: 0xe2e8f0,
      roughness: 0.9,
      metalness: 0.02,
    });
    const wallNew = std({
      color: 0xf6f3ee,
      roughness: 0.88,
      metalness: 0.02,
    });
    const wallExistingState = std({
      color: 0xdbe2ea,
      roughness: 0.92,
      metalness: 0.02,
    });
    const wallFence = std({
      color: 0xcbd5e1,
      roughness: 0.9,
      metalness: 0.03,
    });
    const parapet = std({
      color: 0xe5e7eb,
      roughness: 0.86,
      metalness: 0.04,
    });
    const wallZaguanBrick = std({
      map: makeBrickTexture(),
      roughness: 0.92,
      metalness: 0.02,
    });
    const wallHeader = std({
      color: 0x8b8e7d,
      roughness: 0.92,
      metalness: 0.02,
    });
    const facadeFrameWhite = std({
      color: 0xf7f5f0,
      roughness: 0.84,
      metalness: 0.02,
    });
    const facadeSand = std({
      color: 0xcfc2b2,
      roughness: 0.88,
      metalness: 0.02,
    });
    const facadeCharcoal = std({
      color: 0x22262d,
      roughness: 0.42,
      metalness: 0.55,
    });
    const facadeWindowBox = std({
      color: 0x16191f,
      roughness: 0.36,
      metalness: 0.62,
    });
    const facadeWpcWood = std({
      map: makeWpcWoodTexture(),
      roughness: 0.68,
      metalness: 0.05,
    });
    const facadeLightEmissive = std({
      color: 0xfff3d6,
      emissive: 0xffd28a,
      emissiveIntensity: 0.65,
      roughness: 0.25,
      metalness: 0.0,
    });
    const facadeLightBody = std({
      color: 0x1a1d22,
      roughness: 0.4,
      metalness: 0.68,
    });
    const facadePlanter = std({
      color: 0xe8e4dc,
      roughness: 0.78,
      metalness: 0.04,
    });
    const facadeFoliage = std({
      color: 0x3b6e3f,
      roughness: 0.82,
      metalness: 0.02,
    });

    const wallMaterials = [
      wallExisting,
      wallNew,
      wallExistingState,
      wallFence,
      parapet,
      wallZaguanBrick,
      wallHeader,
      facadeFrameWhite,
      facadeSand,
    ];

    const mats = {
      ground: new THREE.MeshStandardMaterial({
        color: 0xe2e8e0,
        roughness: 0.98,
        metalness: 0.0,
      }),
      asphalt: new THREE.MeshStandardMaterial({
        color: 0x4b5563,
        roughness: 0.95,
        metalness: 0.02,
      }),
      sidewalk: new THREE.MeshStandardMaterial({
        color: 0xcfd6de,
        roughness: 0.92,
        metalness: 0.02,
      }),
      lotGrass: new THREE.MeshStandardMaterial({
        color: 0xd8e6c8,
        roughness: 0.96,
        metalness: 0.0,
      }),
      cadastreVolume: new THREE.MeshStandardMaterial({
        color: 0x7c3aed,
        roughness: 0.6,
        metalness: 0.0,
        transparent: true,
        opacity: 0.18,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
      cadastreLine: new THREE.LineBasicMaterial({
        color: 0x6d28d9,
        transparent: true,
        opacity: 0.85,
      }),
      pole: std({ color: 0x94a3b8, roughness: 0.85, metalness: 0.1 }),
      slab: std({ color: 0xcbd5e1, roughness: 0.88, metalness: 0.04 }),
      slabEdge: std({ color: 0x94a3b8, roughness: 0.82, metalness: 0.08 }),
      wallExisting,
      wallNew,
      wallExistingState,
      wallFence,
      parapet,
      wallZaguanBrick,
      wallHeader,
      facadeFrameWhite,
      facadeSand,
      facadeCharcoal,
      facadeWindowBox,
      facadeWpcWood,
      facadeLightEmissive,
      facadeLightBody,
      facadePlanter,
      facadeFoliage,
      columnConcrete: std({ color: 0x64748b, roughness: 0.85, metalness: 0.05 }),
      columnSteel: std({ color: 0x0f766e, roughness: 0.36, metalness: 0.62 }),
      columnSteelP3: std({ color: 0x0284c7, roughness: 0.36, metalness: 0.62 }),
      beamPortal: std({ color: 0x0369a1, roughness: 0.38, metalness: 0.6 }),
      beamMain: std({ color: 0x1d4ed8, roughness: 0.4, metalness: 0.56 }),
      beamSecondary: std({ color: 0x475569, roughness: 0.42, metalness: 0.52 }),
      beamPortalP3: std({ color: 0x0369a1, roughness: 0.38, metalness: 0.6 }),
      beamMainP3: std({ color: 0x1d4ed8, roughness: 0.4, metalness: 0.56 }),
      beamSecondaryP3: std({ color: 0x475569, roughness: 0.42, metalness: 0.52 }),
      basePlate: std({ color: 0x1e293b, roughness: 0.45, metalness: 0.7 }),
      pedestal: std({ color: 0x94a3b8, roughness: 0.9, metalness: 0.04 }),
      windowFrame: std({ color: 0x1e293b, roughness: 0.42, metalness: 0.6 }),
      windowGlass: std({
        color: 0x7dd3fc,
        roughness: 0.08,
        metalness: 0.12,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
      railingGlass: std({
        color: 0xbae6fd,
        roughness: 0.08,
        metalness: 0.1,
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
      railingMetal: std({ color: 0x1e293b, roughness: 0.35, metalness: 0.7 }),
      doorFrame: std({ color: 0x5c3a21, roughness: 0.7, metalness: 0.08 }),
      doorLeaf: std({ color: 0x9a6434, roughness: 0.62, metalness: 0.05 }),
      doorZaguanFrame: std({ color: 0x4a2511, roughness: 0.68, metalness: 0.06 }),
      doorZaguanLeaf: std({ color: 0x6b3519, roughness: 0.58, metalness: 0.05 }),
      gateFrame: std({ color: 0x1e293b, roughness: 0.38, metalness: 0.68 }),
      gateSlat: std({ color: 0x334155, roughness: 0.42, metalness: 0.62 }),
      stairTread: std({ color: 0xc2956b, roughness: 0.65, metalness: 0.04 }),
      stairSteel: std({ color: 0x1e293b, roughness: 0.4, metalness: 0.68 }),
      roofPanel: std({
        color: 0x475569,
        roughness: 0.55,
        metalness: 0.38,
        side: THREE.DoubleSide,
      }),
      roofExisting: std({
        color: 0x64748b,
        roughness: 0.65,
        metalness: 0.25,
        side: THREE.DoubleSide,
      }),
      roofPurlin: std({ color: 0x334155, roughness: 0.42, metalness: 0.62 }),
      gutter: std({ color: 0x0f172a, roughness: 0.4, metalness: 0.65 }),
      // Mobiliario
      furnWood: std({ color: 0xb6895b, roughness: 0.72, metalness: 0.02 }),
      furnDark: std({ color: 0x334155, roughness: 0.6, metalness: 0.15 }),
      furnFabric: std({ color: 0x94a3b8, roughness: 0.92, metalness: 0.0 }),
      furnSofa: std({ color: 0x64748b, roughness: 0.9, metalness: 0.0 }),
      furnBedSheet: std({ color: 0x93c5fd, roughness: 0.88, metalness: 0.0 }),
      furnWhite: std({ color: 0xf8fafc, roughness: 0.38, metalness: 0.06 }),
      furnCounter: std({ color: 0xe7dfd1, roughness: 0.55, metalness: 0.06 }),
      furnWater: std({
        color: 0x38bdf8,
        roughness: 0.15,
        metalness: 0.1,
        transparent: true,
        opacity: 0.55,
      }),
      furnGym: std({ color: 0xbe123c, roughness: 0.58, metalness: 0.12 }),
      furnCarBody: std({ color: 0x2563eb, roughness: 0.32, metalness: 0.45 }),
      furnCarGlass: std({ color: 0x0f172a, roughness: 0.12, metalness: 0.45 }),
      furnTire: std({ color: 0x111827, roughness: 0.92, metalness: 0.05 }),
      clipPlanes: clip,
    };

    const floorPatchCache = {};
    mats.getFloorPatchMaterial = function (hexColor) {
      const key = hexColor || "#f8fafc";
      if (!floorPatchCache[key]) {
        floorPatchCache[key] = std({
          color: new THREE.Color(key),
          roughness: 0.9,
          metalness: 0.0,
        });
      }
      return floorPatchCache[key];
    };

    mats.setWallOpacity = function (opacity) {
      const clamped = Math.max(0.12, Math.min(1, opacity));
      const isTransparent = clamped < 0.98;
      for (const m of wallMaterials) {
        m.opacity = clamped;
        m.transparent = isTransparent;
        m.depthWrite = clamped >= 0.95;
        m.needsUpdate = true;
      }
    };

    const themedKeys = [
      "slab",
      "wallNew",
      "wallExisting",
      "wallFence",
      "wallHeader",
      "parapet",
      "columnConcrete",
      "columnSteel",
      "columnSteelP3",
      "beamPortal",
      "beamMain",
      "beamSecondary",
      "beamPortalP3",
      "beamMainP3",
      "beamSecondaryP3",
      "basePlate",
      "pedestal",
      "windowFrame",
      "windowGlass",
      "railingGlass",
      "railingMetal",
      "roofPanel",
      "roofPurlin",
      "gutter",
    ];
    const baseSnapshot = {};
    themedKeys.forEach((k) => {
      const m = mats[k];
      baseSnapshot[k] = {
        color: m.color.getHex(),
        roughness: m.roughness,
        metalness: m.metalness,
        opacity: m.opacity,
      };
    });

    function applyMatStyle(key, spec) {
      const m = mats[key];
      if (!m || !spec) return;
      if (spec.color !== undefined) m.color.setHex(spec.color);
      if (spec.roughness !== undefined) m.roughness = spec.roughness;
      if (spec.metalness !== undefined) m.metalness = spec.metalness;
      if (spec.opacity !== undefined) m.opacity = spec.opacity;
      m.needsUpdate = true;
    }

    mats.applyFacadeTheme = function (style) {
      if (style === "prop1") {
        // P1 y P2: muros, losas, pilares y vigas puente enlucidos (sin metal expuesto)
        applyMatStyle("slab", { color: 0xf5f2ec, roughness: 0.88, metalness: 0.02 });
        applyMatStyle("wallNew", { color: 0xf3efe7 });
        applyMatStyle("wallExisting", { color: 0xe6e1d9 });
        applyMatStyle("wallFence", { color: 0xbda993 });
        applyMatStyle("wallHeader", { color: 0x998874 });
        applyMatStyle("parapet", { color: 0xf7f5f0 });
        applyMatStyle("columnConcrete", { color: 0xf3efe7, roughness: 0.9, metalness: 0.02 });
        applyMatStyle("columnSteel", { color: 0xf5f2ec, roughness: 0.88, metalness: 0.02 });
        applyMatStyle("pedestal", { color: 0xf3efe7, roughness: 0.9, metalness: 0.02 });
        applyMatStyle("beamPortal", { color: 0xf3efe7, roughness: 0.9, metalness: 0.02 });
        applyMatStyle("beamMain", { color: 0xf3efe7, roughness: 0.9, metalness: 0.02 });
        applyMatStyle("beamSecondary", { color: 0xf3efe7, roughness: 0.9, metalness: 0.02 });
        // P3: cubierta metálica vista en grafito mate
        applyMatStyle("columnSteelP3", { color: 0x262b33, roughness: 0.45, metalness: 0.52 });
        applyMatStyle("beamPortalP3", { color: 0x262b33, roughness: 0.45, metalness: 0.52 });
        applyMatStyle("beamMainP3", { color: 0x262b33, roughness: 0.45, metalness: 0.52 });
        applyMatStyle("beamSecondaryP3", { color: 0x2e343d, roughness: 0.46, metalness: 0.48 });
        applyMatStyle("basePlate", { color: 0x1b1f25 });
        applyMatStyle("windowFrame", { color: 0x1b1f25, roughness: 0.36, metalness: 0.62 });
        applyMatStyle("windowGlass", { color: 0x4c6b82, roughness: 0.06, metalness: 0.25, opacity: 0.42 });
        applyMatStyle("railingGlass", { color: 0x8fb0c7, roughness: 0.06, metalness: 0.18, opacity: 0.34 });
        applyMatStyle("railingMetal", { color: 0x1b1f25, roughness: 0.36, metalness: 0.68 });
        applyMatStyle("roofPanel", { color: 0x2c323b, roughness: 0.5, metalness: 0.42 });
        applyMatStyle("roofPurlin", { color: 0x232830, roughness: 0.44, metalness: 0.56 });
        applyMatStyle("gutter", { color: 0x1a1e24, roughness: 0.38, metalness: 0.62 });
        applyMatStyle("facadeSand", { color: 0xbba68e });
        applyMatStyle("facadeFrameWhite", { color: 0xfbfaf7 });
      } else if (style === "prop2") {
        // P1 y P2: muros, losas, pilares y vigas puente enlucidos (sin metal expuesto)
        applyMatStyle("slab", { color: 0xf7f6f2, roughness: 0.88, metalness: 0.02 });
        applyMatStyle("wallNew", { color: 0xf7f6f2 });
        applyMatStyle("wallExisting", { color: 0xebe9e4 });
        applyMatStyle("wallFence", { color: 0xf2f0ec });
        applyMatStyle("wallHeader", { color: 0x252a32 });
        applyMatStyle("parapet", { color: 0xf8f7f4 });
        applyMatStyle("columnConcrete", { color: 0xf7f6f2, roughness: 0.88, metalness: 0.02 });
        applyMatStyle("columnSteel", { color: 0xf7f6f2, roughness: 0.88, metalness: 0.02 });
        applyMatStyle("pedestal", { color: 0xf7f6f2, roughness: 0.88, metalness: 0.02 });
        applyMatStyle("beamPortal", { color: 0xf7f6f2, roughness: 0.88, metalness: 0.02 });
        applyMatStyle("beamMain", { color: 0xf7f6f2, roughness: 0.88, metalness: 0.02 });
        applyMatStyle("beamSecondary", { color: 0xf7f6f2, roughness: 0.88, metalness: 0.02 });
        // P3: cubierta metálica vista en negro mate
        applyMatStyle("columnSteelP3", { color: 0x1b1f24, roughness: 0.4, metalness: 0.58 });
        applyMatStyle("beamPortalP3", { color: 0x1b1f24, roughness: 0.4, metalness: 0.58 });
        applyMatStyle("beamMainP3", { color: 0x1b1f24, roughness: 0.4, metalness: 0.58 });
        applyMatStyle("beamSecondaryP3", { color: 0x22262c, roughness: 0.42, metalness: 0.55 });
        applyMatStyle("basePlate", { color: 0x14171c });
        applyMatStyle("windowFrame", { color: 0x14171c, roughness: 0.32, metalness: 0.66 });
        applyMatStyle("windowGlass", { color: 0x3c586e, roughness: 0.06, metalness: 0.28, opacity: 0.44 });
        applyMatStyle("railingGlass", { color: 0x86a8bf, roughness: 0.06, metalness: 0.2, opacity: 0.34 });
        applyMatStyle("railingMetal", { color: 0x14171c, roughness: 0.32, metalness: 0.72 });
        applyMatStyle("roofPanel", { color: 0x23272e, roughness: 0.48, metalness: 0.46 });
        applyMatStyle("roofPurlin", { color: 0x1b1f24, roughness: 0.4, metalness: 0.58 });
        applyMatStyle("gutter", { color: 0x14171c, roughness: 0.36, metalness: 0.65 });
        applyMatStyle("facadeFrameWhite", { color: 0xffffff });
      } else {
        themedKeys.forEach((k) => applyMatStyle(k, baseSnapshot[k]));
      }
    };

    mats.setEveningMode = function (isEvening) {
      facadeLightEmissive.emissiveIntensity = isEvening ? 3.2 : 0.65;
      facadeLightEmissive.needsUpdate = true;
    };

    return mats;
  }

  CasaPlan3D.LEVEL_CONFIG = LEVEL_CONFIG;
  CasaPlan3D.getRoofUndersideY = getRoofUndersideY;
  CasaPlan3D.tagInspectable = tagInspectable;
  CasaPlan3D.makeCanvasLabelTexture = makeCanvasLabelTexture;
  CasaPlan3D.createMaterialPalette = createMaterialPalette;
})();
