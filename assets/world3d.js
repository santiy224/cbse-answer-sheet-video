(function (global) {
  "use strict";

  const T = { duration: 80.232 };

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

    const paper = new THREE.MeshStandardMaterial({
      color: 0xf0eee5, roughness: 0.85
    });
    const paperShade = new THREE.MeshStandardMaterial({
      color: 0xc9d1dc, roughness: 0.8
    });
    const blue = new THREE.MeshStandardMaterial({
      color: 0x163c62, metalness: 0.35, roughness: 0.4
    });
    const dark = new THREE.MeshStandardMaterial({
      color: 0x17283b, metalness: 0.65, roughness: 0.35
    });
    const red = new THREE.MeshBasicMaterial({color:0xff3434});
    const cyan = new THREE.MeshBasicMaterial({color:0x37dfff});
    const gold = new THREE.MeshStandardMaterial({
      color:0xd9a83d, metalness:0.75, roughness:0.28
    });
    const ink = new THREE.MeshBasicMaterial({color:0x263d58});

    function add(parent, geo, mat, x, y, z) {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x || 0, y || 0, z || 0);
      parent.add(m);
      return m;
    }

    function box(parent,w,h,d,mat,x,y,z) {
      return add(parent,new THREE.BoxGeometry(w,h,d),mat,x,y,z);
    }

    function sphere(parent,r,mat,x,y,z) {
      return add(parent,new THREE.SphereGeometry(r,20,16),mat,x,y,z);
    }

    function line(parent, points, mat, radius) {
      const curve = new THREE.CatmullRomCurve3(
        points.map(p => new THREE.Vector3(p[0],p[1],p[2]))
      );
      const m = new THREE.Mesh(
        new THREE.TubeGeometry(curve,24,radius || 0.025,7,false),mat
      );
      parent.add(m);
      return m;
    }

    // Examination desk
    const desk = new THREE.Group();
    scene.add(desk);
    box(desk,12,0.35,5,dark,0,-5.7,0);
    box(desk,0.35,5,0.35,dark,-5.3,-8,0);
    box(desk,0.35,5,0.35,dark,5.3,-8,0);

    // Stack of physical answer sheets
    const stack = new THREE.Group();
    scene.add(stack);
    stack.position.set(-2.7,-3.65,1.2);

    for (let i=0;i<9;i++) {
      const p = box(stack,3.0,0.075,2.25,
        i%2 ? paperShade : paper,0,i*0.085,0);
      p.rotation.z = (i%2 ? 1 : -1)*0.012;
    }

    // Top answer sheet with printed writing lines
    const topSheet = new THREE.Group();
    stack.add(topSheet);
    topSheet.position.set(0,0.79,0.08);
    box(topSheet,2.85,0.035,2.12,paper,0,0,0);

    for(let i=0;i<8;i++) {
      box(topSheet,2.25,0.018,0.018,ink,0,0.025,
        -0.78+i*0.19);
    }
    box(topSheet,1.0,0.025,0.025,blue,0,0.03,-0.88);

    // Red teacher ticks and marks
    const ticks = [];
    for(let i=0;i<4;i++) {
      const g = new THREE.Group();
      topSheet.add(g);
      g.position.set(0.72,0.06,-0.62+i*0.38);
      line(g,[[-0.13,0,0],[0,0.08,0],[0.2,0.23,0]],red,0.035);
      ticks.push(g);
    }

    // Teacher figure
    const teacher = new THREE.Group();
    scene.add(teacher);
    teacher.position.set(1.0,2.6,0.5);

    const torso = box(teacher,2.1,2.5,0.85,blue,0,0,0);
    const head = sphere(teacher,0.78,paper,0,1.9,0.1);
    sphere(teacher,0.12,dark,-0.25,2.02,0.72);
    sphere(teacher,0.12,dark,0.25,2.02,0.72);

    // Moving writing arm and pen
    const arm = new THREE.Group();
    teacher.add(arm);
    arm.position.set(-0.9,0.55,0.55);
    box(arm,0.35,1.45,paperShade,0,-0.55,0);
    sphere(arm,0.23,paper,0,-1.22,0.05);

    const pen = new THREE.Group();
    arm.add(pen);
    pen.position.set(0.25,-1.35,0.18);
    const penBody = box(pen,0.09,1.15,0.09,gold,0,0,0);
    penBody.rotation.z = -0.25;
    const penTip = add(pen,new THREE.ConeGeometry(0.07,0.2,8),
      dark,0,-0.65,0);
    penTip.rotation.z = Math.PI;

    // Computer monitor for On Screen Marking
    const monitor = new THREE.Group();
    scene.add(monitor);
    monitor.position.set(2.8,-1.0,1.6);

    box(monitor,4.0,3.0,0.22,dark,0,0,0);
    box(monitor,3.72,2.72,0.04,blue,0,0,0.14);
    box(monitor,0.22,1.1,0.25,dark,0,-2.0,0);
    box(monitor,1.6,0.18,1.0,dark,0,-2.55,0);

    // Digital answer sheet on screen
    box(monitor,2.9,2.15,0.035,paper,0,0.05,0.19);
    for(let i=0;i<7;i++) {
      box(monitor,2.25,0.025,0.012,ink,0,0.75-i*0.22,0.23);
    }

    const screenTicks = [];
    for(let i=0;i<3;i++) {
      const g = new THREE.Group();
      monitor.add(g);
      g.position.set(0.95,0.48-i*0.45,0.27);
      line(g,[[-0.12,0,0],[0,0.09,0],[0.18,0.23,0]],red,0.03);
      screenTicks.push(g);
    }

    // Scanner machine and moving paper
    const scanner = new THREE.Group();
    scene.add(scanner);
    scanner.position.set(-2.8,-5.0,1.0);
    box(scanner,3.4,0.85,2.3,dark,0,0,0);
    box(scanner,3.0,0.12,1.9,blue,0,0.5,0.05);
    box(scanner,2.5,0.08,0.15,cyan,0,0.57,1.0);

    const scanPaper = new THREE.Group();
    scanner.add(scanPaper);
    box(scanPaper,2.3,0.035,1.65,paper,0,0.7,0.2);
    for(let i=0;i<5;i++) {
      box(scanPaper,1.8,0.012,0.018,ink,0,0.73,-0.35+i*0.2);
    }

    // Floating digital scan beam
    const scanBeam = box(scanner,2.7,0.035,0.08,cyan,0,0.78,0.2);

    // Moving pages around the desk
    const loosePages = [];
    for(let i=0;i<3;i++) {
      const g = new THREE.Group();
      scene.add(g);
      box(g,1.8,0.045,1.35,paper,0,0,0);
      for(let j=0;j<4;j++) {
        box(g,1.3,0.012,0.015,ink,0,0.03,-0.35+j*0.2);
      }
      loosePages.push(g);
    }

    // Ambient cinematic lights
    const glow = new THREE.PointLight(0x168cff,2.0,20);
    glow.position.set(-2,4,6);
    scene.add(glow);

    const warm = new THREE.PointLight(0xffb34a,1.2,12);
    warm.position.set(4,-1,4);
    scene.add(warm);

    const obstacles = [];

    function update(t) {
      const time = Math.max(0,t || 0);

      // Gentle floating paper movement
      stack.position.y = -3.65 + Math.sin(time*0.8)*0.06;
      topSheet.rotation.z = Math.sin(time*0.65)*0.018;

      // Teacher checks physical answer sheets
      const physical = time > 14 && time < 39;
      arm.rotation.z = physical
        ? Math.sin(time*3.0)*0.22 - 0.18 : -0.35;
      pen.rotation.z = Math.sin(time*3.0)*0.08;

      ticks.forEach((m,i) => {
        m.visible = time > 17+i*2 && time < 40;
      });

      // Class 12 digital evaluation section
      const digital = time > 39;
      monitor.rotation.y = digital
        ? Math.sin(time*0.5)*0.035 : -0.08;
      screenTicks.forEach((m,i) => {
        m.visible = digital && time > 49+i*2;
      });

      // Paper enters scanner during scan explanation
      const scanProgress = Math.max(0,Math.min(1,(time-39)/9));
      scanPaper.position.x = -1.8 + scanProgress*1.8;
      scanPaper.position.y = 0.7 + Math.sin(time*2)*0.025;
      scanBeam.visible = digital;
      scanBeam.position.x = Math.sin(time*2)*0.65;

      // Three sheets move through the evaluation space
      loosePages.forEach((p,i) => {
        const phase = (time*0.18+i*0.34)%1;
        p.position.set(
          -4.0+phase*7.0,
          -1.0+Math.sin(phase*Math.PI)*1.3+i*0.5,
          -1.0+i*0.25
        );
        p.rotation.z = Math.sin(time+i)*0.08;
        p.visible = time>5 && time<73;
      });

      // Cinematic camera drift
      camera.position.x = Math.sin(time*0.12)*0.35;
      camera.position.y = Math.sin(time*0.17)*0.22;
      camera.position.z = 23-Math.sin(time*0.09)*0.35;
      camera.lookAt(0,0,0);

      glow.intensity = 1.7+Math.sin(time*1.2)*0.3;
      warm.intensity = 1.0+Math.sin(time*0.8)*0.2;

      renderer.render(scene,camera);
    }

    function updateHUD(t,helpers) {
      if(!helpers || !helpers.el) return;
      const el = helpers.el;
      const primary = el("hud-pill-primary");
      const secondary = el("hud-pill-secondary");

      if(primary) {
        primary.textContent = t<10 ? "ANSWER SHEET" :
          t<20 ? "COLLECTION" :
          t<39 ? "PHYSICAL CHECKING" :
          t<55 ? "ON SCREEN MARKING" :
          t<70 ? "MARKS PROCESSING" : "RESULT READY";
      }

      if(secondary) {
        secondary.style.display = "";
        secondary.textContent = t<10 ? "CBSE EVALUATION" :
          t<20 ? "SECURE HANDLING" :
          t<39 ? "TEACHER CHECKING" :
          t<55 ? "DIGITAL SCANNING" :
          t<70 ? "AUTO TOTALING" : "FINAL RESULT";
      }

      const q = el("engage-q-text");
      if(q) q.textContent = "WHO CHECKS YOUR CBSE ANSWER SHEET?";
    }

    function getLeadFinWorldPos() {
      return new THREE.Vector3(-2.7,-2.8,1.5);
    }

    return {
      scene,camera,renderer,obstacles,
      getState:function(t){return {time:t||0};},
      update,updateHUD,
      project:ctx.projectToScreen,
      projectToScreen:ctx.projectToScreen,
      getLeadFinWorldPos
    };
  }

  if(typeof module!=="undefined" && module.exports) {
    module.exports={T:T,CAM_KEYS:[],initWorld3D:initWorld3D};
  } else {
    global.initWorld3D=initWorld3D;
  }
})(typeof window!=="undefined"?window:globalThis);
