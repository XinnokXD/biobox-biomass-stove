import { CanvasView } from './canvas-view.js';
import { translate } from './i18n.js';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Procedural weathered tin texture (brushed metallic industrial finish)
 */
function createTinTexture(weathered = true) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#c6ccd2');
  grad.addColorStop(0.35, '#dce1e6');
  grad.addColorStop(0.65, '#a0a8b0');
  grad.addColorStop(1, '#bcc2c8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 750; i++) {
    const y = Math.random() * 512;
    const alpha = Math.random() * 0.07;
    ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(15,20,26,${alpha})`;
    ctx.fillRect(0, y, 512, 1 + Math.random() * 1.8);
  }

  if (weathered) {
    for (let i = 0; i < 38; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const r = 10 + Math.random() * 34;
      const rad = ctx.createRadialGradient(x, y, 1, x, y, r);
      rad.addColorStop(0, 'rgba(90, 62, 40, 0.12)');
      rad.addColorStop(1, 'rgba(90, 62, 40, 0)');
      ctx.fillStyle = rad;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    ctx.strokeStyle = 'rgba(30, 36, 42, 0.22)';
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

  const grad = cCtx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, '#969ea6');
  grad.addColorStop(0.25, '#c2c8cf');
  grad.addColorStop(0.5, '#848c95');
  grad.addColorStop(0.75, '#b8bfc7');
  grad.addColorStop(1, '#969ea6');
  cCtx.fillStyle = grad;
  cCtx.fillRect(0, 0, w, h);

  const heatGrad = cCtx.createLinearGradient(0, 0, 0, h);
  heatGrad.addColorStop(0, 'rgba(72, 48, 36, 0.35)');
  heatGrad.addColorStop(0.25, 'rgba(0,0,0,0)');
  heatGrad.addColorStop(0.8, 'rgba(0,0,0,0)');
  heatGrad.addColorStop(1, 'rgba(40, 34, 30, 0.38)');
  cCtx.fillStyle = heatGrad;
  cCtx.fillRect(0, 0, w, h);

  aCtx.fillStyle = '#ffffff';
  aCtx.fillRect(0, 0, w, h);

  const cols = 16;
  const rows = 7;
  const marginY = 48;
  const stepX = w / cols;
  const stepY = (h - marginY*2) / (rows-1);
  const holeR = 13;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = (c + 0.5) * stepX;
      const cy = marginY + r * stepY;

      cCtx.beginPath();
      cCtx.arc(cx, cy, holeR + 3, 0, Math.PI * 2);
      cCtx.fillStyle = '#24282d';
      cCtx.fill();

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

  cCtx.fillStyle = '#828a94';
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
  rad.addColorStop(0, '#1c1f24');
  rad.addColorStop(0.55, '#343a42');
  rad.addColorStop(0.85, '#58606a');
  rad.addColorStop(1, '#3e444d');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Thermal Vision vertical gradient texture (illustrative only)
 */
function createThermalTexture(hotCore = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 512, 0, 0);

  if (hotCore) {
    grad.addColorStop(0, '#ea580c');
    grad.addColorStop(0.45, '#facc15');
    grad.addColorStop(0.85, '#fef08a');
    grad.addColorStop(1, '#ffffff');
  } else {
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(0.22, '#0284c7');
    grad.addColorStop(0.5, '#10b981');
    grad.addColorStop(0.75, '#f59e0b');
    grad.addColorStop(1, '#ef4444');
  }

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 512);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Soft radial sprite texture for flame, sparks, and airflow particles
 */
function createSoftParticleTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.32, 'rgba(255,220,140,0.88)');
  grad.addColorStop(0.68, 'rgba(255,105,25,0.38)');
  grad.addColorStop(1, 'rgba(255,50,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

/**
 * Interactive 3D Biomass Stove Hardware-Launch Engine
 * Features: HDRI Metallic Reflections, Thermal Vision, Blueprint X-Ray,
 * Floating 3D Callout Pins, Turbo Flame + Sparks, and Camera Flight Choreographer
 */
export class BiomassStoveViewer {
  constructor(container, options = {}) {
    this.container = container;
    this.options = {
      interactive: true,
      enableOrbit: true,
      autoRotate: false,
      initialExplode: 0,
      initialCutaway: false,
      initialFire: true,
      initialFlameLevel: 1, // 0=off, 1=normal, 2=turbo
      initialAirflow: false,
      initialMode: 'standard', // 'standard' | 'thermal' | 'blueprint'
      enablePins: false,
      onSelectPart: null,
      ...options,
    };

    this.state = {
      explode: this.options.initialExplode,
      targetExplode: this.options.initialExplode,
      cutaway: this.options.initialCutaway,
      fire: this.options.initialFire,
      flameLevel: this.options.initialFire ? this.options.initialFlameLevel : 0,
      airflow: this.options.initialAirflow,
      mode: this.options.initialMode,
      pinsVisible: this.options.enablePins,
      selectedPart: null,
    };

    this.clock = new THREE.Clock();
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.clickableMeshes = [];
    this.materialRecords = []; // { mesh, stdMat, thermalMat, blueprintMat }
    this.cameraFlight = null;
    this.disposed = false;

    this._initScene();
    this.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    this._buildStove();
    this._buildGuideLines();
    this._buildFlameSystem();
    this._buildSparkSystem();
    this._buildAirflowSystem();
    this._buildTops();
    if (this.options.enablePins) {
      this._initCalloutPins();
    }
    this._bindEvents();
    this.setCutaway(this.state.cutaway);
    this.setRenderMode(this.state.mode);
    this.setFlameLevel(this.state.flameLevel);
    this._animate();
  }

  _initScene() {
    const width = this.container.clientWidth || 600;
    const height = this.container.clientHeight || 500;

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    this.camera.position.set(4.2, 5.7, 8.1);

    // Keep pointer controls and the presentation usable without a GPU.
    const canvas = document.createElement('canvas');
    try {
      const context = canvas.getContext('webgl2', { antialias:true, alpha:true });
      if (!context) throw new Error('WebGL2 unavailable');
      this.renderer = new THREE.WebGLRenderer({canvas, context, antialias:true, alpha:true});
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.22;
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      const pmrem = new THREE.PMREMGenerator(this.renderer);
      const room = new RoomEnvironment();
      this.envTex = pmrem.fromScene(room, 0.04).texture;
      this.scene.environment = this.envTex;
      pmrem.dispose();
      room.dispose();
      canvas.addEventListener('webglcontextlost', () => {
        if (this.disposed || this.renderer.domElement !== canvas) return;
        this.controls.disconnect();
        this.renderer.dispose();
        this.renderer = new CanvasView(this);
        canvas.replaceWith(this.renderer.domElement);
        this.controls.domElement = this.renderer.domElement;
        this.controls.connect();
        this._onResize();
        this._bindPicking();
      }, {once:true});
    } catch {
      this.renderer?.dispose();
      this.renderer = new CanvasView(this);
    }
    this.renderer.setSize(width,height);
    this.container.appendChild(this.renderer.domElement);

    // OrbitControls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(0, 2.18, 0);
    this.controls.minDistance = 3.2;
    this.controls.maxDistance = 21;
    this.controls.maxPolarAngle = Math.PI * 0.49;
    this.controls.autoRotate = this.options.autoRotate;
    this.controls.autoRotateSpeed = 1.1;
    this.controls.enablePan = false;
    this.controls.enabled = this.options.enableOrbit;

    // Cancel camera flight if user manually orbits
    this.controls.addEventListener('start', () => {
      this.cameraFlight = null;
    });

    // Key and rim lights keep the thin metal edges legible.
    const ambient = new THREE.AmbientLight(0xdbe4f0, 0.45);
    this.scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff4e4, 2.3);
    keyLight.position.set(6, 9, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.1);
    rimLight.position.set(-6, 5, -5);
    this.scene.add(rimLight);

    const warmRim = new THREE.DirectionalLight(0xf97316, 0.85);
    warmRim.position.set(5, 2.5, -5);
    this.scene.add(warmRim);

    this.fireLight = new THREE.PointLight(0xff6b1a, 4.2, 10, 1.4);
    this.fireLight.position.set(0, 3.85, 0);
    this.scene.add(this.fireLight);

    // Subtle studio floor shadow catcher + double technical turntable ring
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(4.8, 48),
      new THREE.ShadowMaterial({ opacity: 0.42 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.02;
    floor.receiveShadow = true;
    this.scene.add(floor);

    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.09,
      side: THREE.DoubleSide,
    });
    const ring1 = new THREE.Mesh(new THREE.RingGeometry(2.2, 2.24, 72), ringMat);
    ring1.rotation.x = -Math.PI / 2;
    ring1.position.y = -0.01;
    this.scene.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.RingGeometry(2.65, 2.67, 72),
      new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.16, side: THREE.DoubleSide })
    );
    ring2.rotation.x = -Math.PI / 2;
    ring2.position.y = -0.01;
    this.scene.add(ring2);
  }

  _registerPartMesh(mesh, partId, thermalMat, blueprintMat) {
    mesh.userData.partId = partId;
    this.clickableMeshes.push(mesh);
    this.materialRecords.push({
      mesh,
      stdMat: mesh.material,
      thermalMat,
      blueprintMat,
    });
  }

  _buildStove() {
    this.stoveRoot = new THREE.Group();
    this.scene.add(this.stoveRoot);

    const tinTex = createTinTexture(true);
    const lidTex = createHeatLidTexture();
    const perfTex = createPerforatedTextures();
    const grateTex = createGrateTextures();
    const thermalOuterTex = createThermalTexture(false);
    const thermalHotTex = createThermalTexture(true);

    // Standard metallic materials
    const tinMat = new THREE.MeshStandardMaterial({
      map: tinTex,
      color: 0xfff2df,
      metalness: 0.56,
      roughness: 0.5,
      side: THREE.DoubleSide,
    });

    const perfMat = new THREE.MeshStandardMaterial({
      map: perfTex.map,
      alphaMap: perfTex.alphaMap,
      transparent: true,
      alphaTest: 0.4,
      metalness: 0.85,
      roughness: 0.26,
      side: THREE.DoubleSide,
    });

    const grateMat = new THREE.MeshStandardMaterial({
      map: grateTex.map,
      alphaMap: grateTex.alphaMap,
      transparent: true,
      alphaTest: 0.4,
      metalness: 0.78,
      roughness: 0.36,
      side: THREE.DoubleSide,
    });

    const lidMat = new THREE.MeshStandardMaterial({
      map: lidTex,
      metalness: 0.84,
      roughness: 0.34,
    });

    const collarMat = new THREE.MeshStandardMaterial({
      color: 0x262a30,
      metalness: 0.88,
      roughness: 0.28,
      side: THREE.DoubleSide,
    });

    const boltMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.94, roughness: 0.2 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x9aa2ab, metalness: 0.88, roughness: 0.24 });

    // Thermal Vision materials
    const thermalOuterMat = new THREE.MeshBasicMaterial({ map: thermalOuterTex, side: THREE.DoubleSide });
    const thermalHotMat = new THREE.MeshBasicMaterial({ map: thermalHotTex, side: THREE.DoubleSide });
    const thermalPerfMat = new THREE.MeshBasicMaterial({
      map: thermalHotTex,
      alphaMap: perfTex.alphaMap,
      transparent: true,
      alphaTest: 0.4,
      side: THREE.DoubleSide,
    });
    const thermalGrateMat = new THREE.MeshBasicMaterial({
      map: thermalHotTex,
      alphaMap: grateTex.alphaMap,
      transparent: true,
      alphaTest: 0.4,
      side: THREE.DoubleSide,
    });
    const thermalCoolMat = new THREE.MeshBasicMaterial({ color: 0x0369a1, side: THREE.DoubleSide });

    // Blueprint CAD X-Ray materials
    const bpOuterMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: 0.45,
    });
    const bpInnerMat = new THREE.MeshBasicMaterial({
      color: 0xf97316,
      wireframe: true,
      transparent: true,
      opacity: 0.65,
    });
    const bpLidMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      wireframe: true,
      transparent: true,
      opacity: 0.72,
    });

    const cutEdgeMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });

    // =========================================================================
    // PART 1: OUTER RECTANGULAR TIN CAN BODY (~24 x 24 x 33 cm)
    // =========================================================================
    this.outerGroup = new THREE.Group();
    this.stoveRoot.add(this.outerGroup);

    const W = 2.4;
    const H = 3.3;
    const D = 2.4;
    const T = 0.05;

    const baseMesh = new THREE.Mesh(new THREE.BoxGeometry(W, T, D), tinMat);
    baseMesh.position.y = T / 2;
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    this._registerPartMesh(baseMesh, 'outer', thermalCoolMat, bpOuterMat);
    this.outerGroup.add(baseMesh);

    const ashBed = new THREE.Mesh(
      new THREE.BoxGeometry(W - 0.14, 0.16, D - 0.14),
      new THREE.MeshStandardMaterial({ color: 0x17191c, roughness: 0.95, metalness: 0.05 })
    );
    ashBed.position.y = 0.11;
    this._registerPartMesh(ashBed, 'intake', thermalCoolMat, bpOuterMat);
    this.outerGroup.add(ashBed);

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(W, H, T), tinMat);
    backWall.position.set(0, H / 2, -D / 2 + T / 2);
    backWall.castShadow = true;
    this._registerPartMesh(backWall, 'outer', thermalOuterMat, bpOuterMat);
    this.outerGroup.add(backWall);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(T, H, D), tinMat);
    leftWall.position.set(-W / 2 + T / 2, H / 2, 0);
    leftWall.castShadow = true;
    this._registerPartMesh(leftWall, 'outer', thermalOuterMat, bpOuterMat);
    this.outerGroup.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(T, H, D), tinMat);
    rightWall.position.set(W / 2 - T / 2, H / 2, 0);
    rightWall.castShadow = true;
    this._registerPartMesh(rightWall, 'outer', thermalOuterMat, bpOuterMat);
    this.outerGroup.add(rightWall);

    this.frontWallGroup = new THREE.Group();
    this.outerGroup.add(this.frontWallGroup);

    const intakeH = 0.9;
    const intakeBottom = 0.14;
    const intakeTop = intakeBottom + intakeH;
    const sideStripW = (W - 1.9) / 2;

    const frontUpperH = H - intakeTop;
    const frontUpper = new THREE.Mesh(new THREE.BoxGeometry(W, frontUpperH, T), tinMat);
    frontUpper.position.set(0, intakeTop + frontUpperH / 2, D / 2 - T / 2);
    frontUpper.castShadow = true;
    this._registerPartMesh(frontUpper, 'outer', thermalOuterMat, bpOuterMat);
    this.frontWallGroup.add(frontUpper);

    const frontLower = new THREE.Mesh(new THREE.BoxGeometry(W, intakeBottom, T), tinMat);
    frontLower.position.set(0, intakeBottom / 2, D / 2 - T / 2);
    this._registerPartMesh(frontLower, 'intake', thermalCoolMat, bpOuterMat);
    this.frontWallGroup.add(frontLower);

    const pillarL = new THREE.Mesh(new THREE.BoxGeometry(sideStripW, intakeH, T), tinMat);
    pillarL.position.set(-W / 2 + sideStripW / 2, intakeBottom + intakeH / 2, D / 2 - T / 2);
    this._registerPartMesh(pillarL, 'intake', thermalCoolMat, bpOuterMat);
    this.frontWallGroup.add(pillarL);

    const pillarR = new THREE.Mesh(new THREE.BoxGeometry(sideStripW, intakeH, T), tinMat);
    pillarR.position.set(W / 2 - sideStripW / 2, intakeBottom + intakeH / 2, D / 2 - T / 2);
    this._registerPartMesh(pillarR, 'intake', thermalCoolMat, bpOuterMat);
    this.frontWallGroup.add(pillarR);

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

    const bottomRim = new THREE.Mesh(new THREE.BoxGeometry(W + 0.06, 0.06, D + 0.06), rimMat);
    bottomRim.position.y = 0.03;
    this._registerPartMesh(bottomRim, 'outer', thermalCoolMat, bpOuterMat);
    this.outerGroup.add(bottomRim);

    // =========================================================================
    // PART 2: INNER PERFORATED CYLINDER (Ø 19.6 cm, H 26 cm)
    // =========================================================================
    this.innerGroup = new THREE.Group();
    this.stoveRoot.add(this.innerGroup);

    const cylR = 0.98;
    const cylH = 2.6;
    const cylBaseY = 0.68;

    this.innerCylFull = new THREE.Mesh(
      new THREE.CylinderGeometry(cylR, cylR, cylH, 48, 1, true),
      perfMat
    );
    this.innerCylFull.position.y = cylBaseY + cylH / 2;
    this.innerCylFull.castShadow = true;
    this._registerPartMesh(this.innerCylFull, 'inner', thermalPerfMat, bpInnerMat);
    this.innerGroup.add(this.innerCylFull);

    this.innerCylCut = new THREE.Mesh(
      new THREE.CylinderGeometry(cylR, cylR, cylH, 36, 1, true, Math.PI * .30, Math.PI * 1.40),
      perfMat
    );
    this.innerCylCut.position.y = cylBaseY + cylH / 2;
    this.innerCylCut.visible = false;
    this._registerPartMesh(this.innerCylCut, 'inner', thermalPerfMat, bpInnerMat);
    this.innerGroup.add(this.innerCylCut);

    const lipGeo = new THREE.TorusGeometry(cylR, 0.035, 14, 48);
    const lipMat = new THREE.MeshStandardMaterial({ color: 0xb8c0c8, metalness: 0.9, roughness: 0.22 });

    const topLip = new THREE.Mesh(new THREE.TorusGeometry(1.01, .051, 12, 64), lipMat);
    topLip.rotation.x = Math.PI / 2;
    topLip.position.y = cylBaseY + cylH;
    this._registerPartMesh(topLip, 'inner', thermalHotMat, bpInnerMat);
    this.innerGroup.add(topLip);

    const botLip = new THREE.Mesh(lipGeo, lipMat);
    botLip.rotation.x = Math.PI / 2;
    botLip.position.y = cylBaseY;
    this._registerPartMesh(botLip, 'inner', thermalHotMat, bpInnerMat);
    this.innerGroup.add(botLip);

    const grateDisc = new THREE.Mesh(new THREE.CircleGeometry(cylR - 0.01, 40), grateMat);
    grateDisc.rotation.x = -Math.PI / 2;
    grateDisc.position.y = cylBaseY + 0.03;
    this._registerPartMesh(grateDisc, 'inner', thermalGrateMat, bpInnerMat);
    this.innerGroup.add(grateDisc);

    // Fuel rests inside the raised round chamber, never in the intake.
    this.bed = new THREE.Group();
    this.innerGroup.add(this.bed);
    const layer = (low, high, material, thermal) => {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(.925,.925,high-low,32),material);
      mesh.position.y = (low + high)/2;
      this._registerPartMesh(mesh,'inner',thermal,bpInnerMat);
      this.bed.add(mesh);
    };
    const fuelMat = new THREE.MeshStandardMaterial({color:0x956437,roughness:.94});
    const charMat = new THREE.MeshStandardMaterial({color:0x302824,roughness:.99});
    this.emberMat = new THREE.MeshStandardMaterial({color:0x432417,emissive:0xff570d,roughness:.92});
    layer(.72,1.79,fuelMat,thermalCoolMat);
    layer(1.79,1.87,this.emberMat,thermalHotMat);
    layer(1.87,2.31,charMat,thermalGrateMat);
    const chipShape = new THREE.DodecahedronGeometry(.12);
    const fragment = new THREE.Object3D();
    for (const [rows,mat,y0,thermal] of [[6,fuelMat,.84,thermalCoolMat],[3,charMat,1.95,thermalGrateMat]]) {
      const pieces = new THREE.InstancedMesh(chipShape,mat,rows*23);
      for (let row=0; row<rows; row++) for(let i=0; i<23; i++) {
        const a = (i + .45*(row%2))*2*Math.PI/23;
        fragment.position.set(.875*Math.sin(a), y0+row*.165, .875*Math.cos(a));
        fragment.scale.set(1.25,.85,.71);
        fragment.rotation.set(.13*Math.sin(i),a,.36*Math.cos(i*row));
        fragment.updateMatrix();
        pieces.setMatrixAt(row*23+i,fragment.matrix);
      }
      this._registerPartMesh(pieces,'inner',thermal,bpInnerMat);
      this.bed.add(pieces);
    }

    // =========================================================================
    // PART 3: TOP LID + BOLTED SUPPORT RING
    // =========================================================================
    this.lidGroup = new THREE.Group();
    this.stoveRoot.add(this.lidGroup);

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

    const lidPlate = new THREE.Mesh(lidGeo, lidMat);
    lidPlate.position.y = H + 0.05;
    lidPlate.castShadow = true;
    this._registerPartMesh(lidPlate, 'lid', thermalHotMat, bpLidMat);
    this.lidGroup.add(lidPlate);

    const collar = new THREE.Mesh(
      new THREE.CylinderGeometry(cylR + 0.04, cylR + 0.04, 0.14, 48, 1, true),
      collarMat
    );
    collar.position.y = H + 0.09;
    this._registerPartMesh(collar, 'lid', thermalHotMat, bpLidMat);
    this.lidGroup.add(collar);

    const flange = new THREE.Mesh(new THREE.RingGeometry(cylR + 0.02, cylR + 0.16, 48), collarMat);
    flange.rotation.x = -Math.PI / 2;
    flange.position.y = H + 0.07;
    this._registerPartMesh(flange, 'lid', thermalHotMat, bpLidMat);
    this.lidGroup.add(flange);

    const boltGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.045, 6);
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const bolt = new THREE.Mesh(boltGeo, boltMat);
      bolt.position.set(Math.cos(ang) * (cylR + 0.1), H + 0.085, Math.sin(ang) * (cylR + 0.1));
      this._registerPartMesh(bolt, 'lid', thermalHotMat, bpLidMat);
      this.lidGroup.add(bolt);
    }
  }

  _buildTops() {
    const steel = new THREE.MeshStandardMaterial({color:0xe7ecf1,metalness:.84,roughness:.23});
    const dark = new THREE.MeshStandardMaterial({color:0x36393b,metalness:.62,roughness:.36});
    this.grill = new THREE.Group();
    this.stand = new THREE.Group();
    this.lidGroup.add(this.grill, this.stand);
    const add = (group, geometry, pos, rotation=[0,0,0], mat=steel) => {
      const mesh = new THREE.Mesh(geometry,mat);
      mesh.position.set(...pos);
      mesh.rotation.set(...rotation);
      mesh.castShadow = true;
      mesh.userData.partId = 'lid';
      this.clickableMeshes.push(mesh);
      group.add(mesh);
      return mesh;
    };
    const hoop = (group, radius, y, width, mat) => add(group,
      new THREE.TorusGeometry(radius,width,8,64),[0,y,0],[Math.PI/2,0,0],mat);
    hoop(this.grill,1.23,3.68,.037);
    for(let n=-8;n<=8;n++) {
      const x = n * .14;
      const length = 2*Math.sqrt(1.23*1.23-x*x);
      add(this.grill,new THREE.CylinderGeometry(.021,.021,length,8),[x,3.68,0],[Math.PI/2,0,0]);
    }
    for(const x of [-.81,.81]) for(const z of [-.81,.81]) {
      add(this.grill,new THREE.CylinderGeometry(.04,.04,.32,10),[x,3.52,z]);
    }
    hoop(this.stand,1.07,3.52,.055,dark);
    for(let i=0;i<3;i++) {
      const angle = Math.PI*2/3*i;
      add(this.stand,new THREE.BoxGeometry(.11,.29,.66),
        [.88*Math.sin(angle),3.59,.88*Math.cos(angle)],[0,angle,0]);
    }
    this.setTop('open');
  }

  setTop(top) {
    this.state.top = top;
    this.grill.visible = top === 'grill';
    this.stand.visible = top === 'boil';
    this.setFlameLevel(this.state.flameLevel);
  }

  _buildGuideLines() {
    this.guideGroup = new THREE.Group();
    const pts = [new THREE.Vector3(0, 0.2, 0), new THREE.Vector3(0, 7.6, 0)];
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

    const count = 110;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    this.flameParticles = [];

    for (let i = 0; i < count; i++) {
      this.flameParticles.push({
        angle: Math.random() * Math.PI * 2,
        radius: Math.random() * 0.65,
        y: Math.random() * 1.7,
        speed: 1.2 + Math.random() * 1.6,
        wobble: Math.random() * Math.PI * 2,
      });
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    this.flameMat = new THREE.PointsMaterial({
      size: 0.92,
      map: createSoftParticleTexture(),
      vertexColors: true,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.92,
    });

    this.flamePoints = new THREE.Points(geo, this.flameMat);
    this.flameGroup.add(this.flamePoints);
  }

  _buildSparkSystem() {
    this.sparkGroup = new THREE.Group();
    this.stoveRoot.add(this.sparkGroup);

    const count = 42;
    const positions = new Float32Array(count * 3);
    this.sparks = [];
    for (let i = 0; i < count; i++) {
      this.sparks.push({
        x: (Math.random() - 0.5) * 0.9,
        y: Math.random() * 2.8,
        z: (Math.random() - 0.5) * 0.9,
        vy: 1.6 + Math.random() * 2.2,
        drift: Math.random() * Math.PI * 2,
      });
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.14,
      color: 0xfef08a,
      map: createSoftParticleTexture(),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.9,
    });

    this.sparkPoints = new THREE.Points(geo, mat);
    this.sparkGroup.add(this.sparkPoints);
  }

  _buildAirflowSystem() {
    this.airflowGroup = new THREE.Group();
    this.stoveRoot.add(this.airflowGroup);

    const count = 84;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    this.airParticles = [];

    for (let i = 0; i < count; i++) {
      this.airParticles.push({
        t: Math.random(),
        lane: (Math.random() - 0.5) * 1.35,
        angle: Math.random() * Math.PI * 2,
        speed: 0.26 + Math.random() * 0.15,
      });
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: .18,
      depthTest: false,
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

  _initCalloutPins() {
    this.pinLayer = document.createElement('div');
    this.pinLayer.className = 'pin-layer';
    this.container.style.position = 'relative';
    this.container.appendChild(this.pinLayer);

    this.pinDefs = [
      { id: 'lid', label: '01 TOP RING', group: () => this.lidGroup, local: new THREE.Vector3(1.05, 3.45, 0.27) },
      { id: 'inner', label: '02 GASIFIER CORE', group: () => this.innerGroup, local: new THREE.Vector3(-0.98, 2.45, 0.35) },
      { id: 'outer', label: '03 OUTER SHELL', group: () => this.outerGroup, local: new THREE.Vector3(1.18, 1.75, 0.52) },
      { id: 'intake', label: '04 AIR INTAKE', group: () => this.outerGroup, local: new THREE.Vector3(-0.55, 0.55, 1.24) },
    ];

    this.pinElements = this.pinDefs.map((def) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pin-callout';
      btn.dataset.pinPart = def.id;
      btn.dataset.label = 'part_' + def.id + '_name';
      btn.setAttribute('aria-label', translate(btn.dataset.label));
      btn.innerHTML = `<span class="pin-dot"></span><span class="pin-label" data-i18n="${btn.dataset.label}">${translate(btn.dataset.label)}</span>`;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.selectPart(def.id);
      });
      this.pinLayer.appendChild(btn);
      return { def, el: btn };
    });
  }

  _updateCalloutPins() {
    if (!this.pinElements) return;
    if (!this.state.pinsVisible) {
      this.pinLayer.style.display = 'none';
      return;
    }
    this.pinLayer.style.display = 'block';

    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    const worldPos = new THREE.Vector3();

    this.pinElements.forEach(({ def, el }) => {
      const grp = def.group();
      worldPos.copy(def.local);
      grp.localToWorld(worldPos);
      worldPos.project(this.camera);

      const visible = worldPos.z < 1;
      const x = THREE.MathUtils.clamp((worldPos.x * 0.5 + 0.5) * w, 46, w-46);
      const y = (-worldPos.y * 0.5 + 0.5) * h;

      el.style.opacity = visible ? '1' : '0';
      el.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px)`;
      el.classList.toggle('active', this.state.selectedPart === def.id);
    });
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
    this.sizeObserver = new ResizeObserver(this._onResize);
    this.sizeObserver.observe(this.container);
    this._bindPicking();
  }

  _bindPicking() {

    if (this.options.interactive) {
      let downPos = { x: 0, y: 0 };
      this._onPointerDown = (e) => {
        downPos = { x: e.clientX, y: e.clientY };
      };
      this._onPointerUp = (e) => {
        const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
        if (dist > 6) return;
        const rect = this.renderer.domElement.getBoundingClientRect();
        this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        this.raycaster.setFromCamera(this.pointer, this.camera);
        const hits = this.raycaster.intersectObjects(this.clickableMeshes, false).filter(({object}) => {
          for (let node = object; node; node = node.parent) if (!node.visible) return false;
          return true;
        });
        if (hits.length > 0) {
          this.selectPart(hits[0].object.userData.partId);
        }
      };
      this.renderer.domElement.addEventListener('pointerdown', this._onPointerDown);
      this.renderer.domElement.addEventListener('pointerup', this._onPointerUp);
    }
  }

  setExplode(value) {
    this.state.targetExplode = Math.max(0, Math.min(1, value));
    const f = this.state.targetExplode;
    this.flyTo([4.2 + f*1.1,5.7 + f*1.9,8.1 + f*4.1],[0,2.18 + f*1.3,0]);
  }

  setCutaway(enabled) {
    this.state.cutaway = Boolean(enabled);
    this.frontWallGroup.visible = !this.state.cutaway;
    this.cutawayOutline.visible = this.state.cutaway;
    this.innerCylFull.visible = !this.state.cutaway;
    this.innerCylCut.visible = this.state.cutaway;
  }

  setFire(enabled) {
    this.setFlameLevel(enabled ? Math.max(1, this.state.flameLevel || 1) : 0);
  }

  setFlameLevel(level) {
    const lv = Math.max(0, Math.min(2, Number(level)));
    this.state.flameLevel = lv;
    this.state.fire = lv > 0;
    this.bed.visible = this.state.fire;
    this.flameGroup.visible = lv > 0;
    this.sparkGroup.visible = lv > 0;
    this.fireLight.visible = lv > 0;
    this.flameMat.size = this.state.top === 'open' ? (lv === 2 ? .93 : .74) : .36;
    this.emberMat.emissiveIntensity = lv === 2 ? 2.4 : lv === 1 ? 1.45 : 0.08;
  }

  setAirflow(enabled) {
    this.state.airflow = Boolean(enabled);
    this.airflowGroup.visible = this.state.airflow;
  }

  setAutoRotate(enabled) {
    this.controls.autoRotate = Boolean(enabled);
  }

  setPinsVisible(enabled) {
    this.state.pinsVisible = Boolean(enabled);
  }

  setRenderMode(mode) {
    this.state.mode = mode;
    this.materialRecords.forEach(({ mesh, stdMat, thermalMat, blueprintMat }) => {
      if (mode === 'thermal') {
        mesh.material = thermalMat;
      } else if (mode === 'blueprint') {
        mesh.material = blueprintMat;
      } else {
        mesh.material = stdMat;
      }
    });
  }

  flyTo(pos, target) {
    this.cameraFlight = {
      pos: new THREE.Vector3(...pos),
      target: new THREE.Vector3(...target),
    };
  }

  setAssemblyStep(step) {
    if (step === 1) {
      this.setExplode(0.85);
      this.setCutaway(false);
      this.setFlameLevel(0);
    } else if (step === 2) {
      this.setExplode(0.32);
      this.setCutaway(true);
      this.setFlameLevel(0);
    } else {
      this.setExplode(0);
      this.setCutaway(false);
      this.setFlameLevel(2);
    }
  }

  resetCamera() {
    this.flyTo([4.2, 5.7, 8.1], [0, 2.18, 0]);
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

    if (document.hidden || document.body.classList.contains('present-mode')) return;
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const t = this.reducedMotion.matches ? 0 : this.clock.elapsedTime;
    const particleDelta = this.reducedMotion.matches ? 0 : dt;
    if (this.reducedMotion.matches && this.cameraFlight) {
      this.camera.position.copy(this.cameraFlight.pos);
      this.controls.target.copy(this.cameraFlight.target);
      this.cameraFlight = null;
      this.state.explode = this.state.targetExplode;
    }

    // Smooth camera flight
    if (this.cameraFlight) {
      this.camera.position.lerp(this.cameraFlight.pos, Math.min(1, dt * 4.5));
      this.controls.target.lerp(this.cameraFlight.target, Math.min(1, dt * 4.5));
      if (this.camera.position.distanceTo(this.cameraFlight.pos) < 0.04) {
        this.cameraFlight = null;
      }
    }

    // Smoothly interpolate explode factor
    this.state.explode += (this.state.targetExplode - this.state.explode) * Math.min(1, dt * 7);
    const ex = this.state.explode;

    this.outerGroup.position.y = -ex * 0.4;
    this.innerGroup.position.y = ex * 2.95;
    this.lidGroup.position.y = ex * 3.95;
    this.guideLineMat.opacity = ex * 0.6;

    if (!this.cameraFlight) {
      const desiredTargetY = 2.18 + ex * 1.3;
      this.controls.target.y += (desiredTargetY - this.controls.target.y) * Math.min(1, dt * 5);
    }

    // Animate Flames & Sparks
    if (this.state.fire) {
      const turbo = this.state.flameLevel === 2;
      const maxH = this.state.top === 'open' ? (turbo ? 1.94 : 1.24) : (turbo ? .57 : .36);
      const speedMul = turbo ? 1.55 : 1.0;

      const posAttr = this.flamePoints.geometry.attributes.position;
      const colAttr = this.flamePoints.geometry.attributes.color;
      const baseFireY = 3.2 + this.innerGroup.position.y;

      for (let i = 0; i < this.flameParticles.length; i++) {
        const p = this.flameParticles[i];
        p.y += p.speed * speedMul * particleDelta;
        if (p.y > maxH) {
          p.y = 0;
          p.angle = Math.random() * Math.PI * 2;
          p.radius = Math.random() * (turbo ? 0.58 : 0.65);
        }
        const life = p.y / maxH;
        const shrink = 1 - life * 0.76;
        const wobbleX = Math.sin(t * 6 + p.wobble) * 0.08 * life;
        const wobbleZ = Math.cos(t * 5.2 + p.wobble) * 0.08 * life;

        posAttr.setXYZ(
          i,
          Math.cos(p.angle) * p.radius * shrink + wobbleX,
          baseFireY + p.y,
          Math.sin(p.angle) * p.radius * shrink + wobbleZ
        );

        if (turbo && life < 0.25) {
          colAttr.setXYZ(i, 1.0, 0.64, 0.22);
        } else {
          colAttr.setXYZ(i, 1.0, Math.max(0.18, 0.88 - life * 0.7), Math.max(0.02, 0.35 - life * 0.35));
        }
      }
      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;

      // Rising sparks
      const sPos = this.sparkPoints.geometry.attributes.position;
      for (let i = 0; i < this.sparks.length; i++) {
        const s = this.sparks[i];
        s.y += s.vy * speedMul * particleDelta;
        if (s.y > maxH + (this.state.top === 'open' ? 1.4 : 0)) {
          s.y = 0.2;
          s.x = (Math.random() - 0.5) * 0.75;
          s.z = (Math.random() - 0.5) * 0.75;
        }
        sPos.setXYZ(
          i,
          s.x + Math.sin(t * 4 + s.drift) * 0.16,
          baseFireY + s.y,
          s.z + Math.cos(t * 3.5 + s.drift) * 0.16
        );
      }
      sPos.needsUpdate = true;

      const baseGlow = turbo ? 5.6 : 3.6;
      this.fireLight.intensity = baseGlow + Math.sin(t * 15) * 0.65 + Math.cos(t * 25) * 0.4;
      this.fireLight.position.y = baseFireY + 0.8;
    }

    // Air can reach the bed via the grate and lower side holes. Above the front the central
    // stream represents wood gas, not primary air bypassing the fuel.
    this.airflowGroup.visible = this.state.airflow && ex < .03;
    if (this.airflowGroup.visible) {
      const {position, color} = this.airflowPoints.geometry.attributes;
      this.airParticles.forEach((p,i) => {
        p.t = (p.t + p.speed * particleDelta) % 1;
        const side = i % 3 !== 0;
        const lower = i % 3 === 1;
        const dir = p.lane < 0 ? -1 : 1;
        const x = side ? dir * 1.06 : p.lane;
        const z = side ? .11*Math.sin(p.angle) : .48*Math.sin(p.angle);
        // Sample openings in the upper two and lower three rows.
        const port = lower ? .924 + (i%5%3)*.352 : 3.036 - (i%2)*.352;
        const t = p.t;
        let px=x, py=.37, pz=z;
        if (lower && t>.26) {
          const progress = (t-.26)/.74;
          py = progress < .43 ? .37+(port-.37)*progress/.43 :
            progress < .61 ? port : port+(1.79-port)*(progress-.61)/.39;
          px=x*(1-.52*THREE.MathUtils.clamp((progress-.43)/.18,0,1));
        } else if (t < .18) {
          px=p.lane;
          pz=1.95-(1.95-z)*t/.18;
        } else if(t < .26) {
          px=p.lane + (x-p.lane)*(t-.18)/.08;
        } else if(t < .74) {
          py=.37 + ((side ? port : 3.02)-.37)*(t-.26)/.48;
        } else if(t < .84) {
          px=x*(1-.62*(t-.74)/.1);
          py=side ? port : 3.02;
        } else {
          px=x*.38;
          py=(side ? port : 3.02)+(t-.84)*(this.state.top==='open'?7:3);
        }
        const gas = this.state.fire && !lower && (side ? t>.82 : py>=1.79);
        const hot = this.state.fire && side && py>.7;
        p.tint=gas?'#ff7532':hot?'#ffd05c':'#62d8ff';
        if (gas) color.setXYZ(i,1,.23,.05);
        else if (hot) color.setXYZ(i,1,.65,.08);
        else color.setXYZ(i,.15,.73,1);
        position.setXYZ(i,px,py,pz);
      });
      position.needsUpdate = color.needsUpdate = true;
    }

    this.controls.update();
    this.scene.updateMatrixWorld();
    this.camera.updateMatrixWorld();
    this._updateCalloutPins();
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    this.sizeObserver.disconnect();
    window.removeEventListener('resize', this._onResize);
    if (this._onPointerDown) {
      this.renderer.domElement.removeEventListener('pointerdown', this._onPointerDown);
      this.renderer.domElement.removeEventListener('pointerup', this._onPointerUp);
    }
    if (this.envTex) this.envTex.dispose();
    this.controls.dispose();
    this.renderer.dispose();
  }
}
