/**
 * Generación 3D de la escalera en L con doble abanico a 30° (18 contrahuellas exactas)
 * y sus barandas perimetrales de seguridad en 2.ª y 3.ª planta.
 */
(function () {
  const CasaPlan3D = (window.CasaPlan3D = window.CasaPlan3D || {});

  function addStepPolygon(parent, pts, topY, treadThick, stringerThick, mats) {
    const tread = CasaPlan3D.createPolygonMesh(pts, [], topY, treadThick, mats.stairTread);
    if (tread) parent.add(tread);
    if (stringerThick > 0) {
      const under = CasaPlan3D.createPolygonMesh(pts, [], topY - treadThick, stringerThick, mats.stairSteel);
      if (under) parent.add(under);
    }
  }

  function rectPts(x, y, w, h) {
    return [
      { x, y },
      { x: x + w, y },
      { x: x + w, y: y + h },
      { x, y: y + h },
    ];
  }

  function getWinderPolygons(landing) {
    const { x, y, w, h, winder } = landing;
    const tan30 = Math.tan(Math.PI / 6);
    if (!winder) return [rectPts(x, y, w, h)];

    if (winder.pivot === "sw") {
      // Abanico 1 NE: pivote en (x, y+h), sube O→N→E→S
      const px = x;
      const py = y + h;
      const xTop = Math.min(x + w, x + h * tan30);
      const yRight = Math.max(y, y + h - w * tan30);
      return [
        [{ x: px, y: py }, { x, y }, { x: xTop, y }],
        [{ x: px, y: py }, { x: xTop, y }, { x: x + w, y }, { x: x + w, y: yRight }],
        [{ x: px, y: py }, { x: x + w, y: yRight }, { x: x + w, y: y + h }],
      ];
    }

    if (winder.pivot === "nw") {
      // Abanico 2 SE: pivote en (x, y), sube N→E→S→O
      const px = x;
      const py = y;
      const yRight = Math.min(y + h, y + w * tan30);
      const xBot = Math.min(x + w, x + h * tan30);
      return [
        [{ x: px, y: py }, { x: x + w, y }, { x: x + w, y: yRight }],
        [{ x: px, y: py }, { x: x + w, y: yRight }, { x: x + w, y: y + h }, { x: xBot, y: y + h }],
        [{ x: px, y: py }, { x: xBot, y: y + h }, { x, y: y + h }],
      ];
    }

    return [rectPts(x, y, w, h)];
  }

  function buildStairsGroup(stairsData, baseY, floorToFloorH, mats) {
    const group = new THREE.Group();
    if (!stairsData) return group;
    group.name = `stairs-${stairsData.id || "main"}`;

    if (stairsData.mode === "up") {
      const totalC = (stairsData.specs && stairsData.specs.contrahuellas) || 18;
      const riserH = floorToFloorH / totalC;
      const treadThick = 0.055;
      const stringerThick = 0.14;
      let stepIdx = 0;

      // Tramo 1 (O → E, 7 huellas)
      const r1 = stairsData.runs && stairsData.runs[0];
      if (r1) {
        const sw = r1.w / r1.steps;
        for (let i = 0; i < r1.steps; i++) {
          stepIdx++;
          const sx = r1.x + i * sw;
          addStepPolygon(group, rectPts(sx, r1.y, sw + 0.02, r1.h), baseY + stepIdx * riserH, treadThick, stringerThick, mats);
        }
      }

      // Abanico 1 NE (3 pasos a 30°)
      const l1 = stairsData.landings && stairsData.landings[0];
      if (l1) {
        for (const poly of getWinderPolygons(l1)) {
          stepIdx++;
          addStepPolygon(group, poly, baseY + stepIdx * riserH, treadThick, stringerThick, mats);
        }
      }

      // Tramo 2 (N → S, 4 huellas)
      const r2 = stairsData.runs && stairsData.runs[1];
      if (r2) {
        const sh = r2.h / r2.steps;
        for (let i = 0; i < r2.steps; i++) {
          stepIdx++;
          const sy = r2.y + i * sh;
          addStepPolygon(group, rectPts(r2.x, sy, r2.w, sh + 0.02), baseY + stepIdx * riserH, treadThick, stringerThick, mats);
        }
      }

      // Abanico 2 SE (3 pasos a 30°)
      const l2 = stairsData.landings && stairsData.landings[1];
      if (l2) {
        for (const poly of getWinderPolygons(l2)) {
          stepIdx++;
          addStepPolygon(group, poly, baseY + stepIdx * riserH, treadThick, stringerThick, mats);
        }
      }

      // Zancas / soportes laterales discretos bajo tramo 1 y tramo 2
      if (r1) {
        const beamLen = Math.hypot(r1.w, r1.steps * riserH);
        const ang = Math.atan2(r1.steps * riserH, r1.w);
        const zanca = new THREE.Mesh(new THREE.BoxGeometry(beamLen, 0.14, 0.06), mats.stairSteel);
        zanca.position.set(r1.x + r1.w / 2, baseY + (r1.steps * riserH) / 2 - 0.1, r1.y + r1.h / 2);
        zanca.rotation.z = ang;
        zanca.castShadow = true;
        group.add(zanca);
      }
    }

    // Barandas de seguridad alrededor del hueco
    for (const rl of stairsData.railingLines || []) {
      CasaPlan3D.addRailingSegment(group, rl.x1, rl.y1, rl.x2, rl.y2, baseY, 0.98, mats, false);
    }

    CasaPlan3D.tagInspectable(group, {
      id: stairsData.id || "escalera",
      category: "Circulación vertical",
      badgeColor: "#1d4ed8",
      name: stairsData.name || "Escalera en L",
      dimensions: stairsData.specs
        ? `Ancho ${stairsData.specs.anchoLibreM.toFixed(2)} m · ${stairsData.specs.contrahuellas}C × ${stairsData.specs.contrahuellaCm} cm · Blondel ${stairsData.specs.blondelCm} cm`
        : "Escalera en L con doble abanico a 30°",
      note: stairsData.note,
    });

    return group;
  }

  CasaPlan3D.buildStairsGroup = buildStairsGroup;
})();
