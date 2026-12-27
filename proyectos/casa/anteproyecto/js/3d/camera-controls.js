/**
 * Controlador de órbita / pan / zoom sin dependencias externas
 * con transiciones suaves y detección de arrastre para raycasting limpio.
 */
(function () {
  const CasaPlan3D = (window.CasaPlan3D = window.CasaPlan3D || {});

  function createOrbitController(camera, domEl) {
    const target = new THREE.Vector3(4.0, 3.6, 5.8);
    const spherical = new THREE.Spherical();
    const minPolar = 0.08;
    const maxPolar = Math.PI / 2 - 0.04;
    const minRadius = 4.0;
    const maxRadius = 42.0;

    let dragging = false;
    let moved = false;
    let mode = "orbit";
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastY = 0;
    let pinchDist = 0;
    let anim = null;

    function syncSphericalFromCamera() {
      const offset = new THREE.Vector3().subVectors(camera.position, target);
      spherical.setFromVector3(offset);
      spherical.radius = Math.max(minRadius, Math.min(maxRadius, spherical.radius));
      spherical.phi = Math.max(minPolar, Math.min(maxPolar, spherical.phi));
    }

    function applyCamera() {
      const offset = new THREE.Vector3().setFromSpherical(spherical);
      camera.position.copy(target).add(offset);
      camera.lookAt(target);
    }

    syncSphericalFromCamera();
    applyCamera();

    function panByPixels(dx, dy) {
      const distance = spherical.radius;
      const panSpeed = distance * 0.0014;
      const right = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 0);
      const up = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 1);
      target.addScaledVector(right, -dx * panSpeed);
      target.addScaledVector(up, dy * panSpeed);
      target.y = Math.max(-0.5, Math.min(12.0, target.y));
      applyCamera();
    }

    function onPointerDown(e) {
      if (e.button === 2 || e.shiftKey || e.button === 1) {
        mode = "pan";
      } else {
        mode = "orbit";
      }
      dragging = true;
      moved = false;
      anim = null;
      startX = lastX = e.clientX;
      startY = lastY = e.clientY;
      domEl.setPointerCapture && domEl.setPointerCapture(e.pointerId);
    }

    function onPointerMove(e) {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      if (Math.hypot(e.clientX - startX, e.clientY - startY) > 4) {
        moved = true;
      }
      if (mode === "orbit") {
        spherical.theta -= dx * 0.0072;
        spherical.phi = Math.max(minPolar, Math.min(maxPolar, spherical.phi - dy * 0.0068));
        applyCamera();
      } else {
        panByPixels(dx, dy);
      }
    }

    function onPointerUp(e) {
      dragging = false;
      domEl.releasePointerCapture && domEl.releasePointerCapture(e.pointerId);
    }

    function onWheel(e) {
      e.preventDefault();
      anim = null;
      const factor = e.deltaY > 0 ? 1.1 : 0.9;
      spherical.radius = Math.max(minRadius, Math.min(maxRadius, spherical.radius * factor));
      applyCamera();
    }

    function onContextMenu(e) {
      e.preventDefault();
    }

    function onTouchStart(e) {
      if (e.touches.length === 2) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        pinchDist = Math.hypot(dx, dy);
        anim = null;
      }
    }

    function onTouchMove(e) {
      if (e.touches.length === 2 && pinchDist > 0) {
        e.preventDefault();
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const dist = Math.hypot(dx, dy);
        const factor = pinchDist / Math.max(10, dist);
        pinchDist = dist;
        spherical.radius = Math.max(minRadius, Math.min(maxRadius, spherical.radius * factor));
        applyCamera();
      }
    }

    domEl.addEventListener("pointerdown", onPointerDown);
    domEl.addEventListener("pointermove", onPointerMove);
    domEl.addEventListener("pointerup", onPointerUp);
    domEl.addEventListener("pointercancel", onPointerUp);
    domEl.addEventListener("wheel", onWheel, { passive: false });
    domEl.addEventListener("contextmenu", onContextMenu);
    domEl.addEventListener("touchstart", onTouchStart, { passive: true });
    domEl.addEventListener("touchmove", onTouchMove, { passive: false });

    return {
      target,
      animateTo(posArr, targetArr, durationMs = 550) {
        const fromPos = camera.position.clone();
        const fromTarget = target.clone();
        const toPos = new THREE.Vector3(posArr[0], posArr[1], posArr[2]);
        const toTarget = new THREE.Vector3(targetArr[0], targetArr[1], targetArr[2]);
        if (durationMs <= 0) {
          camera.position.copy(toPos);
          target.copy(toTarget);
          syncSphericalFromCamera();
          applyCamera();
          return;
        }
        anim = {
          fromPos,
          fromTarget,
          toPos,
          toTarget,
          start: performance.now(),
          duration: durationMs,
        };
      },
      update(now = performance.now()) {
        if (!anim) return;
        const rawT = Math.min(1, (now - anim.start) / anim.duration);
        const t = 1 - Math.pow(1 - rawT, 3);
        camera.position.lerpVectors(anim.fromPos, anim.toPos, t);
        target.lerpVectors(anim.fromTarget, anim.toTarget, t);
        syncSphericalFromCamera();
        applyCamera();
        if (rawT >= 1) anim = null;
      },
      wasDragging() {
        return moved;
      },
      dispose() {
        domEl.removeEventListener("pointerdown", onPointerDown);
        domEl.removeEventListener("pointermove", onPointerMove);
        domEl.removeEventListener("pointerup", onPointerUp);
        domEl.removeEventListener("pointercancel", onPointerUp);
        domEl.removeEventListener("wheel", onWheel);
        domEl.removeEventListener("contextmenu", onContextMenu);
        domEl.removeEventListener("touchstart", onTouchStart);
        domEl.removeEventListener("touchmove", onTouchMove);
      },
    };
  }

  CasaPlan3D.createOrbitController = createOrbitController;
})();
