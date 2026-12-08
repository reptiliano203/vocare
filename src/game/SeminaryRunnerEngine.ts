import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { seminaryAudio } from './audio';
import {
  applyDesidiaSkin,
  applyObjectSkin,
  applySeminaristaSkin,
  createDesidiaModel,
  createEnvironmentSegment,
  createLevelHorizonLandmark,
  createLevelVictoryEmblem,
  createMaterialLibrary,
  createMedalModel,
  createObjectSkinShowcaseGroup,
  createObstacleModel,
  createOrdinationStage,
  createPowerupModel,
  createSeminaristaModel,
  createTurboPadModel,
  laneIndexToX,
  type CharacterRig,
  type MaterialLibrary,
  type OrdinationStageRefs,
} from './models';
import {
  DEFAULT_DESIDIA_SKIN_ID,
  DEFAULT_OBJECT_SKIN_ID,
  DEFAULT_SEMINARISTA_SKIN_ID,
  DESIDIA_SKINS,
  OBJECT_SKINS,
  SEMINARISTA_SKINS,
} from './skins';
import {
  createProceduralTextures,
  createSkyGradientTexture,
  paintSkyGradientCanvas,
  type ProceduralTextureSet,
} from './textures';
import { LEVELS } from './levels';
import {
  CORRIDOR_SEGMENT_COUNT,
  CORRIDOR_SEGMENT_LENGTH,
  LANE_POSITIONS,
  type ActivePowerups,
  type CatequesisQuestion,
  type GamePhase,
  type HudSnapshot,
  type LevelConfig,
  type MenuSection,
  type ObstacleKind,
  type PowerupKind,
  type QuizState,
} from './types';

interface ObstacleEntity {
  id: number;
  kind: ObstacleKind;
  lane: number;
  x: number;
  z: number;
  halfW: number;
  halfD: number;
  yMin: number;
  yMax: number;
  extraSpeed: number;
  mesh: THREE.Group;
  hitProcessed: boolean;
  nearMissChecked: boolean;
}

interface CollectibleEntity {
  id: number;
  type: 'medal' | PowerupKind;
  lane: number;
  x: number;
  y: number;
  z: number;
  mesh: THREE.Group;
  collected: boolean;
  phaseOffset: number;
}

interface TurboPadEntity {
  id: number;
  x: number;
  z: number;
  mesh: THREE.Group;
  triggered: boolean;
}

interface Particle {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  size: number;
  color: THREE.Color;
}

interface SpeedStreak {
  x: number;
  y: number;
  z: number;
  length: number;
  speedMult: number;
}

interface AmbientParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vyScale: number;
  phase: number;
  scale: number;
}

const BEST_SCORE_KEY = 'fuga_seminario_best_score_v1';
const TOTAL_MEDALS_KEY = 'fuga_seminario_total_medals_v1';
const COMPLETED_LEVELS_KEY = 'fuga_seminario_completed_levels_v1';
const SEMINARISTA_SKIN_KEY = 'fuga_seminario_skin_sem_v1';
const DESIDIA_SKIN_KEY = 'fuga_seminario_skin_des_v1';
const OBJECT_SKIN_KEY = 'fuga_seminario_skin_obj_v1';
const MAX_PARTICLES = 96;
const MAX_STREAKS = 26;
const MAX_AMBIENT = 110;
const QUIZ_DURATION_SEC = 10;

