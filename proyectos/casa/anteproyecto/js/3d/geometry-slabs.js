/**
 * Generación 3D de losas con recorte para el hueco de escalera en L
 * y parches de piso por ambiente (interactivos para inspección).
 */
(function () {
  const CasaPlan3D = (window.CasaPlan3D = window.CasaPlan3D || {});

  function createPolygonMesh(points, holes, topY, thickness, material) {
    if (!points || points.length < 3) return null;
    const shape = new THREE.Shape();
    shape.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      shape.lineTo(points[i].x, points[i].y);
    }
    shape.closePath();

    for (const holePts of holes || []) {
      if (!holePts || holePts.length < 3) continue;
      const hole = new THREE.Path();
      hole.moveTo(holePts[0].x, holePts[0].y);
      for (let i = 1; i < holePts.length; i++) {
        hole.lineTo(holePts[i].x, holePts[i].y);
      }
      hole.closePath();
      shape.holes.push(hole);
    }

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: thickness,
      bevelEnabled: false,
    });
    const mesh = new THREE.Mesh(geo, material);
    mesh.rotation.x = Math.PI / 2;
    mesh.position.y = topY;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  function roomPoints(r) {
    if (r.points && r.points.length >= 3) return r.points;
    return [
      { x: r.x, y: r.y },
      { x: r.x + r.w, y: r.y },
      { x: r.x + r.w, y: r.y + r.h },
      { x: r.x, y: r.y + r.h },
    ];
  }

  function calcPolygonArea(pts) {
    let sum = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      sum += a.x * b.y - b.x * a.y;
    }
    return Math.abs(sum) / 2;
  }

  function buildFloorSlabGroup(floorData, floorCfg, stairVoidPolygon, mats) {
    const group = new THREE.Group();
    group.name = `slab-${floorData.id || floorCfg.id}`;

    const fp = floorData.houseFootprint || [];
    const holes = stairVoidPolygon && stairVoidPolygon.length >= 3 ? [stairVoidPolygon] : [];

    // Losa estructural principal
    if (fp.length >= 3) {
      const slabMesh = createPolygonMesh(fp, holes, floorCfg.npt, floorCfg.slabT, mats.slab);
      if (slabMesh) {
        slabMesh.receiveShadow = true;
        slabMesh.castShadow = floorCfg.npt > 0.05;
        group.add(slabMesh);
      }
    }

    // Parches sutiles de piso por ambiente (permiten clic e inspección)
    for (const r of floorData.rooms || []) {
      const pts = roomPoints(r);
      const areaVal = r.areaOverride != null ? r.areaOverride.toFixed(2) : calcPolygonArea(pts).toFixed(2);
      const patch = createPolygonMesh(
        pts,
        [],
        floorCfg.npt + 0.008,
        0.008,
        mats.getFloorPatchMaterial(r.fill)
      );
      if (!patch) continue;
      patch.castShadow = false;
      patch.receiveShadow = true;

      CasaPlan3D.tagInspectable(patch, {
        id: r.id,
        category: r.exterior ? "Área exterior / cochera" : `${floorCfg.label} · Ambiente`,
        badgeColor: r.exterior ? "#4d7c0f" : "#1d4ed8",
        name: r.name,
        dimensions: r.dimsLabel || (r.w && r.h ? `${r.w.toFixed(2)} m × ${r.h.toFixed(2)} m (${areaVal} m²)` : `${areaVal} m²`),
        areaM2: areaVal,
        note: r.note,
      });
      group.add(patch);
    }

    return group;
  }

  CasaPlan3D.createPolygonMesh = createPolygonMesh;
  CasaPlan3D.buildFloorSlabGroup = buildFloorSlabGroup;
})();
