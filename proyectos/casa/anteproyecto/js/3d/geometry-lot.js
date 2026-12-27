/**
 * Geometría 3D del terreno (con curva NO r=1.50 m), calles, aceras,
 * sombra del catastro oficial (+0.47 m Este), poste exterior y brújula N/S/E/O.
 */
(function () {
  const CasaPlan3D = (window.CasaPlan3D = window.CasaPlan3D || {});

  function createRoundedLotShape(lot) {
    const r = lot.nwCurveRadiusM || 0;
    const pts = lot.points || [];
    const shape = new THREE.Shape();
    if (r > 0 && pts.length >= 5) {
      // p0(1.50,0) -> p1(8.03,0) -> p2(8.03,12) -> p3(0,12) -> p4(0,1.50) -> arc -> p0
      shape.moveTo(pts[0].x, pts[0].y);
      shape.lineTo(pts[1].x, pts[1].y);
      shape.lineTo(pts[2].x, pts[2].y);
      shape.lineTo(pts[3].x, pts[3].y);
      shape.lineTo(pts[4].x, pts[4].y);
      shape.absarc(r, r, r, Math.PI, Math.PI * 1.5, false);
      shape.closePath();
    } else if (pts.length >= 3) {
      shape.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        shape.lineTo(pts[i].x, pts[i].y);
      }
      shape.closePath();
    }
    return shape;
  }

  function buildLotGroup(lotData, officialCadastre, exteriorObjects, mats) {
    const group = new THREE.Group();
    group.name = "layer-lot";

    const lotW = (lotData && lotData.actualWidthM) || 8.03;
    const lotH = (lotData && lotData.heightM) || 12.0;

    // Base amplia de contexto urbano
    const baseGeo = new THREE.PlaneGeometry(54, 54);
    const baseMesh = new THREE.Mesh(baseGeo, mats.ground);
    baseMesh.rotation.x = -Math.PI / 2;
    baseMesh.position.set(lotW / 2, -0.08, lotH / 2);
    baseMesh.receiveShadow = true;
    group.add(baseMesh);

    // Calles Norte y Oeste (asfalto)
    const northRoad = new THREE.Mesh(new THREE.BoxGeometry(28, 0.04, 5.2), mats.asphalt);
    northRoad.position.set(4.5, -0.06, -3.55);
    northRoad.receiveShadow = true;
    group.add(northRoad);

    const westRoad = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.04, 28), mats.asphalt);
    westRoad.position.set(-3.55, -0.06, 6.2);
    westRoad.receiveShadow = true;
    group.add(westRoad);

    // Aceras elevadas Norte y Oeste (0.95 m de ancho aprox.)
    const northWalk = new THREE.Mesh(new THREE.BoxGeometry(16, 0.08, 1.0), mats.sidewalk);
    northWalk.position.set(4.5, -0.04, -0.5);
    northWalk.receiveShadow = true;
    group.add(northWalk);

    const westWalk = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.08, 18), mats.sidewalk);
    westWalk.position.set(-0.5, -0.04, 6.5);
    westWalk.receiveShadow = true;
    group.add(westWalk);

    // Esquina de acera redondeada NO
    const cornerWalk = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.08, 24), mats.sidewalk);
    cornerWalk.position.set(0.0, -0.04, 0.0);
    cornerWalk.receiveShadow = true;
    group.add(cornerWalk);

    // Polígono real del solar (pasto/patio exterior)
    if (lotData) {
      const shape = createRoundedLotShape(lotData);
      const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.06, bevelEnabled: false });
      const mesh = new THREE.Mesh(geo, mats.lotGrass);
      mesh.rotation.x = Math.PI / 2;
      mesh.position.y = 0.0;
      mesh.receiveShadow = true;
      group.add(mesh);

      // Borde sutil del lindero real
      const pts2d = shape.getPoints(32);
      const borderPts = pts2d.map((p) => new THREE.Vector3(p.x, 0.015, p.y));
      borderPts.push(borderPts[0].clone());
      const borderLine = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(borderPts),
        new THREE.LineBasicMaterial({ color: 0x334155 })
      );
      group.add(borderLine);
    }

    // Sombra de catastro oficial (conmutable desde UI)
    const cadastreGroup = new THREE.Group();
    cadastreGroup.name = "layer-cadastre";
    if (officialCadastre && officialCadastre.eastGap) {
      const eg = officialCadastre.eastGap;
      const gapGeo = new THREE.BoxGeometry(eg.w, 10.2, eg.h);
      const gapMesh = new THREE.Mesh(gapGeo, mats.cadastreVolume);
      gapMesh.name = "cadastre-gap-volume";
      gapMesh.position.set(eg.x + eg.w / 2, 5.1, eg.y + eg.h / 2);
      CasaPlan3D.tagInspectable(gapMesh, {
        id: officialCadastre.id || "cadastre-official",
        category: "Catastro oficial",
        badgeColor: "#7c3aed",
        name: officialCadastre.name || "Brecha Este oficial",
        dimensions: officialCadastre.dimensions,
        note: officialCadastre.note,
      });
      cadastreGroup.add(gapMesh);

      const pts = officialCadastre.points || [];
      if (pts.length >= 3) {
        const linePts = pts.map((p) => new THREE.Vector3(p.x, 0.04, p.y));
        linePts.push(linePts[0].clone());
        cadastreGroup.add(
          new THREE.Line(new THREE.BufferGeometry().setFromPoints(linePts), mats.cadastreLine)
        );
      }
    }

    // Poste exterior de calle
    for (const ext of exteriorObjects || []) {
      if (ext.type === "pole") {
        const poleGrp = new THREE.Group();
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 7.2, 16), mats.pole);
        shaft.position.set(ext.x, 3.6, ext.y);
        shaft.castShadow = true;
        shaft.receiveShadow = true;
        poleGrp.add(shaft);

        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.35, 8), mats.railingMetal);
        arm.rotation.z = Math.PI / 2;
        arm.position.set(ext.x + 0.6, 7.05, ext.y);
        poleGrp.add(arm);

        const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.2), mats.furnDark);
        lamp.position.set(ext.x + 1.25, 7.02, ext.y);
        poleGrp.add(lamp);

        CasaPlan3D.tagInspectable(poleGrp, {
          id: ext.id,
          category: "Entorno exterior",
          badgeColor: "#475569",
          name: ext.label,
          dimensions: `X ${ext.x.toFixed(2)} m · Y ${ext.y.toFixed(2)} m`,
          note: ext.note,
        });
        group.add(poleGrp);
      }
    }

    // Marcadores cardinales discretos sobre el piso exterior
    const cardinals = [
      { text: "N", x: lotW / 2, z: -2.05 },
      { text: "S", x: lotW / 2, z: lotH + 1.65 },
      { text: "E", x: lotW + 2.05, z: lotH / 2 },
      { text: "O", x: -2.05, z: lotH / 2 },
    ];
    for (const c of cardinals) {
      const tex = CasaPlan3D.makeCanvasLabelTexture(c.text, "rgba(255,255,255,0.92)", "#1e293b", 128);
      const disc = new THREE.Mesh(
        new THREE.PlaneGeometry(0.95, 0.95),
        new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
      );
      disc.rotation.x = -Math.PI / 2;
      disc.position.set(c.x, 0.02, c.z);
      group.add(disc);
    }

    return { lotGroup: group, cadastreGroup };
  }

  CasaPlan3D.buildLotGroup = buildLotGroup;
})();