// Reusable scratch math objects (zero GC in loop)
const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _dummyObj = new THREE.Object3D();
const _colorGold = new THREE.Color(0xf7c948);
const _colorDust = new THREE.Color(0xe6d6bc);
const _colorCrimson = new THREE.Color(0xd93848);
const _colorSky = new THREE.Color(0x7dd3fc);
const _colorAmbient = new THREE.Color(0xf7c948);

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class SeminaryRunnerEngine {
  private container: HTMLElement;
  private onHudUpdate: (snapshot: HudSnapshot) => void;

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private envRenderTarget: THREE.WebGLRenderTarget | null = null;
  private textures!: ProceduralTextureSet;
  private mats!: MaterialLibrary;
  private hemiLight!: THREE.HemisphereLight;
  private keyLight!: THREE.DirectionalLight;
  private rimLight!: THREE.DirectionalLight;
  private skyDome!: THREE.Mesh;
  private skyCanvas!: HTMLCanvasElement;
  private skyCtx!: CanvasRenderingContext2D;
  private skyTexture!: THREE.CanvasTexture;

  private isSoftwareGl = false;
  private disposed = false;
  private frameId = 0;
  private clock = new THREE.Clock();

  // World & actors
  private corridorSegments: THREE.Group[] = [];
  private horizonLandmark: THREE.Group | null = null;
  private flickerFlames: THREE.Object3D[] = [];
  private swayLamps: THREE.Object3D[] = [];
  private spinArmillaries: THREE.Object3D[] = [];
  private seminarista!: CharacterRig;
  private desidia!: CharacterRig;
  private shieldSphere!: THREE.Mesh;
  private objectShowcaseGroup!: THREE.Group;
  private victoryEmblemGroup: THREE.Group | null = null;
  private ordinationStage: OrdinationStageRefs | null = null;
  private ordinationAct = 0;
  private ordinationVestedChimePlayed = false;
  private victoryBurstAccum = 0;
  private victoryStageTime = 0;

  private obstacles: ObstacleEntity[] = [];
  private collectibles: CollectibleEntity[] = [];
  private turboPads: TurboPadEntity[] = [];
  private nextEntityId = 1;

  // Instanced VFX pools
  private particleMesh!: THREE.InstancedMesh;
  private particles: Particle[] = [];
  private streakMesh!: THREE.InstancedMesh;
  private streaks: SpeedStreak[] = [];
  private ambientMesh!: THREE.InstancedMesh;
  private ambientParticles: AmbientParticle[] = [];
  private trailSpawnAccum = 0;

  // Game & Level state
  private phase: GamePhase = 'menu';
  private menuSection: MenuSection = 'niveles';
  private currentLevel: LevelConfig = LEVELS[0];
  private completedLevels: number[] = [];
  private seminaristaSkinId: string = DEFAULT_SEMINARISTA_SKIN_ID;
  private desidiaSkinId: string = DEFAULT_DESIDIA_SKIN_ID;
  private objectSkinId: string = DEFAULT_OBJECT_SKIN_ID;
  private score = 0;
  private bestScore = 0;
  private distanceMeters = 0;
  private medals = 0;
  private totalMedals = 0;
  private medalCombo = 0;
  private speed = 16;
  private nextSpawnZ = -34;

  // Combo & Multiplier
  private multiplier = 1;
  private maxMultiplier = 1;
  private comboCharge = 0;
  private comboTimer = 0;

  // Player kinematics
  private currentLane = 1;
  private prevLane = 1;
  private playerX = 0;
  private playerY = 0;
  private velocityY = 0;
  private isGrounded = true;
  private slideTimer = 0;
  private jumpBufferTimer = 0;
  private fastFallQueued = false;
  private laneTilt = 0;
  private runCycle = 0;
  private squashY = 1;
  private flipAngle = 0;
  private stumbleTimer = 0;

  // Desidia Espiritual chase state
  private desidiaX = 0;
  private desidiaDist = 3.2;
  private desidiaAlertTimer = 4.0;
  private caughtReason = '';
  private cameraShake = 0;
  private cameraRoll = 0;

  // Catechesis quiz state
  private quizDeck: CatequesisQuestion[] = [];
  private nextQuizDistance = 170;
  private quiz: QuizState | null = null;
  private quizResolveTimer = 0;
  private quizCorrectCount = 0;
  private quizTotalCount = 0;

  // Powerups
  private activePowerups: ActivePowerups = { shield: 0, magnet: 0, boots: 0, turbo: 0 };

  // HUD throttle
  private hudEmitAccum = 0;
  private webglError: string | null = null;

  // Touch swipe tracking
  private swipeStartX = 0;
  private swipeStartY = 0;
  private swipeActive = false;
  private swipeConsumed = false;

  constructor(container: HTMLElement, onHudUpdate: (snapshot: HudSnapshot) => void) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;

    this.bestScore = Number(localStorage.getItem(BEST_SCORE_KEY) || '0') || 0;
    this.totalMedals = Number(localStorage.getItem(TOTAL_MEDALS_KEY) || '0') || 0;
    try {
      const saved = JSON.parse(localStorage.getItem(COMPLETED_LEVELS_KEY) || '[]');
      if (Array.isArray(saved)) {
        this.completedLevels = saved.filter((n): n is number => typeof n === 'number');
      }
    } catch {
      this.completedLevels = [];
    }

    const savedSemSkin = localStorage.getItem(SEMINARISTA_SKIN_KEY);
    if (savedSemSkin && SEMINARISTA_SKINS.some((s) => s.id === savedSemSkin)) {
      this.seminaristaSkinId = savedSemSkin;
    }
    const savedDesSkin = localStorage.getItem(DESIDIA_SKIN_KEY);
    if (savedDesSkin && DESIDIA_SKINS.some((s) => s.id === savedDesSkin)) {
      this.desidiaSkinId = savedDesSkin;
    }
    const savedObjSkin = localStorage.getItem(OBJECT_SKIN_KEY);
    if (savedObjSkin && OBJECT_SKINS.some((s) => s.id === savedObjSkin)) {
      this.objectSkinId = savedObjSkin;
    }

    this.initScene();
    this.bindEvents();
    this.emitHud();
    this.tick();
  }

  private initScene(): void {
    this.isSoftwareGl = detectSoftwareWebGL();

    try {
      this.renderer = new THREE.WebGLRenderer({
        antialias: !this.isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      this.webglError = 'No se pudo inicializar WebGL en este navegador.';
      this.emitHud();
      return;
    }

    const width = Math.max(1, this.container.clientWidth || window.innerWidth);
    const height = Math.max(1, this.container.clientHeight || window.innerHeight);

    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = this.renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    this.container.appendChild(canvas);

    this.scene = new THREE.Scene();
    const initialVisuals = this.currentLevel.visuals;
    this.scene.background = new THREE.Color(initialVisuals.skyHorizonHex);
    this.scene.fog = new THREE.FogExp2(initialVisuals.skyHorizonHex, this.currentLevel.fogDensity);

    this.camera = new THREE.PerspectiveCamera(58, width / height, 0.1, 140);
    this.camera.position.set(0, 4.1, 7.6);
    this.camera.lookAt(0, 1.5, -10);

    // Gradient sky dome (fog-immune atmospheric backdrop)
    const { canvas: skyCanvas, texture: skyTexture } = createSkyGradientTexture(
      initialVisuals.skyTopHex,
      initialVisuals.skyHorizonHex,
    );
    this.skyCanvas = skyCanvas;
    this.skyCtx = skyCanvas.getContext('2d')!;
    this.skyTexture = skyTexture;
    this.skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(118, 24, 16),
      new THREE.MeshBasicMaterial({
        map: this.skyTexture,
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
      }),
    );
    this.skyDome.position.set(0, 0, -20);
    this.scene.add(this.skyDome);

    // Studio IBL environment
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.envRenderTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRenderTarget.texture;
    pmremGenerator.dispose();

    // 3-point per-level liturgical lighting
    this.hemiLight = new THREE.HemisphereLight(
      initialVisuals.hemiSkyHex,
      initialVisuals.hemiGroundHex,
      initialVisuals.hemiIntensity,
    );
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(
      initialVisuals.keyColorHex,
      initialVisuals.keyIntensity,
    );
    this.keyLight.position.set(8, 16, 10);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 1;
    this.keyLight.shadow.camera.far = 45;
    this.keyLight.shadow.camera.left = -12;
    this.keyLight.shadow.camera.right = 12;
    this.keyLight.shadow.camera.top = 14;
    this.keyLight.shadow.camera.bottom = -14;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(
      initialVisuals.rimColorHex,
      initialVisuals.rimIntensity,
    );
    this.rimLight.position.set(-7, 8, -14);
    this.scene.add(this.rimLight);

    // Procedural textures & materials
    this.textures = createProceduralTextures(this.renderer);
    this.mats = createMaterialLibrary(this.textures);
    this.applyActiveSkins();

    // Corridor / Environment segments for initial level
    this.rebuildEnvironment(this.currentLevel);

    // Characters
    this.seminarista = createSeminaristaModel(this.mats);
    this.seminarista.group.position.set(0, 0, 0);
    this.scene.add(this.seminarista.group);
    this.applyActiveSkins();

    this.shieldSphere = new THREE.Mesh(
      new THREE.SphereGeometry(1.18, 18, 14),
      new THREE.MeshBasicMaterial({
        color: 0xf7c956,
        wireframe: true,
        transparent: true,
        opacity: 0.35,
      }),
    );
    this.shieldSphere.position.set(0, 1.05, 0);
    this.shieldSphere.visible = false;
    this.seminarista.group.add(this.shieldSphere);

    this.desidia = createDesidiaModel(this.mats);
    this.desidia.group.position.set(0, 0, 3.2);
    this.scene.add(this.desidia.group);

    this.objectShowcaseGroup = createObjectSkinShowcaseGroup(this.mats);
    this.objectShowcaseGroup.position.set(0, 0, 0.95);
    this.objectShowcaseGroup.visible = false;
    this.scene.add(this.objectShowcaseGroup);

    // Init Instanced VFX Particles
    const pGeo = new THREE.OctahedronGeometry(0.11, 0);
    const pMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.particleMesh = new THREE.InstancedMesh(pGeo, pMat, MAX_PARTICLES);
    this.particleMesh.frustumCulled = false;
    this.particleMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < MAX_PARTICLES; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: -50,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 0.5,
        size: 1,
        color: _colorGold.clone(),
      });
      _dummyObj.position.set(0, -50, 0);
      _dummyObj.scale.setScalar(0.001);
      _dummyObj.updateMatrix();
      this.particleMesh.setMatrixAt(i, _dummyObj.matrix);
      this.particleMesh.setColorAt(i, _colorGold);
    }
    this.scene.add(this.particleMesh);

    // Init Instanced Speed Wind Streaks
    const sGeo = new THREE.BoxGeometry(0.035, 0.035, 1);
    const sMat = new THREE.MeshBasicMaterial({
      color: 0xfff3d6,
      transparent: true,
      opacity: 0.42,
    });
    this.streakMesh = new THREE.InstancedMesh(sGeo, sMat, MAX_STREAKS);
    this.streakMesh.frustumCulled = false;
    this.streakMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < MAX_STREAKS; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      this.streaks.push({
        x: side * (3.3 + Math.random() * 1.1),
        y: 0.7 + Math.random() * 3.8,
        z: -Math.random() * 75,
        length: 2.2 + Math.random() * 2.5,
        speedMult: 1.2 + Math.random() * 0.7,
      });
    }
    this.scene.add(this.streakMesh);

    // Init Instanced Ambient Particles (golden dust, rising incense, embers, sun motes)
    const ambGeo = new THREE.OctahedronGeometry(0.065, 0);
    const ambMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.72,
    });
    this.ambientMesh = new THREE.InstancedMesh(ambGeo, ambMat, MAX_AMBIENT);
    this.ambientMesh.frustumCulled = false;
    this.ambientMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    _colorAmbient.setHex(this.currentLevel.visuals.ambientParticleHex);
    for (let i = 0; i < MAX_AMBIENT; i++) {
      const p: AmbientParticle = {
        x: (Math.random() - 0.5) * 22,
        y: 0.4 + Math.random() * 6.0,
        z: -64 + Math.random() * 72,
        vx: (Math.random() - 0.5) * 0.45,
        vyScale: 0.65 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
        scale: 0.65 + Math.random() * 0.85,
      };
      this.ambientParticles.push(p);
      _dummyObj.position.set(p.x, p.y, p.z);
      _dummyObj.scale.setScalar(p.scale * this.currentLevel.visuals.ambientParticleSize);
      _dummyObj.updateMatrix();
      this.ambientMesh.setMatrixAt(i, _dummyObj.matrix);
      this.ambientMesh.setColorAt(i, _colorAmbient);
    }
    if (this.ambientMesh.instanceColor) {
      this.ambientMesh.instanceColor.needsUpdate = true;
    }
    this.scene.add(this.ambientMesh);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }
  }

  private emitParticles(
    count: number,
    x: number,
    y: number,
    z: number,
    color: THREE.Color,
    spread = 2.8,
    upBias = 2.4,
    size = 1.0,
  ): void {
    let spawned = 0;
    for (let i = 0; i < MAX_PARTICLES && spawned < count; i++) {
      const p = this.particles[i];
      if (!p.active) {
        p.active = true;
        p.x = x + (Math.random() - 0.5) * 0.3;
        p.y = y + (Math.random() - 0.5) * 0.2;
        p.z = z + (Math.random() - 0.5) * 0.3;
        p.vx = (Math.random() - 0.5) * spread;
        p.vy = upBias * (0.4 + Math.random() * 0.8);
        p.vz = (Math.random() - 0.5) * spread + 2.0;
        p.maxLife = 0.35 + Math.random() * 0.28;
        p.life = p.maxLife;
        p.size = size * (0.7 + Math.random() * 0.6);
        p.color.copy(color);
        spawned++;
      }
    }
  }

  private updateParticles(dt: number): void {
    let anyColor = false;
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.particles[i];
      if (!p.active) {
        _dummyObj.position.set(0, -50, 0);
        _dummyObj.scale.setScalar(0.001);
        _dummyObj.updateMatrix();
        this.particleMesh.setMatrixAt(i, _dummyObj.matrix);
        continue;
      }

      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        _dummyObj.position.set(0, -50, 0);
        _dummyObj.scale.setScalar(0.001);
        _dummyObj.updateMatrix();
        this.particleMesh.setMatrixAt(i, _dummyObj.matrix);
        continue;
      }

      p.vy -= 9.5 * dt;
      p.x += p.vx * dt;
      p.y = Math.max(0.05, p.y + p.vy * dt);
      p.z += (p.vz + this.speed * 0.35) * dt;

      const t = p.life / p.maxLife;
      _dummyObj.position.set(p.x, p.y, p.z);
      _dummyObj.rotation.set(t * 6, t * 4, 0);
      _dummyObj.scale.setScalar(p.size * t);
      _dummyObj.updateMatrix();
      this.particleMesh.setMatrixAt(i, _dummyObj.matrix);
      this.particleMesh.setColorAt(i, p.color);
      anyColor = true;
    }
    this.particleMesh.instanceMatrix.needsUpdate = true;
    if (anyColor && this.particleMesh.instanceColor) {
      this.particleMesh.instanceColor.needsUpdate = true;
    }
  }

  private updateSpeedStreaks(dt: number): void {
    const activeFactor =
      this.phase === 'playing'
        ? THREE.MathUtils.clamp((this.speed - 14) / 18 + (this.activePowerups.turbo > 0 ? 0.6 : 0), 0.15, 1.3)
        : 0.12;

    for (let i = 0; i < MAX_STREAKS; i++) {
      const s = this.streaks[i];
      s.z += this.speed * s.speedMult * (1 + activeFactor * 0.6) * dt;
      if (s.z > 10) {
        const side = i % 2 === 0 ? -1 : 1;
        s.x = side * (3.25 + Math.random() * 1.15);
        s.y = 0.6 + Math.random() * 4.0;
        s.z = -55 - Math.random() * 30;
      }
      _dummyObj.position.set(s.x, s.y, s.z);
      _dummyObj.rotation.set(0, 0, 0);
      _dummyObj.scale.set(1, 1, s.length * activeFactor);
      _dummyObj.updateMatrix();
      this.streakMesh.setMatrixAt(i, _dummyObj.matrix);
    }
    this.streakMesh.instanceMatrix.needsUpdate = true;
  }

  private updateAmbientParticles(dt: number, elapsed: number): void {
    if (!this.ambientMesh) return;
    const visuals = this.currentLevel.visuals;
    const forwardDrift = this.phase === 'playing' ? this.speed * 0.68 : 2.2;

    for (let i = 0; i < MAX_AMBIENT; i++) {
      const p = this.ambientParticles[i];
      p.x += (p.vx + Math.sin(elapsed * 1.4 + p.phase) * 0.16) * dt;
      p.y += visuals.ambientParticleVy * p.vyScale * dt;
      p.z += forwardDrift * dt;

      if (p.y > 6.5) p.y = 0.35;
      else if (p.y < 0.35) p.y = 6.5;

      if (p.x > 11.5) p.x = -11.5;
      else if (p.x < -11.5) p.x = 11.5;

      if (p.z > 10) {
        p.z = -62 - Math.random() * 6;
        p.x = (Math.random() - 0.5) * 22;
        p.y = 0.4 + Math.random() * 6.0;
      }

      _dummyObj.position.set(p.x, p.y, p.z);
      _dummyObj.rotation.set(elapsed * 0.8 + p.phase, elapsed * 1.1, 0);
      _dummyObj.scale.setScalar(p.scale * visuals.ambientParticleSize);
      _dummyObj.updateMatrix();
      this.ambientMesh.setMatrixAt(i, _dummyObj.matrix);
    }
    this.ambientMesh.instanceMatrix.needsUpdate = true;
  }

  private handleResize = (): void => {
    if (!this.renderer || !this.camera) return;
    const width = Math.max(1, this.container.clientWidth || window.innerWidth);
    const height = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (e.repeat) return;

    const target = e.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable)
    ) {
      return;
    }

    if (this.phase === 'quiz') {
      if (e.code === 'Digit1' || e.code === 'Numpad1') {
        e.preventDefault();
        this.answerQuiz(0);
      } else if (e.code === 'Digit2' || e.code === 'Numpad2') {
        e.preventDefault();
        this.answerQuiz(1);
      } else if (e.code === 'Digit3' || e.code === 'Numpad3') {
        e.preventDefault();
        this.answerQuiz(2);
      }
      return;
    }

    if (this.phase === 'menu' && this.menuSection !== 'niveles') {
      return;
    }

    if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      e.preventDefault();
      this.moveLeft();
    } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      e.preventDefault();
      this.moveRight();
    } else if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') {
      if (this.phase === 'menu' && target instanceof HTMLButtonElement) {
        return;
      }
      e.preventDefault();
      if (this.phase === 'menu' || this.phase === 'gameover') {
        this.startGame();
      } else {
        this.jump();
      }
    } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      e.preventDefault();
      this.slide();
    } else if (e.code === 'KeyP' || e.code === 'Escape') {
      e.preventDefault();
      if (this.phase === 'playing' || this.phase === 'paused') {
        this.togglePause();
      }
    }
  };

  private handlePointerDown = (e: PointerEvent): void => {
    if (this.phase !== 'playing') return;
    this.swipeStartX = e.clientX;
    this.swipeStartY = e.clientY;
    this.swipeActive = true;
    this.swipeConsumed = false;
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (!this.swipeActive || this.swipeConsumed || this.phase !== 'playing') return;
    const dx = e.clientX - this.swipeStartX;
    const dy = e.clientY - this.swipeStartY;
    const threshold = 26;
    if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) return;

    this.swipeConsumed = true;
    if (Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) this.moveLeft();
      else this.moveRight();
    } else {
      if (dy < 0) this.jump();
      else this.slide();
    }
  };

  private handlePointerUp = (): void => {
    this.swipeActive = false;
    this.swipeConsumed = false;
  };

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
    this.webglError = 'Se perdió el contexto 3D. Intentando restaurar...';
    this.emitHud();
  };

  private handleContextRestored = (): void => {
    this.webglError = null;
    this.emitHud();
  };

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    const dom = this.renderer?.domElement;
    if (dom) {
      dom.addEventListener('pointerdown', this.handlePointerDown);
      window.addEventListener('pointermove', this.handlePointerMove);
      window.addEventListener('pointerup', this.handlePointerUp);
      dom.addEventListener('webglcontextlost', this.handleContextLost);
      dom.addEventListener('webglcontextrestored', this.handleContextRestored);
    }
  }

  private rebuildEnvironment(level: LevelConfig): void {
    if (!this.scene || !this.mats) return;

    for (const seg of this.corridorSegments) {
      this.scene.remove(seg);
      seg.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
        }
      });
    }
    this.corridorSegments = [];
    this.flickerFlames = [];
    this.swayLamps = [];
    this.spinArmillaries = [];

    if (this.horizonLandmark) {
      this.scene.remove(this.horizonLandmark);
      this.horizonLandmark.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
        }
      });
      this.horizonLandmark = null;
    }

    const v = level.visuals;
    this.scene.background = new THREE.Color(v.skyHorizonHex);
    this.scene.fog = new THREE.FogExp2(v.skyHorizonHex, level.fogDensity);

    if (this.skyCanvas && this.skyCtx && this.skyTexture) {
      paintSkyGradientCanvas(this.skyCanvas, this.skyCtx, v.skyTopHex, v.skyHorizonHex);
      this.skyTexture.needsUpdate = true;
    }

    if (this.hemiLight && this.keyLight && this.rimLight) {
      this.hemiLight.color.setHex(v.hemiSkyHex);
      this.hemiLight.groundColor.setHex(v.hemiGroundHex);
      this.hemiLight.intensity = v.hemiIntensity;
      this.keyLight.color.setHex(v.keyColorHex);
      this.keyLight.intensity = v.keyIntensity;
      this.rimLight.color.setHex(v.rimColorHex);
      this.rimLight.intensity = v.rimIntensity;
    }

    if (this.ambientMesh) {
      _colorAmbient.setHex(v.ambientParticleHex);
      for (let i = 0; i < MAX_AMBIENT; i++) {
        this.ambientMesh.setColorAt(i, _colorAmbient);
      }
      if (this.ambientMesh.instanceColor) {
        this.ambientMesh.instanceColor.needsUpdate = true;
      }
    }

    const collectAnimatedProps = (root: THREE.Object3D) => {
      root.traverse((obj) => {
        if (obj.name === 'flicker_flame') this.flickerFlames.push(obj);
        else if (obj.name === 'sway_lamp') this.swayLamps.push(obj);
        else if (obj.name === 'spin_armillary') this.spinArmillaries.push(obj);
      });
    };

    for (let i = 0; i < CORRIDOR_SEGMENT_COUNT; i++) {
      const seg = createEnvironmentSegment(level.envTheme, this.mats);
      seg.position.z = 12 - i * CORRIDOR_SEGMENT_LENGTH;
      this.corridorSegments.push(seg);
      collectAnimatedProps(seg);
      this.scene.add(seg);
    }

    this.horizonLandmark = createLevelHorizonLandmark(level.envTheme, this.mats);
    this.horizonLandmark.position.set(0, 0, -88);
    collectAnimatedProps(this.horizonLandmark);
    this.scene.add(this.horizonLandmark);
  }

  private applyActiveSkins(): void {
    if (!this.mats) return;
    const semSkin =
      SEMINARISTA_SKINS.find((s) => s.id === this.seminaristaSkinId) ?? SEMINARISTA_SKINS[0];
    const desSkin =
      DESIDIA_SKINS.find((s) => s.id === this.desidiaSkinId) ?? DESIDIA_SKINS[0];
    const objSkin =
      OBJECT_SKINS.find((s) => s.id === this.objectSkinId) ?? OBJECT_SKINS[0];
    applySeminaristaSkin(this.mats, semSkin, this.seminarista);
    applyDesidiaSkin(this.mats, desSkin);
    applyObjectSkin(this.mats, objSkin);
  }

  public setMenuSection(section: MenuSection): void {
    this.menuSection = section;
  }

  public selectSeminaristaSkin(skinId: string): void {
    const found = SEMINARISTA_SKINS.find((s) => s.id === skinId);
    if (!found) return;
    this.seminaristaSkinId = found.id;
    localStorage.setItem(SEMINARISTA_SKIN_KEY, found.id);
    this.applyActiveSkins();
    this.emitHud();
  }

  public selectDesidiaSkin(skinId: string): void {
    const found = DESIDIA_SKINS.find((s) => s.id === skinId);
    if (!found) return;
    this.desidiaSkinId = found.id;
    localStorage.setItem(DESIDIA_SKIN_KEY, found.id);
    this.applyActiveSkins();
    this.emitHud();
  }

  public selectObjectSkin(skinId: string): void {
    const found = OBJECT_SKINS.find((s) => s.id === skinId);
    if (!found) return;
    this.objectSkinId = found.id;
    localStorage.setItem(OBJECT_SKIN_KEY, found.id);
    this.applyActiveSkins();
    this.emitHud();
  }

  public selectLevel(levelId: number): void {
    const found = LEVELS.find((l) => l.id === levelId);
    if (!found) return;
    if (this.currentLevel.id !== found.id) {
      this.currentLevel = found;
      this.rebuildEnvironment(found);
    }
    this.emitHud();
  }

  public returnToMenu(): void {
    seminaryAudio.startMenuMusic();
    this.clearEntities();
    this.clearVictoryEmblem();
    this.phase = 'menu';
    this.quiz = null;
    this.emitHud();
  }

  public startGame(levelId?: number): void {
    if (typeof levelId === 'number') {
      const found = LEVELS.find((l) => l.id === levelId);
      if (found && found.id !== this.currentLevel.id) {
        this.currentLevel = found;
        this.rebuildEnvironment(found);
      }
    }

    seminaryAudio.unlock();
    seminaryAudio.playBellToll(false);
    seminaryAudio.startMusic();
    this.clearEntities();
    this.clearVictoryEmblem();

    if (this.objectShowcaseGroup) {
      this.objectShowcaseGroup.visible = false;
    }
    if (this.seminarista) {
      this.seminarista.group.rotation.y = 0;
    }
    if (this.desidia) {
      this.desidia.group.rotation.y = 0;
    }

    this.phase = 'playing';
    this.score = 0;
    this.distanceMeters = 0;
    this.medals = 0;
    this.medalCombo = 0;
    this.multiplier = 1;
    this.maxMultiplier = 1;
    this.comboCharge = 0;
    this.comboTimer = 0;
    this.speed = this.currentLevel.baseSpeed;
    this.nextSpawnZ = -32;

    this.currentLane = 1;
    this.prevLane = 1;
    this.playerX = 0;
    this.playerY = 0;
    this.velocityY = 0;
    this.isGrounded = true;
    this.slideTimer = 0;
    this.jumpBufferTimer = 0;
    this.fastFallQueued = false;
    this.laneTilt = 0;
    this.squashY = 1;
    this.flipAngle = 0;
    this.stumbleTimer = 0;
    this.victoryStageTime = 0;

    this.desidiaX = 0;
    this.desidiaDist = 2.45;
    this.desidiaAlertTimer = 4.5;
    this.caughtReason = '';
    this.cameraShake = 0;
    this.cameraRoll = 0;
    this.activePowerups = { shield: 0, magnet: 0, boots: 0, turbo: 0 };

    // Shuffle current level's catechesis deck
    this.quizDeck = [...this.currentLevel.questions];
    for (let i = this.quizDeck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.quizDeck[i], this.quizDeck[j]] = [this.quizDeck[j], this.quizDeck[i]];
    }
    this.nextQuizDistance = this.currentLevel.quizIntervalMeters;
    this.quiz = null;
    this.quizResolveTimer = 0;
    this.quizCorrectCount = 0;
    this.quizTotalCount = 0;

    while (this.nextSpawnZ > -108) {
      this.spawnWave();
    }

    this.clock.getDelta();
    this.emitHud();
  }

  public answerQuiz(optionIndex: number): void {
    if (this.phase !== 'quiz' || !this.quiz || this.quiz.outcome !== 'pending') return;

    this.quiz.selectedIndex = optionIndex;
    const isCorrect = optionIndex === this.quiz.question.correctIndex;
    this.quiz.outcome = isCorrect ? 'correct' : 'wrong';
    this.quizTotalCount += 1;
    this.quizResolveTimer = 0.95;

    if (isCorrect) {
      this.quizCorrectCount += 1;
      this.medals += 5;
      this.registerComboBoost(150);
      this.desidiaDist = 4.35;
      this.desidiaAlertTimer = 0;
      this.activePowerups.shield = Math.max(this.activePowerups.shield, 3.0);
      this.emitParticles(18, this.playerX, this.playerY + 1.0, 0, _colorGold, 4.5, 3.2, 1.2);
      seminaryAudio.playPowerup();
    } else {
      this.multiplier = 1;
      this.comboCharge = 0;
      this.comboTimer = 0;
      this.desidiaDist = 1.65;
      this.desidiaAlertTimer = 6.0;
      this.cameraShake = 0.35;
      seminaryAudio.playStumble();
    }

    this.emitHud();
  }

  private triggerQuiz(): void {
    if (this.quizDeck.length === 0) {
      this.quizDeck = [...this.currentLevel.questions];
      for (let i = this.quizDeck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [this.quizDeck[i], this.quizDeck[j]] = [this.quizDeck[j], this.quizDeck[i]];
      }
    }

    const question = this.quizDeck.pop()!;
    this.phase = 'quiz';
    this.quiz = {
      question,
      timeLeft: QUIZ_DURATION_SEC,
      maxTime: QUIZ_DURATION_SEC,
      selectedIndex: null,
      outcome: 'pending',
    };
    this.quizResolveTimer = 0;
    this.nextQuizDistance = this.distanceMeters + this.currentLevel.quizIntervalMeters;
    seminaryAudio.pauseMusic();
    seminaryAudio.playBellToll(false);
    this.emitHud();
  }

  private finishQuizAndResume(): void {
    // Clear any immediate obstacles right in front of the player for a fair resume
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      if (this.obstacles[i].z > -15) {
        this.scene.remove(this.obstacles[i].mesh);
        this.obstacles.splice(i, 1);
      }
    }
    this.quiz = null;
    this.phase = 'playing';
    seminaryAudio.resumeMusic();
    this.clock.getDelta();
    this.emitHud();
  }

  public togglePause(): void {
    if (this.phase === 'playing') {
      this.phase = 'paused';
      seminaryAudio.pauseMusic();
      this.emitHud();
    } else if (this.phase === 'paused') {
      this.phase = 'playing';
      seminaryAudio.resumeMusic();
      this.clock.getDelta();
      this.emitHud();
    }
  }

  public moveLeft(): void {
    if (this.phase !== 'playing') return;
    if (this.currentLane > 0) {
      this.prevLane = this.currentLane;
      this.currentLane -= 1;
      this.laneTilt = 0.32;
      this.emitParticles(4, this.playerX, this.playerY + 0.15, 0.2, _colorDust, 1.8, 1.2, 0.8);
      seminaryAudio.playLaneShift();
    }
  }

  public moveRight(): void {
    if (this.phase !== 'playing') return;
    if (this.currentLane < 2) {
      this.prevLane = this.currentLane;
      this.currentLane += 1;
      this.laneTilt = -0.32;
      this.emitParticles(4, this.playerX, this.playerY + 0.15, 0.2, _colorDust, 1.8, 1.2, 0.8);
      seminaryAudio.playLaneShift();
    }
  }

  public jump(): void {
    if (this.phase !== 'playing') return;
    if (this.isGrounded) {
      this.executeJump();
    } else {
      this.jumpBufferTimer = 0.16;
    }
  }

  private executeJump(): void {
    const hasBoots = this.activePowerups.boots > 0;
    this.velocityY = hasBoots ? 16.8 : 13.4;
    this.isGrounded = false;
    this.slideTimer = 0;
    this.jumpBufferTimer = 0;
    this.fastFallQueued = false;
    this.squashY = 1.18;
    this.flipAngle = hasBoots ? Math.PI * 2 : 0;
    this.emitParticles(
      6,
      this.playerX,
      0.1,
      0.2,
      hasBoots ? _colorSky : _colorDust,
      2.4,
      1.8,
      0.9,
    );
    seminaryAudio.playJump();
  }

  public slide(): void {
    if (this.phase !== 'playing') return;
    if (!this.isGrounded) {
      this.velocityY = Math.min(this.velocityY, -26);
      this.fastFallQueued = true;
      seminaryAudio.playSlide();
    } else if (this.slideTimer <= 0.12) {
      this.slideTimer = 0.68;
      this.emitParticles(6, this.playerX, 0.12, 0.3, _colorDust, 2.2, 1.2, 0.9);
      seminaryAudio.playSlide();
    }
  }

  private registerComboBoost(points: number): void {
    this.score += points * this.multiplier;
    this.comboTimer = 3.6;
    this.comboCharge += 1;
    if (this.comboCharge >= 5 && this.multiplier < 5) {
      this.comboCharge = 0;
      this.multiplier += 1;
    }
    this.maxMultiplier = Math.max(this.maxMultiplier, this.multiplier);
  }

  private clearVictoryEmblem(): void {
    if (this.victoryEmblemGroup && this.scene) {
      this.scene.remove(this.victoryEmblemGroup);
      this.victoryEmblemGroup.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
        }
      });
      this.victoryEmblemGroup = null;
    }

    if (this.ordinationStage && this.scene) {
      this.scene.remove(this.ordinationStage.root);
      this.ordinationStage.root.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
        }
      });
      this.ordinationStage.extraMaterials.forEach((m) => m.dispose());
      this.ordinationStage = null;
    }

    this.ordinationAct = 0;
    this.ordinationVestedChimePlayed = false;

    for (const seg of this.corridorSegments) {
      seg.visible = true;
    }
    if (this.horizonLandmark) {
      this.horizonLandmark.visible = true;
    }
    if (this.desidia) {
      this.desidia.group.visible = true;
    }
    if (this.seminarista) {
      if (this.seminarista.chasubleGroup) this.seminarista.chasubleGroup.visible = false;
      if (this.seminarista.priestChalice) this.seminarista.priestChalice.visible = false;
      this.applyActiveSkins();
    }
    if (this.scene) {
      this.scene.fog = new THREE.FogExp2(
        this.currentLevel.visuals.skyHorizonHex,
        this.currentLevel.fogDensity,
      );
    }
  }

  public replayVictoryAnimation(): void {
    if (this.phase !== 'victory') return;
    this.victoryStageTime = 0;
    this.ordinationVestedChimePlayed = false;
    this.ordinationAct = this.currentLevel.id === 10 ? 1 : 0;
    if (this.seminarista?.chasubleGroup) {
      this.seminarista.chasubleGroup.visible = false;
    }
    if (this.seminarista?.priestChalice) {
      this.seminarista.priestChalice.visible = false;
    }
    if (this.ordinationStage) {
      this.ordinationStage.descendingChasuble.visible = false;
      if (this.ordinationStage.acolyteLeft.chaliceProp) {
        this.ordinationStage.acolyteLeft.chaliceProp.visible = true;
      }
      this.applyActiveSkins();
    }
    this.emitHud();
  }

  private clearEntities(): void {
    for (const obs of this.obstacles) {
      this.scene.remove(obs.mesh);
    }
    this.obstacles = [];
    for (const col of this.collectibles) {
      this.scene.remove(col.mesh);
    }
    this.collectibles = [];
    for (const pad of this.turboPads) {
      this.scene.remove(pad.mesh);
    }
    this.turboPads = [];
  }

  private spawnObstacle(kind: ObstacleKind, lane: number, z: number): void {
    const mesh = createObstacleModel(kind, this.mats);
    const x = laneIndexToX(lane);
    mesh.position.set(x, 0, z);
    this.scene.add(mesh);

    let halfW = 0.88;
    let halfD = 0.44;
    let yMin = 0;
    let yMax = 1.0;
    let extraSpeed = 0;

    if (kind === 'pew_low') {
      halfW = 0.9;
      halfD = 0.42;
      yMax = 0.98;
    } else if (kind === 'pew_arch') {
      halfW = 0.94;
      halfD = 0.36;
      yMin = 1.24;
      yMax = 2.85;
    } else if (kind === 'pew_tall') {
      halfW = 0.9;
      halfD = 0.44;
      yMax = 2.15;
    } else if (kind === 'books_low') {
      halfW = 0.72;
      halfD = 0.46;
      yMax = 0.88;
    } else if (kind === 'lectern_tall') {
      halfW = 0.82;
      halfD = 0.48;
      yMax = 2.25;
    } else if (kind === 'book_cart') {
      halfW = 0.78;
      halfD = 1.05;
      yMax = 1.75;
      extraSpeed = 7.2;
    }

    this.obstacles.push({
      id: this.nextEntityId++,
      kind,
      lane,
      x,
      z,
      halfW,
      halfD,
      yMin,
      yMax,
      extraSpeed,
      mesh,
      hitProcessed: false,
      nearMissChecked: false,
    });
  }

  private spawnTurboPad(lane: number, z: number): void {
    const mesh = createTurboPadModel(this.mats);
    const x = laneIndexToX(lane);
    mesh.position.set(x, 0, z);
    this.scene.add(mesh);
    this.turboPads.push({
      id: this.nextEntityId++,
      x,
      z,
      mesh,
      triggered: false,
    });
  }

  private spawnMedal(lane: number, y: number, z: number): void {
    const mesh = createMedalModel(this.mats);
    const x = laneIndexToX(lane);
    mesh.position.set(x, y, z);
    this.scene.add(mesh);
    this.collectibles.push({
      id: this.nextEntityId++,
      type: 'medal',
      lane,
      x,
      y,
      z,
      mesh,
      collected: false,
      phaseOffset: Math.abs(z) * 0.25,
    });
  }

  private spawnPowerup(kind: PowerupKind, lane: number, z: number): void {
    const mesh = createPowerupModel(kind, this.mats);
    const x = laneIndexToX(lane);
    mesh.position.set(x, 1.05, z);
    this.scene.add(mesh);
    this.collectibles.push({
      id: this.nextEntityId++,
      type: kind,
      lane,
      x,
      y: 1.05,
      z,
      mesh,
      collected: false,
      phaseOffset: 0,
    });
  }

  private spawnMedalArcOver(lane: number, centerZ: number, peakY = 2.15): void {
    const offsets = [-3.2, -1.6, 0, 1.6, 3.2];
    offsets.forEach((dz, i) => {
      const t = (i - 2) / 2;
      const y = 0.8 + (1 - t * t) * (peakY - 0.8);
      this.spawnMedal(lane, y, centerZ + dz);
    });
  }

  private spawnMedalLine(lane: number, startZ: number, count: number, y = 0.78): void {
    for (let i = 0; i < count; i++) {
      this.spawnMedal(lane, y, startZ - i * 2.1);
    }
  }

  private spawnMedalZigZag(startZ: number): void {
    const seq = [0, 1, 2, 1, 0];
    seq.forEach((lane, idx) => {
      this.spawnMedal(lane, 0.8, startZ - idx * 2.6);
    });
  }

  private spawnWave(): void {
    const z = this.nextSpawnZ;
    const difficulty = Math.min(1, this.distanceMeters / Math.max(800, this.currentLevel.targetDistance * 0.45));
    const patternRoll = Math.random();

    const lanes = [0, 1, 2];
    for (let i = lanes.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [lanes[i], lanes[j]] = [lanes[j], lanes[i]];
    }

    if (patternRoll < 0.22) {
      // Dynamic slalom + turbo pad or zig-zag medals
      const lowKinds: ObstacleKind[] = ['pew_low', 'books_low', 'pew_arch'];
      const tallKinds: ObstacleKind[] = ['pew_tall', 'lectern_tall'];
      const k1 = lowKinds[Math.floor(Math.random() * lowKinds.length)];
      const k2 = tallKinds[Math.floor(Math.random() * tallKinds.length)];
      this.spawnObstacle(k1, lanes[0], z);
      this.spawnObstacle(k2, lanes[1], z);
      if (Math.random() < 0.45) {
        this.spawnTurboPad(lanes[2], z + 2);
      } else {
        this.spawnMedalLine(lanes[2], z + 2, 4);
      }
      if (k1 === 'pew_low' || k1 === 'books_low') {
        this.spawnMedalArcOver(lanes[0], z);
      }
    } else if (patternRoll < 0.44) {
      // Triple-lane rhythmic challenge (jump/jump/slide)
      this.spawnObstacle('pew_low', lanes[0], z);
      this.spawnObstacle('books_low', lanes[1], z);
      this.spawnObstacle('pew_arch', lanes[2], z);
      this.spawnMedalArcOver(lanes[0], z);
      this.spawnMedalLine(lanes[2], z + 1.5, 3, 0.55);
    } else if (patternRoll < 0.65) {
      // Speeding book cart convoy + low pew
      this.spawnObstacle('book_cart', lanes[0], z - 9);
      this.spawnObstacle(Math.random() < 0.5 ? 'pew_low' : 'books_low', lanes[1], z);
      this.spawnMedalLine(lanes[2], z + 2, 5);
    } else if (patternRoll < 0.84) {
      // Rapid staggered chain (Left -> Jump -> Slide)
      this.spawnObstacle('lectern_tall', lanes[0], z);
      this.spawnObstacle('books_low', lanes[1], z - 8);
      this.spawnObstacle('pew_arch', lanes[2], z - 15);
      this.spawnMedalLine(lanes[2], z - 13, 3, 0.55);
      this.spawnMedalArcOver(lanes[1], z - 8);
      this.nextSpawnZ -= 9;
    } else {
      // Double tall barrier + zig-zag medal trail behind it
      this.spawnObstacle('pew_tall', lanes[0], z);
      this.spawnObstacle('lectern_tall', lanes[1], z);
      this.spawnMedalZigZag(z - 5);
      this.nextSpawnZ -= 8;
    }

    if (Math.random() < 0.22) {
      const powerKinds: PowerupKind[] = ['shield', 'magnet', 'boots'];
      const chosen = powerKinds[Math.floor(Math.random() * powerKinds.length)];
      this.spawnPowerup(chosen, lanes[2], z - 6.5);
    }

    const spacing = THREE.MathUtils.lerp(18.5, 13.5, difficulty);
    this.nextSpawnZ -= spacing;
  }

  private triggerStumble(message: string): void {
    seminaryAudio.playStumble();
    this.cameraShake = 0.52;
    this.stumbleTimer = 0.48;
    this.multiplier = 1;
    this.comboCharge = 0;
    this.comboTimer = 0;
    this.emitParticles(14, this.playerX, this.playerY + 0.9, 0, _colorCrimson, 4.2, 3.0, 1.1);

    if (this.desidiaAlertTimer > 0 && this.desidiaDist < 2.2) {
      this.triggerGameOver(message);
      return;
    }

    this.desidiaDist = 1.55;
    this.desidiaAlertTimer = 6.2;
  }

  private triggerGameOver(reason: string): void {
    this.phase = 'gameover';
    this.caughtReason = reason;
    this.desidiaDist = 0.85;
    this.cameraShake = 0.72;
    seminaryAudio.stopMusic();
    seminaryAudio.playBellToll(true);

    const finalScore = Math.floor(this.score);
    if (finalScore > this.bestScore) {
      this.bestScore = finalScore;
      localStorage.setItem(BEST_SCORE_KEY, String(this.bestScore));
    }
    this.totalMedals += this.medals;
    localStorage.setItem(TOTAL_MEDALS_KEY, String(this.totalMedals));
    this.emitHud();
  }

  private triggerVictory(): void {
    this.phase = 'victory';
    this.score += 300;
    this.clearEntities();
    this.clearVictoryEmblem();
    this.shieldSphere.visible = false;
    this.victoryBurstAccum = 0;
    this.victoryStageTime = 0;
    this.stumbleTimer = 0;

    if (this.scene && this.mats) {
      if (this.currentLevel.id === 10) {
        // Grand Cathedral Priestly Ordination Finale
        for (const seg of this.corridorSegments) {
          seg.visible = false;
        }
        if (this.horizonLandmark) {
          this.horizonLandmark.visible = false;
        }
        if (this.desidia) {
          this.desidia.group.visible = false;
        }

        this.ordinationStage = createOrdinationStage(this.mats);
        this.scene.add(this.ordinationStage.root);
        this.ordinationStage.root.traverse((obj) => {
          if (obj.name === 'flicker_flame') {
            this.flickerFlames.push(obj);
          }
        });

        this.ordinationAct = 1;
        this.ordinationVestedChimePlayed = false;
        this.scene.fog = new THREE.FogExp2(0x4a3420, 0.0045);
        this.emitParticles(24, 0, 2.2, -0.3, _colorGold, 4.8, 3.4, 1.25);
      } else {
        this.victoryEmblemGroup = createLevelVictoryEmblem(this.currentLevel.id, this.mats);
        this.victoryEmblemGroup.position.set(0, 2.55, -0.45);
        this.scene.add(this.victoryEmblemGroup);
        this.emitParticles(28, 0, 2.35, -0.35, _colorGold, 5.4, 4.0, 1.35);
      }
    }

    seminaryAudio.stopMusic();
    seminaryAudio.playPowerup();
    seminaryAudio.playBellToll(false);

    if (!this.completedLevels.includes(this.currentLevel.id)) {
      this.completedLevels = [...this.completedLevels, this.currentLevel.id];
      localStorage.setItem(COMPLETED_LEVELS_KEY, JSON.stringify(this.completedLevels));
    }

    const finalScore = Math.floor(this.score);
    if (finalScore > this.bestScore) {
      this.bestScore = finalScore;
      localStorage.setItem(BEST_SCORE_KEY, String(this.bestScore));
    }
    this.totalMedals += this.medals;
    localStorage.setItem(TOTAL_MEDALS_KEY, String(this.totalMedals));
    this.emitHud();
  }

  private updatePlaying(dt: number, elapsed: number): void {
    const baseSpeed = Math.min(
      this.currentLevel.maxSpeed,
      this.currentLevel.baseSpeed + this.distanceMeters * 0.012,
    );
    const turboBoost = this.activePowerups.turbo > 0 ? 11.5 : 0;
    this.speed = THREE.MathUtils.damp(this.speed, baseSpeed + turboBoost, 6, dt);

    // Sync energetic music tempo to running speed
    seminaryAudio.setMusicTempo((this.speed - 15) / 22);

    const forwardDist = this.speed * dt;
    this.distanceMeters += forwardDist;
    this.score += forwardDist * 2.2 * this.multiplier;

    if (this.distanceMeters >= this.currentLevel.targetDistance) {
      this.triggerVictory();
      return;
    }

    // Powerup timers
    if (this.activePowerups.shield > 0) {
      this.activePowerups.shield = Math.max(0, this.activePowerups.shield - dt);
    }
    if (this.activePowerups.magnet > 0) {
      this.activePowerups.magnet = Math.max(0, this.activePowerups.magnet - dt);
    }
    if (this.activePowerups.boots > 0) {
      this.activePowerups.boots = Math.max(0, this.activePowerups.boots - dt);
    }
    if (this.activePowerups.turbo > 0) {
      this.activePowerups.turbo = Math.max(0, this.activePowerups.turbo - dt);
    }

    // Combo decay
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.multiplier = 1;
        this.comboCharge = 0;
      }
    }

    // Incense / Turbo trail particles
    if (this.activePowerups.turbo > 0 || this.activePowerups.shield > 0) {
      this.trailSpawnAccum += dt;
      if (this.trailSpawnAccum >= 0.045) {
        this.trailSpawnAccum = 0;
        this.emitParticles(
          2,
          this.playerX,
          this.playerY + 0.5,
          0.35,
          this.activePowerups.turbo > 0 ? _colorCrimson : _colorGold,
          1.4,
          1.2,
          0.95,
        );
      }
    }

    this.shieldSphere.visible = this.activePowerups.shield > 0;
    if (this.shieldSphere.visible) {
      this.shieldSphere.rotation.y += dt * 3.0;
      this.shieldSphere.rotation.x += dt * 1.4;
    }

    if (this.desidiaAlertTimer > 0) {
      this.desidiaAlertTimer = Math.max(0, this.desidiaAlertTimer - dt);
    }

    const targetDesidiaDist = this.desidiaAlertTimer > 0 ? 1.82 : 4.1;
    this.desidiaDist = THREE.MathUtils.damp(this.desidiaDist, targetDesidiaDist, 1.5, dt);

    // Periodic Catequesis quiz check when grounded (and not right at the finish line)
    if (
      this.isGrounded &&
      this.distanceMeters >= this.nextQuizDistance &&
      this.distanceMeters < this.currentLevel.targetDistance - 35
    ) {
      this.triggerQuiz();
      return;
    }

    // Lane lateral damping & banking
    const targetX = LANE_POSITIONS[this.currentLane];
    this.playerX = THREE.MathUtils.damp(this.playerX, targetX, 17, dt);
    this.laneTilt = THREE.MathUtils.damp(this.laneTilt, 0, 11, dt);
    this.squashY = THREE.MathUtils.damp(this.squashY, 1.0, 14, dt);

    // Jump & gravity
    if (this.jumpBufferTimer > 0) this.jumpBufferTimer -= dt;
    if (this.slideTimer > 0) this.slideTimer = Math.max(0, this.slideTimer - dt);

    if (!this.isGrounded) {
      const gravity = this.fastFallQueued ? -72 : -36;
      this.velocityY += gravity * dt;
      this.playerY += this.velocityY * dt;
      if (this.flipAngle > 0) {
        this.flipAngle = Math.max(0, this.flipAngle - dt * 9.5);
      }
      if (this.playerY <= 0) {
        this.playerY = 0;
        this.velocityY = 0;
        this.isGrounded = true;
        this.flipAngle = 0;
        this.squashY = 0.82;
        this.emitParticles(7, this.playerX, 0.08, 0.2, _colorDust, 2.8, 1.1, 0.9);
        if (this.fastFallQueued) {
          this.slideTimer = 0.55;
          this.fastFallQueued = false;
        } else if (this.jumpBufferTimer > 0) {
          this.executeJump();
        }
      }
    }

    if (this.isGrounded && this.slideTimer <= 0) {
      seminaryAudio.playFootstep((this.speed - 15) / 18);
    }

    // Scroll corridor segments
    let minZ = Infinity;
    for (const seg of this.corridorSegments) {
      seg.position.z += forwardDist;
      if (seg.position.z < minZ) minZ = seg.position.z;
    }
    for (const seg of this.corridorSegments) {
      if (seg.position.z > 18) {
        seg.position.z = minZ - CORRIDOR_SEGMENT_LENGTH;
        minZ = seg.position.z;
      }
    }

    // Spawn upcoming waves
    this.nextSpawnZ += forwardDist;
    while (this.nextSpawnZ > -108) {
      this.spawnWave();
    }

    // Turbo Pads update & trigger
    for (let i = this.turboPads.length - 1; i >= 0; i--) {
      const pad = this.turboPads[i];
      pad.z += forwardDist;
      pad.mesh.position.z = pad.z;
      if (!pad.triggered && Math.abs(pad.z) < 1.35 && Math.abs(this.playerX - pad.x) < 1.0 && this.playerY < 0.7) {
        pad.triggered = true;
        this.activePowerups.turbo = 2.6;
        this.cameraShake = 0.25;
        this.registerComboBoost(40);
        this.emitParticles(16, this.playerX, 0.3, 0, _colorGold, 4.5, 3.2, 1.2);
        seminaryAudio.playTurbo();
      }
      if (pad.z > 14) {
        this.scene.remove(pad.mesh);
        this.turboPads.splice(i, 1);
      }
    }

    // Player hitbox bounds
    const isSliding = this.slideTimer > 0 && this.isGrounded;
    const pHalfW = 0.34;
    const pHalfD = 0.34;
    const pYMin = this.playerY;
    const pYMax = this.playerY + (isSliding ? 0.84 : 1.72);

    // Update obstacles, collisions & near-miss combos
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obs = this.obstacles[i];
      obs.z += (this.speed + obs.extraSpeed) * dt;
      obs.mesh.position.z = obs.z;

      // Animate book cart rattle!
      if (obs.kind === 'book_cart') {
        obs.mesh.rotation.z = Math.sin(elapsed * 22 + obs.id) * 0.025;
      }

      if (!obs.hitProcessed && Math.abs(obs.z) < obs.halfD + pHalfD) {
        const dx = Math.abs(this.playerX - obs.x);
        const overlapX = obs.halfW + pHalfW - dx;
        const overlapY = pYMax > obs.yMin && pYMin < obs.yMax;

        if (overlapX > 0 && overlapY) {
          obs.hitProcessed = true;

          if (this.activePowerups.shield > 0 || this.activePowerups.turbo > 0) {
            if (this.activePowerups.turbo <= 0) {
              this.activePowerups.shield = 0;
            }
            this.cameraShake = 0.38;
            this.registerComboBoost(35);
            this.emitParticles(18, obs.x, 0.9, obs.z, _colorGold, 5.2, 3.6, 1.3);
            seminaryAudio.playPowerup();
            obs.mesh.visible = false;
          } else if (overlapX < 0.25 && obs.kind !== 'pew_arch') {
            this.currentLane = this.prevLane;
            this.triggerStumble('¡La Desidia Espiritual te atrapó tras tropezar!');
          } else if (pYMin >= obs.yMax - 0.25 && obs.yMin === 0) {
            this.velocityY = 7.8;
            this.isGrounded = false;
            this.triggerStumble('¡Tropezaste y la Desidia Espiritual te dio alcance!');
          } else {
            const reasonMap: Record<ObstacleKind, string> = {
              pew_low: '¡Chocaste contra un banco de capilla y te alcanzó la Desidia Espiritual!',
              pew_arch: '¡No te agachaste bajo el pórtico y te atrapó la Desidia Espiritual!',
              pew_tall: '¡Te estrellaste contra los bancos apilados y te alcanzó la Desidia Espiritual!',
              books_low: '¡Tropezaste con la pila de libros de oración y la Desidia Espiritual te atrapó!',
              lectern_tall: '¡Chocaste contra el atril mayor y te alcanzó la Desidia Espiritual!',
              book_cart: '¡Te arrolló el carrito de libros y la Desidia Espiritual te dio alcance!',
            };
            this.triggerGameOver(reasonMap[obs.kind]);
            return;
          }
        }
      }

      // Near-miss bonus check once obstacle clears player cleanly
      if (!obs.hitProcessed && !obs.nearMissChecked && obs.z > 0.7) {
        obs.nearMissChecked = true;
        const dx = Math.abs(this.playerX - obs.x);
        const jumpedCleanly = dx < 0.85 && this.playerY > obs.yMax - 0.2 && obs.yMin === 0;
        const slidCleanly = dx < 0.85 && obs.kind === 'pew_arch' && isSliding;
        const grazedLane = dx >= 0.85 && dx < 1.65;

        if (jumpedCleanly || slidCleanly || grazedLane) {
          this.registerComboBoost(25);
          seminaryAudio.playNearMiss();
          this.emitParticles(6, this.playerX, this.playerY + 0.8, 0, _colorGold, 2.5, 2.0, 0.85);
        }
      }

      if (obs.z > 14) {
        this.scene.remove(obs.mesh);
        this.obstacles.splice(i, 1);
      }
    }

    // Update collectibles & magnet attraction
    const magnetActive = this.activePowerups.magnet > 0;
    for (let i = this.collectibles.length - 1; i >= 0; i--) {
      const col = this.collectibles[i];
      col.z += forwardDist;
      col.mesh.rotation.y += dt * 3.4;
      const bob = Math.sin(elapsed * 4.8 + col.phaseOffset) * 0.12;

      if (magnetActive && col.type === 'medal' && col.z > -18 && col.z < 3) {
        col.x = THREE.MathUtils.damp(col.x, this.playerX, 12, dt);
        col.y = THREE.MathUtils.damp(col.y, this.playerY + 0.95, 12, dt);
        col.z = THREE.MathUtils.damp(col.z, 0, 12, dt);
      }

      col.mesh.position.set(col.x, col.y + bob, col.z);

      if (!col.collected) {
        const dx = col.x - this.playerX;
        const dy = col.y - (this.playerY + (isSliding ? 0.5 : 0.95));
        const dz = col.z;
        const distSq = dx * dx + dy * dy + dz * dz;
        const pickupRadius = magnetActive && col.type === 'medal' ? 1.65 : 1.12;

        if (distSq < pickupRadius * pickupRadius) {
          col.collected = true;
          this.scene.remove(col.mesh);
          this.collectibles.splice(i, 1);

          if (col.type === 'medal') {
            this.medals += 1;
            this.medalCombo = (this.medalCombo + 1) % 10;
            this.registerComboBoost(15);
            this.emitParticles(7, col.x, col.y + 0.4, 0, _colorGold, 3.0, 2.4, 0.95);
            seminaryAudio.playMedal(this.medalCombo);
          } else {
            this.activePowerups[col.type] = col.type === 'shield' ? 10 : 8;
            this.registerComboBoost(50);
            this.emitParticles(15, col.x, col.y + 0.5, 0, _colorSky, 4.2, 3.0, 1.2);
            seminaryAudio.playPowerup();
          }
          continue;
        }
      }

      if (col.z > 12) {
        this.scene.remove(col.mesh);
        this.collectibles.splice(i, 1);
      }
    }

    this.animateCharacters(dt, elapsed);

    // Dynamic chase camera with FOV speed widening, banking & shake
    const targetFov = THREE.MathUtils.lerp(
      57,
      73,
      THREE.MathUtils.clamp((this.speed - 16) / 26, 0, 1),
    );
    this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 5, dt);
    this.camera.updateProjectionMatrix();

    this.cameraShake = Math.max(0, this.cameraShake - dt * 1.9);
    const shakeX = (Math.random() - 0.5) * this.cameraShake * 0.48;
    const shakeY = (Math.random() - 0.5) * this.cameraShake * 0.36;

    const camTargetX = this.playerX * 0.62 + shakeX;
    const camTargetY = 3.9 + this.playerY * 0.38 + shakeY;
    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, camTargetX, 11, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, camTargetY, 9, dt);
    this.camera.position.z = this.activePowerups.turbo > 0 ? 7.85 : 7.35;

    _vec3A.set(this.playerX * 0.5, 1.5 + this.playerY * 0.3, -12);
    this.camera.lookAt(_vec3A);

    // Dynamic camera roll into lane switches
    this.cameraRoll = THREE.MathUtils.damp(this.cameraRoll, -this.laneTilt * 0.16, 10, dt);
    this.camera.rotation.z += this.cameraRoll;
  }

  private animateEnvironmentProps(elapsed: number): void {
    for (let i = 0; i < this.flickerFlames.length; i++) {
      const f = this.flickerFlames[i];
      const phase = elapsed * 10.5 + i * 1.37;
      f.scale.set(
        1 + Math.sin(phase) * 0.08,
        1 + Math.cos(phase * 1.3) * 0.16,
        1 + Math.sin(phase * 0.9) * 0.08,
      );
    }

    for (let i = 0; i < this.swayLamps.length; i++) {
      const lamp = this.swayLamps[i];
      lamp.rotation.z = Math.sin(elapsed * 1.65 + i * 0.9) * 0.075;
      lamp.rotation.x = Math.cos(elapsed * 1.2 + i * 0.7) * 0.04;
    }

    for (let i = 0; i < this.spinArmillaries.length; i++) {
      const arm = this.spinArmillaries[i];
      arm.rotation.y = elapsed * 0.85 + i * 0.8;
      arm.rotation.x = Math.sin(elapsed * 0.65 + i) * 0.25;
    }
  }

  private animateCharacters(dt: number, elapsed: number): void {
    const strideFreq = (this.speed / 15) * 11.4;
    this.runCycle += dt * strideFreq;
    const swing = Math.sin(this.runCycle);
    const cosCycle = Math.cos(this.runCycle);

    if (this.stumbleTimer > 0) {
      this.stumbleTimer = Math.max(0, this.stumbleTimer - dt);
    }
    const stumbleOffset =
      this.stumbleTimer > 0 ? Math.sin(this.stumbleTimer * 28) * 0.22 * (this.stumbleTimer / 0.48) : 0;

    this.seminarista.group.position.set(this.playerX, this.playerY, 0);
    const invSquash = 1 / Math.sqrt(Math.max(0.6, this.squashY));
    this.seminarista.group.scale.set(invSquash, this.squashY, invSquash);

    this.seminarista.shadow.position.y = -this.playerY + 0.03;
    const shadowScale = Math.max(0.45, 1 - this.playerY * 0.18);
    this.seminarista.shadow.scale.setScalar(shadowScale);

    const isSliding = this.slideTimer > 0 && this.isGrounded;
    if (isSliding) {
      this.seminarista.bodyPivot.rotation.x = THREE.MathUtils.damp(
        this.seminarista.bodyPivot.rotation.x,
        1.12,
        20,
        dt,
      );
      this.seminarista.bodyPivot.rotation.y = THREE.MathUtils.damp(
        this.seminarista.bodyPivot.rotation.y,
        0.16,
        14,
        dt,
      );
      this.seminarista.bodyPivot.position.y = THREE.MathUtils.damp(
        this.seminarista.bodyPivot.position.y,
        0.38,
        20,
        dt,
      );
      this.seminarista.head.rotation.set(-0.45, -0.1, 0);
      this.seminarista.leftArm.rotation.set(-0.92, 0, -0.25);
      this.seminarista.rightArm.rotation.set(-0.92, 0, 0.25);
      this.seminarista.leftForearm.rotation.x = 0.55;
      this.seminarista.rightForearm.rotation.x = 0.55;
      this.seminarista.leftLeg.rotation.x = 0.32;
      this.seminarista.leftShin.rotation.x = -1.15;
      this.seminarista.rightLeg.rotation.x = 0.85;
      this.seminarista.rightShin.rotation.x = -0.12;
    } else if (!this.isGrounded) {
      this.seminarista.bodyPivot.rotation.x = THREE.MathUtils.damp(
        this.seminarista.bodyPivot.rotation.x,
        -0.16 + this.flipAngle,
        14,
        dt,
      );
      this.seminarista.bodyPivot.rotation.y = THREE.MathUtils.damp(
        this.seminarista.bodyPivot.rotation.y,
        0.08,
        10,
        dt,
      );
      this.seminarista.bodyPivot.position.y = THREE.MathUtils.damp(
        this.seminarista.bodyPivot.position.y,
        0,
        14,
        dt,
      );
      this.seminarista.head.rotation.set(
        this.velocityY > 0 ? -0.14 : 0.1,
        0,
        -this.laneTilt * 0.3,
      );
      this.seminarista.leftArm.rotation.set(-0.95, 0, -0.18);
      this.seminarista.rightArm.rotation.set(0.65, 0, 0.18);
      this.seminarista.leftForearm.rotation.x = 0.92;
      this.seminarista.rightForearm.rotation.x = 0.82;
      this.seminarista.leftLeg.rotation.x = 0.88;
      this.seminarista.leftShin.rotation.x = -1.18;
      this.seminarista.rightLeg.rotation.x = -0.45;
      this.seminarista.rightShin.rotation.x = -0.72;
    } else {
      const speedLean = THREE.MathUtils.lerp(-0.14, -0.26, THREE.MathUtils.clamp((this.speed - 16) / 22, 0, 1));
      this.seminarista.bodyPivot.rotation.x = THREE.MathUtils.damp(
        this.seminarista.bodyPivot.rotation.x,
        speedLean + stumbleOffset,
        14,
        dt,
      );
      this.seminarista.bodyPivot.rotation.y = THREE.MathUtils.damp(
        this.seminarista.bodyPivot.rotation.y,
        -swing * 0.14,
        14,
        dt,
      );
      this.seminarista.bodyPivot.position.y = Math.abs(swing) * 0.11;
      this.seminarista.head.rotation.set(
        0.07 + Math.sin(this.runCycle * 2) * 0.04 + stumbleOffset * 0.8,
        swing * 0.08,
        -this.laneTilt * 0.35,
      );

      this.seminarista.leftArm.rotation.set(swing * 1.08, 0, -0.06);
      this.seminarista.rightArm.rotation.set(-swing * 1.08, 0, 0.06);
      this.seminarista.leftForearm.rotation.x = 0.72 + Math.max(0, swing) * 0.54;
      this.seminarista.rightForearm.rotation.x = 0.72 + Math.max(0, -swing) * 0.54;

      this.seminarista.leftLeg.rotation.x = -swing * 1.02;
      this.seminarista.rightLeg.rotation.x = swing * 1.02;
      this.seminarista.leftShin.rotation.x = -0.14 - Math.max(0, -cosCycle) * 1.12;
      this.seminarista.rightShin.rotation.x = -0.14 - Math.max(0, cosCycle) * 1.12;
    }

    this.seminarista.bodyPivot.rotation.z = this.laneTilt + stumbleOffset * 0.65;
    this.seminarista.cassockSkirt.rotation.x = Math.sin(this.runCycle * 2) * 0.075;
    if (this.seminarista.sashTail) {
      this.seminarista.sashTail.rotation.x = 0.12 + Math.sin(this.runCycle * 2) * 0.14;
      this.seminarista.sashTail.rotation.z = 0.08 - this.laneTilt * 0.45;
    }
    if (this.seminarista.scapularGroup) {
      this.seminarista.scapularGroup.rotation.x = Math.sin(this.runCycle * 2) * 0.03;
    }
    if (this.seminarista.mantleGroup) {
      this.seminarista.mantleGroup.rotation.x = 0.06 + Math.abs(swing) * 0.05;
      this.seminarista.mantleGroup.rotation.z = -this.laneTilt * 0.25;
    }
    if (this.seminarista.rosaryGroup) {
      this.seminarista.rosaryGroup.rotation.z = Math.sin(this.runCycle) * 0.08 - this.laneTilt * 0.4;
    }

    // Desidia Espiritual chases dynamically with articulated stride, torso twist, tracking head & hourglass
    const prevDesidiaX = this.desidiaX;
    this.desidiaX = THREE.MathUtils.damp(this.desidiaX, this.playerX, 5.2, dt);
    this.desidia.group.position.set(this.desidiaX, 0, this.desidiaDist);
    const fCycle = this.runCycle * 1.06 + 0.55;
    const fSwing = Math.sin(fCycle);
    const fCos = Math.cos(fCycle);

    this.desidia.bodyPivot.position.y = Math.abs(fSwing) * 0.1;
    this.desidia.bodyPivot.rotation.x = -0.24;
    this.desidia.bodyPivot.rotation.y = fSwing * 0.16;
    this.desidia.bodyPivot.rotation.z = THREE.MathUtils.clamp((prevDesidiaX - this.desidiaX) * 2.2, -0.25, 0.25);

    this.desidia.head.rotation.x = 0.1 + Math.sin(elapsed * 5.0) * 0.05;
    this.desidia.head.rotation.y = THREE.MathUtils.clamp((this.playerX - this.desidiaX) * 0.35, -0.45, 0.45);

    this.desidia.leftArm.rotation.set(fSwing * 0.94, 0, -0.1);
    this.desidia.leftForearm.rotation.x = 0.56 + Math.max(0, fSwing) * 0.42;
    this.desidia.rightArm.rotation.set(-1.46 + Math.sin(elapsed * 9.5) * 0.34, 0, 0.12);
    this.desidia.rightForearm.rotation.x = 0.78 + Math.cos(elapsed * 9.5) * 0.28;

    this.desidia.leftLeg.rotation.x = -fSwing * 0.94;
    this.desidia.rightLeg.rotation.x = fSwing * 0.94;
    this.desidia.leftShin.rotation.x = -0.16 - Math.max(0, -fCos) * 1.02;
    this.desidia.rightShin.rotation.x = -0.16 - Math.max(0, fCos) * 1.02;
    this.desidia.cassockSkirt.rotation.x = Math.sin(fCycle * 2) * 0.08;

    if (this.desidia.hourglassGroup) {
      this.desidia.hourglassGroup.rotation.z = Math.sin(elapsed * 7.5) * 0.24;
    }
    if (this.desidia.footAura) {
      const auraPulse = 1 + Math.sin(elapsed * 6.0) * 0.09;
      this.desidia.footAura.scale.setScalar(auraPulse);
      this.desidia.footAura.rotation.z = elapsed * 1.4;
    }
    if (this.desidia.labelSprite) {
      this.desidia.labelSprite.position.y = 2.18 + Math.sin(elapsed * 3.0) * 0.025;
    }
  }

  private updateMenuShowcase(dt: number, elapsed: number): void {
    if (this.menuSection === 'skins') {
      if (this.objectShowcaseGroup) {
        this.objectShowcaseGroup.visible = true;
        this.objectShowcaseGroup.position.set(0, 0, 0.95);
        this.objectShowcaseGroup.rotation.y = Math.sin(elapsed * 0.75) * 0.28;
        const medal = this.objectShowcaseGroup.getObjectByName('showcase_medal');
        if (medal) {
          medal.rotation.y = elapsed * 2.2;
          medal.position.y = 1.08 + Math.sin(elapsed * 3.1) * 0.08;
        }
      }

      this.seminarista.group.position.x = THREE.MathUtils.damp(this.seminarista.group.position.x, 1.32, 6, dt);
      this.seminarista.group.position.y = 0;
      this.seminarista.group.position.z = THREE.MathUtils.damp(this.seminarista.group.position.z, 0.3, 6, dt);
      this.seminarista.group.rotation.y = THREE.MathUtils.damp(
        this.seminarista.group.rotation.y,
        Math.PI - 0.28 + Math.sin(elapsed * 0.85) * 0.14,
        5,
        dt,
      );
      this.seminarista.group.scale.setScalar(1);
      this.seminarista.bodyPivot.position.y = Math.sin(elapsed * 2.6) * 0.02 + 0.02;
      this.seminarista.bodyPivot.rotation.set(0, Math.sin(elapsed * 0.8) * 0.06, 0);
      this.seminarista.head.rotation.set(Math.sin(elapsed * 1.6) * 0.04, Math.sin(elapsed * 0.7) * 0.12, 0);
      this.seminarista.leftArm.rotation.set(Math.sin(elapsed * 2.0) * 0.08, 0, -0.06);
      this.seminarista.leftForearm.rotation.x = 0.42 + Math.sin(elapsed * 2.0) * 0.08;
      this.seminarista.rightArm.rotation.set(-0.32 + Math.sin(elapsed * 2.2) * 0.16, 0, 0.12);
      this.seminarista.rightForearm.rotation.x = 0.78 + Math.sin(elapsed * 2.8) * 0.22;
      this.seminarista.leftLeg.rotation.x = 0;
      this.seminarista.rightLeg.rotation.x = 0;
      this.seminarista.leftShin.rotation.x = 0;
      this.seminarista.rightShin.rotation.x = 0;

      this.desidia.group.position.x = THREE.MathUtils.damp(this.desidia.group.position.x, -1.32, 6, dt);
      this.desidia.group.position.y = 0;
      this.desidia.group.position.z = THREE.MathUtils.damp(this.desidia.group.position.z, 0.35, 6, dt);
      this.desidia.group.rotation.y = THREE.MathUtils.damp(
        this.desidia.group.rotation.y,
        Math.PI + 0.28 + Math.sin(elapsed * 0.9 + 1.2) * 0.14,
        5,
        dt,
      );
      this.desidia.bodyPivot.position.y = Math.sin(elapsed * 2.2 + 0.7) * 0.022 + 0.02;
      this.desidia.bodyPivot.rotation.set(-0.08, Math.sin(elapsed * 0.7 + 1) * 0.08, 0);
      this.desidia.head.rotation.set(0.06, Math.sin(elapsed * 0.9 + 1.5) * 0.14, 0);
      this.desidia.rightArm.rotation.set(-0.98 + Math.sin(elapsed * 2.6) * 0.15, 0, 0.12);
      this.desidia.rightForearm.rotation.x = 0.7 + Math.cos(elapsed * 2.6) * 0.12;
      this.desidia.leftArm.rotation.set(Math.sin(elapsed * 2.1) * 0.12, 0, -0.08);
      this.desidia.leftForearm.rotation.x = 0.45;
      this.desidia.leftLeg.rotation.x = 0;
      this.desidia.rightLeg.rotation.x = 0;
      this.desidia.leftShin.rotation.x = 0;
      this.desidia.rightShin.rotation.x = 0;
      if (this.desidia.hourglassGroup) {
        this.desidia.hourglassGroup.rotation.z = Math.sin(elapsed * 3.5) * 0.18;
      }
      if (this.desidia.footAura) {
        this.desidia.footAura.scale.setScalar(1 + Math.sin(elapsed * 4.5) * 0.08);
        this.desidia.footAura.rotation.z = elapsed;
      }
      if (this.desidia.labelSprite) {
        this.desidia.labelSprite.position.y = 2.18 + Math.sin(elapsed * 3.0) * 0.025;
      }

      _vec3B.set(Math.sin(elapsed * 0.4) * 0.22, 1.78, 5.65);
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _vec3B.x, 4, dt);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _vec3B.y, 4, dt);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _vec3B.z, 4, dt);
      this.camera.lookAt(0, 0.12, 0.45);
      return;
    }

    if (this.objectShowcaseGroup) {
      this.objectShowcaseGroup.visible = false;
    }

    const jogPhase = elapsed * 6.4;
    const jSwing = Math.sin(jogPhase);
    const jCos = Math.cos(jogPhase);

    this.seminarista.group.position.set(0.35, 0, -0.4);
    this.seminarista.group.rotation.y = THREE.MathUtils.damp(this.seminarista.group.rotation.y, 0, 6, dt);
    this.seminarista.group.scale.setScalar(1);
    this.seminarista.bodyPivot.position.y = Math.abs(jSwing) * 0.065;
    this.seminarista.bodyPivot.rotation.set(-0.1, -jSwing * 0.08, 0);
    this.seminarista.head.rotation.set(0.05, jSwing * 0.06, 0);
    this.seminarista.leftArm.rotation.set(jSwing * 0.58, 0, -0.05);
    this.seminarista.rightArm.rotation.set(-jSwing * 0.58, 0, 0.05);
    this.seminarista.leftForearm.rotation.x = 0.62 + Math.max(0, jSwing) * 0.35;
    this.seminarista.rightForearm.rotation.x = 0.62 + Math.max(0, -jSwing) * 0.35;
    this.seminarista.leftLeg.rotation.x = -jSwing * 0.54;
    this.seminarista.rightLeg.rotation.x = jSwing * 0.54;
    this.seminarista.leftShin.rotation.x = -0.14 - Math.max(0, -jCos) * 0.65;
    this.seminarista.rightShin.rotation.x = -0.14 - Math.max(0, jCos) * 0.65;

    const dPhase = jogPhase + 0.7;
    const dSwing = Math.sin(dPhase);
    const dCos = Math.cos(dPhase);
    this.desidia.group.position.set(-0.55, 0, 2.2);
    this.desidia.group.rotation.y = THREE.MathUtils.damp(this.desidia.group.rotation.y, 0, 6, dt);
    this.desidia.bodyPivot.position.y = Math.abs(dSwing) * 0.06;
    this.desidia.bodyPivot.rotation.set(-0.16, dSwing * 0.1, 0);
    this.desidia.head.rotation.set(0.08, Math.sin(elapsed * 1.4) * 0.12, 0);
    this.desidia.rightArm.rotation.set(-1.35 + Math.sin(elapsed * 5.2) * 0.25, 0, 0.1);
    this.desidia.rightForearm.rotation.x = 0.72 + Math.cos(elapsed * 5.2) * 0.18;
    this.desidia.leftArm.rotation.set(dSwing * 0.48, 0, -0.08);
    this.desidia.leftForearm.rotation.x = 0.52;
    this.desidia.leftLeg.rotation.x = -dSwing * 0.48;
    this.desidia.rightLeg.rotation.x = dSwing * 0.48;
    this.desidia.leftShin.rotation.x = -0.16 - Math.max(0, -dCos) * 0.6;
    this.desidia.rightShin.rotation.x = -0.16 - Math.max(0, dCos) * 0.6;
    if (this.desidia.footAura) {
      this.desidia.footAura.scale.setScalar(1 + Math.sin(elapsed * 5.0) * 0.08);
      this.desidia.footAura.rotation.z = elapsed * 1.2;
    }
    if (this.desidia.labelSprite) {
      this.desidia.labelSprite.position.y = 2.18 + Math.sin(elapsed * 3.0) * 0.025;
    }

    _vec3B.set(Math.sin(elapsed * 0.65) * 0.65, 3.55, 7.2);
    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _vec3B.x, 3, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _vec3B.y, 3, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _vec3B.z, 3, dt);
    this.camera.lookAt(0, 1.45, -6);
  }

  private updateVictoryShowcase(dt: number, elapsed: number): void {
    this.victoryStageTime += dt;
    const t = this.victoryStageTime;
    const lvlId = this.currentLevel.id;

    if (lvlId === 10 && this.ordinationStage) {
      this.updateOrdinationCeremony(dt, elapsed, t);
      return;
    }

    // Frame Seminarista at center facing camera with distinct level-themed celebration gestures
    this.seminarista.group.position.x = THREE.MathUtils.damp(this.seminarista.group.position.x, 0, 6, dt);
    this.seminarista.group.position.y = 0;
    this.seminarista.group.position.z = THREE.MathUtils.damp(this.seminarista.group.position.z, 0.25, 6, dt);
    this.seminarista.group.rotation.y = THREE.MathUtils.damp(
      this.seminarista.group.rotation.y,
      Math.PI + Math.sin(elapsed * 1.35) * 0.22,
      5,
      dt,
    );
    this.seminarista.group.scale.setScalar(1);
    this.seminarista.leftShin.rotation.x = 0;
    this.seminarista.rightShin.rotation.x = 0;

    if (lvlId === 1 || lvlId === 10) {
      // Joyful Emmaus / Missionary leaps & alternating celebratory arm raises
      const hop = Math.abs(Math.sin(t * 5.2));
      this.seminarista.bodyPivot.position.y = hop * 0.26;
      this.seminarista.bodyPivot.rotation.set(-0.04, Math.sin(t * 2.6) * 0.14, Math.sin(t * 2.6) * 0.07);
      this.seminarista.head.rotation.set(-0.1, Math.sin(t * 2.6) * 0.12, 0);
      this.seminarista.leftArm.rotation.set(-2.5 + Math.sin(t * 10.4) * 0.28, 0, -0.22);
      this.seminarista.rightArm.rotation.set(-2.5 + Math.cos(t * 10.4) * 0.28, 0, 0.22);
      this.seminarista.leftForearm.rotation.x = 0.45 + Math.sin(t * 5.2) * 0.25;
      this.seminarista.rightForearm.rotation.x = 0.45 + Math.cos(t * 5.2) * 0.25;
      this.seminarista.leftLeg.rotation.x = hop > 0.45 ? 0.26 : 0;
      this.seminarista.rightLeg.rotation.x = hop > 0.45 ? -0.22 : 0;
      this.seminarista.leftShin.rotation.x = hop > 0.45 ? -0.55 : -0.08;
      this.seminarista.rightShin.rotation.x = hop > 0.45 ? -0.35 : -0.08;
    } else if (lvlId === 2 || lvlId === 5 || lvlId === 6) {
      // Reverent liturgical orans / upward contemplation & Eucharistic/Marian acclaim
      const sway = Math.sin(t * 2.4);
      this.seminarista.bodyPivot.position.y = Math.abs(Math.sin(t * 3.0)) * 0.08;
      this.seminarista.bodyPivot.rotation.set(0.03, sway * 0.1, 0);
      this.seminarista.head.rotation.set(-0.18 + Math.sin(t * 1.8) * 0.05, sway * 0.1, 0);
      this.seminarista.leftArm.rotation.set(-1.95 + Math.sin(t * 2.8) * 0.18, 0, -0.35);
      this.seminarista.rightArm.rotation.set(-1.95 + Math.sin(t * 2.8) * 0.18, 0, 0.35);
      this.seminarista.leftForearm.rotation.x = 0.65 + Math.sin(t * 2.4) * 0.15;
      this.seminarista.rightForearm.rotation.x = 0.65 + Math.sin(t * 2.4) * 0.15;
      this.seminarista.leftLeg.rotation.x = 0.06;
      this.seminarista.rightLeg.rotation.x = -0.06;
    } else if (lvlId === 3 || lvlId === 4 || lvlId === 7) {
      // Gracious salute & celebratory bow toward wisdom emblem
      const salute = Math.sin(t * 3.2);
      this.seminarista.bodyPivot.position.y = Math.abs(Math.sin(t * 3.2)) * 0.1;
      this.seminarista.bodyPivot.rotation.set(-0.08 + Math.max(0, salute) * 0.12, salute * 0.12, 0);
      this.seminarista.head.rotation.set(-0.08, -salute * 0.14, 0);
      this.seminarista.leftArm.rotation.set(-0.45, 0, -0.12);
      this.seminarista.leftForearm.rotation.x = 0.95;
      this.seminarista.rightArm.rotation.set(-2.25 + salute * 0.35, 0, 0.25);
      this.seminarista.rightForearm.rotation.x = 0.55 + Math.abs(salute) * 0.25;
      this.seminarista.leftLeg.rotation.x = 0.1;
      this.seminarista.rightLeg.rotation.x = -0.1;
    } else {
      // Triumphant dual-fist salute & chest-cross gratitude (L8 & L9)
      const hop = Math.abs(Math.sin(t * 4.4));
      this.seminarista.bodyPivot.position.y = hop * 0.16;
      this.seminarista.bodyPivot.rotation.set(-0.04, Math.sin(t * 2.2) * 0.12, Math.sin(t * 2.2) * 0.05);
      this.seminarista.head.rotation.set(-0.12, Math.sin(t * 2.2) * 0.1, 0);
      this.seminarista.leftArm.rotation.set(-2.35 + Math.sin(t * 4.4) * 0.22, 0, -0.2);
      this.seminarista.rightArm.rotation.set(-2.35 - Math.sin(t * 4.4) * 0.22, 0, 0.2);
      this.seminarista.leftForearm.rotation.x = 0.72;
      this.seminarista.rightForearm.rotation.x = 0.72;
      this.seminarista.leftLeg.rotation.x = Math.sin(t * 4.4) * 0.15;
      this.seminarista.rightLeg.rotation.x = -Math.sin(t * 4.4) * 0.15;
    }

    // Desidia Espiritual retreats defeated & cowers in the background mist
    this.desidia.group.position.x = THREE.MathUtils.damp(this.desidia.group.position.x, -2.15, 3, dt);
    this.desidia.group.position.z = THREE.MathUtils.damp(this.desidia.group.position.z, -8.8, 2.2, dt);
    this.desidia.group.rotation.y = THREE.MathUtils.damp(this.desidia.group.rotation.y, 0.28, 4, dt);
    this.desidia.bodyPivot.position.y = Math.abs(Math.sin(elapsed * 4.0)) * 0.04;
    this.desidia.bodyPivot.rotation.set(0.22, Math.sin(elapsed * 2.0) * 0.1, 0);
    this.desidia.head.rotation.set(0.32, Math.sin(elapsed * 3.0) * 0.18, 0);
    this.desidia.leftArm.rotation.set(0.2 + Math.sin(elapsed * 3.0) * 0.14, 0, -0.15);
    this.desidia.leftForearm.rotation.x = 0.9;
    this.desidia.rightArm.rotation.set(-0.35, 0, 0.18);
    this.desidia.rightForearm.rotation.x = 0.85;
    this.desidia.leftShin.rotation.x = -0.25;
    this.desidia.rightShin.rotation.x = -0.25;
    if (this.desidia.footAura) {
      this.desidia.footAura.scale.setScalar(0.75 + Math.sin(elapsed * 3.0) * 0.06);
    }
    if (this.desidia.labelSprite) {
      this.desidia.labelSprite.position.y = 2.18 + Math.sin(elapsed * 3.0) * 0.025;
    }

    // Level-specific 3D victory emblem & floor stage ring choreography
    if (this.victoryEmblemGroup) {
      this.victoryEmblemGroup.position.y = 2.68 + Math.sin(elapsed * 2.3) * 0.11;

      const stageGroup = this.victoryEmblemGroup.getObjectByName('victory_stage');
      const orbitGroup = this.victoryEmblemGroup.getObjectByName('victory_orbit');
      const ringGroup = this.victoryEmblemGroup.getObjectByName('victory_rings');
      const pulseGroup = this.victoryEmblemGroup.getObjectByName('victory_pulse');

      if (stageGroup) {
        stageGroup.position.y = 0.05 - this.victoryEmblemGroup.position.y;
        stageGroup.rotation.y = elapsed * 0.55;
        stageGroup.scale.setScalar(1 + Math.sin(elapsed * 3.2) * 0.045);
      }

      if (lvlId === 7 && ringGroup) {
        // Armillary spheres rotating across all axes
        ringGroup.rotation.x = elapsed * 0.9;
        ringGroup.rotation.y = elapsed * 1.25;
        ringGroup.rotation.z = elapsed * 0.55;
      } else if (lvlId === 5 && ringGroup) {
        // Liturgical incense rings gently breathing and tilting
        ringGroup.rotation.y = elapsed * 0.8;
        ringGroup.position.y = Math.sin(elapsed * 2.1) * 0.08;
      } else if (lvlId === 8 && ringGroup) {
        // Gothic rose window mandala spinning smoothly
        ringGroup.rotation.z = elapsed * 0.45;
      } else if (lvlId === 10 && ringGroup) {
        // Missionary meridians turning around globe
        ringGroup.rotation.y = elapsed * 0.95;
        ringGroup.rotation.x = Math.sin(elapsed * 0.8) * 0.25;
      } else if (ringGroup) {
        ringGroup.rotation.y = Math.sin(elapsed * 1.1) * 0.35;
        ringGroup.rotation.z = elapsed * 0.35;
      }

      if (orbitGroup) {
        if (lvlId === 2 || lvlId === 6) {
          orbitGroup.rotation.y = elapsed * 1.35;
          orbitGroup.rotation.z = Math.sin(elapsed * 0.9) * 0.18;
        } else {
          orbitGroup.rotation.z = -elapsed * 0.85;
          orbitGroup.rotation.y = Math.sin(elapsed * 0.9) * 0.25;
        }
      }

      if (pulseGroup) {
        const pulseScale = 1 + Math.sin(elapsed * 4.2) * 0.055;
        pulseGroup.scale.setScalar(pulseScale);
        pulseGroup.rotation.y =
          lvlId === 10 || lvlId === 2 ? elapsed * 0.9 : Math.sin(elapsed * 1.2) * 0.26;
      }
    }

    this.victoryBurstAccum += dt;
    if (this.victoryBurstAccum >= 0.46) {
      this.victoryBurstAccum = 0;
      const accentColor =
        lvlId === 5 || lvlId === 8 ? _colorCrimson : lvlId % 2 === 0 ? _colorSky : _colorGold;
      this.emitParticles(
        11,
        (Math.random() - 0.5) * 1.8,
        2.6 + (Math.random() - 0.5) * 0.7,
        -0.4,
        accentColor,
        4.4,
        3.0,
        1.08,
      );
    }

    // Frame characters & emblem in the upper ~48% of the viewport above the bottom Victory Summary card
    _vec3B.set(Math.sin(elapsed * 0.55) * 0.55, 2.05, 5.55);
    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _vec3B.x, 4, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _vec3B.y, 4, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _vec3B.z, 4, dt);
    this.camera.fov = THREE.MathUtils.damp(this.camera.fov, 58, 5, dt);
    this.camera.updateProjectionMatrix();
    this.camera.lookAt(0, 0.72, 0);
  }

  private updateOrdinationCeremony(dt: number, elapsed: number, t: number): void {
    const stage = this.ordinationStage!;
    const newAct: 1 | 2 | 3 | 4 = t < 3.0 ? 1 : t < 6.2 ? 2 : t < 9.4 ? 3 : 4;
    if (newAct !== this.ordinationAct) {
      this.ordinationAct = newAct;
      this.emitHud();
    }

    const sem = this.seminarista;
    sem.group.position.set(0, 0, -0.2);
    sem.group.scale.setScalar(1);

    // Light beams & halo pulse
    for (let i = 0; i < stage.sunbeams.length; i++) {
      stage.sunbeams[i].rotation.z = (i - 1.5) * -0.05 + Math.sin(elapsed * 0.6 + i) * 0.02;
    }
    const haloScale =
      newAct === 2 && t >= 5.3
        ? 1.35 + Math.sin(elapsed * 8) * 0.08
        : 1.0 + Math.sin(elapsed * 2.5) * 0.06;
    stage.blessingHalo.scale.setScalar(haloScale);
    stage.blessingHalo.rotation.z = elapsed * 0.5;

    // 1. Candidate & Vesting Animation across the 4 liturgical acts
    if (newAct === 1) {
      // Act I: Reverent prayer & kneeling before the Bishop for Imposition of Hands
      sem.group.rotation.y = THREE.MathUtils.damp(sem.group.rotation.y, 0.35, 5, dt);
      sem.bodyPivot.position.y = THREE.MathUtils.damp(sem.bodyPivot.position.y, -0.18, 6, dt);
      sem.bodyPivot.rotation.set(-0.14, 0, 0);
      sem.head.rotation.set(0.24, 0, 0);
      sem.leftArm.rotation.set(-0.75, 0, 0.28);
      sem.rightArm.rotation.set(-0.75, 0, -0.28);
      sem.leftForearm.rotation.x = 1.18;
      sem.rightForearm.rotation.x = 1.18;
      sem.leftLeg.rotation.x = 0.65;
      sem.leftShin.rotation.x = -1.45;
      sem.rightLeg.rotation.x = 0.35;
      sem.rightShin.rotation.x = -1.1;

      if (sem.chasubleGroup) sem.chasubleGroup.visible = false;
      if (sem.priestChalice) sem.priestChalice.visible = false;
      stage.descendingChasuble.visible = false;
      if (stage.acolyteLeft.chaliceProp) stage.acolyteLeft.chaliceProp.visible = true;
    } else if (newAct === 2) {
      // Act II: Candidate rises & receives the White-and-Gold Priestly Chasuble
      sem.group.rotation.y = THREE.MathUtils.damp(sem.group.rotation.y, 0.52, 4, dt);
      sem.bodyPivot.position.y = THREE.MathUtils.damp(sem.bodyPivot.position.y, 0, 7, dt);
      sem.bodyPivot.rotation.set(0, 0, 0);
      sem.head.rotation.set(0.06, 0, 0);
      sem.leftLeg.rotation.x = THREE.MathUtils.damp(sem.leftLeg.rotation.x, 0, 7, dt);
      sem.leftShin.rotation.x = THREE.MathUtils.damp(sem.leftShin.rotation.x, 0, 7, dt);
      sem.rightLeg.rotation.x = THREE.MathUtils.damp(sem.rightLeg.rotation.x, 0, 7, dt);
      sem.rightShin.rotation.x = THREE.MathUtils.damp(sem.rightShin.rotation.x, 0, 7, dt);
      sem.leftArm.rotation.set(-0.45, 0, 0.2);
      sem.rightArm.rotation.set(-0.45, 0, -0.2);
      sem.leftForearm.rotation.x = 0.95;
      sem.rightForearm.rotation.x = 0.95;

      const vestProgress = THREE.MathUtils.clamp((t - 3.0) / 2.4, 0, 1);
      const eased = 1 - Math.pow(1 - vestProgress, 3);
      if (vestProgress < 1) {
        stage.descendingChasuble.visible = true;
        stage.descendingChasuble.position.set(0, THREE.MathUtils.lerp(2.8, 0.02, eased), -0.2);
        stage.descendingChasuble.rotation.y = sem.group.rotation.y;
      } else {
        stage.descendingChasuble.visible = false;
        if (sem.chasubleGroup) sem.chasubleGroup.visible = true;
        if (sem.mantleGroup) sem.mantleGroup.visible = false;
        if (!this.ordinationVestedChimePlayed) {
          this.ordinationVestedChimePlayed = true;
          seminaryAudio.playPowerup();
          seminaryAudio.playBellToll(false);
          this.emitParticles(32, 0, 1.55, -0.2, _colorGold, 5.2, 4.2, 1.35);
        }
      }
    } else if (newAct === 3) {
      // Act III: Newly Ordained Priest turns to the congregation, lifting Chalice & giving First Blessing
      if (sem.chasubleGroup) sem.chasubleGroup.visible = true;
      if (sem.mantleGroup) sem.mantleGroup.visible = false;
      if (sem.priestChalice) sem.priestChalice.visible = true;
      stage.descendingChasuble.visible = false;
      if (stage.acolyteLeft.chaliceProp) stage.acolyteLeft.chaliceProp.visible = false;

      sem.group.rotation.y = THREE.MathUtils.damp(
        sem.group.rotation.y,
        Math.PI + Math.sin(elapsed * 0.9) * 0.14,
        4.5,
        dt,
      );
      sem.bodyPivot.position.y = Math.sin(elapsed * 2.4) * 0.02 + 0.02;
      sem.bodyPivot.rotation.set(-0.02, Math.sin(elapsed * 1.1) * 0.08, 0);
      sem.head.rotation.set(-0.08, Math.sin(elapsed * 1.1) * 0.12, 0);
      sem.leftArm.rotation.set(-1.35 + Math.sin(elapsed * 3.0) * 0.12, 0, -0.25);
      sem.leftForearm.rotation.x = 0.72;
      sem.rightArm.rotation.set(-1.72 + Math.sin(elapsed * 2.2) * 0.1, 0, 0.18);
      sem.rightForearm.rotation.x = 0.85;
      sem.leftLeg.rotation.x = 0;
      sem.rightLeg.rotation.x = 0;
      sem.leftShin.rotation.x = 0;
      sem.rightShin.rotation.x = 0;
    } else {
      // Act IV: Joyful thanksgiving & full cathedral celebration!
      if (sem.chasubleGroup) sem.chasubleGroup.visible = true;
      if (sem.mantleGroup) sem.mantleGroup.visible = false;
      if (sem.priestChalice) sem.priestChalice.visible = true;
      stage.descendingChasuble.visible = false;
      if (stage.acolyteLeft.chaliceProp) stage.acolyteLeft.chaliceProp.visible = false;

      sem.group.rotation.y = THREE.MathUtils.damp(
        sem.group.rotation.y,
        Math.PI + Math.sin(elapsed * 1.15) * 0.22,
        4.5,
        dt,
      );
      const hop = Math.abs(Math.sin(t * 4.2));
      sem.bodyPivot.position.y = hop * 0.12;
      sem.bodyPivot.rotation.set(-0.03, Math.sin(t * 2.1) * 0.1, 0);
      sem.head.rotation.set(-0.1, Math.sin(t * 2.1) * 0.14, 0);
      sem.leftArm.rotation.set(-2.15 + Math.sin(t * 6.4) * 0.24, 0, -0.28);
      sem.leftForearm.rotation.x = 0.55;
      sem.rightArm.rotation.set(-1.85 + Math.cos(t * 4.2) * 0.16, 0, 0.24);
      sem.rightForearm.rotation.x = 0.78;
      sem.leftLeg.rotation.x = Math.sin(t * 4.2) * 0.1;
      sem.rightLeg.rotation.x = -Math.sin(t * 4.2) * 0.1;
      sem.leftShin.rotation.x = 0;
      sem.rightShin.rotation.x = 0;
    }

    // 2. Bishop & Acolytes Animation
    const bishop = stage.bishop;
    bishop.group.position.z = newAct <= 2 ? THREE.MathUtils.damp(bishop.group.position.z, -1.5, 4, dt) : THREE.MathUtils.damp(bishop.group.position.z, -2.35, 3, dt);
    bishop.group.rotation.y = newAct <= 2 ? -0.36 : -0.1;
    if (newAct === 1) {
      bishop.rightArm.rotation.set(-1.38, 0, -0.15);
      bishop.rightForearm.rotation.x = 0.65;
      bishop.leftArm.rotation.set(-0.68, 0, 0.1);
      bishop.leftForearm.rotation.x = 0.85;
      bishop.head.rotation.set(0.14, 0, 0);
    } else if (newAct === 2) {
      bishop.rightArm.rotation.set(-1.45 + Math.sin(elapsed * 3) * 0.1, 0, -0.12);
      bishop.rightForearm.rotation.x = 0.72;
      bishop.leftArm.rotation.set(-0.9, 0, 0.12);
      bishop.leftForearm.rotation.x = 0.78;
      bishop.head.rotation.set(0.08, 0, 0);
    } else {
      // Bishop rejoices & raises crosier/hand in celebration
      bishop.rightArm.rotation.set(-2.05 + Math.sin(elapsed * 5.2) * 0.24, 0, -0.2);
      bishop.rightForearm.rotation.x = 0.6;
      bishop.leftArm.rotation.set(-0.82 + Math.cos(elapsed * 4.2) * 0.14, 0, 0.12);
      bishop.leftForearm.rotation.x = 0.85;
      bishop.head.rotation.set(-0.08, Math.sin(elapsed * 1.4) * 0.14, 0);
    }

    // Acolytes applaud & celebrate in Acts 3 & 4
    const celebrateFactor = newAct >= 3 ? 1 : 0;
    stage.acolyteLeft.leftArm.rotation.x = celebrateFactor
      ? -2.1 + Math.sin(elapsed * 6.8) * 0.35
      : -0.65;
    stage.acolyteLeft.rightArm.rotation.x = celebrateFactor
      ? -2.1 + Math.cos(elapsed * 6.8) * 0.35
      : -0.65;
    stage.acolyteRight.leftArm.rotation.x = celebrateFactor
      ? -2.2 + Math.cos(elapsed * 7.2) * 0.38
      : -0.3;
    stage.acolyteRight.rightArm.rotation.x = celebrateFactor
      ? -2.2 + Math.sin(elapsed * 7.2) * 0.38
      : -0.3;

    // 3. Congregation Crowd Animation (reverent awe -> standing ovation, clapping & cheering!)
    for (let i = 0; i < stage.crowd.length; i++) {
      const p = stage.crowd[i];
      if (newAct <= 2) {
        p.group.position.y = p.baseY + Math.sin(elapsed * 2.0 + p.phase) * 0.015;
        p.head.rotation.x = newAct === 1 ? 0.12 : -0.05;
        p.leftArm.rotation.set(-0.55, 0, 0.18);
        p.rightArm.rotation.set(-0.55, 0, -0.18);
      } else {
        const bounceFreq = newAct === 4 ? 6.5 : 4.6;
        const bounceAmp = newAct === 4 ? 0.14 : 0.06;
        p.group.position.y = p.baseY + Math.abs(Math.sin(elapsed * bounceFreq + p.phase)) * bounceAmp;
        p.head.rotation.set(-0.1, Math.sin(elapsed * 2.4 + p.phase) * 0.18, 0);
        p.leftArm.rotation.set(
          -2.25 + Math.sin(elapsed * 7.6 + p.phase) * 0.42,
          0,
          -0.18,
        );
        p.rightArm.rotation.set(
          -2.25 + Math.cos(elapsed * 7.6 + p.phase) * 0.42,
          0,
          0.18,
        );
      }
    }

    // Celebratory golden & white confetti/sparks rising through the sunbeams
    this.victoryBurstAccum += dt;
    const burstInterval = newAct >= 3 ? 0.24 : 0.55;
    if (this.victoryBurstAccum >= burstInterval) {
      this.victoryBurstAccum = 0;
      const color = Math.random() < 0.65 ? _colorGold : _colorSky;
      this.emitParticles(
        newAct >= 3 ? 12 : 6,
        (Math.random() - 0.5) * 5.2,
        1.8 + Math.random() * 1.4,
        (Math.random() - 0.5) * 4.5,
        color,
        5.5,
        3.4,
        1.1,
      );
    }

    // 4. Sweeping Cathedral Cinematography
    if (newAct === 1) {
      _vec3A.set(2.35, 1.95, 2.3);
      _vec3B.set(0.2, 1.15, -1.6);
    } else if (newAct === 2) {
      _vec3A.set(1.95, 1.85, 2.15);
      _vec3B.set(0.05, 1.25, -0.45);
    } else if (newAct === 3) {
      _vec3A.set(-1.95, 2.3, -3.15);
      _vec3B.set(0.1, 1.18, 2.2);
    } else {
      const panX = Math.sin((t - 9.4) * 0.42) * 2.35;
      _vec3A.set(panX, 2.35 + Math.sin(elapsed * 0.7) * 0.14, -3.05);
      _vec3B.set(0, 1.15, 2.5);
    }

    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _vec3A.x, 2.6, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _vec3A.y, 2.6, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _vec3A.z, 2.6, dt);
    this.camera.fov = THREE.MathUtils.damp(this.camera.fov, newAct >= 3 ? 62 : 56, 3, dt);
    this.camera.updateProjectionMatrix();
    this.camera.lookAt(_vec3B);
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(cb, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 5);
    } else {
      this.frameId = window.setTimeout(cb, 80);
    }
  }

  private tick = (): void => {
    if (this.disposed) return;

    const rawDt = this.clock.getDelta();
    const dt = Math.min(rawDt, 0.06);
    const elapsed = this.clock.elapsedTime;

    if (this.phase === 'playing') {
      this.updatePlaying(dt, elapsed);
      this.animateEnvironmentProps(elapsed);
      this.updateParticles(dt);
      this.updateSpeedStreaks(dt);
      this.updateAmbientParticles(dt, elapsed);
      this.hudEmitAccum += dt;
      if (this.hudEmitAccum >= 0.065) {
        this.hudEmitAccum = 0;
        this.emitHud();
      }
    } else if (this.phase === 'quiz' && this.quiz) {
      if (this.quiz.outcome === 'pending') {
        this.quiz.timeLeft = Math.max(0, this.quiz.timeLeft - dt);
        if (this.quiz.timeLeft <= 0) {
          this.quiz.outcome = 'timeout';
          this.quizTotalCount += 1;
          this.quizResolveTimer = 0.95;
          this.multiplier = 1;
          this.comboCharge = 0;
          this.comboTimer = 0;
          this.desidiaDist = 1.65;
          this.desidiaAlertTimer = 6.0;
          seminaryAudio.playStumble();
        }
        this.hudEmitAccum += dt;
        if (this.hudEmitAccum >= 0.08) {
          this.hudEmitAccum = 0;
          this.emitHud();
        }
      } else {
        this.quizResolveTimer -= dt;
        if (this.quizResolveTimer <= 0) {
          this.finishQuizAndResume();
        }
      }
    } else if (this.phase === 'menu') {
      this.updateMenuShowcase(dt, elapsed);
      this.animateEnvironmentProps(elapsed);
      this.updateSpeedStreaks(dt);
      this.updateAmbientParticles(dt, elapsed);
    } else if (this.phase === 'victory') {
      this.updateVictoryShowcase(dt, elapsed);
      this.animateEnvironmentProps(elapsed);
      this.updateParticles(dt);
      this.updateAmbientParticles(dt, elapsed);
    }

    if (this.renderer && this.scene && this.camera) {
      this.renderer.render(this.scene, this.camera);
    }

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private emitHud(): void {
    const chaseDanger = THREE.MathUtils.clamp(
      1 - (this.desidiaDist - 1.4) / (4.1 - 1.4),
      0,
      1,
    );

    this.onHudUpdate({
      phase: this.phase,
      levelId: this.currentLevel.id,
      levelTitle: this.currentLevel.title,
      targetDistance: this.currentLevel.targetDistance,
      score: Math.floor(this.score),
      bestScore: this.bestScore,
      distanceMeters: Math.floor(this.distanceMeters),
      medals: this.medals,
      totalMedals: this.totalMedals,
      completedLevels: [...this.completedLevels],
      seminaristaSkinId: this.seminaristaSkinId,
      desidiaSkinId: this.desidiaSkinId,
      objectSkinId: this.objectSkinId,
      speedKmh: Math.round(this.speed * 2.4),
      multiplier: this.multiplier,
      maxMultiplier: this.maxMultiplier,
      multiplierProgress: Math.min(1, this.comboTimer / 3.6),
      chaseDanger,
      caughtReason: this.caughtReason,
      activePowerups: { ...this.activePowerups },
      quiz: this.quiz ? { ...this.quiz } : null,
      quizCorrectCount: this.quizCorrectCount,
      quizTotalCount: this.quizTotalCount,
      ordinationAct: this.ordinationAct,
      webglError: this.webglError,
    });
  }

  public dispose(): void {
    this.disposed = true;
    seminaryAudio.stopMusic();
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);

    const dom = this.renderer?.domElement;
    if (dom) {
      dom.removeEventListener('pointerdown', this.handlePointerDown);
      dom.removeEventListener('webglcontextlost', this.handleContextLost);
      dom.removeEventListener('webglcontextrestored', this.handleContextRestored);
      if (dom.parentNode === this.container) {
        this.container.removeChild(dom);
      }
    }

    this.scene?.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry?.dispose();
      }
    });

    this.ordinationStage?.extraMaterials.forEach((m) => m.dispose());
    this.envRenderTarget?.dispose();
    this.skyTexture?.dispose();
    this.mats?.dispose();
    this.textures?.dispose();
    this.renderer?.dispose();
  }
}
