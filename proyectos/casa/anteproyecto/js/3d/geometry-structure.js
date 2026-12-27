/**
 * Generación 3D de columnas (hormigón/acero/pedestales), vigas y pórticos
 * (incluyendo vigas inclinadas en P3) y cubierta metálica (parapeto o vista).
 */
(function () {
  const CasaPlan3D = (window.CasaPlan3D = window.CasaPlan3D || {});

  function addOrientedBeam(parent, p1, p2, height, width, mat, inspectItem) {
    const dir = new THREE.Vector3().subVectors(p2, p1);
    const len = dir.length();
    if (len < 0.05) return null;
    const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
    const geo = new THREE.BoxGeometry(len, height, width);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(mid);
    mesh.quaternion.setFromUnitVectors(
      new THREE.Vector3(1, 0, 0),
      dir.clone().normalize()
    );
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    if (inspectItem) CasaPlan3D.tagInspectable(mesh, inspectItem);
    parent.add(mesh);
    return mesh;
  }

  function buildStructureGroup(floorData, floorCfg, mats, opts = {}) {
    const group = new THREE.Group();
    group.name = `structure-${floorData.id || floorCfg.id}`;

    const isP1 = floorCfg.id === "p1";
    const isP2 = floorCfg.id === "p2";
    const isP3 = floorCfg.id === "p3";
    const isExisting = floorCfg.id === "existing";

    // Columnas
    for (const c of floorData.columns || []) {
      if (c.status === "relocate") continue;

      const isOuterPO = isP1 && /^P-O/i.test(c.shortLabel || "");
      const colSize = isExisting
        ? 0.2
        : isP1
        ? c.status === "existing"
          ? 0.22
          : 0.18
        : isP2
        ? 0.15
        : 0.12;

      const bottomY = floorCfg.npt;
      const topY = isP3
        ? CasaPlan3D.getRoofUndersideY(c.x, floorCfg)
        : isExisting
        ? floorCfg.npt + floorCfg.wallH
        : floorCfg.beamTop;

      const h = Math.max(0.2, topY - bottomY);
      const mat =
        isExisting || (isP1 && c.status === "existing")
          ? mats.columnConcrete
          : isP3
          ? mats.columnSteelP3
          : mats.columnSteel;

      const colGrp = new THREE.Group();
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(colSize, h, colSize), mat);
      mesh.position.set(c.x, bottomY + h / 2, c.y);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      colGrp.add(mesh);

      // Pedestal de hormigón para pilares exteriores P-O0..P-O3
      if (isOuterPO) {
        const ped = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.2, 0.26), mats.pedestal);
        ped.position.set(c.x, bottomY + 0.1, c.y);
        ped.castShadow = true;
        ped.receiveShadow = true;
        colGrp.add(ped);
      }

      // Placa base metálica en transición P1->P2 (oculta bajo enlucido)
      if (isP2) {
        const plate = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.24), mats.basePlate);
        plate.position.set(c.x, bottomY + 0.015, c.y);
        plate.userData.hideWhenPlastered = true;
        colGrp.add(plate);
        if (c.id !== "p2-m1r") {
          colGrp.userData.hideWhenPlastered = true;
        }
      }

      CasaPlan3D.tagInspectable(colGrp, {
        id: c.id,
        category: `${floorCfg.label} · Columna ${c.status === "existing" ? "existente" : "nueva"}`,
        badgeColor: c.status === "existing" ? "#475569" : "#0f766e",
        name: c.label || c.shortLabel || "Columna",
        dimensions: `Eje (${c.x.toFixed(2)}, ${c.y.toFixed(2)}) · h = ${h.toFixed(2)} m · ${Math.round(colSize * 100)}×${Math.round(colSize * 100)} cm`,
        note: c.note,
        specs: c.specs,
      });

      group.add(colGrp);
    }

    // Vigas y pórticos
    for (const b of floorData.beams || []) {
      const isHeavy = b.kind === "portal" || b.kind === "main";
      const beamW = isHeavy ? 0.14 : 0.1;
      const beamH = isP3 ? (isHeavy ? 0.16 : 0.12) : isHeavy ? 0.24 : 0.18;
      const isFloorHeader = isP3 && b.kind === "header";
      const isP3RoofBeam = isP3 && !isFloorHeader;
      const mat = isP3RoofBeam
        ? b.kind === "portal"
          ? mats.beamPortalP3
          : b.kind === "main"
          ? mats.beamMainP3
          : mats.beamSecondaryP3
        : b.kind === "portal"
        ? mats.beamPortal
        : b.kind === "main"
        ? mats.beamMain
        : mats.beamSecondary;

      let y1;
      let y2;
      if (isFloorHeader) {
        // Brochales del hueco de escalera en el piso steel deck P3
        y1 = floorCfg.npt - beamH / 2 - 0.02;
        y2 = y1;
      } else if (isP3) {
        // Vigas/cerchas inclinadas bajo la cubierta P3
        y1 = CasaPlan3D.getRoofUndersideY(b.x1, floorCfg) - beamH / 2;
        y2 = CasaPlan3D.getRoofUndersideY(b.x2, floorCfg) - beamH / 2;
      } else {
        y1 = floorCfg.beamTop - beamH / 2;
        y2 = y1;
      }

      const inspectItem = {
        id: b.id,
        category: `${floorCfg.label} · Viga / Pórtico`,
        badgeColor: "#0284c7",
        name: b.label || b.shortLabel || "Viga",
        dimensions: b.spanM ? `Luz aprox. ${b.spanM.toFixed(2)} m · Tipo: ${b.kind || "viga"}` : `Tipo: ${b.kind || "viga"}`,
        note: b.note,
        specs: b.specs,
      };

      const beamMesh = addOrientedBeam(
        group,
        new THREE.Vector3(b.x1, y1, b.y1),
        new THREE.Vector3(b.x2, y2, b.y2),
        beamH,
        beamW,
        mat,
        inspectItem
      );
      if (beamMesh && (isP2 || isFloorHeader)) {
        beamMesh.userData.hideWhenPlastered = true;
      }
    }

    return group;
  }

  function buildRoofGroup(p3Data, floorCfg, roofStyle, mats) {
    const group = new THREE.Group();
    group.name = "layer-roof";

    const isVista = roofStyle === "vista";
    const overhang = isVista ? 0.35 : 0.0;
    const xW = 0.81 - overhang;
    const xE = 8.03 + (isVista ? 0.08 : 0.0);
    const zN = 0.5 - overhang;
    const zS = 11.5 + overhang;

    const yW = CasaPlan3D.getRoofUndersideY(xW, floorCfg);
    const yE = CasaPlan3D.getRoofUndersideY(xE, floorCfg);
    const spanX = xE - xW;
    const spanZ = zS - zN;
    const slopeLen = Math.hypot(spanX, yE - yW);
    const slopeAngle = Math.atan2(yE - yW, spanX);

    // Panel termoacústico inclinado Este -> Oeste (con chaflán NO en modo parapeto)
    const panelThick = 0.08;
    let panel;
    if (isVista) {
      panel = new THREE.Mesh(
        new THREE.BoxGeometry(slopeLen, panelThick, spanZ),
        mats.roofPanel
      );
      panel.position.set((xW + xE) / 2, (yW + yE) / 2 + panelThick / 2, (zN + zS) / 2);
      panel.rotation.z = slopeAngle;
    } else {
      // Construir geometría inclinada con el mismo chaflán NO que la huella de P3
      const inset = 0.08;
      const fp = [
        { x: 1.65 + inset, y: 0.5 + inset },
        { x: 8.03 - inset, y: 0.5 + inset },
        { x: 8.03 - inset, y: 11.5 - inset },
        { x: 0.81 + inset, y: 11.5 - inset },
        { x: 0.81 + inset, y: 1.35 + inset },
      ];
      const shape = new THREE.Shape();
      shape.moveTo(fp[0].x, fp[0].y);
      for (let i = 1; i < fp.length; i++) shape.lineTo(fp[i].x, fp[i].y);
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, { depth: panelThick, bevelEnabled: false });
      geo.rotateX(Math.PI / 2);
      const posAttr = geo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        const vx = posAttr.getX(i);
        const vy = posAttr.getY(i);
        posAttr.setY(i, CasaPlan3D.getRoofUndersideY(vx, floorCfg) + panelThick + vy);
      }
      geo.computeVertexNormals();
      panel = new THREE.Mesh(geo, mats.roofPanel);
    }
    panel.castShadow = true;
    panel.receiveShadow = true;
    CasaPlan3D.tagInspectable(panel, {
      id: "cubierta-p3",
      category: "Cubierta metálica (P3)",
      badgeColor: "#334155",
      name: isVista ? "Cubierta termoacústica vista con alero" : "Cubierta termoacústica oculta con parapeto",
      dimensions: `Pendiente Este → Oeste (~5.5%) · ${spanX.toFixed(2)} × ${spanZ.toFixed(2)} m`,
      note: isVista
        ? "Alero de 0.35 m en N/O/S con correas metálicas G/Z visibles y canaleta pluvial en borde Oeste."
        : "Plancha termoacústica inclinada Este → Oeste escondida detrás del parapeto perimetral (coronación +9.95 m).",
    });
    group.add(panel);

    // Correas metálicas N–S bajo el panel (especialmente visibles en cubierta vista / Rayos X)
    const purlinCount = 7;
    for (let i = 0; i < purlinCount; i++) {
      const px = xW + 0.18 + ((spanX - 0.36) * i) / (purlinCount - 1);
      const py = CasaPlan3D.getRoofUndersideY(px, floorCfg) - 0.05;
      const pZStart = !isVista && px < 1.65 ? 1.45 : zN + 0.08;
      const pLen = zS - 0.08 - pZStart;
      if (pLen <= 0.2) continue;
      const purlin = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.1, pLen),
        mats.roofPurlin
      );
      purlin.position.set(px, py, pZStart + pLen / 2);
      purlin.rotation.z = slopeAngle;
      purlin.castShadow = true;
      group.add(purlin);
    }

    // Canaleta pluvial en borde Oeste (embutida detrás de la cenefa en modo parapeto)
    const gutterZ0 = isVista ? zN : 1.4;
    const gutterZ1 = isVista ? zS : 11.42;
    const gutterX = isVista ? xW - 0.05 : 0.99;
    const gutter = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.14, gutterZ1 - gutterZ0),
      mats.gutter
    );
    gutter.position.set(gutterX, CasaPlan3D.getRoofUndersideY(gutterX, floorCfg) - 0.01, (gutterZ0 + gutterZ1) / 2);
    gutter.castShadow = true;
    group.add(gutter);

    // Bajante pluvial reubicado por la cara trasera Sur (detrás de cocina, x = 2.15)
    // Deja la esquina SO y el patio Oeste 100% libres y limpios desde la calle.
    const downspoutGrp = new THREE.Group();
    const dsTopY = yW - 0.06;
    const dsStartX = Math.max(0.86, gutterX);
    const dsTargetX = 2.15;
    const dsUpperLen = Math.max(0.05, dsTargetX - dsStartX);

    // Tramo horizontal superior bajo borde Sur de cubierta hacia cara trasera Sur
    const dsTopRun = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, dsUpperLen, 10),
      mats.gutter
    );
    dsTopRun.rotation.z = Math.PI / 2;
    dsTopRun.position.set(dsStartX + dsUpperLen / 2, dsTopY, 11.53);
    downspoutGrp.add(dsTopRun);

    // Tramo vertical trasero P3 -> P2 (cara exterior Sur en z = 11.53)
    const dsUpperDropH = Math.max(0.2, dsTopY - 3.0);
    const dsUpperDrop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, dsUpperDropH, 10),
      mats.gutter
    );
    dsUpperDrop.position.set(dsTargetX, 3.0 + dsUpperDropH / 2, 11.53);
    downspoutGrp.add(dsUpperDrop);

    // Desvío horizontal bajo volado Sur de P2 (0.95 m) hacia muro trasero de cocina
    const dsOffsetZ = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 0.95, 10),
      mats.gutter
    );
    dsOffsetZ.rotation.x = Math.PI / 2;
    dsOffsetZ.position.set(dsTargetX, 3.0, 10.58 + 0.95 / 2);
    downspoutGrp.add(dsOffsetZ);

    // Tramo vertical inferior P1 pegado al muro Sur de cocina (z = 10.58)
    const dsLowerDrop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 3.0, 10),
      mats.gutter
    );
    dsLowerDrop.position.set(dsTargetX, 1.5, 10.58);
    downspoutGrp.add(dsLowerDrop);

    CasaPlan3D.tagInspectable(downspoutGrp, {
      id: "bajante-pluvial-sur",
      category: "Drenaje pluvial (P3 → patio Sur)",
      badgeColor: "#334155",
      name: "Bajante pluvial (reubicado al patio Sur)",
      dimensions: "PVC/aluminio Ø100 mm · eje x = 2.15 m",
      note: "Reubicado desde la esquina SO hacia el muro trasero Sur (detrás de la cocina, librando C7 en x = 2.055) para dejar la esquina SO y el patio Oeste completamente despejados.",
    });
    group.add(downspoutGrp);

    // Cenefa perimetral en bordes abiertos (N, O y chaflán NO) + remate superior (solo modo parapeto)
    if (!isVista) {
      const fasciaBottomY = 9.18;
      const fasciaTopY = floorCfg.parapetTopY;
      const fasciaH = fasciaTopY - fasciaBottomY;
      const fasciaT = 0.09;
      const fasciaMidY = fasciaBottomY + fasciaH / 2;

      const fasciaN = new THREE.Mesh(
        new THREE.BoxGeometry(7.94 - 1.65, fasciaH, fasciaT),
        mats.parapet
      );
      fasciaN.position.set((1.65 + 7.94) / 2, fasciaMidY, 0.5 + fasciaT / 2);
      fasciaN.castShadow = true;
      fasciaN.receiveShadow = true;
      group.add(fasciaN);

      const fasciaO = new THREE.Mesh(
        new THREE.BoxGeometry(fasciaT, fasciaH, 11.41 - 1.35),
        mats.parapet
      );
      fasciaO.position.set(0.81 + fasciaT / 2, fasciaMidY, (1.35 + 11.41) / 2);
      fasciaO.castShadow = true;
      fasciaO.receiveShadow = true;
      group.add(fasciaO);

      const fdx = 1.65 - 0.81;
      const fdz = 0.5 - 1.35;
      const fLen = Math.hypot(fdx, fdz) + 0.04;
      const fasciaNW = new THREE.Mesh(
        new THREE.BoxGeometry(fLen, fasciaH, fasciaT),
        mats.parapet
      );
      fasciaNW.position.set((0.81 + 1.65) / 2 + 0.032, fasciaMidY, (1.35 + 0.5) / 2 + 0.032);
      fasciaNW.rotation.y = -Math.atan2(fdz, fdx);
      fasciaNW.castShadow = true;
      fasciaNW.receiveShadow = true;
      group.add(fasciaNW);

      const capH = 0.07;
      const capW = 0.16;
      const topY = floorCfg.parapetTopY + capH / 2;
      const caps = [
        [1.62, 8.05, 0.47, 0.47 + capW],
        [0.79, 8.05, 11.53 - capW, 11.53],
        [0.79, 0.79 + capW, 1.32, 11.53],
        [8.05 - capW, 8.05, 0.47, 11.53],
      ];
      for (const [x0, x1, z0, z1] of caps) {
        const cap = new THREE.Mesh(
          new THREE.BoxGeometry(x1 - x0, capH, z1 - z0),
          mats.gutter
        );
        cap.position.set((x0 + x1) / 2, topY, (z0 + z1) / 2);
        cap.castShadow = true;
        group.add(cap);
      }
      // Remate diagonal en chaflán NO (0.81, 1.35) -> (1.65, 0.50)
      const dx = 1.65 - 0.81;
      const dz = 0.5 - 1.35;
      const diagLen = Math.hypot(dx, dz) + 0.08;
      const diagCap = new THREE.Mesh(
        new THREE.BoxGeometry(diagLen, capH, capW),
        mats.gutter
      );
      diagCap.position.set((0.81 + 1.65) / 2, topY, (1.35 + 0.5) / 2);
      diagCap.rotation.y = -Math.atan2(dz, dx);
      diagCap.castShadow = true;
      group.add(diagCap);
    }

    return group;
  }

  function buildExistingRoofGroup(existingData, cfg, mats) {
    const group = new THREE.Group();
    group.name = "layer-roof-existing";

    const xW = 1.95;
    const xE = 8.1;
    const zN = 0.92;
    const zS = 10.65;
    const spanX = xE - xW;
    const spanZ = zS - zN;
    const slopeLen = Math.hypot(spanX, cfg.roofEastY - cfg.roofWestY);
    const slopeAngle = Math.atan2(cfg.roofEastY - cfg.roofWestY, spanX);

    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(slopeLen, 0.08, spanZ),
      mats.roofExisting
    );
    roof.position.set((xW + xE) / 2, (cfg.roofWestY + cfg.roofEastY) / 2, (zN + zS) / 2);
    roof.rotation.z = slopeAngle;
    roof.castShadow = true;
    roof.receiveShadow = true;
    CasaPlan3D.tagInspectable(roof, {
      id: "cubierta-actual",
      category: "Estado Actual",
      badgeColor: "#475569",
      name: "Cubierta actual (1 planta)",
      dimensions: `${spanX.toFixed(2)} × ${spanZ.toFixed(2)} m · h ≈ 2.50 m libre`,
      note: "Representación esquemática de la losa/cubierta liviana existente de 1 planta.",
    });
    group.add(roof);

    return group;
  }

  CasaPlan3D.buildStructureGroup = buildStructureGroup;
  CasaPlan3D.buildRoofGroup = buildRoofGroup;
  CasaPlan3D.buildExistingRoofGroup = buildExistingRoofGroup;
})();
