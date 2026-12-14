import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

/**
 * Procedural weathered galvanized tin texture (matches the upcycled tin can prototype)
 */
function createTinTexture(weathered = true) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Base metallic gradient
  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#b9bec4');
  grad.addColorStop(0.35, '#cfd4da');
  grad.addColorStop(0.65, '#9ea5ad');
  grad.addColorStop(1, '#b3b9c0');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle brushed streaks
  for (let i = 0; i < 600; i++) {
    const y = Math.random() * 512;
    const alpha = Math.random() * 0.06;
    ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(20,25,30,${alpha})`;
    ctx.fillRect(0, y, 512, 1 + Math.random() * 2);
  }

  if (weathered) {
    // Subtle heat patina / upcycled character spots
    for (let i = 0; i < 45; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const r = 8 + Math.random() * 38;
      const rad = ctx.createRadialGradient(x, y, 1, x, y, r);
      rad.addColorStop(0, 'rgba(92, 64, 42, 0.14)');
      rad.addColorStop(1, 'rgba(92, 64, 42, 0)');
      ctx.fillStyle = rad;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // Pressed panel embossing rectangle hint
    ctx.strokeStyle = 'rgba(40, 46, 52, 0.18)';
    ctx.lineWidth = 6;
    ctx.strokeRect(42, 42, 428, 428);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * Procedural perforated cylinder texture + alpha map (rows of secondary air holes)
 */
function createPerforatedTextures() {
  const w = 1024;
  const h = 512;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const cCtx = colorCanvas.getContext('2d');

  const alphaCanvas = document.createElement('canvas');
  alphaCanvas.width = w;
  alphaCanvas.height = h;
  const aCtx = alphaCanvas.getContext('2d');

  // Metal color base
  const grad = cCtx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, '#8d949c');
  grad.addColorStop(0.25, '#b6bcc4');
  grad.addColorStop(0.5, '#7e858e');
  grad.addColorStop(0.75, '#aeb5bd');
  grad.addColorStop(1, '#8d949c');
  cCtx.fillStyle = grad;
  cCtx.fillRect(0, 0, w, h);

  // Heat-tinted lower & upper bands
  const heatGrad = cCtx.createLinearGradient(0, 0, 0, h);
  heatGrad.addColorStop(0, 'rgba(65, 50, 42, 0.35)');
  heatGrad.addColorStop(0.25, 'rgba(0,0,0,0)');
  heatGrad.addColorStop(0.8, 'rgba(0,0,0,0)');
  heatGrad.addColorStop(1, 'rgba(45, 38, 34, 0.4)');
  cCtx.fillStyle = heatGrad;
  cCtx.fillRect(0, 0, w, h);

  // Alpha base = solid white (opaque)
  aCtx.fillStyle = '#ffffff';
  aCtx.fillRect(0, 0, w, h);

  // Punch 6 rows x 16 columns of ventilation holes (matching the paint can photo)
  const cols = 16;
  const rows = 6;
  const marginY = 64;
  const stepX = w / cols;
  const stepY = (h - marginY * 2) / (rows - 1);
  const holeR = 14;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = (c + 0.5) * stepX;
      const cy = marginY + r * stepY;

      // Dark beveled rim on color canvas
      cCtx.beginPath();
      cCtx.arc(cx, cy, holeR + 3, 0, Math.PI * 2);
      cCtx.fillStyle = '#2a2e33';
      cCtx.fill();

      // Transparent hole on alpha canvas
      aCtx.beginPath();
      aCtx.arc(cx, cy, holeR, 0, Math.PI * 2);
      aCtx.fillStyle = '#000000';
      aCtx.fill();
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const alphaMap = new THREE.CanvasTexture(alphaCanvas);

  return { map, alphaMap };
}

/**
 * Procedural perforated bottom grate disc texture
 */
function createGrateTextures() {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const alphaCanvas = document.createElement('canvas');
  alphaCanvas.width = size;
  alphaCanvas.height = size;
  const aCtx = alphaCanvas.getContext('2d');

  cCtx.fillStyle = '#7b828b';
  cCtx.fillRect(0, 0, size, size);
  aCtx.fillStyle = '#ffffff';
  aCtx.fillRect(0, 0, size, size);

  const cx = size / 2;
  const cy = size / 2;
  const rings = [
    { r: 0, count: 1 },
    { r: 58, count: 6 },
    { r: 118, count: 12 },
    { r: 178, count: 18 },
  ];

  rings.forEach(({ r, count }) => {
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      const x = cx + Math.cos(ang) * r;
      const y = cy + Math.sin(ang) * r;
      cCtx.beginPath();
      cCtx.arc(x, y, 16, 0, Math.PI * 2);
      cCtx.fillStyle = '#25292e';
      cCtx.fill();

      aCtx.beginPath();
      aCtx.arc(x, y, 13, 0, Math.PI * 2);
      aCtx.fillStyle = '#000000';
      aCtx.fill();
    }
  });

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const alphaMap = new THREE.CanvasTexture(alphaCanvas);
  return { map, alphaMap };
}

/**
 * Procedural heat-darkened steel texture for the top lid
 */
function createHeatLidTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const rad = ctx.createRadialGradient(256, 256, 80, 256, 256, 320);
  rad.addColorStop(0, '#1e2126');
  rad.addColorStop(0.55, '#333840');
  rad.addColorStop(0.85, '#525861');
  rad.addColorStop(1, '#3b4048');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 400; i++) {
    ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.03})`;
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 24, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Soft radial sprite texture for flame and airflow particles
 */
function createSoftParticleTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(255,220,140,0.85)');
  grad.addColorStop(0.7, 'rgba(255,110,30,0.35)');
  grad.addColorStop(1, 'rgba(255,60,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

/**
 * Interactive 3D Biomass Stove Exploded View Controller
 */
export class BiomassStoveViewer {
  constructor(container, options = {}) {
    this.container = container;
    this.options = {
      interactive: true,
      autoRotate: false,
      initialExplode: 0,
      initialCutaway: false,
      initialFire: true,
      initialAirflow: false,
      onSelectPart: null,
      ...options,
    };

    this.state = {
      explode: this.options.initialExplode,
      targetExplode: this.options.initialExplode,
      cutaway: this.options.initialCutaway,
      fire: this.options.initialFire,
      airflow: this.options.initialAirflow,
      selectedPart: null,
    };

    this.clock = new THREE.Clock();
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.clickableMeshes = [];
    this.disposed = false;

    this._initScene();
    this._buildStove();
    this._buildGuideLines();
    this._buildFlameSystem();
    this._buildAirflowSystem();
    this._bindEvents();
    this.setCutaway(this.state.cutaway);
    this._animate();
  }

  _initScene() {
    const width = this.container.clientWidth || 600;
    const height = this.container.clientHeight || 500;

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    this.camera.position.set(5.6, 4.2, 6.4);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    // Controls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(0, 1.85, 0);
    this.controls.minDistance = 3.2;
    this.controls.maxDistance = 13;
    this.controls.maxPolarAngle = Math.PI * 0.52;
    this.controls.autoRotate = this.options.autoRotate;
    this.controls.autoRotateSpeed = 1.2;
    this.controls.enablePan = false;

    // Studio Lighting (Eco-Tech Modern warm rim + cool fill)
    const ambient = new THREE.AmbientLight(0xdbe4f0, 0.65);
    this.scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff5e8, 2.2);
    keyLight.position.set(6, 9, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x5eead4, 0.85);
    rimLight.position.set(-6, 5, -5);
    this.scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0x94a3b8, 0.7);
    fillLight.position.set(-4, 2, 6);
    this.scene.add(fillLight);

    // Dynamic fire glow light
    this.fireLight = new THREE.PointLight(0xff6b1a, 3.8, 9, 1.5);
    this.fireLight.position.set(0, 3.85, 0);
    this.scene.add(this.fireLight);

    // Subtle studio floor shadow catcher
    const floorGeo = new THREE.CircleGeometry(4.5, 48);
    const floorMat = new THREE.ShadowMaterial({ opacity: 0.35 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.02;
    floor.receiveShadow = true;
    this.scene.add(floor);

    // Subtle circular platform ring
    const ringGeo = new THREE.RingGeometry(2.15, 2.2, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.08,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = -0.01;
    this.scene.add(ring);
  }

  _registerClickable(mesh, partId) {
    mesh.userData.partId = partId;
    this.clickableMeshes.push(mesh);
  }

  _buildStove() {
    this.stoveRoot = new THREE.Group();
    this.scene.add(this.stoveRoot);

    const tinTex = createTinTexture(true);
    const lidTex = createHeatLidTexture();
    const perfTex = createPerforatedTextures();
    const grateTex = createGrateTextures();

    const tinMat = new THREE.MeshStandardMaterial({
      map: tinTex,
      metalness: 0.72,
      roughness: 0.38,
      side: THREE.DoubleSide,
    });

    const tinInnerMat = new THREE.MeshStandardMaterial({
      color: 0x3b4047,
      metalness: 0.6,
      roughness: 0.6,
      side: THREE.DoubleSide,
    });

    const cutEdgeMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15, // Engineering cutaway highlight edge
    });

    // =========================================================================
    // PART 1: OUTER RECTANGULAR TIN CAN BODY (~24 x 24 x 35 cm -> 2.4 x 3.5 x 2.4)
    // =========================================================================
    this.outerGroup = new THREE.Group();
    this.stoveRoot.add(this.outerGroup);

    const W = 2.4;
    const H = 3.5;
    const D = 2.4;
    const T = 0.05; // wall thickness

    // Base plate
    const baseMesh = new THREE.Mesh(new THREE.BoxGeometry(W, T, D), tinMat);
    baseMesh.position.y = T / 2;
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    this._registerClickable(baseMesh, 'outer');
    this.outerGroup.add(baseMesh);

    // Charcoal/ash bed at bottom (matches real burning photo)
    const ashGeo = new THREE.BoxGeometry(W - 0.14, 0.16, D - 0.14);
    const ashMat = new THREE.MeshStandardMaterial({
      color: 0x17191c,
      roughness: 0.95,
      metalness: 0.05,
    });
    const ashBed = new THREE.Mesh(ashGeo, ashMat);
    ashBed.position.y = 0.11;
    this._registerClickable(ashBed, 'intake');
    this.outerGroup.add(ashBed);

    // Back wall
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(W, H, T), tinMat);
    backWall.position.set(0, H / 2, -D / 2 + T / 2);
    backWall.castShadow = true;
    backWall.receiveShadow = true;
    this._registerClickable(backWall, 'outer');
    this.outerGroup.add(backWall);

    // Left wall
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(T, H, D), tinMat);
    leftWall.position.set(-W / 2 + T / 2, H / 2, 0);
    leftWall.castShadow = true;
    leftWall.receiveShadow = true;
    this._registerClickable(leftWall, 'outer');
    this.outerGroup.add(leftWall);

    // Right wall
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(T, H, D), tinMat);
    rightWall.position.set(W / 2 - T / 2, H / 2, 0);
    rightWall.castShadow = true;
    rightWall.receiveShadow = true;
    this._registerClickable(rightWall, 'outer');
    this.outerGroup.add(rightWall);

    // Front wall (hidden during cutaway mode!)
    // Has bottom rectangular air intake / fuel cutout: width 1.65, height 0.85 from y=0.14 to y=0.99
    this.frontWallGroup = new THREE.Group();
    this.outerGroup.add(this.frontWallGroup);

    const intakeH = 0.92;
    const intakeBottom = 0.14;
    const intakeTop = intakeBottom + intakeH; // 1.06
    const sideStripW = (W - 1.72) / 2; // 0.34

    // Front upper section
    const frontUpperH = H - intakeTop;
    const frontUpper = new THREE.Mesh(new THREE.BoxGeometry(W, frontUpperH, T), tinMat);
    frontUpper.position.set(0, intakeTop + frontUpperH / 2, D / 2 - T / 2);
    frontUpper.castShadow = true;
    frontUpper.receiveShadow = true;
    this._registerClickable(frontUpper, 'outer');
    this.frontWallGroup.add(frontUpper);

    // Front lower lip below intake
    const frontLower = new THREE.Mesh(new THREE.BoxGeometry(W, intakeBottom, T), tinMat);
    frontLower.position.set(0, intakeBottom / 2, D / 2 - T / 2);
    this._registerClickable(frontLower, 'intake');
    this.frontWallGroup.add(frontLower);

    // Front left & right pillars framing the intake
    const pillarL = new THREE.Mesh(new THREE.BoxGeometry(sideStripW, intakeH, T), tinMat);
    pillarL.position.set(-W / 2 + sideStripW / 2, intakeBottom + intakeH / 2, D / 2 - T / 2);
    this._registerClickable(pillarL, 'intake');
    this.frontWallGroup.add(pillarL);

    const pillarR = new THREE.Mesh(new THREE.BoxGeometry(sideStripW, intakeH, T), tinMat);
    pillarR.position.set(W / 2 - sideStripW / 2, intakeBottom + intakeH / 2, D / 2 - T / 2);
    this._registerClickable(pillarR, 'intake');
    this.frontWallGroup.add(pillarR);

    // Cutaway yellow frame highlight (visible only when cutaway is active)
    this.cutawayOutline = new THREE.Group();
    const edgeThick = 0.032;
    const edgeL = new THREE.Mesh(new THREE.BoxGeometry(edgeThick, H, edgeThick), cutEdgeMat);
    edgeL.position.set(-W / 2 + T / 2, H / 2, D / 2 - T / 2);
    const edgeR = new THREE.Mesh(new THREE.BoxGeometry(edgeThick, H, edgeThick), cutEdgeMat);
    edgeR.position.set(W / 2 - T / 2, H / 2, D / 2 - T / 2);
    const edgeT = new THREE.Mesh(new THREE.BoxGeometry(W, edgeThick, edgeThick), cutEdgeMat);
    edgeT.position.set(0, H - edgeThick / 2, D / 2 - T / 2);
    const edgeB = new THREE.Mesh(new THREE.BoxGeometry(W, edgeThick, edgeThick), cutEdgeMat);
    edgeB.position.set(0, edgeThick / 2, D / 2 - T / 2);
    this.cutawayOutline.add(edgeL, edgeR, edgeT, edgeB);
    this.cutawayOutline.visible = false;
    this.outerGroup.add(this.cutawayOutline);

    // Bottom rolled rim trim
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x8b929a, metalness: 0.85, roughness: 0.28 });
    const rimGeo = new THREE.BoxGeometry(W + 0.06, 0.06, D + 0.06);
    const bottomRim = new THREE.Mesh(rimGeo, rimMat);
    bottomRim.position.y = 0.03;
    this._registerClickable(bottomRim, 'outer');
    this.outerGroup.add(bottomRim);

    // =========================================================================
    // PART 2: INNER PERFORATED CYLINDRICAL PAINT CAN (Ø 18-20 cm, H 20-22 cm)
    // =========================================================================
    this.innerGroup = new THREE.Group();
    this.stoveRoot.add(this.innerGroup);

    const cylR = 0.92;
    const cylH = 2.2;
    const cylBaseY = 1.25; // suspended above bottom air intake chamber

    const perfMat = new THREE.MeshStandardMaterial({
      map: perfTex.map,
      alphaMap: perfTex.alphaMap,
      transparent: true,
      alphaTest: 0.4,
      metalness: 0.78,
      roughness: 0.32,
      side: THREE.DoubleSide,
    });

    // Full cylinder (shown in normal mode)
    const fullCylGeo = new THREE.CylinderGeometry(cylR, cylR, cylH, 48, 1, true);
    this.innerCylFull = new THREE.Mesh(fullCylGeo, perfMat);
    this.innerCylFull.position.y = cylBaseY + cylH / 2;
    this.innerCylFull.castShadow = true;
    this._registerClickable(this.innerCylFull, 'inner');
    this.innerGroup.add(this.innerCylFull);

    // Half-cut cylinder (shown in cutaway mode so viewer sees inside)
    const cutCylGeo = new THREE.CylinderGeometry(
      cylR,
      cylR,
      cylH,
      36,
      1,
      true,
      Math.PI * 0.5,
      Math.PI * 1.15
    );
    this.innerCylCut = new THREE.Mesh(cutCylGeo, perfMat);
    this.innerCylCut.position.y = cylBaseY + cylH / 2;
    this.innerCylCut.rotation.y = Math.PI * 0.42;
    this.innerCylCut.visible = false;
    this._registerClickable(this.innerCylCut, 'inner');
    this.innerGroup.add(this.innerCylCut);

    // Top & bottom metal lip rings of the paint can
    const lipGeo = new THREE.TorusGeometry(cylR, 0.035, 14, 48);
    const lipMat = new THREE.MeshStandardMaterial({ color: 0xadb5bd, metalness: 0.88, roughness: 0.24 });

    const topLip = new THREE.Mesh(lipGeo, lipMat);
    topLip.rotation.x = Math.PI / 2;
    topLip.position.y = cylBaseY + cylH;
    this._registerClickable(topLip, 'inner');
    this.innerGroup.add(topLip);

    const botLip = new THREE.Mesh(lipGeo, lipMat);
    botLip.rotation.x = Math.PI / 2;
    botLip.position.y = cylBaseY;
    this._registerClickable(botLip, 'inner');
    this.innerGroup.add(botLip);

    // Perforated bottom grate disc
    const grateMat = new THREE.MeshStandardMaterial({
      map: grateTex.map,
      alphaMap: grateTex.alphaMap,
      transparent: true,
      alphaTest: 0.4,
      metalness: 0.72,
      roughness: 0.4,
      side: THREE.DoubleSide,
    });
    const grateDisc = new THREE.Mesh(new THREE.CircleGeometry(cylR - 0.01, 40), grateMat);
    grateDisc.rotation.x = -Math.PI / 2;
    grateDisc.position.y = cylBaseY + 0.03;
    this._registerClickable(grateDisc, 'inner');
    this.innerGroup.add(grateDisc);

    // Glowing biomass ember bed inside the perforated chamber
    const emberGeo = new THREE.CylinderGeometry(cylR - 0.08, cylR - 0.1, 0.34, 24);
    this.emberMat = new THREE.MeshStandardMaterial({
      color: 0x2a140c,
      emissive: 0xff4d0a,
      emissiveIntensity: 1.4,
      roughness: 0.9,
    });
    this.emberMesh = new THREE.Mesh(emberGeo, this.emberMat);
    this.emberMesh.position.y = cylBaseY + 0.22;
    this._registerClickable(this.emberMesh, 'inner');
    this.innerGroup.add(this.emberMesh);

    // =========================================================================
    // PART 3: TOP LID + BOLTED SUPPORT RING (ฝาบน + วงรองถัง)
    // =========================================================================
    this.lidGroup = new THREE.Group();
    this.stoveRoot.add(this.lidGroup);

    // Extruded rectangular plate with circular center cutout
    const plateShape = new THREE.Shape();
    const hw = W / 2 + 0.04;
    const hd = D / 2 + 0.04;
    const cr = 0.16;
    plateShape.moveTo(-hw + cr, -hd);
    plateShape.lineTo(hw - cr, -hd);
    plateShape.quadraticCurveTo(hw, -hd, hw, -hd + cr);
    plateShape.lineTo(hw, hd - cr);
    plateShape.quadraticCurveTo(hw, hd, hw - cr, hd);
    plateShape.lineTo(-hw + cr, hd);
    plateShape.quadraticCurveTo(-hw, hd, -hw, hd - cr);
    plateShape.lineTo(-hw, -hd + cr);
    plateShape.quadraticCurveTo(-hw, -hd, -hw + cr, -hd);

    const centerHole = new THREE.Path();
    centerHole.absarc(0, 0, cylR + 0.02, 0, Math.PI * 2, true);
    plateShape.holes.push(centerHole);

    const lidGeo = new THREE.ExtrudeGeometry(plateShape, {
      depth: 0.06,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
    lidGeo.rotateX(Math.PI / 2);

    const lidMat = new THREE.MeshStandardMaterial({
      map: lidTex,
      metalness: 0.78,
      roughness: 0.42,
    });
    const lidPlate = new THREE.Mesh(lidGeo, lidMat);
    lidPlate.position.y = H + 0.05;
    lidPlate.castShadow = true;
    lidPlate.receiveShadow = true;
    this._registerClickable(lidPlate, 'lid');
    this.lidGroup.add(lidPlate);

    // Raised inner collar ring (วงรองถัง)
    const collarGeo = new THREE.CylinderGeometry(cylR + 0.04, cylR + 0.04, 0.14, 48, 1, true);
    const collarMat = new THREE.MeshStandardMaterial({
      color: 0x262a30,
      metalness: 0.85,
      roughness: 0.35,
      side: THREE.DoubleSide,
    });
    const collar = new THREE.Mesh(collarGeo, collarMat);
    collar.position.y = H + 0.09;
    this._registerClickable(collar, 'lid');
    this.lidGroup.add(collar);

    // Flange rim & 8 hex bolts around the ring (matching the real photo)
    const flangeGeo = new THREE.RingGeometry(cylR + 0.02, cylR + 0.16, 48);
    const flange = new THREE.Mesh(flangeGeo, collarMat);
    flange.rotation.x = -Math.PI / 2;
    flange.position.y = H + 0.07;
    this._registerClickable(flange, 'lid');
    this.lidGroup.add(flange);

    const boltGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.045, 6);
    const boltMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.9, roughness: 0.25 });
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const bolt = new THREE.Mesh(boltGeo, boltMat);
      bolt.position.set(
        Math.cos(ang) * (cylR + 0.1),
        H + 0.085,
        Math.sin(ang) * (cylR + 0.1)
      );
      this._registerClickable(bolt, 'lid');
      this.lidGroup.add(bolt);
    }

    // Store base positions for smooth exploded animation
    this.basePositions = {
      outerY: 0,
      innerY: 0,
      lidY: 0,
    };
  }

  _buildGuideLines() {
    // Vertical dashed CAD alignment axes shown when exploded
    this.guideGroup = new THREE.Group();
    const pts = [new THREE.Vector3(0, 0.2, 0), new THREE.Vector3(0, 8.2, 0)];
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineDashedMaterial({
      color: 0xf97316,
      dashSize: 0.14,
      gapSize: 0.1,
      transparent: true,
      opacity: 0,
    });
    const centerLine = new THREE.Line(geo, mat);
    centerLine.computeLineDistances();
    this.guideLineMat = mat;
    this.guideGroup.add(centerLine);
    this.stoveRoot.add(this.guideGroup);
  }

  _buildFlameSystem() {
    this.flameGroup = new THREE.Group();
    this.stoveRoot.add(this.flameGroup);

    const count = 85;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    this.flameParticles = [];

    for (let i = 0; i < count; i++) {
      const p = {
        angle: Math.random() * Math.PI * 2,
        radius: Math.random() * 0.62,
        y: Math.random() * 1.5,
        speed: 1.1 + Math.random() * 1.4,
        wobble: Math.random() * Math.PI * 2,
      };
      this.flameParticles.push(p);
      positions[i * 3] = Math.cos(p.angle) * p.radius;
      positions[i * 3 + 1] = 3.35 + p.y;
      positions[i * 3 + 2] = Math.sin(p.angle) * p.radius;
      colors[i * 3] = 1;
      colors[i * 3 + 1] = 0.5;
      colors[i * 3 + 2] = 0.1;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.85,
      map: createSoftParticleTexture(),
      vertexColors: true,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.88,
    });

    this.flamePoints = new THREE.Points(geo, mat);
    this.flameGroup.add(this.flamePoints);
  }

  _buildAirflowSystem() {
    this.airflowGroup = new THREE.Group();
    this.stoveRoot.add(this.airflowGroup);

    const count = 72;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    this.airParticles = [];

    for (let i = 0; i < count; i++) {
      this.airParticles.push({
        t: Math.random(), // 0 -> 1 path progress
        lane: (Math.random() - 0.5) * 1.35,
        angle: Math.random() * Math.PI * 2,
        speed: 0.24 + Math.random() * 0.14,
      });
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.28,
      map: createSoftParticleTexture(),
      vertexColors: true,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.95,
    });

    this.airflowPoints = new THREE.Points(geo, mat);
    this.airflowGroup.add(this.airflowPoints);
    this.airflowGroup.visible = this.state.airflow;
  }

  _bindEvents() {
    this._onResize = () => {
      if (this.disposed || !this.container) return;
      const w = this.container.clientWidth;
      const h = this.container.clientHeight;
      if (!w || !h) return;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    };
    window.addEventListener('resize', this._onResize);

    if (this.options.interactive) {
      let downPos = { x: 0, y: 0 };
      this._onPointerDown = (e) => {
        downPos = { x: e.clientX, y: e.clientY };
      };
      this._onPointerUp = (e) => {
        const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
        if (dist > 6) return; // drag orbit, not click
        const rect = this.renderer.domElement.getBoundingClientRect();
        this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        this.raycaster.setFromCamera(this.pointer, this.camera);
        const hits = this.raycaster.intersectObjects(this.clickableMeshes, false);
        if (hits.length > 0) {
          const partId = hits[0].object.userData.partId;
          this.selectPart(partId);
        }
      };
      this.renderer.domElement.addEventListener('pointerdown', this._onPointerDown);
      this.renderer.domElement.addEventListener('pointerup', this._onPointerUp);
    }
  }

  setExplode(value) {
    this.state.targetExplode = Math.max(0, Math.min(1, value));
  }

  setCutaway(enabled) {
    this.state.cutaway = Boolean(enabled);
    this.frontWallGroup.visible = !this.state.cutaway;
    this.cutawayOutline.visible = this.state.cutaway;
    this.innerCylFull.visible = !this.state.cutaway;
    this.innerCylCut.visible = this.state.cutaway;
  }

  setFire(enabled) {
    this.state.fire = Boolean(enabled);
    this.flameGroup.visible = this.state.fire;
    this.fireLight.visible = this.state.fire;
    this.emberMat.emissiveIntensity = this.state.fire ? 1.4 : 0.08;
  }

  setAirflow(enabled) {
    this.state.airflow = Boolean(enabled);
    this.airflowGroup.visible = this.state.airflow;
  }

  setAutoRotate(enabled) {
    this.controls.autoRotate = Boolean(enabled);
  }

  setAssemblyStep(step) {
    if (step === 1) {
      this.setExplode(0.82);
      this.setCutaway(false);
      this.setFire(false);
    } else if (step === 2) {
      this.setExplode(0.32);
      this.setCutaway(true);
      this.setFire(false);
    } else {
      this.setExplode(0);
      this.setCutaway(false);
      this.setFire(true);
    }
  }

  resetCamera() {
    this.camera.position.set(5.6, 4.2, 6.4);
    this.controls.target.set(0, 1.85, 0);
    this.controls.update();
  }

  selectPart(partId) {
    this.state.selectedPart = partId;
    if (typeof this.options.onSelectPart === 'function') {
      this.options.onSelectPart(partId);
    }
  }

  _animate() {
    if (this.disposed) return;
    requestAnimationFrame(() => this._animate());

    const dt = Math.min(this.clock.getDelta(), 0.05);
    const t = this.clock.elapsedTime;

    // Smoothly interpolate explode factor
    this.state.explode += (this.state.targetExplode - this.state.explode) * Math.min(1, dt * 7);
    const ex = this.state.explode;

    // Apply vertical separation along engineering axis
    this.outerGroup.position.y = -ex * 0.4;
    this.innerGroup.position.y = ex * 1.75;
    this.lidGroup.position.y = ex * 3.05;
    this.guideLineMat.opacity = ex * 0.55;

    // Adjust orbit target slightly as stove explodes upward
    const desiredTargetY = 1.85 + ex * 1.05;
    this.controls.target.y += (desiredTargetY - this.controls.target.y) * Math.min(1, dt * 5);

    // Animate flames
    if (this.state.fire) {
      const posAttr = this.flamePoints.geometry.attributes.position;
      const colAttr = this.flamePoints.geometry.attributes.color;
      const baseFireY = 3.25 + this.innerGroup.position.y * 0.45;

      for (let i = 0; i < this.flameParticles.length; i++) {
        const p = this.flameParticles[i];
        p.y += p.speed * dt;
        if (p.y > 1.75) {
          p.y = 0;
          p.angle = Math.random() * Math.PI * 2;
          p.radius = Math.random() * 0.65;
        }
        const life = p.y / 1.75;
        const shrink = 1 - life * 0.72;
        const wobbleX = Math.sin(t * 5 + p.wobble) * 0.08 * life;
        const wobbleZ = Math.cos(t * 4.5 + p.wobble) * 0.08 * life;

        posAttr.setXYZ(
          i,
          Math.cos(p.angle) * p.radius * shrink + wobbleX,
          baseFireY + p.y,
          Math.sin(p.angle) * p.radius * shrink + wobbleZ
        );

        // Hot yellow-white core -> ember orange -> deep red tip
        colAttr.setXYZ(i, 1.0, Math.max(0.18, 0.88 - life * 0.7), Math.max(0.02, 0.35 - life * 0.35));
      }
      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;

      this.fireLight.intensity = 3.4 + Math.sin(t * 14) * 0.55 + Math.cos(t * 23) * 0.35;
      this.fireLight.position.y = baseFireY + 0.7;
    }

    // Animate secondary-air gasification flow streamlines
    if (this.state.airflow) {
      const posAttr = this.airflowPoints.geometry.attributes.position;
      const colAttr = this.airflowPoints.geometry.attributes.color;

      for (let i = 0; i < this.airParticles.length; i++) {
        const p = this.airParticles[i];
        p.t = (p.t + p.speed * dt) % 1;
        const s = p.t;
        let x, y, z;

        if (s < 0.28) {
          // Cool primary air enters bottom front intake slot
          const k = s / 0.28;
          x = p.lane * (1 - k * 0.3);
          y = 0.52 + Math.sin(k * Math.PI) * 0.08;
          z = 1.95 - k * 1.45;
          colAttr.setXYZ(i, 0.22, 0.74, 0.97); // cool cyan
        } else if (s < 0.65) {
          // Air rises up between tin outer wall and perforated inner chamber
          const k = (s - 0.28) / 0.37;
          const r = 1.06 - k * 0.14;
          const ang = p.angle + k * 0.8;
          x = Math.cos(ang) * r;
          y = 0.65 + k * 2.35;
          z = Math.sin(ang) * r;
          // Heating up: cyan -> warm amber
          colAttr.setXYZ(i, 0.22 + k * 0.76, 0.74 - k * 0.15, 0.97 - k * 0.75);
        } else {
          // Secondary preheated air jets inward through side holes & rises as clean combustion gas
          const k = (s - 0.65) / 0.35;
          const r = (1 - k * 0.72) * 0.82;
          const ang = p.angle + 0.8 + k * 1.4;
          x = Math.cos(ang) * r;
          y = 3.0 + k * 1.55;
          z = Math.sin(ang) * r;
          colAttr.setXYZ(i, 1.0, 0.48 - k * 0.18, 0.12); // hot ember orange
        }

        posAttr.setXYZ(i, x, y + this.outerGroup.position.y * 0.3, z);
      }
      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    window.removeEventListener('resize', this._onResize);
    if (this._onPointerDown) {
      this.renderer.domElement.removeEventListener('pointerdown', this._onPointerDown);
      this.renderer.domElement.removeEventListener('pointerup', this._onPointerUp);
    }
    this.controls.dispose();
    this.renderer.dispose();
  }
}
