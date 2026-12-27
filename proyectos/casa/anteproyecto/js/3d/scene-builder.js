/**
 * Orquestador de la escena Three.js: iluminación, renderizador con clipping,
 * construcción de los modelos Propuesto (3 plantas) y Estado Actual (1 planta),
 * raycasting para inspección y exportación PNG.
 */
(function () {
  const CasaPlan3D = (window.CasaPlan3D = window.CasaPlan3D || {});

  function createHouseScene(containerEl, dataMap) {
    const { p1, p2, p3, existing } = dataMap;
    const cfg = CasaPlan3D.LEVEL_CONFIG;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      preserveDrawingBuffer: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.localClippingEnabled = true;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    containerEl.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xdce8f4);
    scene.fog = new THREE.Fog(0xdce8f4, 28, 66);

    const width = containerEl.clientWidth || 800;
    const height = containerEl.clientHeight || 540;
    renderer.setSize(width, height);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.2, 120);
    camera.position.set(-10.5, 10.2, -9.8);

    // Plano horizontal de corte (inactivo en 12.0 m)
    const clipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 12.0);
    const mats = CasaPlan3D.createMaterialPalette([clipPlane]);

    // Iluminación arquitectónica
    const hemi = new THREE.HemisphereLight(0xf8fbff, 0xcbd5c0, 0.85);
    hemi.position.set(0, 22, 0);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff8ec, 0.95);
    sun.position.set(-14, 24, -12);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 4;
    sun.shadow.camera.far = 55;
    sun.shadow.camera.left = -16;
    sun.shadow.camera.right = 18;
    sun.shadow.camera.top = 18;
    sun.shadow.camera.bottom = -16;
    sun.shadow.bias = -0.0006;
    scene.add(sun);

    const fill = new THREE.DirectionalLight(0xcfe4ff, 0.35);
    fill.position.set(16, 10, 18);
    scene.add(fill);

    // Luces cálidas de atardecer (apagadas en modo día)
    const eveningLightsGroup = new THREE.Group();
    eveningLightsGroup.name = "evening-lights";
    eveningLightsGroup.visible = false;
    const ptBalcony = new THREE.PointLight(0xffcb78, 2.2, 12, 1.5);
    ptBalcony.position.set(2.9, 5.7, 1.15);
    const ptZaguan = new THREE.PointLight(0xffc66e, 2.1, 10, 1.5);
    ptZaguan.position.set(5.4, 2.3, -0.55);
    const ptWest = new THREE.PointLight(0xffcb78, 2.0, 13, 1.5);
    ptWest.position.set(0.35, 4.75, 4.5);
    const ptTerrace = new THREE.PointLight(0xffcb78, 1.8, 13, 1.5);
    ptTerrace.position.set(2.2, 8.75, 2.2);
    eveningLightsGroup.add(ptBalcony, ptZaguan, ptWest, ptTerrace);
    scene.add(eveningLightsGroup);

    // Estado interno
    const state = {
      projectMode: "proposed",
      facadeStyle: "prop1",
      eveningMode: false,
      roofStyle: "parapeto",
      floors: { p1: true, p2: true, p3: true, roof: true },
      layers: { structure: true, furniture: true, cadastre: false, lot: true },
      wallOpacity: 1.0,
      sectionHeight: 11.0,
    };

    // Terreno y catastro compartidos
    const { lotGroup, cadastreGroup } = CasaPlan3D.buildLotGroup(
      p1.lot,
      p1.officialCadastre,
      p1.exteriorObjects,
      mats
    );
    scene.add(lotGroup);
    scene.add(cadastreGroup);

    // Grupo Propuesto (3 plantas)
    const proposedRoot = new THREE.Group();
    proposedRoot.name = "project-proposed";
    scene.add(proposedRoot);

    const stairVoid = (p3 && p3.stairs && p3.stairs.voidPolygon) || null;
    const floorGroups = {};
    const layerRefs = { structure: [], furniture: [], walls: [], stairs: [] };

    function buildProposedFloor(floorData, floorCfg, voidPoly, floorToFloorH) {
      const fg = new THREE.Group();
      fg.name = `floor-${floorCfg.id}`;

      const slabGrp = CasaPlan3D.buildFloorSlabGroup(floorData, floorCfg, voidPoly, mats);
      fg.add(slabGrp);

      const wallsGrp = CasaPlan3D.buildWallsAndOpeningsGroup(floorData, floorCfg, mats, {
        roofStyle: state.roofStyle,
      });
      fg.add(wallsGrp);
      layerRefs.walls.push(wallsGrp);

      const structGrp = CasaPlan3D.buildStructureGroup(floorData, floorCfg, mats, {
        roofStyle: state.roofStyle,
      });
      fg.add(structGrp);
      layerRefs.structure.push(structGrp);

      const furnGrp = CasaPlan3D.buildFurnitureGroup(floorData.furniture, floorCfg.npt, mats);
      fg.add(furnGrp);
      layerRefs.furniture.push(furnGrp);

      if (floorData.stairs) {
        const stairGrp = CasaPlan3D.buildStairsGroup(
          floorData.stairs,
          floorCfg.npt,
          floorToFloorH,
          mats
        );
        fg.add(stairGrp);
        layerRefs.stairs.push(stairGrp);
      }

      fg.userData = { wallsGrp, structGrp, furnGrp };
      return fg;
    }

    floorGroups.p1 = buildProposedFloor(p1, cfg.p1, null, cfg.p1.floorToFloor);
    floorGroups.p2 = buildProposedFloor(p2, cfg.p2, stairVoid, cfg.p2.floorToFloor);
    floorGroups.p3 = buildProposedFloor(p3, cfg.p3, stairVoid, 0);
    proposedRoot.add(floorGroups.p1, floorGroups.p2, floorGroups.p3);

    let roofGroup = CasaPlan3D.buildRoofGroup(p3, cfg.p3, state.roofStyle, mats);
    proposedRoot.add(roofGroup);

    let facadeGroup = CasaPlan3D.buildFacadeGroup(dataMap, cfg, state.facadeStyle, state.roofStyle, mats);
    proposedRoot.add(facadeGroup);

    mats.applyFacadeTheme(state.facadeStyle);

    // Grupo Estado Actual (1 planta)
    const existingRoot = new THREE.Group();
    existingRoot.name = "project-existing";
    existingRoot.visible = false;
    scene.add(existingRoot);

    const exSlab = CasaPlan3D.buildFloorSlabGroup(
      { ...existing, id: "existing" },
      cfg.existing,
      null,
      mats
    );
    const exWalls = CasaPlan3D.buildWallsAndOpeningsGroup(
      { ...existing, id: "existing" },
      cfg.existing,
      mats
    );
    const exStruct = CasaPlan3D.buildStructureGroup(
      { ...existing, id: "existing" },
      cfg.existing,
      mats
    );
    const exRoof = CasaPlan3D.buildExistingRoofGroup(existing, cfg.existing, mats);
    existingRoot.add(exSlab, exWalls, exStruct, exRoof);

    // Controles de cámara
    const controls = CasaPlan3D.createOrbitController(camera, renderer.domElement);

    // Raycaster para clic e inspección
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    function applyVisibility() {
      const isProp = state.projectMode === "proposed";
      proposedRoot.visible = isProp;
      existingRoot.visible = !isProp;

      mats.applyFacadeTheme(isProp ? state.facadeStyle : "technical");

      lotGroup.visible = state.layers.lot;
      cadastreGroup.visible = state.layers.cadastre;
      const gapVol = cadastreGroup.getObjectByName("cadastre-gap-volume");
      if (gapVol) {
        gapVol.scale.y = isProp ? 1.0 : 0.31;
        gapVol.position.y = isProp ? 5.1 : 1.58;
      }

      floorGroups.p1.visible = state.floors.p1;
      floorGroups.p2.visible = state.floors.p2;
      floorGroups.p3.visible = state.floors.p3;
      roofGroup.visible = state.floors.roof;

      if (facadeGroup) {
        facadeGroup.visible = isProp && state.facadeStyle !== "technical";
        const fg = facadeGroup.userData && facadeGroup.userData.floorGroups;
        if (fg) {
          fg.p1.visible = state.floors.p1;
          fg.p2.visible = state.floors.p2;
          fg.p3.visible = state.floors.p3;
          fg.roof.visible = state.floors.roof;
        }
      }

      const isPlastered = isProp && state.facadeStyle !== "technical";
      for (const g of layerRefs.structure) {
        g.visible = state.layers.structure;
        g.traverse((child) => {
          if (child.userData && child.userData.hideWhenPlastered) {
            child.visible = !isPlastered;
          }
        });
      }
      for (const g of layerRefs.furniture) g.visible = state.layers.furniture;
      exStruct.visible = state.layers.structure;
      exRoof.visible = state.floors.roof;
    }

    function rebuildFacade() {
      if (facadeGroup) {
        proposedRoot.remove(facadeGroup);
      }
      facadeGroup = CasaPlan3D.buildFacadeGroup(dataMap, cfg, state.facadeStyle, state.roofStyle, mats);
      proposedRoot.add(facadeGroup);
      applyVisibility();
    }

    function applyEveningMode(enabled) {
      state.eveningMode = !!enabled;
      if (state.eveningMode) {
        scene.background.setHex(0x26354d);
        scene.fog.color.setHex(0x344663);
        hemi.intensity = 0.34;
        sun.color.setHex(0xffb477);
        sun.intensity = 0.42;
        sun.position.set(-18, 9, -8);
        fill.color.setHex(0x7ca2d6);
        fill.intensity = 0.24;
        renderer.toneMappingExposure = 1.12;
      } else {
        scene.background.setHex(0xdce8f4);
        scene.fog.color.setHex(0xdce8f4);
        hemi.intensity = 0.85;
        sun.color.setHex(0xfff8ec);
        sun.intensity = 0.95;
        sun.position.set(-14, 24, -12);
        fill.color.setHex(0xcfe4ff);
        fill.intensity = 0.35;
        renderer.toneMappingExposure = 1.05;
      }
      eveningLightsGroup.visible = state.eveningMode;
      mats.setEveningMode(state.eveningMode);
    }

    function rebuildRoofAndP3Walls() {
      // Quitar muros/estructura viejos de P3 y cubierta
      const fg3 = floorGroups.p3;
      const oldWalls = fg3.userData.wallsGrp;
      const oldStruct = fg3.userData.structGrp;
      if (oldWalls) {
        fg3.remove(oldWalls);
        const idx = layerRefs.walls.indexOf(oldWalls);
        if (idx >= 0) layerRefs.walls.splice(idx, 1);
      }
      if (oldStruct) {
        fg3.remove(oldStruct);
        const idx = layerRefs.structure.indexOf(oldStruct);
        if (idx >= 0) layerRefs.structure.splice(idx, 1);
      }
      const newWalls = CasaPlan3D.buildWallsAndOpeningsGroup(p3, cfg.p3, mats, {
        roofStyle: state.roofStyle,
      });
      const newStruct = CasaPlan3D.buildStructureGroup(p3, cfg.p3, mats, {
        roofStyle: state.roofStyle,
      });
      fg3.add(newWalls, newStruct);
      fg3.userData.wallsGrp = newWalls;
      fg3.userData.structGrp = newStruct;
      layerRefs.walls.push(newWalls);
      layerRefs.structure.push(newStruct);

      proposedRoot.remove(roofGroup);
      roofGroup = CasaPlan3D.buildRoofGroup(p3, cfg.p3, state.roofStyle, mats);
      proposedRoot.add(roofGroup);

      rebuildFacade();
    }

    function pickInspectItem(clientX, clientY) {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      const root = state.projectMode === "proposed" ? proposedRoot : existingRoot;
      const candidates = [root];
      if (cadastreGroup.visible) candidates.push(cadastreGroup);
      if (lotGroup.visible) candidates.push(lotGroup);

      const hits = raycaster.intersectObjects(candidates, true);
      for (const hit of hits) {
        // Ignorar objetos ocultos por jerarquía
        let visible = true;
        let cur = hit.object;
        while (cur) {
          if (!cur.visible) {
            visible = false;
            break;
          }
          cur = cur.parent;
        }
        if (!visible) continue;
        // Ignorar partes cortadas por encima del plano horizontal
        if (state.sectionHeight < 10.9 && hit.point.y > state.sectionHeight + 0.02) continue;
        if (hit.object.userData && hit.object.userData.inspectItem) {
          return hit.object.userData.inspectItem;
        }
      }
      return null;
    }

    function resize() {
      const w = containerEl.clientWidth || 800;
      const h = containerEl.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }

    let rafId = 0;
    function renderLoop(now) {
      rafId = requestAnimationFrame(renderLoop);
      controls.update(now);
      renderer.render(scene, camera);
    }
    rafId = requestAnimationFrame(renderLoop);

    const onResize = () => resize();
    window.addEventListener("resize", onResize);

    applyVisibility();

    return {
      canvas: renderer.domElement,
      controls,
      state,
      setProjectMode(mode) {
        state.projectMode = mode === "existing" ? "existing" : "proposed";
        applyVisibility();
      },
      setFloorVisible(floorId, bool) {
        if (floorId in state.floors) {
          state.floors[floorId] = !!bool;
          applyVisibility();
        }
      },
      setLayerVisible(layer, bool) {
        if (layer in state.layers) {
          state.layers[layer] = !!bool;
          applyVisibility();
        }
      },
      setRoofStyle(style) {
        const next = style === "vista" ? "vista" : "parapeto";
        if (next === state.roofStyle) return;
        state.roofStyle = next;
        rebuildRoofAndP3Walls();
      },
      setFacadeStyle(style) {
        const next = style === "prop2" || style === "technical" ? style : "prop1";
        if (next === state.facadeStyle) return;
        state.facadeStyle = next;
        rebuildFacade();
      },
      setEveningMode(enabled) {
        applyEveningMode(enabled);
      },
      setWallOpacity(val) {
        state.wallOpacity = val;
        mats.setWallOpacity(val);
      },
      setSectionHeight(heightM) {
        state.sectionHeight = heightM;
        clipPlane.constant = heightM >= 10.9 ? 50.0 : heightM;
      },
      pickInspectItem,
      capturePNG() {
        renderer.render(scene, camera);
        return renderer.domElement.toDataURL("image/png");
      },
      resize,
      dispose() {
        cancelAnimationFrame(rafId);
        window.removeEventListener("resize", onResize);
        controls.dispose();
        renderer.dispose();
      },
    };
  }

  CasaPlan3D.createHouseScene = createHouseScene;
})();
