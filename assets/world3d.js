(function (global) {
  "use strict";

  const T = { duration: 79.656 };

  function initWorld3D(canvas) {
    const THREE = global.THREE;
    const C = global.CelStudio3D;

    const ctx = C.createCelRenderer(canvas, {
      fov: 48,
      clearColor: 0x07111f,
      fogColor: 0x07111f,
      fogDensity: 0.009
    });

    const scene = ctx.scene;
    const camera = ctx.camera;
    const renderer = ctx.renderer;

    camera.position.set(0, 0, 23);
    camera.lookAt(0, 0, 0);
    scene.background = new THREE.Color(0x07111f);

    const metal = new THREE.MeshStandardMaterial({
      color: 0x8294a8, metalness: 0.88, roughness: 0.3
    });
    const darkMetal = new THREE.MeshStandardMaterial({
      color: 0x263448, metalness: 0.8, roughness: 0.38
    });
    const blackGlass = new THREE.MeshPhysicalMaterial({
      color: 0x071522, metalness: 0.25, roughness: 0.08,
      clearcoat: 1, clearcoatRoughness: 0.08
    });
    const screenMat = new THREE.MeshBasicMaterial({
      color: 0x123c63
    });
    const gold = new THREE.MeshStandardMaterial({
      color: 0xd9a83d, metalness: 0.85, roughness: 0.24
    });
    const white = new THREE.MeshStandardMaterial({
      color: 0xdce5ed, metalness: 0.45, roughness: 0.34
    });
    const cyan = new THREE.MeshBasicMaterial({
      color: 0x37dfff
    });
    const red = new THREE.MeshBasicMaterial({
      color: 0xff3434
    });

    function add(parent, geo, material, x, y, z) {
      const mesh = new THREE.Mesh(geo, material);
      mesh.position.set(x || 0, y || 0, z || 0);
      parent.add(mesh);
      return mesh;
    }

    function box(parent, w, h, d, material, x, y, z, radius) {
      return add(parent,
        new THREE.BoxGeometry(w, h, d), material, x, y, z);
    }

    function cylinder(parent, rt, rb, h, material, x, y, z, sides) {
      return add(parent,
        new THREE.CylinderGeometry(rt, rb, h, sides || 16),
        material, x, y, z);
    }

    function sphere(parent, r, material, x, y, z) {
      return add(parent,
        new THREE.SphereGeometry(r, 20, 16),
        material, x, y, z);
    }

    function line(parent, points, material, radius) {
      const curve = new THREE.CatmullRomCurve3(
        points.map(p => new THREE.Vector3(p[0], p[1], p[2]))
      );
      const mesh = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 48, radius || 0.025, 8, false),
        material
      );
      parent.add(mesh);
      return mesh;
    }

    // Cinematic city skyline
    const cityMat = [
      new THREE.MeshStandardMaterial({color:0x14283d,roughness:0.9}),
      new THREE.MeshStandardMaterial({color:0x1b3047,roughness:0.9}),
      new THREE.MeshStandardMaterial({color:0x20374d,roughness:0.9})
    ];

    for (let i = 0; i < 15; i++) {
      const x = -5.3 + i * 0.76;
      const h = 3.5 + (i * 7 % 6);
      box(scene, 0.65, h, 0.7, cityMat[i % 3],
        x, -8.5 + h / 2, -3);

      for (let j = 0; j < 5; j++) {
        const wx = x - 0.2 + (j % 2) * 0.28;
        const wy = -7.8 + (j % 3) * 1.05;
        box(scene, 0.075, 0.13, 0.035,
          j % 2 ? gold : cyan, wx, wy, -2.58);
      }
    }

    // Cellular tower: steel lattice mast
    const tower = new THREE.Group();
    scene.add(tower);
    tower.position.set(-2.35, -0.1, 0);

    const towerHeight = 12.2;
    const legs = [
      [-0.85,-0.85], [0.85,-0.85],
      [-0.85,0.85], [0.85,0.85]
    ];

    legs.forEach(([x,z]) => {
      cylinder(tower, 0.055, 0.13, towerHeight,
        metal, x * 0.35, 0, z * 0.35, 12);
    });

    for (let y = -5.6; y <= 5.8; y += 1.35) {
      box(tower, 1.05, 0.055, 0.055,
        metal, 0, y, 0);
      box(tower, 0.055, 0.055, 1.05,
        metal, 0, y, 0);

      line(tower, [
        [-0.32,y,-0.32], [0.32,y+1.35,0.32]
      ], darkMetal, 0.035);
      line(tower, [
        [0.32,y,-0.32], [-0.32,y+1.35,0.32]
      ], darkMetal, 0.035);
    }

    // Tower top mast and antenna mounts
    cylinder(tower, 0.045, 0.06, 2.0,
      metal, 0, 7.0, 0, 12);

    // Three directional sector antennas
    for (let i = 0; i < 3; i++) {
      const a = new THREE.Group();
      tower.add(a);
      a.position.set(-0.95 + i * 0.95, 5.65, 0.45);

      box(a, 0.48, 2.15, 0.19, white, 0, 0, 0);
      box(a, 0.38, 1.85, 0.035, darkMetal, 0, 0, 0.12);
      box(a, 0.27, 1.55, 0.025, white, 0, 0, 0.15);
      cylinder(a, 0.045, 0.045, 0.35,
        metal, 0, -1.2, 0, 12);
      box(a, 0.07, 0.1, 0.07, red, 0, 1.12, 0.15);
    }

    // Microwave dish
    const dish = new THREE.Group();
    tower.add(dish);
    dish.position.set(0.85, 3.3, 0.5);
    const dishMesh = add(dish,
      new THREE.SphereGeometry(0.65, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
      white, 0, 0, 0);
    dishMesh.rotation.x = Math.PI / 2;
    cylinder(dish, 0.035, 0.035, 0.8,
      metal, 0, 0, 0.45, 12);

    // SIM card close-up
    const sim = new THREE.Group();
    scene.add(sim);
    sim.position.set(-3.65, -4.4, 1.5);
    sim.rotation.z = -0.12;

    const simBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 2.15, 0.12),
      new THREE.MeshStandardMaterial({
        color: 0x183f67, metalness: 0.3, roughness: 0.42
      })
    );
    sim.add(simBody);

    box(sim, 0.92, 1.3, 0.035, gold, 0, 0, 0.08);
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 2; j++) {
        box(sim, 0.37, 0.36, 0.025, gold,
          -0.23 + j * 0.46, 0.36 - i * 0.38, 0.105);
      }
    }

    // Modern smartphone with metallic frame and glass display
    const phone = new THREE.Group();
    scene.add(phone);
    phone.position.set(2.7, -4.25, 1.8);
    phone.rotation.z = -0.08;
    phone.rotation.y = -0.13;

    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(2.25, 4.55, 0.25),
      new THREE.MeshStandardMaterial({
        color: 0x9daab8, metalness: 0.94, roughness: 0.2
      })
    );
    phone.add(frame);

    box(phone, 2.13, 4.43, 0.16,
      blackGlass, 0, 0, 0.08);
    box(phone, 1.98, 4.18, 0.025,
      screenMat, 0, -0.03, 0.17);

    // Screen reflections and interface
    box(phone, 1.55, 0.025, 0.012,
      cyan, 0, 1.55, 0.195);
    box(phone, 1.35, 0.035, 0.012,
      white, 0, -0.15, 0.195);
    box(phone, 1.55, 0.025, 0.012,
      cyan, 0, -0.55, 0.195);

    // Earpiece and front camera
    box(phone, 0.42, 0.055, 0.025,
      darkMetal, 0, 2.05, 0.19);
    sphere(phone, 0.055, darkMetal, 0.42, 2.05, 0.2);

    // Side buttons
    box(phone, 0.07, 0.55, 0.11,
      metal, 1.15, 0.75, 0);
    box(phone, 0.07, 0.35, 0.11,
      metal, 1.15, 0.1, 0);

    // Signal waves between tower and phone
    const waveGroups = [];
    for (let i = 0; i < 4; i++) {
      const r = 0.8 + i * 0.55;
      const pts = [];
      for (let j = 0; j <= 40; j++) {
        const a = -Math.PI / 2 + j / 40 * Math.PI;
        pts.push([
          -0.5 + Math.cos(a) * r,
          0.8 + Math.sin(a) * r,
          1.0
        ]);
      }
      waveGroups.push(line(scene, pts, cyan, 0.025));
    }

    // Moving data packets
    const packets = [];
    for (let i = 0; i < 14; i++) {
      packets.push(sphere(scene, 0.075,
        i % 2 ? cyan : gold, 0, 0, 1.5));
    }

    // Tower warning lights
    const lights = [];
    for (let i = 0; i < 4; i++) {
      lights.push(sphere(tower, 0.09, red,
        0, 6.8 - i * 2.7, 0.4));
    }

    // Ground and cinematic light
    box(scene, 16, 0.18, 5,
      darkMetal, 0, -8.9, -0.5);

    const glow = new THREE.PointLight(0x168cff, 2.0, 18);
    glow.position.set(-2, 3, 5);
    scene.add(glow);

    const phoneLight = new THREE.PointLight(0x16aaff, 1.2, 9);
    phoneLight.position.set(3, -3, 4);
    scene.add(phoneLight);

    const obstacles = [];

    function update(t) {
      const time = Math.max(0, t || 0);

      phone.rotation.y = -0.13 + Math.sin(time * 0.5) * 0.035;
      sim.rotation.y = Math.sin(time * 0.65) * 0.08;

      const phase = (time * 0.32) % 1;
      packets.forEach((p, i) => {
        const f = (phase + i / packets.length) % 1;
        p.position.set(
          -2.2 + f * 5.1,
          1.0 - f * 5.1 + Math.sin(f * Math.PI) * 1.1,
          1.8
        );
      });

      lights.forEach((l, i) => {
        l.material.opacity =
          0.35 + 0.65 * Math.abs(Math.sin(time * 2.4 + i));
      });

      waveGroups.forEach((w, i) => {
        w.visible = Math.sin(time * 2 + i) > -0.75;
      });

      glow.intensity = 1.5 + Math.sin(time * 1.5) * 0.35;
      renderer.render(scene, camera);
    }

    function updateHUD(t, helpers) {
      if (!helpers || !helpers.el) return;
      const el = helpers.el;
      const primary = el("hud-pill-primary");
      const secondary = el("hud-pill-secondary");

      if (primary) {
        primary.textContent = t < 10 ? "SIM IDENTITY" :
          t < 25 ? "RADIO SIGNAL" :
          t < 42 ? "TOWER NETWORK" :
          t < 60 ? "CALL ROUTING" : "TOWER HANDOVER";
      }

      if (secondary) {
        secondary.style.display = "";
        secondary.textContent = t < 10 ? "SUBSCRIBER ID" :
          t < 25 ? "WIRELESS LINK" :
          t < 42 ? "FIBER / MICROWAVE" :
          t < 60 ? "NETWORK PATH" : "SEAMLESS CONNECTION";
      }

      const q = el("engage-q-text");
      if (q) q.textContent = "HOW DOES YOUR PHONE FIND A TOWER?";
    }

    function getLeadFinWorldPos() {
      return new THREE.Vector3(-2.35, 5.5, 1);
    }

    return {
      scene, camera, renderer, obstacles,
      getState: function(t) { return {time:t || 0}; },
      update, updateHUD,
      project: ctx.projectToScreen,
      projectToScreen: ctx.projectToScreen,
      getLeadFinWorldPos
    };
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {T:T, CAM_KEYS:[], initWorld3D:initWorld3D};
  } else {
    global.initWorld3D = initWorld3D;
  }
})(typeof window !== "undefined" ? window : globalThis);
