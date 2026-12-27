/**
 * Geometría arquitectónica modular de fachada (Norte, chaflán NO y Oeste)
 * para el visor 3D del anteproyecto (P1 + P2 + terraza abierta P3).
 *
 * Respeta íntegramente las medidas, muros y vanos de data/prototipo-*.js.
 * Ejes 3D: X = x(2D), Y = elevación, Z = y(2D). Norte = -Z, Oeste = -X.
 */
(function () {
  const CasaPlan3D = (window.CasaPlan3D = window.CasaPlan3D || {});

  const FACADE_PRESETS = {
    prop1: {
      id: "prop1",
      label: "Marco Cálido",
      description: "Marco blanco hueso + arena/topo cálido + listones WPC + marcos negros cuadrados.",
      frameDepth: 0.14,
      frameBorder: 0.09,
      balconyFrameDepth: 0.11,
      useSandWalls: true,
      useSlabBands: false,
      louverMaterialKey: "facadeWpcWood",
    },
    prop2: {
      id: "prop2",
      label: "Blanco + Negro",
      description: "Blanco cálido de alta reflectancia + marcos negros profundos + acento vertical WPC.",
      frameDepth: 0.19,
      frameBorder: 0.11,
      balconyFrameDepth: 0.12,
      useSandWalls: false,
      useSlabBands: true,
      louverMaterialKey: "facadeCharcoal",
    },
    technical: {
      id: "technical",
      label: "Técnico",
      description: "Vista estructural pura (columnas y vigas diferenciadas por color técnico).",
    },
  };

  function addBox(parent, x0, x1, y0, y1, z0, z1, mat, cast = true, receive = true) {
    const sx = x1 - x0;
    const sy = y1 - y0;
    const sz = z1 - z0;
    if (sx <= 0.002 || sy <= 0.002 || sz <= 0.002) return null;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat);
    mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    parent.add(mesh);
    return mesh;
  }

  function addDiagBeam(parent, x1, z1, x2, z2, y0, y1, thick, mat, cast = true, receive = true) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const h = y1 - y0;
    if (len < 0.01 || h < 0.005) return null;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(len, h, thick), mat);
    mesh.position.set((x1 + x2) / 2, (y0 + y1) / 2, (z1 + z2) / 2);
    mesh.rotation.y = -Math.atan2(dz, dx);
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    parent.add(mesh);
    return mesh;
  }

  function addUpDownSconce(parent, x, y, z, outDir, mats, inspectItem) {
    const grp = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.2, 0.065), mats.facadeLightBody);
    body.castShadow = false;
    grp.add(body);

    const lensTop = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.012, 12), mats.facadeLightEmissive);
    lensTop.position.y = 0.104;
    grp.add(lensTop);

    const lensBot = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.012, 12), mats.facadeLightEmissive);
    lensBot.position.y = -0.104;
    grp.add(lensBot);

    grp.position.set(x, y, z);
    if (outDir === "west") {
      grp.rotation.y = Math.PI / 2;
    }
    if (inspectItem) CasaPlan3D.tagInspectable(grp, inspectItem);
    parent.add(grp);
    return grp;
  }

  function addDownlight(parent, x, y, z, mats) {
    const grp = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.016, 16), mats.facadeLightBody);
    grp.add(ring);
    const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.018, 16), mats.facadeLightEmissive);
    bulb.position.y = -0.002;
    grp.add(bulb);
    grp.position.set(x, y, z);
    parent.add(grp);
    return grp;
  }

  function addSquareWindowFrame(parent, isHoriz, wallOuterCoord, t0, t1, y0, y1, depth, border, mat, inspectItem) {
    const grp = new THREE.Group();
    if (isHoriz) {
      // Muro mirando al Norte (-Z)
      const z0 = wallOuterCoord - depth;
      const z1 = wallOuterCoord + 0.02;
      addBox(grp, t0 - border, t1 + border, y1, y1 + border, z0, z1, mat);
      addBox(grp, t0 - border, t1 + border, y0 - border, y0, z0, z1, mat);
      addBox(grp, t0 - border, t0, y0, y1, z0, z1, mat);
      addBox(grp, t1, t1 + border, y0, y1, z0, z1, mat);
    } else {
      // Muro mirando al Oeste (-X)
      const x0 = wallOuterCoord - depth;
      const x1 = wallOuterCoord + 0.02;
      addBox(grp, x0, x1, y1, y1 + border, t0 - border, t1 + border, mat);
      addBox(grp, x0, x1, y0 - border, y0, t0 - border, t1 + border, mat);
      addBox(grp, x0, x1, y0, y1, t0 - border, t0, mat);
      addBox(grp, x0, x1, y0, y1, t1, t1 + border, mat);
    }
    if (inspectItem) CasaPlan3D.tagInspectable(grp, inspectItem);
    parent.add(grp);
    return grp;
  }

  function addPlanterWithPlant(parent, x, baseY, z, mats) {
    const grp = new THREE.Group();
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.42, 16), mats.facadePlanter);
    pot.position.y = 0.21;
    pot.castShadow = true;
    pot.receiveShadow = true;
    grp.add(pot);

    const soil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.165, 0.165, 0.04, 14),
      mats.wallZaguanBrick
    );
    soil.position.y = 0.41;
    grp.add(soil);

    // Hojas tropicales estilizadas
    const leafAngles = [0, 0.9, 1.8, 2.7, 3.6, 4.5, 5.4];
    leafAngles.forEach((ang, i) => {
      const h = 0.34 + (i % 3) * 0.09;
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.085, h, 6), mats.facadeFoliage);
      leaf.position.set(Math.cos(ang) * 0.08, 0.42 + h * 0.42, Math.sin(ang) * 0.08);
      leaf.rotation.z = Math.cos(ang) * 0.38;
      leaf.rotation.x = Math.sin(ang) * -0.38;
      leaf.castShadow = true;
      grp.add(leaf);
    });

    grp.position.set(x, baseY, z);
    CasaPlan3D.tagInspectable(grp, {
      id: `facade-macetero-${x.toFixed(1)}`,
      category: "Fachada · Ambientación",
      badgeColor: "#15803d",
      name: "Macetero con vegetación tropical",
      dimensions: "h maceta 0.42 m · follaje exterior",
      note: "Aporta frescura visual en el balcón NO sin obstaculizar circulación ni ventilación.",
    });
    parent.add(grp);
    return grp;
  }

  function addLouverPanel(parent, xCenter, z0, z1, y0, y1, count, slatMat, frameMat, inspectItem) {
    const grp = new THREE.Group();
    const frameT = 0.045;
    const frameD = 0.09;
    // Bastidor perimetral negro
    addBox(grp, xCenter - frameD / 2, xCenter + frameD / 2, y1 - frameT, y1, z0, z1, frameMat);
    addBox(grp, xCenter - frameD / 2, xCenter + frameD / 2, y0, y0 + frameT, z0, z1, frameMat);
    addBox(grp, xCenter - frameD / 2, xCenter + frameD / 2, y0, y1, z0, z0 + frameT, frameMat);
    addBox(grp, xCenter - frameD / 2, xCenter + frameD / 2, y0, y1, z1 - frameT, z1, frameMat);

    // Lamas verticales giradas 38° para filtrar sol poniente y mantener brisa
    const innerZ0 = z0 + frameT + 0.04;
    const innerZ1 = z1 - frameT - 0.04;
    const slatH = y1 - y0 - frameT * 2;
    const slatW = 0.032;
    const slatD = 0.11;
    for (let i = 0; i < count; i++) {
      const sz = count === 1 ? (innerZ0 + innerZ1) / 2 : innerZ0 + ((innerZ1 - innerZ0) * i) / (count - 1);
      const slat = new THREE.Mesh(new THREE.BoxGeometry(slatD, slatH, slatW), slatMat);
      slat.position.set(xCenter, y0 + frameT + slatH / 2, sz);
      slat.rotation.y = (38 * Math.PI) / 180;
      slat.castShadow = true;
      slat.receiveShadow = true;
      grp.add(slat);
    }

    if (inspectItem) CasaPlan3D.tagInspectable(grp, inspectItem);
    parent.add(grp);
    return grp;
  }

  function buildP1BaseFinishing(p1Grp, cfg, styleCfg, mats) {
    // Remate superior metálico grafito sobre cerramiento frontal Norte (zaguán + portón)
    const topCapN = addBox(p1Grp, 1.5, 8.05, 3.04, 3.085, -0.02, 0.11, mats.facadeCharcoal);
    CasaPlan3D.tagInspectable(topCapN, {
      id: "facade-p1-remate-n",
      category: "Fachada P1 · Remate",
      badgeColor: "#334155",
      name: "Albardilla / remate superior zaguán Norte",
      dimensions: "x = 1.50 → 8.05 m · grafito mate",
      note: "Protege el muro de ladrillo visto de escurrimientos de lluvia y ordena la transición hacia P2.",
    });

    // 3 apliques cálidos up/down en pilastras libres del ladrillo visto
    const sconceSpecN = {
      id: "facade-p1-apliques-n",
      category: "Fachada P1 · Iluminación",
      badgeColor: "#b45309",
      name: "Aplique exterior LED up/down (zaguán)",
      dimensions: "Luz cálida 3000K · IP65 exterior",
      note: "Realza la textura del ladrillo marrón-grisáceo en las pilastras libres sin encandilar.",
    };
    [4.32, 5.44, 7.72].forEach((sx) => {
      addUpDownSconce(p1Grp, sx, 2.05, -0.035, "north", mats, sconceSpecN);
    });

    // Cerramiento Oeste (z = 4.55..12.00, y = 0..2.40): zócalo anti-salpicadura + albardilla + juntas + apliques
    const plinthW = addBox(p1Grp, -0.018, 0.002, 0.0, 0.24, 4.55, 12.0, mats.facadeCharcoal);
    CasaPlan3D.tagInspectable(plinthW, {
      id: "facade-p1-zocalo-o",
      category: "Fachada P1 · Protección",
      badgeColor: "#334155",
      name: "Zócalo oscuro anti-salpicadura (Oeste)",
      dimensions: "h = 0.24 m · z = 4.55 → 12.00 m",
      note: "Protege el cerramiento de humedad y salpicadura de la acera en época de lluvias en Guayaquil.",
    });

    const copingW = addBox(p1Grp, -0.03, 0.12, 2.4, 2.46, 4.53, 12.02, mats.facadeCharcoal);
    CasaPlan3D.tagInspectable(copingW, {
      id: "facade-p1-albardilla-o",
      category: "Fachada P1 · Remate",
      badgeColor: "#334155",
      name: "Albardilla superior cerramiento Oeste",
      dimensions: "z = 4.53 → 12.02 m · h = 2.40–2.46 m",
      note: "Remate metálico/grafito continuo alineado con el borde superior del portón en L.",
    });

    // Juntas verticales oscuras alineadas con pilares P-O2 (z=6.305) y P-O3 (z=10.505)
    [6.305, 10.505].forEach((jz) => {
      addBox(p1Grp, -0.014, 0.002, 0.24, 2.4, jz - 0.015, jz + 0.015, mats.facadeCharcoal, false, true);
    });

    const sconceSpecW = {
      id: "facade-p1-apliques-o",
      category: "Fachada P1 · Iluminación",
      badgeColor: "#b45309",
      name: "Aplique exterior LED up/down (fachada Oeste)",
      dimensions: "Luz cálida 3000K · IP65 exterior",
      note: "Da ritmo nocturno a los 7.45 m del cerramiento Oeste sobre acera.",
    };
    [5.45, 7.65, 9.85, 11.45].forEach((sz) => {
      addUpDownSconce(p1Grp, -0.035, 1.65, sz, "west", mats, sconceSpecW);
    });
  }

  function buildWindowBlackFrames(p2Grp, cfg, styleCfg, mats) {
    const d = styleCfg.frameDepth;
    const b = styleCfg.frameBorder;
    const mat = mats.facadeWindowBox;
    const spec = {
      id: "facade-p2-marcos-negros",
      category: "Fachada P2 · Carpintería / Corta-sol",
      badgeColor: "#111827",
      name: "Marco negro cuadrado saliente (aluminio mate)",
      dimensions: `Profundidad ${(d * 100).toFixed(0)} cm · perfil ${(b * 100).toFixed(0)} cm`,
      note: "Corta parcialmente el sol directo de Guayaquil, escurre lluvia lejos del antepecho y define el carácter contemporáneo.",
    };

    // 1. Dormitorio Principal (Norte, z = 0.50)
    addSquareWindowFrame(p2Grp, true, 0.5, 6.1, 7.45, 4.15, 5.5, d, b, mat, spec);
    // 2. Dormitorio 2 hacia Balcón NO (z = 2.00)
    addSquareWindowFrame(p2Grp, true, 2.0, 1.65, 3.0, 4.15, 5.5, styleCfg.balconyFrameDepth, b * 0.85, mat, spec);
    // 3. Baño Compartido alta (Oeste, x = 0.81)
    addSquareWindowFrame(p2Grp, false, 0.81, 6.68, 7.48, 4.85, 5.5, d, b, mat, spec);
    // 4. Dormitorio 3 (Oeste, x = 0.81)
    addSquareWindowFrame(p2Grp, false, 0.81, 8.85, 10.1, 4.15, 5.5, d, b, mat, spec);

    // Moldura horizontal negra conectando la línea de dintel común (y=5.50..5.56) entre Baño y Dorm. 3
    const tieBar = addBox(p2Grp, 0.76, 0.815, 5.5, 5.56, 6.6, 10.19, mat);
    CasaPlan3D.tagInspectable(tieBar, {
      id: "facade-p2-moldura-oeste",
      category: "Fachada P2 · Composición",
      badgeColor: "#111827",
      name: "Moldura horizontal conectora de dinteles (Oeste)",
      dimensions: "y = 5.50–5.56 m · z = 6.60 → 10.19 m",
      note: "Unifica visualmente la ventana alta del baño compartido con la ventana de Dormitorio 3.",
    });

    // Sobremarco negro delgado en la puerta del hall al balcón NO
    const doorT0 = 4.02;
    const doorT1 = 4.88;
    const db = 0.05;
    addBox(p2Grp, doorT0 - db, doorT1 + db, 5.3, 5.3 + db, 1.94, 2.02, mat);
    addBox(p2Grp, doorT0 - db, doorT0, 3.2, 5.3, 1.94, 2.02, mat);
    addBox(p2Grp, doorT1, doorT1 + db, 3.2, 5.3, 1.94, 2.02, mat);
  }

  function buildP2BalconyFrameAndSoffit(p2Grp, cfg, styleCfg, mats) {
    const frameMat = mats.facadeFrameWhite;
    const frameSpec = {
      id: "facade-p2-marco-balcon",
      category: "Fachada P2 · Volumen principal",
      badgeColor: "#475569",
      name: "Marco envolvente blanco del Balcón NO",
      dimensions: "Losa inferior y=3.00–3.24 · Losa superior y=6.14–6.37",
      note: "Envuelve el frente Norte, el chaflán NO y el retorno Oeste como pieza escultórica limpia.",
    };

    // Cenefas inferiores y superiores del marco "C" alrededor del balcón NO
    const bands = [
      [3.0, 3.24],
      [6.14, 6.37],
    ];
    for (const [y0, y1] of bands) {
      addBox(p2Grp, 1.63, 5.16, y0, y1, 0.43, 0.52, frameMat);
      addDiagBeam(p2Grp, 0.77, 1.37, 1.67, 0.47, y0, y1, 0.09, frameMat);
      addBox(p2Grp, 0.75, 0.84, y0, y1, 1.35, 2.06, frameMat);
    }

    // Mocheta vertical blanca cerrando el lateral Este del balcón
    const sideFin = addBox(p2Grp, 4.98, 5.16, 3.0, 6.37, 0.43, 2.02, frameMat);
    [sideFin].forEach((m) => CasaPlan3D.tagInspectable(m, frameSpec));

    // En prop2 (Blanco + Negro), filetes horizontales grafito marcando cantos de losa en todo N/NO/O
    if (styleCfg.useSlabBands) {
      const bandMat = mats.facadeCharcoal;
      const slabBands = [
        [3.01, 3.07],
        [6.29, 6.35],
      ];
      for (const [y0, y1] of slabBands) {
        addBox(p2Grp, 1.64, 8.05, y0, y1, 0.415, 0.485, bandMat);
        addDiagBeam(p2Grp, 0.755, 1.36, 1.655, 0.46, y0, y1, 0.05, bandMat);
        addBox(p2Grp, 0.735, 0.805, y0, y1, 1.35, 11.52, bandMat);
      }
    }

    // Cielo raso en listones WPC bajo la losa del balcón NO
    const balconyPts = [
      { x: 1.65, y: 0.5 },
      { x: 5.03, y: 0.5 },
      { x: 5.03, y: 2.0 },
      { x: 0.81, y: 2.0 },
      { x: 0.81, y: 1.35 },
    ];
    const soffit = CasaPlan3D.createPolygonMesh(balconyPts, [], 6.165, 0.035, mats.facadeWpcWood);
    if (soffit) {
      soffit.castShadow = false;
      soffit.receiveShadow = true;
      CasaPlan3D.tagInspectable(soffit, {
        id: "facade-p2-cielo-wpc",
        category: "Fachada P2 · Cielo raso",
        badgeColor: "#92400e",
        name: "Cielo raso en duela / listones WPC (balcón NO)",
        dimensions: "Área 5.97 m² · protegido bajo losa",
        note: "WPC exterior resistente a la humedad costera de Guayaquil con mínimo mantenimiento.",
      });
      p2Grp.add(soffit);
    }

    // 4 ojos de buey LED cálidos empotrados
    [
      [2.15, 1.25],
      [3.15, 1.25],
      [4.25, 1.25],
      [1.55, 1.55],
    ].forEach(([lx, lz]) => addDownlight(p2Grp, lx, 6.125, lz, mats));

    // 2 maceteros modernos en puntos libres de mobiliario
    addPlanterWithPlant(p2Grp, 3.45, 3.21, 1.72, mats);
    addPlanterWithPlant(p2Grp, 1.12, 3.21, 1.68, mats);
  }

  function buildP2WallAccents(p2Grp, cfg, styleCfg, mats) {
    if (styleCfg.useSandWalls) {
      // Prop 1: Paños en arena/topo cálido + franja vertical WPC junto a ventana Norte
      const sandMat = mats.facadeSand;
      const sandSpec = {
        id: "facade-p2-arena",
        category: "Fachada P2 · Revestimiento",
        badgeColor: "#856a4d",
        name: "Acabado pintura elastomérica arena/topo cálido",
        dimensions: "Zonas protegidas y paño ciego Oeste 4.26 m",
        note: "Contrasta con el marco blanco y dialoga con el ladrillo visto marrón-grisáceo de P1.",
      };

      // Frente Norte Dorm. Principal (x: 5.16..8.03) recortado alrededor de la ventana (6.10..7.45, y:4.15..5.50)
      const nParts = [
        addBox(p2Grp, 5.16, 8.03, 3.2, 4.15, 0.486, 0.501, sandMat, false, true),
        addBox(p2Grp, 5.16, 8.03, 5.5, 6.17, 0.486, 0.501, sandMat, false, true),
        addBox(p2Grp, 5.16, 6.1, 4.15, 5.5, 0.486, 0.501, sandMat, false, true),
        addBox(p2Grp, 7.45, 8.03, 4.15, 5.5, 0.486, 0.501, sandMat, false, true),
      ];
      nParts.forEach((m) => CasaPlan3D.tagInspectable(m, sandSpec));

      // Franja vertical con listones WPC 3D reales entre marco del balcón y ventana Dorm. Principal
      const stripGrp = new THREE.Group();
      addBox(stripGrp, 5.2, 5.92, 3.22, 6.15, 0.476, 0.492, mats.facadeCharcoal, false, true);
      const nSlats = 8;
      for (let i = 0; i < nSlats; i++) {
        const sx = 5.24 + ((5.88 - 5.24) * i) / (nSlats - 1);
        addBox(stripGrp, sx - 0.025, sx + 0.025, 3.22, 6.15, 0.458, 0.48, mats.facadeWpcWood);
      }
      CasaPlan3D.tagInspectable(stripGrp, {
        id: "facade-p2-wpc-norte",
        category: "Fachada P2 · Acento cálido",
        badgeColor: "#92400e",
        name: "Panel vertical de listones WPC madera (Norte)",
        dimensions: "0.72 × 2.93 m · 8 listones verticales tono teca",
        note: "Conecta visualmente el cielo raso del balcón con el basamento de ladrillo P1.",
      });
      p2Grp.add(stripGrp);
      addUpDownSconce(p2Grp, 5.56, 4.8, 0.425, "north", mats);

      // Paño ciego Oeste de 4.26 m (z: 2.02..6.26, y: 3.22..6.15)
      const westSand = addBox(p2Grp, 0.794, 0.811, 3.22, 6.15, 2.02, 6.26, sandMat, false, true);
      CasaPlan3D.tagInspectable(westSand, sandSpec);
      [3.25, 5.45].forEach((sz) => addUpDownSconce(p2Grp, 0.76, 4.75, sz, "west", mats));
    } else {
      // Prop 2: Blanco puro + panel vertical acentuado de listones WPC con marco negro en el paño ciego Oeste
      const panelGrp = new THREE.Group();
      const pz0 = 2.55;
      const pz1 = 4.35;
      const py0 = 3.34;
      const py1 = 6.02;

      // Marco perimetral negro delgado
      addBox(panelGrp, 0.755, 0.808, py1 - 0.04, py1, pz0, pz1, mats.facadeCharcoal);
      addBox(panelGrp, 0.755, 0.808, py0, py0 + 0.04, pz0, pz1, mats.facadeCharcoal);
      addBox(panelGrp, 0.755, 0.808, py0, py1, pz0, pz0 + 0.04, mats.facadeCharcoal);
      addBox(panelGrp, 0.755, 0.808, py0, py1, pz1 - 0.04, pz1, mats.facadeCharcoal);

      // 13 listones verticales WPC
      const slats = 13;
      const inner0 = pz0 + 0.08;
      const inner1 = pz1 - 0.08;
      for (let i = 0; i < slats; i++) {
        const cz = inner0 + ((inner1 - inner0) * i) / (slats - 1);
        addBox(panelGrp, 0.762, 0.806, py0 + 0.04, py1 - 0.04, cz - 0.032, cz + 0.032, mats.facadeWpcWood);
      }

      // Líneas LED rasantes cálidas arriba y abajo
      addBox(panelGrp, 0.756, 0.774, py1 - 0.055, py1 - 0.042, pz0 + 0.06, pz1 - 0.06, mats.facadeLightEmissive, false, false);
      addBox(panelGrp, 0.756, 0.774, py0 + 0.042, py0 + 0.055, pz0 + 0.06, pz1 - 0.06, mats.facadeLightEmissive, false, false);

      CasaPlan3D.tagInspectable(panelGrp, {
        id: "facade-p2-wpc-panel-o",
        category: "Fachada P2 · Acento Oeste",
        badgeColor: "#92400e",
        name: "Panel vertical acentuado WPC (13 listones + LED)",
        dimensions: "1.80 × 2.68 m sobre paño ciego Oeste",
        note: "Rompe la monotonía del muro ciego de 4.26 m sin abrir vanos ni comprometer privacidad.",
      });
      p2Grp.add(panelGrp);

      addUpDownSconce(p2Grp, 0.76, 4.75, 5.45, "west", mats);
      addUpDownSconce(p2Grp, 5.56, 4.8, 0.465, "north", mats);
    }
  }

  function buildP3TerraceFacade(p3Grp, roofGrp, cfg, roofStyle, styleCfg, mats) {
    const isVista = roofStyle === "vista";
    const louverTopY = isVista ? 9.3 : 9.16;
    const louverMat = mats[styleCfg.louverMaterialKey] || mats.facadeWpcWood;
    const louverSpec = {
      id: "facade-p3-parasoles-o",
      category: "Fachada P3 · Control solar Oeste",
      badgeColor: styleCfg.id === "prop1" ? "#92400e" : "#1e293b",
      name: "Celosía / parasoles verticales parciales (Oeste)",
      dimensions: "Lamas giradas 38° · 2 módulos (Gym y Zona Sur)",
      note: "Atenúa el sol poniente y lluvia con viento en Guayaquil manteniendo la terraza abierta y ventilada.",
    };

    // Módulo 1: Gym Oeste (z = 2.35..4.45)
    addLouverPanel(p3Grp, 0.84, 2.35, 4.45, 7.42, louverTopY, 14, louverMat, mats.facadeCharcoal, louverSpec);
    // Módulo 2: Zona Sur / Futuro ½ baño Oeste (z = 8.45..10.35)
    addLouverPanel(p3Grp, 0.84, 8.45, 10.35, 7.42, louverTopY, 12, louverMat, mats.facadeCharcoal, louverSpec);

    // Apliques cálidos discretos en muros interiores visibles Este y Sur de P3
    const p3SconceSpec = {
      id: "facade-p3-apliques",
      category: "Terraza P3 · Iluminación",
      badgeColor: "#b45309",
      name: "Aplique exterior LED terraza P3",
      dimensions: "Luz cálida 3000K · h = 1.90 m sobre piso P3",
      note: "Ilumina de forma cálida los muros interiores Este y Sur visibles desde la calle.",
    };
    [2.6, 5.2, 8.2].forEach((sz) => addUpDownSconce(p3Grp, 7.9, 8.25, sz, "west", mats, p3SconceSpec));
    [2.8, 6.2].forEach((sx) => addUpDownSconce(p3Grp, sx, 8.25, 11.37, "north", mats, p3SconceSpec));

    // Remate de cubierta coherente en AMBOS modos
    if (!isVista) {
      // MODO: Con parapeto — línea de sombra oscura + cielo raso perimetral WPC + LED empotrados
      const shadowN = addBox(roofGrp, 1.63, 7.96, 9.15, 9.2, 0.482, 0.59, mats.facadeCharcoal);
      const shadowO = addBox(roofGrp, 0.792, 0.9, 9.15, 9.2, 1.35, 11.43, mats.facadeCharcoal);
      addDiagBeam(roofGrp, 0.8, 1.36, 1.66, 0.5, 9.15, 9.2, 0.095, mats.facadeCharcoal);
      CasaPlan3D.tagInspectable(shadowN, {
        id: "facade-roof-sombra",
        category: "Cubierta P3 · Remate parapeto",
        badgeColor: "#1e293b",
        name: "Línea de sombra perimetral bajo cenefa",
        dimensions: "Norte, chaflán NO y Oeste · h = +9.15–9.20 m",
        note: "Define con precisión el remate horizontal superior del parapeto.",
      });
      if (shadowO) CasaPlan3D.tagInspectable(shadowO, shadowN.userData.inspectItem);

      // Faja perimetral WPC de cielo raso (1.15 m de ancho en N, chaflán NO y O)
      const soffitPts = [
        { x: 1.65, y: 0.59 },
        { x: 7.94, y: 0.59 },
        { x: 7.94, y: 1.74 },
        { x: 2.05, y: 1.74 },
        { x: 2.05, y: 11.41 },
        { x: 0.9, y: 11.41 },
        { x: 0.9, y: 1.35 },
      ];
      const soffitPerimeter = CasaPlan3D.createPolygonMesh(soffitPts, [], 9.24, 0.03, mats.facadeWpcWood);
      const soffitSpec = {
        id: "facade-roof-soffit-wpc",
        category: "Cubierta P3 · Cielo raso",
        badgeColor: "#92400e",
        name: "Faja perimetral WPC bajo cenefa (P3)",
        dimensions: "Ancho 1.15 m · iluminación LED empotrada",
        note: "Aporta calidez arquitectónica visible desde la calle en modo Con parapeto.",
      };
      if (soffitPerimeter) {
        soffitPerimeter.castShadow = false;
        soffitPerimeter.receiveShadow = true;
        CasaPlan3D.tagInspectable(soffitPerimeter, soffitSpec);
        roofGrp.add(soffitPerimeter);
      }

      [2.4, 4.2, 6.0, 7.4].forEach((lx) => addDownlight(roofGrp, lx, 9.205, 0.95, mats));
      [2.2, 4.0, 5.8, 7.6, 9.4, 10.9].forEach((lz) => addDownlight(roofGrp, 1.25, 9.205, lz, mats));
    } else {
      // MODO: Cubierta vista — cielo raso inclinado WPC bajo la plancha + cenefa negra perimetral + LED en alero
      const p3Cfg = cfg.p3;
      const overhang = 0.35;
      const xW = 0.81 - overhang;
      const xE = 8.03 + 0.08;
      const zN = 0.5 - overhang;
      const zS = 11.5 + overhang;
      const yW = CasaPlan3D.getRoofUndersideY(xW, p3Cfg);
      const yE = CasaPlan3D.getRoofUndersideY(xE, p3Cfg);
      const spanX = xE - xW;
      const spanZ = zS - zN;
      const slopeLen = Math.hypot(spanX, yE - yW);
      const slopeAngle = Math.atan2(yE - yW, spanX);

      const woodCeiling = new THREE.Mesh(
        new THREE.BoxGeometry(slopeLen, 0.015, spanZ),
        mats.facadeWpcWood
      );
      woodCeiling.position.set((xW + xE) / 2, (yW + yE) / 2 - 0.012, (zN + zS) / 2);
      woodCeiling.rotation.z = slopeAngle;
      woodCeiling.castShadow = false;
      woodCeiling.receiveShadow = true;
      CasaPlan3D.tagInspectable(woodCeiling, {
        id: "facade-roof-vista-wpc",
        category: "Cubierta vista · Cielo raso",
        badgeColor: "#92400e",
        name: "Cielo raso inclinado WPC bajo cubierta vista",
        dimensions: `Alero 0.35 m · pendiente E → O (~5.5%)`,
        note: "Viste la cara inferior de la plancha termoacústica dejando ordenadas las correas metálicas oscuras.",
      });
      roofGrp.add(woodCeiling);

      // Cenefa perimetral negra/grafito limpia bordeando los 4 cantos del alero inclinado
      const fasciaH = 0.14;
      const fasciaT = 0.04;
      const fNorth = new THREE.Mesh(new THREE.BoxGeometry(slopeLen + 0.04, fasciaH, fasciaT), mats.facadeCharcoal);
      fNorth.position.set((xW + xE) / 2, (yW + yE) / 2 + 0.03, zN - fasciaT / 2 + 0.02);
      fNorth.rotation.z = slopeAngle;
      fNorth.castShadow = true;
      roofGrp.add(fNorth);

      const fSouth = new THREE.Mesh(new THREE.BoxGeometry(slopeLen + 0.04, fasciaH, fasciaT), mats.facadeCharcoal);
      fSouth.position.set((xW + xE) / 2, (yW + yE) / 2 + 0.03, zS + fasciaT / 2 - 0.02);
      fSouth.rotation.z = slopeAngle;
      fSouth.castShadow = true;
      roofGrp.add(fSouth);

      addBox(roofGrp, xW - 0.03, xW + 0.01, yW - 0.04, yW + fasciaH - 0.04, zN - 0.02, zS + 0.02, mats.facadeCharcoal);
      addBox(roofGrp, xE - 0.01, xE + 0.03, yE - 0.04, yE + fasciaH - 0.04, zN - 0.02, zS + 0.02, mats.facadeCharcoal);

      // Ojos de buey LED cálidos en alero Norte (z = 0.33) y Oeste (x = 0.64)
      [1.2, 3.0, 4.8, 6.6].forEach((lx) => {
        const ly = CasaPlan3D.getRoofUndersideY(lx, p3Cfg) - 0.022;
        addDownlight(roofGrp, lx, ly, 0.33, mats);
      });
      const westLedY = CasaPlan3D.getRoofUndersideY(0.64, p3Cfg) - 0.022;
      [1.4, 3.4, 5.4, 7.4, 9.4, 11.2].forEach((lz) => addDownlight(roofGrp, 0.64, westLedY, lz, mats));
    }
  }

  function buildFacadeGroup(dataMap, cfg, facadeStyle, roofStyle, mats) {
    const root = new THREE.Group();
    root.name = "layer-facade";

    const floorGroups = {
      p1: new THREE.Group(),
      p2: new THREE.Group(),
      p3: new THREE.Group(),
      roof: new THREE.Group(),
    };
    floorGroups.p1.name = "facade-p1";
    floorGroups.p2.name = "facade-p2";
    floorGroups.p3.name = "facade-p3";
    floorGroups.roof.name = "facade-roof";

    root.add(floorGroups.p1, floorGroups.p2, floorGroups.p3, floorGroups.roof);
    root.userData.floorGroups = floorGroups;

    const styleCfg = FACADE_PRESETS[facadeStyle];
    if (!styleCfg || facadeStyle === "technical") {
      return root;
    }

    buildP1BaseFinishing(floorGroups.p1, cfg, styleCfg, mats);
    buildWindowBlackFrames(floorGroups.p2, cfg, styleCfg, mats);
    buildP2BalconyFrameAndSoffit(floorGroups.p2, cfg, styleCfg, mats);
    buildP2WallAccents(floorGroups.p2, cfg, styleCfg, mats);
    buildP3TerraceFacade(floorGroups.p3, floorGroups.roof, cfg, roofStyle || "parapeto", styleCfg, mats);

    return root;
  }

  CasaPlan3D.FACADE_PRESETS = FACADE_PRESETS;
  CasaPlan3D.buildFacadeGroup = buildFacadeGroup;
})();
