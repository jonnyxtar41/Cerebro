/**
 * Mobiliario y vehículos volumétricos 3D proporcionales a escala real,
 * leídos directamente desde data.furniture de cada planta.
 */
(function () {
  const CasaPlan3D = (window.CasaPlan3D = window.CasaPlan3D || {});

  function box(parent, x, y, z, w, h, d, mat, cast = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  function buildCar(f, baseY, mats) {
    const g = new THREE.Group();
    const cx = f.x + f.w / 2;
    const cz = f.y + f.h / 2;
    const bodyH = 0.62;
    box(g, cx, baseY + 0.56, cz, f.w * 0.94, bodyH, f.h * 0.96, mats.furnCarBody);
    box(g, cx, baseY + 1.08, cz + f.h * 0.04, f.w * 0.8, 0.5, f.h * 0.52, mats.furnCarBody);
    box(g, cx, baseY + 1.07, cz + f.h * 0.04, f.w * 0.82, 0.36, f.h * 0.44, mats.furnCarGlass, false);

    // 4 ruedas
    const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.2, 16);
    wheelGeo.rotateZ(Math.PI / 2);
    const offsets = [
      [-f.w * 0.44, -f.h * 0.3],
      [f.w * 0.44, -f.h * 0.3],
      [-f.w * 0.44, f.h * 0.3],
      [f.w * 0.44, f.h * 0.3],
    ];
    for (const [ox, oz] of offsets) {
      const wheel = new THREE.Mesh(wheelGeo, mats.furnTire);
      wheel.position.set(cx + ox, baseY + 0.32, cz + oz);
      wheel.castShadow = true;
      g.add(wheel);
    }
    return g;
  }

  function buildFurnitureItem(f, baseY, mats) {
    const g = new THREE.Group();
    const x = f.x;
    const z = f.y;
    const w = f.w || 0.6;
    const d = f.h || 0.6;
    const cx = x + w / 2;
    const cz = z + d / 2;

    switch (f.type) {
      case "car":
        g.add(buildCar(f, baseY, mats));
        break;
      case "bed": {
        box(g, cx, baseY + 0.16, cz, w, 0.32, d, mats.furnWood);
        box(g, cx, baseY + 0.4, cz, w * 0.96, 0.2, d * 0.96, mats.furnBedSheet);
        if (f.orient === "n" || f.orient === "s") {
          const pz = f.orient === "n" ? z + 0.26 : z + d - 0.26;
          const hz = f.orient === "n" ? z + 0.04 : z + d - 0.04;
          box(g, cx, baseY + 0.48, hz, w, 0.96, 0.08, mats.furnDark);
          box(g, cx, baseY + 0.55, pz, w * 0.72, 0.12, 0.32, mats.furnWhite);
        } else {
          const px = f.orient === "w" ? x + 0.26 : x + w - 0.26;
          const hx = f.orient === "w" ? x + 0.04 : x + w - 0.04;
          box(g, hx, baseY + 0.48, cz, 0.08, 0.96, d, mats.furnDark);
          box(g, px, baseY + 0.55, cz, 0.32, 0.12, d * 0.72, mats.furnWhite);
        }
        break;
      }
      case "sofa-l": {
        const arm = Math.min(0.75, Math.min(w, d) * 0.45);
        box(g, cx, baseY + 0.22, z + arm / 2, w, 0.44, arm, mats.furnSofa);
        if (f.orient === "se") {
          box(g, x + w - arm / 2, baseY + 0.22, cz, arm, 0.44, d, mats.furnSofa);
          box(g, cx, baseY + 0.56, z + d - 0.09, w, 0.38, 0.18, mats.furnDark);
        } else {
          box(g, x + w - arm / 2, baseY + 0.22, cz, arm, 0.44, d, mats.furnSofa);
          box(g, cx, baseY + 0.56, z + 0.09, w, 0.38, 0.18, mats.furnDark);
        }
        break;
      }
      case "armchair":
        box(g, cx, baseY + 0.22, cz, w, 0.44, d, mats.furnSofa);
        box(g, cx, baseY + 0.52, z + d - 0.1, w, 0.36, 0.16, mats.furnDark);
        break;
      case "table-round": {
        const top = new THREE.Mesh(
          new THREE.CylinderGeometry(f.r || 0.4, f.r || 0.4, 0.05, 20),
          mats.furnWood
        );
        top.position.set(x, baseY + 0.42, z);
        top.castShadow = true;
        g.add(top);
        const leg = new THREE.Mesh(
          new THREE.CylinderGeometry(0.05, 0.12, 0.4, 12),
          mats.furnDark
        );
        leg.position.set(x, baseY + 0.2, z);
        g.add(leg);
        break;
      }
      case "tv-console":
        box(g, cx, baseY + 0.28, cz, w, 0.56, d, mats.furnWood);
        box(g, cx, baseY + 0.92, cz, 0.05, 0.62, d * 0.8, mats.furnDark);
        break;
      case "dining":
        box(g, cx, baseY + 0.74, cz, w, 0.06, d, mats.furnWood);
        box(g, x + 0.12, baseY + 0.36, z + 0.12, 0.06, 0.72, 0.06, mats.furnDark);
        box(g, x + w - 0.12, baseY + 0.36, z + 0.12, 0.06, 0.72, 0.06, mats.furnDark);
        box(g, x + 0.12, baseY + 0.36, z + d - 0.12, 0.06, 0.72, 0.06, mats.furnDark);
        box(g, x + w - 0.12, baseY + 0.36, z + d - 0.12, 0.06, 0.72, 0.06, mats.furnDark);
        for (let i = 0; i < 2; i++) {
          const sx = x + w * (0.28 + i * 0.44);
          box(g, sx, baseY + 0.24, z - 0.18, 0.38, 0.48, 0.36, mats.furnFabric);
          box(g, sx, baseY + 0.24, z + d + 0.18, 0.38, 0.48, 0.36, mats.furnFabric);
        }
        break;
      case "kitchen-counter-l": {
        const t = 0.56;
        box(g, x + t / 2, baseY + 0.45, cz, t, 0.9, d, mats.furnCounter);
        box(g, cx, baseY + 0.45, z + d - t / 2, w, 0.9, t, mats.furnCounter);
        box(g, x + t / 2, baseY + 0.91, z + 0.48, t * 0.8, 0.04, 0.56, mats.furnDark);
        break;
      }
      case "kitchenette":
        box(g, cx, baseY + 0.45, cz, w, 0.9, d, mats.furnCounter);
        box(g, x + 0.42, baseY + 0.91, cz, 0.56, 0.04, d * 0.72, mats.furnDark);
        break;
      case "bar-island":
        box(g, cx, baseY + 0.48, cz, w, 0.96, d, mats.furnWhite);
        break;
      case "breakfast-bar": {
        box(g, cx, baseY + 0.46, cz, w, 0.92, d, mats.furnDark);
        const stools = f.stools || 2;
        const sz = f.stoolSide === "s" ? z + d + 0.22 : z - 0.22;
        for (let i = 0; i < stools; i++) {
          const sx = x + (w / (stools + 1)) * (i + 1);
          const seat = new THREE.Mesh(
            new THREE.CylinderGeometry(0.15, 0.15, 0.06, 12),
            mats.furnWood
          );
          seat.position.set(sx, baseY + 0.65, sz);
          g.add(seat);
          const pole = new THREE.Mesh(
            new THREE.CylinderGeometry(0.03, 0.08, 0.64, 10),
            mats.furnDark
          );
          pole.position.set(sx, baseY + 0.32, sz);
          g.add(pole);
        }
        break;
      }
      case "fridge":
        box(g, cx, baseY + 0.9, cz, w, 1.8, d, mats.furnDark);
        break;
      case "toilet":
        box(g, cx, baseY + 0.22, cz, w * 0.85, 0.42, d * 0.7, mats.furnWhite);
        box(g, cx, baseY + 0.52, f.orient === "s" ? z + 0.1 : z + d - 0.1, w * 0.86, 0.4, 0.18, mats.furnWhite);
        break;
      case "basin":
        box(g, cx, baseY + 0.44, cz, w, 0.88, d, mats.furnWhite);
        break;
      case "shower":
        box(g, cx, baseY + 0.04, cz, w, 0.08, d, mats.furnWater, false);
        break;
      case "tub":
        box(g, cx, baseY + 0.28, cz, w, 0.56, d, mats.furnWhite);
        box(g, cx, baseY + 0.5, cz, w * 0.78, 0.08, d * 0.84, mats.furnWater, false);
        break;
      case "closet":
        box(g, cx, baseY + 1.05, cz, w, 2.1, d, mats.furnWood);
        break;
      case "desk":
        box(g, cx, baseY + 0.74, cz, w, 0.05, d, mats.furnWood);
        box(g, x + 0.12, baseY + 0.37, cz, 0.08, 0.74, d * 0.86, mats.furnDark);
        box(g, x + w - 0.12, baseY + 0.37, cz, 0.08, 0.74, d * 0.86, mats.furnDark);
        break;
      case "laundry":
        box(g, cx, baseY + 0.46, cz, w, 0.92, d, mats.furnWhite);
        box(g, x + w * 0.32, baseY + 0.82, cz, w * 0.42, 0.18, d * 0.7, mats.furnWater, false);
        break;
      case "washer":
        box(g, cx, baseY + 0.44, cz, w, 0.88, d, mats.furnWhite);
        break;
      case "gym-bench":
        box(g, cx, baseY + 0.25, cz, w * 0.78, 0.48, d * 0.46, mats.furnGym);
        box(g, x + w * 0.78, baseY + 0.85, cz, 0.04, 0.04, d * 1.45, mats.furnDark);
        box(g, x + w * 0.78, baseY + 0.85, z - d * 0.1, 0.16, 0.36, 0.08, mats.furnTire);
        box(g, x + w * 0.78, baseY + 0.85, z + d * 1.1, 0.16, 0.36, 0.08, mats.furnTire);
        break;
      default:
        break;
    }

    if (f.id && g.children.length > 0) {
      CasaPlan3D.tagInspectable(g, {
        id: f.id,
        category: "Equipamiento",
        badgeColor: "#b45309",
        name: f.label || f.type,
        dimensions: f.w && f.h ? `${f.w.toFixed(2)} × ${f.h.toFixed(2)} m` : "",
        note: f.note || "",
      });
    }
    return g;
  }

  function buildFurnitureGroup(furnitureList, baseY, mats) {
    const group = new THREE.Group();
    group.name = "layer-furniture";
    for (const f of furnitureList || []) {
      const item = buildFurnitureItem(f, baseY, mats);
      if (item.children.length > 0) group.add(item);
    }
    return group;
  }

  CasaPlan3D.buildFurnitureGroup = buildFurnitureGroup;
})();
