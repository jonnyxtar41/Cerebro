/**
 * Generación 3D de muros segmentados con vanos reales de puertas y ventanas,
 * barandas de balcón, cerramiento diagonal NO y portón metálico en L.
 */
(function () {
  const CasaPlan3D = (window.CasaPlan3D = window.CasaPlan3D || {});

  function applyWorldBoxUVs(geo, sx, sy, sz, x0 = 0, y0 = 0, z0 = 0, tileW = 0.85, tileH = 0.55) {
    const pos = geo.attributes.position;
    const norm = geo.attributes.normal;
    const uv = geo.attributes.uv;
    const cx = x0 + sx / 2;
    const cy = y0 + sy / 2;
    const cz = z0 + sz / 2;
    for (let i = 0; i < pos.count; i++) {
      const wx = cx + pos.getX(i);
      const wy = cy + pos.getY(i);
      const wz = cz + pos.getZ(i);
      const nx = Math.abs(norm.getX(i));
      const ny = Math.abs(norm.getY(i));
      if (nx > 0.5) {
        uv.setXY(i, wz / tileW, wy / tileH);
      } else if (ny > 0.5) {
        uv.setXY(i, wx / tileW, wz / tileH);
      } else {
        uv.setXY(i, wx / tileW, wy / tileH);
      }
    }
    uv.needsUpdate = true;
  }

  function addBox(parent, x0, x1, y0, y1, z0, z1, mat, cast = true, receive = true) {
    const sx = x1 - x0;
    const sy = y1 - y0;
    const sz = z1 - z0;
    if (sx <= 0.002 || sy <= 0.002 || sz <= 0.002) return null;
    const geo = new THREE.BoxGeometry(sx, sy, sz);
    if (mat && mat.map) {
      applyWorldBoxUVs(geo, sx, sy, sz, x0, y0, z0);
    }
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    parent.add(mesh);
    return mesh;
  }

  function addRailingSegment(parent, x1, z1, x2, z2, baseY, height, mats, withCurb = false) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.05) return;

    const grp = new THREE.Group();
    grp.position.set((x1 + x2) / 2, baseY, (z1 + z2) / 2);
    grp.rotation.y = -Math.atan2(dz, dx);

    const glassBottom = withCurb ? 0.16 : 0.05;
    if (withCurb) {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(len, 0.15, 0.08), mats.wallNew);
      curb.position.y = 0.075;
      curb.castShadow = true;
      curb.receiveShadow = true;
      grp.add(curb);
    }

    const glassH = height - glassBottom - 0.04;
    if (glassH > 0.1) {
      const glass = new THREE.Mesh(new THREE.BoxGeometry(len - 0.04, glassH, 0.02), mats.railingGlass);
      glass.position.y = glassBottom + glassH / 2;
      grp.add(glass);
    }

    const topRail = new THREE.Mesh(new THREE.BoxGeometry(len + 0.04, 0.05, 0.06), mats.railingMetal);
    topRail.position.y = height;
    topRail.castShadow = true;
    grp.add(topRail);

    const postCount = Math.max(2, Math.ceil(len / 1.25) + 1);
    for (let i = 0; i < postCount; i++) {
      const px = -len / 2 + (len * i) / (postCount - 1);
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.04, height, 0.04), mats.railingMetal);
      post.position.set(px, height / 2, 0);
      post.castShadow = true;
      grp.add(post);
    }

    parent.add(grp);
  }

  function addWindowAssembly(parent, isHoriz, perpMid, t0, t1, y0, y1, mats, opts = {}) {
    const thick = 0.07;
    const f = 0.045;
    const len = t1 - t0;
    const innerT0 = t0 + f;
    const innerT1 = t1 - f;
    const innerY0 = y0 + f;
    const innerY1 = y1 - f;
    const gridCols = opts.gridCols || (len >= 1.1 ? 2 : 1);
    const gridRows = opts.gridRows || 1;
    const bar = 0.025;

    if (isHoriz) {
      // Marco exterior
      addBox(parent, t0, t1, y0, y0 + f, perpMid - thick / 2, perpMid + thick / 2, mats.windowFrame);
      addBox(parent, t0, t1, y1 - f, y1, perpMid - thick / 2, perpMid + thick / 2, mats.windowFrame);
      addBox(parent, t0, t0 + f, y0, y1, perpMid - thick / 2, perpMid + thick / 2, mats.windowFrame);
      addBox(parent, t1 - f, t1, y0, y1, perpMid - thick / 2, perpMid + thick / 2, mats.windowFrame);
      for (let c = 1; c < gridCols; c++) {
        const mx = innerT0 + ((innerT1 - innerT0) * c) / gridCols;
        addBox(parent, mx - bar / 2, mx + bar / 2, innerY0, innerY1, perpMid - 0.025, perpMid + 0.025, mats.windowFrame);
      }
      for (let r = 1; r < gridRows; r++) {
        const my = innerY0 + ((innerY1 - innerY0) * r) / gridRows;
        addBox(parent, innerT0, innerT1, my - bar / 2, my + bar / 2, perpMid - 0.025, perpMid + 0.025, mats.windowFrame);
      }
      addBox(parent, innerT0, innerT1, innerY0, innerY1, perpMid - 0.01, perpMid + 0.01, mats.windowGlass, false, false);
    } else {
      addBox(parent, perpMid - thick / 2, perpMid + thick / 2, y0, y0 + f, t0, t1, mats.windowFrame);
      addBox(parent, perpMid - thick / 2, perpMid + thick / 2, y1 - f, y1, t0, t1, mats.windowFrame);
      addBox(parent, perpMid - thick / 2, perpMid + thick / 2, y0, y1, t0, t0 + f, mats.windowFrame);
      addBox(parent, perpMid - thick / 2, perpMid + thick / 2, y0, y1, t1 - f, t1, mats.windowFrame);
      for (let c = 1; c < gridCols; c++) {
        const mz = innerT0 + ((innerT1 - innerT0) * c) / gridCols;
        addBox(parent, perpMid - 0.025, perpMid + 0.025, innerY0, innerY1, mz - bar / 2, mz + bar / 2, mats.windowFrame);
      }
      for (let r = 1; r < gridRows; r++) {
        const my = innerY0 + ((innerY1 - innerY0) * r) / gridRows;
        addBox(parent, perpMid - 0.025, perpMid + 0.025, my - bar / 2, my + bar / 2, innerT0, innerT1, mats.windowFrame);
      }
      addBox(parent, perpMid - 0.01, perpMid + 0.01, innerY0, innerY1, innerT0, innerT1, mats.windowGlass, false, false);
    }
  }

  function addDoorAssembly(parent, o, baseY, doorH, isHoriz, perpMid, mats) {
    const w = o.width || 0.8;
    const t0 = isHoriz ? o.x : o.y;
    const t1 = t0 + w;
    const isZaguanWood = o.style === "zaguan-wood";
    const frameMat = isZaguanWood ? mats.doorZaguanFrame : mats.doorFrame;
    const leafMat = isZaguanWood ? mats.doorZaguanLeaf : mats.doorLeaf;
    const thick = isZaguanWood ? 0.11 : 0.08;
    const f = isZaguanWood ? 0.06 : 0.04;

    if (isHoriz) {
      addBox(parent, t0, t0 + f, baseY, baseY + doorH, perpMid - thick / 2, perpMid + thick / 2, frameMat);
      addBox(parent, t1 - f, t1, baseY, baseY + doorH, perpMid - thick / 2, perpMid + thick / 2, frameMat);
      addBox(parent, t0, t1, baseY + doorH - f, baseY + doorH, perpMid - thick / 2, perpMid + thick / 2, frameMat);
    } else {
      addBox(parent, perpMid - thick / 2, perpMid + thick / 2, baseY, baseY + doorH, t0, t0 + f, frameMat);
      addBox(parent, perpMid - thick / 2, perpMid + thick / 2, baseY, baseY + doorH, t1 - f, t1, frameMat);
      addBox(parent, perpMid - thick / 2, perpMid + thick / 2, baseY + doorH - f, baseY + doorH, t0, t1, frameMat);
    }

    // Hoja (casi cerrada en fachada del zaguán; ~25° en puertas interiores)
    const leafGrp = new THREE.Group();
    const leafW = Math.max(0.3, w - f * 2);
    const leafH = doorH - f;
    if (isZaguanWood) {
      const lowerH = leafH * 0.42;
      const stileW = 0.12;
      const topRailH = 0.14;
      const glassW = Math.max(0.2, leafW - stileW * 2);
      const glassH = Math.max(0.2, leafH - lowerH - topRailH);

      // Tablero inferior macizo + marcos laterales y superior
      addBox(leafGrp, 0, leafW, 0, lowerH, -0.025, 0.025, leafMat);
      addBox(leafGrp, 0, stileW, lowerH, leafH, -0.025, 0.025, leafMat);
      addBox(leafGrp, leafW - stileW, leafW, lowerH, leafH, -0.025, 0.025, leafMat);
      addBox(leafGrp, stileW, leafW - stileW, leafH - topRailH, leafH, -0.025, 0.025, leafMat);

      // Relieve panel inferior
      addBox(leafGrp, stileW, leafW - stileW, 0.12, lowerH - 0.12, -0.032, 0.032, frameMat);

      // Vidrio superior + cuadrícula 3×3
      addBox(leafGrp, stileW, leafW - stileW, lowerH, leafH - topRailH, -0.008, 0.008, mats.windowGlass, false, false);
      for (let c = 1; c < 3; c++) {
        const mx = stileW + (glassW * c) / 3;
        addBox(leafGrp, mx - 0.012, mx + 0.012, lowerH, leafH - topRailH, -0.02, 0.02, frameMat);
      }
      for (let r = 1; r < 3; r++) {
        const my = lowerH + (glassH * r) / 3;
        addBox(leafGrp, stileW, leafW - stileW, my - 0.012, my + 0.012, -0.02, 0.02, frameMat);
      }

      // Manilla metálica
      addBox(leafGrp, leafW - 0.12, leafW - 0.06, 0.98, 1.03, -0.05, 0.05, mats.railingMetal);
    } else {
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(leafW, doorH - 0.05, 0.04), leafMat);
      leaf.position.set(leafW / 2, (doorH - 0.05) / 2, 0);
      leaf.castShadow = true;
      leaf.receiveShadow = true;
      leafGrp.add(leaf);
    }

    const angle = isZaguanWood ? 0.08 : 0.44;
    const swing = o.swing || "se";
    if (isHoriz) {
      leafGrp.position.set(t0 + f, baseY, perpMid);
      leafGrp.rotation.y = swing.includes("s") ? -angle : angle;
    } else {
      leafGrp.position.set(perpMid, baseY, t0 + f);
      leafGrp.rotation.y = -Math.PI / 2 + (swing.includes("e") ? angle : -angle);
    }
    parent.add(leafGrp);
  }

  function addLGate(parent, o, baseY, height, mats, wallTopY) {
    const grp = new THREE.Group();
    const pts = [o.p0, o.p1, o.p2, o.p3].filter(Boolean);
    const segments = [];
    for (let i = 0; i < pts.length - 1; i++) {
      segments.push([pts[i], pts[i + 1]]);
    }
    for (const [a, b] of segments) {
      const dx = b.x - a.x;
      const dz = b.y - a.y;
      const len = Math.hypot(dx, dz);
      if (len < 0.1) continue;

      const isNorthFlush = Math.abs(a.y) < 0.01 && Math.abs(b.y) < 0.01;
      const segZ = isNorthFlush ? 0.045 : (a.y + b.y) / 2;

      const seg = new THREE.Group();
      seg.position.set((a.x + b.x) / 2, baseY, segZ);
      seg.rotation.y = -Math.atan2(dz, dx);

      // Marco perimetral tubular
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(len, 0.07, 0.07), mats.gateFrame);
      topBar.position.y = height - 0.035;
      topBar.castShadow = true;
      seg.add(topBar);

      const botBar = new THREE.Mesh(new THREE.BoxGeometry(len, 0.07, 0.07), mats.gateFrame);
      botBar.position.y = 0.06;
      seg.add(botBar);

      const leftPost = new THREE.Mesh(new THREE.BoxGeometry(0.07, height, 0.07), mats.gateFrame);
      leftPost.position.set(-len / 2 + 0.035, height / 2, 0);
      leftPost.castShadow = true;
      seg.add(leftPost);

      const rightPost = new THREE.Mesh(new THREE.BoxGeometry(0.07, height, 0.07), mats.gateFrame);
      rightPost.position.set(len / 2 - 0.035, height / 2, 0);
      rightPost.castShadow = true;
      seg.add(rightPost);

      // Lamas horizontales
      const slatCount = 14;
      for (let i = 0; i < slatCount; i++) {
        const sy = 0.16 + ((height - 0.28) * i) / (slatCount - 1);
        const slat = new THREE.Mesh(new THREE.BoxGeometry(len - 0.12, 0.095, 0.028), mats.gateSlat);
        slat.position.y = sy;
        slat.castShadow = true;
        slat.receiveShadow = true;
        seg.add(slat);
      }

      grp.add(seg);
    }

    // Dintel sobre tramo(s) del portón conectados al muro del zaguán
    const headerBottom = baseY + height;
    if (Array.isArray(o.headerSegments) && wallTopY && wallTopY > headerBottom + 0.01) {
      const headerH = wallTopY - headerBottom;
      for (const [a, b] of o.headerSegments) {
        const dx = b.x - a.x;
        const dz = b.y - a.y;
        const len = Math.hypot(dx, dz);
        if (len < 0.05) continue;
        const isNorthFlush = Math.abs(a.y) < 0.01 && Math.abs(b.y) < 0.01;
        const header = new THREE.Mesh(new THREE.BoxGeometry(len, headerH, 0.09), mats.wallHeader);
        header.position.set((a.x + b.x) / 2, headerBottom + headerH / 2, isNorthFlush ? 0.045 : (a.y + b.y) / 2);
        header.rotation.y = -Math.atan2(dz, dx);
        header.castShadow = true;
        header.receiveShadow = true;
        grp.add(header);
      }
    }

    CasaPlan3D.tagInspectable(grp, {
      id: o.id || "p1-porton-l",
      category: "Acceso vehicular",
      badgeColor: "#d97706",
      name: o.label || "Portón en L",
      dimensions: "Tramo Norte + chaflán NO + tramo Oeste (h = 2.40 m)",
      note: o.note,
    });
    parent.add(grp);
  }

  function buildWallSegmentWithSlope(parent, isHoriz, perp0, perp1, t0, t1, baseY, topYFn, mat) {
    if (t1 - t0 <= 0.005) return;
    if (!topYFn) return;
    if (!isHoriz) {
      // Muro N–S: altura constante según su X promedio
      const topY = topYFn((perp0 + perp1) / 2);
      addBox(parent, perp0, perp1, baseY, topY, t0, t1, mat);
      return;
    }
    // Muro E–O: polígono trapezoidal en XY para seguir la pendiente del techo
    const h0 = Math.max(0.05, topYFn(t0) - baseY);
    const h1 = Math.max(0.05, topYFn(t1) - baseY);
    const shape = new THREE.Shape();
    shape.moveTo(t0, 0);
    shape.lineTo(t1, 0);
    shape.lineTo(t1, h1);
    shape.lineTo(t0, h0);
    shape.closePath();
    const depth = perp1 - perp0;
    const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(0, baseY, perp0);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
  }

  function buildWallsAndOpeningsGroup(floorData, floorCfg, mats, opts = {}) {
    const group = new THREE.Group();
    group.name = `walls-${floorData.id || floorCfg.id}`;

    const isP3 = floorCfg.id === "p3";
    const isP1 = floorCfg.id === "p1";
    const isExisting = floorCfg.id === "existing";
    const roofStyle = opts.roofStyle || "parapeto";
    const baseY = floorCfg.npt;

    const openings = floorData.openings || [];
    const consumed = new Set();

    const getWallTopY = (xCenter, isFence) => {
      if (isFence) return baseY + (floorCfg.perimeterFenceH || 2.4);
      if (isP3) {
        if (roofStyle === "parapeto") return floorCfg.parapetTopY;
        return CasaPlan3D.getRoofUndersideY(xCenter, floorCfg);
      }
      return baseY + floorCfg.wallH;
    };

    for (const w of floorData.walls || []) {
      if (w.kind === "railing") {
        const isHoriz = w.w >= w.h;
        if (isHoriz) {
          addRailingSegment(group, w.x, w.y + w.h / 2, w.x + w.w, w.y + w.h / 2, baseY, floorCfg.railingH || 1.02, mats, true);
        } else {
          addRailingSegment(group, w.x + w.w / 2, w.y, w.x + w.w / 2, w.y + w.h, baseY, floorCfg.railingH || 1.02, mats, true);
        }
        continue;
      }

      const isHoriz = w.w >= w.h;
      const perp0 = isHoriz ? w.y : w.x;
      const perp1 = isHoriz ? w.y + w.h : w.x + w.w;
      const perpMid = (perp0 + perp1) / 2;
      const a0 = isHoriz ? w.x : w.y;
      const a1 = isHoriz ? w.x + w.w : w.y + w.h;
      const isFence = (isP1 || isExisting) && !isHoriz && w.x < 0.15;

      const mat = isFence
        ? mats.wallFence
        : w.style === "zaguan-brick"
        ? mats.wallZaguanBrick
        : isExisting
        ? mats.wallExistingState
        : w.kind === "existing"
        ? mats.wallExisting
        : isP3 && roofStyle === "parapeto"
        ? mats.parapet
        : mats.wallNew;

      // Buscar aberturas que coincidan con este muro
      const matched = [];
      openings.forEach((o, idx) => {
        if (consumed.has(idx)) return;
        if (o.type !== "door" && o.type !== "window") return;
        if ((o.orient === "h") !== isHoriz) return;
        const oPerp = isHoriz ? o.y : o.x;
        if (Math.abs(oPerp - perpMid) > 0.14) return;
        const oStart = isHoriz ? o.x : o.y;
        const oEnd = oStart + (o.width || 0.8);
        if (oEnd <= a0 + 0.02 || oStart >= a1 - 0.02) return;
        consumed.add(idx);
        matched.push({
          o,
          s: Math.max(a0, oStart),
          e: Math.min(a1, oEnd),
        });
      });

      matched.sort((u, v) => u.s - v.s);

      const useSlope = isP3 && roofStyle === "vista" && !isFence;
      const topFn = (x) => getWallTopY(x, isFence);

      let cursor = a0;
      for (const m of matched) {
        if (m.s > cursor + 0.005) {
          if (useSlope && isHoriz) {
            buildWallSegmentWithSlope(group, true, perp0, perp1, cursor, m.s, baseY, topFn, mat);
          } else {
            const topY = topFn(isHoriz ? (cursor + m.s) / 2 : perpMid);
            if (isHoriz) addBox(group, cursor, m.s, baseY, topY, perp0, perp1, mat);
            else addBox(group, perp0, perp1, baseY, topY, cursor, m.s, mat);
          }
        }

        const midX = isHoriz ? (m.s + m.e) / 2 : perpMid;
        const localTopY = topFn(midX);

        if (m.o.type === "door") {
          const customDoorH = m.o.doorH || floorCfg.doorH || 2.1;
          const doorTop = baseY + Math.min(customDoorH, localTopY - baseY - 0.12);
          if (doorTop < localTopY - 0.01) {
            if (useSlope && isHoriz) {
              buildWallSegmentWithSlope(group, true, perp0, perp1, m.s, m.e, doorTop, topFn, mat);
            } else {
              if (isHoriz) addBox(group, m.s, m.e, doorTop, localTopY, perp0, perp1, mat);
              else addBox(group, perp0, perp1, doorTop, localTopY, m.s, m.e, mat);
            }
          }
          addDoorAssembly(group, m.o, baseY, doorTop - baseY, isHoriz, perpMid, mats);
        } else if (m.o.type === "window") {
          const isHighBath = floorCfg.id === "p2" && (m.o.width || 1) <= 0.85;
          const sillH = m.o.sillH != null ? m.o.sillH : (isHighBath ? (floorCfg.highSillH || 1.65) : (floorCfg.defaultSillH || 0.95));
          const winH = m.o.winH != null ? m.o.winH : (isHighBath ? (floorCfg.highWinH || 0.65) : (floorCfg.defaultWinH || 1.35));
          const sillY = baseY + sillH;
          const winTop = Math.min(localTopY - 0.18, sillY + winH);

          // Antepecho
          if (isHoriz) addBox(group, m.s, m.e, baseY, sillY, perp0, perp1, mat);
          else addBox(group, perp0, perp1, baseY, sillY, m.s, m.e, mat);

          // Dintel
          if (winTop < localTopY - 0.01) {
            if (useSlope && isHoriz) {
              buildWallSegmentWithSlope(group, true, perp0, perp1, m.s, m.e, winTop, topFn, mat);
            } else {
              if (isHoriz) addBox(group, m.s, m.e, winTop, localTopY, perp0, perp1, mat);
              else addBox(group, perp0, perp1, winTop, localTopY, m.s, m.e, mat);
            }
          }
          addWindowAssembly(group, isHoriz, perpMid, m.s, m.e, sillY, winTop, mats, {
            gridCols: m.o.gridCols,
            gridRows: m.o.gridRows,
          });
        }

        cursor = Math.max(cursor, m.e);
      }

      if (cursor < a1 - 0.005) {
        if (useSlope && isHoriz) {
          buildWallSegmentWithSlope(group, true, perp0, perp1, cursor, a1, baseY, topFn, mat);
        } else {
          const topY = topFn(isHoriz ? (cursor + a1) / 2 : perpMid);
          if (isHoriz) addBox(group, cursor, a1, baseY, topY, perp0, perp1, mat);
          else addBox(group, perp0, perp1, baseY, topY, cursor, a1, mat);
        }
      }
    }

    // Aberturas no consumidas (portón L, barandas diagonales, puerta peatonal libre)
    openings.forEach((o, idx) => {
      if (consumed.has(idx)) return;
      if (o.type === "l-gate") {
        addLGate(group, o, baseY, floorCfg.perimeterFenceH || 2.4, mats, baseY + floorCfg.wallH);
      } else if (o.type === "railing-diag") {
        addRailingSegment(group, o.x1, o.y1, o.x2, o.y2, baseY, floorCfg.railingH || 1.02, mats, true);
      } else if (o.type === "door") {
        const isHoriz = o.orient === "h";
        const perpMid = isHoriz ? o.y : o.x;
        addDoorAssembly(group, o, baseY, floorCfg.doorH || 2.1, isHoriz, perpMid, mats);
      }
    });

    return group;
  }

  CasaPlan3D.addRailingSegment = addRailingSegment;
  CasaPlan3D.buildWallsAndOpeningsGroup = buildWallsAndOpeningsGroup;
})();
