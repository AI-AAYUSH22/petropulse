/* 3D fuel tanks (Three.js). Returns null if WebGL or Three.js isn't available,
   and the landing page then shows a flat fallback instead. */
(function () {
  const COLORS = { petrol: 0xee7d08, diesel: 0x2e7bd0, cng: 0x2da866 };
  const LOW = 0xd9402e;

  function label(text, color, px) {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 96;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthTest: false }));
    sprite.userData = { cv, px: px || 54 };
    sprite.scale.set(1.6, 0.6, 1);
    setLabel(sprite, text, color);
    return sprite;
  }
  function setLabel(sprite, text, color) {
    const { cv, px } = sprite.userData, g = cv.getContext('2d');
    g.clearRect(0, 0, cv.width, cv.height);
    g.font = `800 ${px}px Archivo, "Segoe UI", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = color; g.fillText(text, cv.width / 2, cv.height / 2);
    sprite.material.map.needsUpdate = true;
  }

  function create(container) {
    if (!window.THREE) return null;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return null; }
    if (!renderer.getContext()) return null;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    const root = new THREE.Group(); scene.add(root);
    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const key = new THREE.DirectionalLight(0xffffff, 0.9); key.position.set(4, 8, 6); scene.add(key);
    const rim = new THREE.PointLight(0x5aa9ff, 0.9, 40); rim.position.set(-7, 3, -4); scene.add(rim);

    const floor = new THREE.Mesh(new THREE.CircleGeometry(10, 72), new THREE.MeshBasicMaterial({ color: 0x0f2d4d, transparent: true, opacity: 0.95 }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -0.02; root.add(floor);
    const grid = new THREE.PolarGridHelper(10, 20, 6, 72, 0x2a5a8c, 0x1d4570); root.add(grid);

    const H = 2.9, R = 0.58;
    const tankGroup = new THREE.Group(); root.add(tankGroup);
    let items = [], signature = '', width = 6;
    let mx = 0, my = 0, tx = 0, ty = 0;

    function build(tanks) {
      while (tankGroup.children.length) {
        const o = tankGroup.children.pop();
        o.traverse(n => { if (n.geometry) n.geometry.dispose(); if (n.material) { if (n.material.map) n.material.map.dispose(); n.material.dispose(); } });
      }
      items = [];
      const byBranch = new Map();
      tanks.forEach(t => { if (!byBranch.has(t.branch_id)) byBranch.set(t.branch_id, []); byBranch.get(t.branch_id).push(t); });
      const branches = [...byBranch.values()];
      const gap = 1.35, branchGap = 0.9;
      const widths = branches.map(b => (b.length - 1) * gap);
      width = widths.reduce((a, w) => a + w, 0) + (branches.length - 1) * (branchGap + 1.2) + 1.5;
      floor.scale.setScalar(Math.max(0.5, (width / 2 + 0.2) / 10)); grid.scale.copy(floor.scale);
      let cursor = -width / 2 + 1.2;
      branches.forEach((list, bi) => {
        const w = (list.length - 1) * gap, cx = cursor + w / 2;
        list.forEach((t, i) => {
          const x = cursor + i * gap, g = new THREE.Group(); g.position.set(x, 0, 0);
          const cls = String(t.fuel_name).toLowerCase();
          const color = COLORS[cls] || COLORS.petrol;
          const shell = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 40, 1, true),
            new THREE.MeshStandardMaterial({ color: 0xbfd9f2, transparent: true, opacity: 0.17, side: THREE.DoubleSide, roughness: 0.1, metalness: 0.2, depthWrite: false }));
          shell.position.y = H / 2; shell.renderOrder = 2;
          const liquid = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.93, R * 0.93, 1, 40),
            new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.16, roughness: 0.35, transparent: true, opacity: 0.94 }));
          liquid.scale.y = 0.001;
          const capMat = new THREE.MeshStandardMaterial({ color: 0x25405c, metalness: 0.25, roughness: 0.75 });
          const base = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.1, R * 1.14, 0.14, 40), capMat); base.position.y = 0.07;
          const top = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.08, R * 1.08, 0.1, 40), capMat); top.position.y = H + 0.05;
          const pct = label('0%', '#ffffff'); pct.position.set(0, H + 0.55, 0); pct.renderOrder = 5;
          g.add(base, liquid, shell, top, pct);
          tankGroup.add(g);
          items.push({ id: t.tank_id, liquid, pct, color, cur: 0, target: 0, shown: -1 });
        });
        const name = label(list[0].branch_name.replace(/ Petrol Pump$/i, ''), '#dbe5ef', 40);
        name.scale.set(1.7, 0.64, 1); name.position.set(cx, 0.05, 1.95); name.renderOrder = 5;
        tankGroup.add(name);
        cursor += w + branchGap + 1.2;
      });
      fit();
    }

    function fit() {
      const w = container.clientWidth || 600, h = container.clientHeight || 400;
      renderer.setSize(w, h, true);
      camera.aspect = w / h; camera.updateProjectionMatrix();
      const tanHalf = Math.tan((camera.fov * Math.PI) / 360) * camera.aspect;
      const dist = Math.max(7, (width / 2 + 1.1) / tanHalf);
      camera.position.set(0, 1.9 + dist * 0.1, dist);
      camera.lookAt(0, 1.3, 0);
    }

    function update(tanks) {
      const sig = tanks.map(t => t.tank_id).join(',');
      if (sig !== signature) { signature = sig; build(tanks); }
      tanks.forEach(t => {
        const it = items.find(i => i.id === t.tank_id); if (!it) return;
        const p = t.capacity ? Math.max(0, Math.min(1, t.current_stock / t.capacity)) : 0;
        it.target = p;
        const low = p < 0.25;
        it.liquid.material.color.setHex(low ? LOW : it.color);
        it.liquid.material.emissive.setHex(low ? LOW : it.color);
        const txt = Math.round(p * 100) + '%';
        if (it.shown !== txt) { it.shown = txt; setLabel(it.pct, txt, low ? '#ff8a78' : '#ffffff'); }
      });
    }

    let raf = 0, visible = true; const t0 = performance.now();
    function frame(now) {
      raf = requestAnimationFrame(frame);
      const t = (now - t0) / 1000;
      items.forEach(it => {
        it.cur += (it.target - it.cur) * 0.045;
        const hgt = Math.max(0.001, it.cur * H * 0.97);
        it.liquid.scale.y = hgt; it.liquid.position.y = 0.12 + hgt / 2;
      });
      mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
      root.rotation.y = (reduce ? 0 : Math.sin(t * 0.3) * 0.28) + mx * 0.35;
      camera.position.y += ((1.9 + camera.position.z * 0.1 - my * 1.2) - camera.position.y) * 0.05;
      camera.lookAt(0, 1.3, 0);
      renderer.render(scene, camera);
    }
    raf = requestAnimationFrame(frame);

    window.addEventListener('pointermove', e => { tx = (e.clientX / innerWidth) * 2 - 1; ty = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });
    if ('ResizeObserver' in window) new ResizeObserver(fit).observe(container); else window.addEventListener('resize', fit);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => {
        if (e.isIntersecting && !visible) { visible = true; raf = requestAnimationFrame(frame); }
        else if (!e.isIntersecting && visible) { visible = false; cancelAnimationFrame(raf); }
      }).observe(container);
    }
    fit();
    return { update };
  }

  window.TankScene = { create };
})();
