import * as THREE from 'three';
import { TURNTABLE_ANGLES } from '../data/leicaData';

export interface StageShotSpec {
  id: string;
  url: string;
  baseScale: number;
  offsetX: number;
  offsetY: number;
  mobileScale: number;
  mobileOffsetX: number;
  tiltY: number;
  tiltX: number;
}

/**
 * 6 Crisp Assembled Keyframes (Zero floating intermediate screw cuts!).
 * Step 0..5 correspond cleanly to Chapters 01..06; Step 06 uses the dedicated 8-angle 360° real studio turntable.
 */
export const STAGE_SHOTS: StageShotSpec[] = [
  // 0: Step 01 — Full Exploded Blueprint (Clean screw-free edition)
  {
    id: 'exploded',
    url: './assets/leica/01b-exploded-clean.jpg',
    baseScale: 0.94,
    offsetX: 0.13,
    offsetY: 0.02,
    mobileScale: 1.06,
    mobileOffsetX: -0.011,
    tiltY: -0.025,
    tiltX: 0.012
  },
  // 1: Step 02 — 47.3MP CMOS Sensor & Maestro II (Clean screw-free edition)
  {
    id: 'sensor',
    url: './assets/leica/02c-sensor-clean.jpg',
    baseScale: 0.96,
    offsetX: -0.06,
    offsetY: 0.02,
    mobileScale: 1.6,
    mobileOffsetX: 0.146,
    tiltY: 0.025,
    tiltX: 0.01
  },
  // 2: Step 03 — IP52 Weather Sealing & 3.68M OLED EVF (4x Supersampled DIN Laser-Engraved Rear)
  {
    id: 'chassis',
    url: './assets/leica/03c-rear-engraved.jpg',
    baseScale: 0.96,
    offsetX: 0.0,
    offsetY: 0.01,
    mobileScale: 1.46,
    mobileOffsetX: -0.131,
    tiltY: -0.015,
    tiltX: 0.008
  },
  // 3: Step 04 — Summilux 28mm f/1.7 ASPH. Lens Fully Assembled
  {
    id: 'optics',
    url: './assets/leica/04b-lens-locked.jpg',
    baseScale: 0.96,
    offsetX: -0.06,
    offsetY: 0.02,
    mobileScale: 1.52,
    mobileOffsetX: 0.119,
    tiltY: 0.025,
    tiltX: 0.01
  },
  // 4: Step 05 — Darkened Front Leica Q2 behind dedicated 28-75mm Viewfinder Simulator
  {
    id: 'framelines',
    url: './assets/leica/05b-front-optics.jpg',
    baseScale: 0.9,
    offsetX: 0.0,
    offsetY: 0.02,
    mobileScale: 1.38,
    mobileOffsetX: -0.102,
    tiltY: 0.0,
    tiltX: 0.0
  },
  // 5: Step 06 — Complete Real Leica Q2 Finale (Hero 45° fallback before 8-angle spin settles)
  {
    id: 'complete',
    url: './assets/leica/spin360/045.jpg',
    baseScale: 0.92,
    offsetX: 0.0,
    offsetY: 0.115,
    mobileScale: 1.48,
    mobileOffsetX: 0.0,
    tiltY: -0.012,
    tiltX: 0.006
  }
];

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/**
 * Ultra-Clean 60fps/120fps Lossless Photorealistic Studio Shader:
 * - Zero blur, zero chromatic aberration, zero destructive alpha holes.
 * - Pure #000000 studio void seamless integration.
 * - uScalePush controls subtle optical push on step changes (0.0 during 360° turntable scrubbing for rock-steady axis).
 */
const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform sampler2D uTexA;
  uniform sampler2D uTexB;
  uniform float uMix;
  uniform float uScalePush;
  uniform vec2 uPointer;
  uniform float uZoomA;
  uniform float uZoomB;
  uniform vec2 uOffsetA;
  uniform vec2 uOffsetB;
  uniform float uDimFactor;
  uniform float uRedPulse;

  varying vec2 vUv;

  float getLuma(vec3 c) {
    return dot(c, vec3(0.299, 0.587, 0.114));
  }

  vec3 sampleCrisp(sampler2D tex, vec2 baseUv, vec2 ptr) {
    if (baseUv.x < 0.002 || baseUv.x > 0.998 || baseUv.y < 0.002 || baseUv.y > 0.998) {
      return vec3(0.0);
    }
    vec3 c0 = texture2D(tex, baseUv).rgb;
    float depth = smoothstep(0.04, 0.72, getLuma(c0));
    vec2 uv = clamp(baseUv - ptr * (0.007 * (depth - 0.2)), 0.002, 0.998);
    vec2 e = smoothstep(vec2(0.0), vec2(0.025, 0.03), baseUv) * smoothstep(vec2(0.0), vec2(0.025, 0.03), 1.0 - baseUv);
    return texture2D(tex, uv).rgb * (e.x * e.y);
  }

  void main() {
    float m = clamp(uMix, 0.0, 1.0);
    float smoothM = m * m * (3.0 - 2.0 * m);

    float scaleA = uZoomA * (1.0 + smoothM * uScalePush);
    float scaleB = uZoomB * (1.0 - (1.0 - smoothM) * uScalePush);

    vec2 uvA = (vUv - 0.5) / scaleA + 0.5 - uOffsetA;
    vec2 uvB = (vUv - 0.5) / scaleB + 0.5 - uOffsetB;

    vec3 colA = sampleCrisp(uTexA, uvA, uPointer);
    vec3 colB = sampleCrisp(uTexB, uvB, uPointer);
    vec3 color = mix(colA, colB, smoothM);

    if (uRedPulse > 0.001) {
      float redDetect = smoothstep(0.18, 0.42, color.r - max(color.g, color.b));
      color += vec3(0.20, 0.01, 0.02) * redDetect * uRedPulse;
    }

    color *= (1.0 - uDimFactor);
    gl_FragColor = vec4(color, 1.0);
  }
`;

function easeInOutCubic(x: number): number {
  const c = Math.min(1, Math.max(0, x));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function normalizeDeg(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

export class PhotorealLeicaStage {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly planeMesh: THREE.Mesh;
  private readonly material: THREE.ShaderMaterial;
  private readonly textures: THREE.Texture[] = [];
  private readonly spinTextures: THREE.Texture[] = [];

  // 60fps/120fps silky S-curve transition state between exact shot indices
  private fromShotIdx = 0;
  private toShotIdx = 0;
  private transitionProgress = 1.0;
  private transitionDuration = 0.88;

  // Step 06 Crisp 8-Angle Real Studio 360° Turntable state (ZERO double-exposure ghosting!)
  private inFinaleMode = false;
  private spinDeg = 45;
  private targetSpinDeg = 45;
  private lastDetentIdx = 1;
  private lastReportedDeg = 45;
  private onSpinChange?: (deg: number, detentTick: boolean) => void;
  private onDragSpinDelta?: (deltaDeg: number) => void;

  // Pointer parallax & drag tilt
  private pointerX = 0;
  private pointerY = 0;
  private smoothPointerX = 0;
  private smoothPointerY = 0;
  private dragTiltX = 0;
  private dragTiltY = 0;
  private smoothDragTiltX = 0;
  private smoothDragTiltY = 0;
  private isDragging = false;
  private lastX = 0;
  private lastY = 0;

  private isDisposed = false;
  private smoothDimFactor = 0;
  public currentOffsetX = 0;
  public currentOffsetY = 0;
  public currentZoom = 1;

  constructor(
    canvas: HTMLCanvasElement,
    onSpinChange?: (deg: number, detentTick: boolean) => void,
    onDragSpinDelta?: (deltaDeg: number) => void
  ) {
    this.onSpinChange = onSpinChange;
    this.onDragSpinDelta = onDragSpinDelta;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance'
    });
    this.renderer.setClearColor(0x000000, 1);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x000000);

    this.camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.1, 100);
    this.camera.position.set(0, 0, 12.6);

    const placeholder = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
    placeholder.needsUpdate = true;
    for (let i = 0; i < STAGE_SHOTS.length; i++) {
      this.textures.push(placeholder);
    }
    for (let i = 0; i < TURNTABLE_ANGLES.length; i++) {
      this.spinTextures.push(placeholder);
    }

    this.material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: false,
      depthWrite: false,
      uniforms: {
        uTexA: { value: placeholder },
        uTexB: { value: placeholder },
        uMix: { value: 1 },
        uScalePush: { value: 0.045 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uZoomA: { value: 1 },
        uZoomB: { value: 1 },
        uOffsetA: { value: new THREE.Vector2(0, 0) },
        uOffsetB: { value: new THREE.Vector2(0, 0) },
        uDimFactor: { value: 0 },
        uRedPulse: { value: 0 }
      }
    });

    this.planeMesh = new THREE.Mesh(new THREE.PlaneGeometry(16, 9, 1, 1), this.material);
    this.scene.add(this.planeMesh);

    this.loadAllTextures();
    this.bindInputListeners(canvas);
    this.updateCameraScaleForViewport();
  }

  private configureTexture(tex: THREE.Texture, maxAniso: number): void {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = Math.min(16, maxAniso);
    tex.generateMipmaps = true;
    tex.needsUpdate = true;
  }

  private loadAllTextures(): void {
    const loader = new THREE.TextureLoader();
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();

    STAGE_SHOTS.forEach((shot, idx) => {
      loader.load(shot.url, (tex) => {
        if (this.isDisposed) {
          tex.dispose();
          return;
        }
        this.configureTexture(tex, maxAniso);
        this.textures[idx] = tex;
      });
    });

    TURNTABLE_ANGLES.forEach((angle, idx) => {
      loader.load(angle.url, (tex) => {
        if (this.isDisposed) {
          tex.dispose();
          return;
        }
        this.configureTexture(tex, maxAniso);
        this.spinTextures[idx] = tex;
      });
    });
  }

  private bindInputListeners(canvas: HTMLCanvasElement): void {
    window.addEventListener('pointermove', this.onPointerMove, { passive: true });
    canvas.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('resize', this.onResize);
  }

  private onPointerMove = (e: PointerEvent): void => {
    this.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
    this.pointerY = -((e.clientY / window.innerHeight) * 2 - 1);

    if (this.isDragging) {
      const dx = e.clientX - this.lastX;
      const dy = e.clientY - this.lastY;
      this.lastX = e.clientX;
      this.lastY = e.clientY;

      if (this.inFinaleMode) {
        // Desktop horizontal studio drag delegates cleanly to the unified scroll-orbit state
        if (this.onDragSpinDelta) {
          this.onDragSpinDelta(dx * 0.42);
        } else {
          this.targetSpinDeg += dx * 0.42;
        }
        this.dragTiltY = THREE.MathUtils.clamp(this.dragTiltY - dy * 0.0012, -0.09, 0.09);
      } else {
        this.dragTiltX = THREE.MathUtils.clamp(this.dragTiltX + dx * 0.002, -0.22, 0.22);
        this.dragTiltY = THREE.MathUtils.clamp(this.dragTiltY - dy * 0.0015, -0.14, 0.14);
      }
    }
  };

  private onPointerDown = (e: PointerEvent): void => {
    // Touch gestures on Step 06 are handled by main.ts's unified scroll-to-spin handler (no double-counting)
    if (e.pointerType === 'touch') return;
    e.preventDefault();
    window.getSelection()?.removeAllRanges();
    this.isDragging = true;
    this.lastX = e.clientX;
    this.lastY = e.clientY;
  };

  private onPointerUp = (): void => {
    if (this.isDragging && this.inFinaleMode && !this.onDragSpinDelta) {
      // Magnetically settle onto the nearest crisp 45° studio photograph
      this.targetSpinDeg = Math.round(this.targetSpinDeg / 45) * 45;
    }
    this.isDragging = false;
  };

  private updateCameraScaleForViewport(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const aspect = w / Math.max(1, h);
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();

    const vFovRad = THREE.MathUtils.degToRad(this.camera.fov);
    const neededDistH = 9.0 / (2 * Math.tan(vFovRad / 2));
    const neededDistW = 16.0 / (2 * Math.tan(vFovRad / 2) * aspect);
    this.camera.position.z = Math.max(neededDistH, neededDistW) * 1.03;
  }

  public onResize = (): void => {
    if (this.isDisposed) return;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.updateCameraScaleForViewport();
  };

  /**
   * Triggers a silky 60/120fps animated snap to a target shot index (0..5).
   * Pass snapImmediately=true when swapping shots under a dimmed blackout (e.g., exiting Step 05).
   */
  public goToShot(shotIdx: number, duration = 0.88, snapImmediately = false, initialOrbitDeg = 0): void {
    const clamped = Math.min(STAGE_SHOTS.length - 1, Math.max(0, shotIdx));
    this.inFinaleMode = clamped === 5;
    if (clamped === 5) {
      const startDeg = 45 + initialOrbitDeg;
      this.spinDeg = startDeg;
      this.targetSpinDeg = startDeg;
      this.lastDetentIdx = ((Math.round(normalizeDeg(startDeg) / 45) % TURNTABLE_ANGLES.length) + TURNTABLE_ANGLES.length) % TURNTABLE_ANGLES.length;
      this.lastReportedDeg = normalizeDeg(startDeg);
    }
    if (snapImmediately) {
      this.fromShotIdx = clamped;
      this.toShotIdx = clamped;
      this.transitionProgress = 1.0;
      return;
    }
    if (clamped === this.toShotIdx && this.transitionProgress >= 0.99) return;
    this.fromShotIdx = this.toShotIdx;
    this.toShotIdx = clamped;
    this.transitionProgress = 0.0;
    this.transitionDuration = duration;
  }

  /**
   * Drives the Step 06 8-angle turntable directly from continuous scroll orbit progress (0°..360° relative to Hero 45°).
   */
  public setScrollOrbit(orbitDeg: number, immediate = false): void {
    this.inFinaleMode = true;
    const clamped = Math.min(360, Math.max(0, orbitDeg));
    const target = 45 + clamped;
    this.targetSpinDeg = target;
    if (immediate) {
      this.spinDeg = target;
      const norm = normalizeDeg(target);
      this.lastDetentIdx = ((Math.round(norm / 45) % TURNTABLE_ANGLES.length) + TURNTABLE_ANGLES.length) % TURNTABLE_ANGLES.length;
      this.lastReportedDeg = Math.round(norm);
    }
  }

  public getSpinDegrees(): number {
    return normalizeDeg(this.spinDeg);
  }

  public isSettled(): boolean {
    return this.transitionProgress >= 0.72;
  }

  public resetTilt(): void {
    this.dragTiltX = 0;
    this.dragTiltY = 0;
  }

  public projectNormalizedPoint(nx: number, ny: number): { x: number; y: number; visible: boolean } {
    const u = (nx - 0.5 + this.currentOffsetX) * this.currentZoom + 0.5;
    const v = (1.0 - ny - 0.5 + this.currentOffsetY) * this.currentZoom + 0.5;

    const localX = (u - 0.5) * 16;
    const localY = (v - 0.5) * 9;
    const worldPt = new THREE.Vector3(localX, localY, 0);
    this.planeMesh.localToWorld(worldPt);
    worldPt.project(this.camera);

    const visible = worldPt.z > -1 && worldPt.z < 1;
    const x = (worldPt.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-worldPt.y * 0.5 + 0.5) * window.innerHeight;
    return { x, y, visible };
  }

  public render(deltaSec: number, elapsedTime: number, dimFactor = 0): void {
    if (this.isDisposed) return;

    if (this.transitionProgress < 1.0) {
      this.transitionProgress = Math.min(1.0, this.transitionProgress + deltaSec / Math.max(0.1, this.transitionDuration));
    }

    this.smoothPointerX += (this.pointerX - this.smoothPointerX) * 0.07;
    this.smoothPointerY += (this.pointerY - this.smoothPointerY) * 0.07;
    if (!this.isDragging) {
      this.dragTiltX *= 0.93;
      this.dragTiltY *= 0.93;
    }
    this.smoothDragTiltX += (this.dragTiltX - this.smoothDragTiltX) * 0.09;
    this.smoothDragTiltY += (this.dragTiltY - this.smoothDragTiltY) * 0.09;

    const breathe = Math.sin(elapsedTime * 0.65) * 0.004;
    const isPortraitMobile = window.innerWidth <= 960 && window.innerHeight > window.innerWidth;
    const vFovRad = THREE.MathUtils.degToRad(this.camera.fov);
    const visibleHalfH = this.camera.position.z * Math.tan(vFovRad / 2);
    // On portrait phones, lift the 16:9 studio canvas cleanly into the upper showcase half above the story card
    const mobileLiftY = isPortraitMobile ? visibleHalfH * 0.34 : 0;

    if (this.inFinaleMode && this.transitionProgress >= 0.99) {
      // Dedicated crisp 8-angle real studio 360° turntable — hard single-frame stepping (ZERO ghosting!)
      const count = TURNTABLE_ANGLES.length;
      const stepDeg = 360 / count;

      const damp = Math.min(1, deltaSec * 16.0);
      this.spinDeg += (this.targetSpinDeg - this.spinDeg) * damp;

      const normDeg = normalizeDeg(this.spinDeg);
      const nearestIdx = ((Math.round(normDeg / stepDeg) % count) + count) % count;
      const snappedDeg = nearestIdx * stepDeg;

      // Subtle tactile 3D parallax lean within each 45° sector (never blurs or double-exposes!)
      const rawDelta = ((normDeg - snappedDeg + 540) % 360) - 180;
      const sectorLean = THREE.MathUtils.clamp(rawDelta / (stepDeg * 0.5), -1, 1);

      const detentChanged = nearestIdx !== this.lastDetentIdx;
      if (detentChanged) {
        this.lastDetentIdx = nearestIdx;
      }
      if (detentChanged || snappedDeg !== this.lastReportedDeg) {
        this.lastReportedDeg = snappedDeg;
        this.onSpinChange?.(snappedDeg, detentChanged);
      }

      const zoom = (isPortraitMobile ? 1.48 : 0.92) + breathe;
      const offY = isPortraitMobile ? 0.0 : 0.115;
      const activeTex = this.spinTextures[nearestIdx];
      this.material.uniforms.uTexA.value = activeTex;
      this.material.uniforms.uTexB.value = activeTex;
      this.material.uniforms.uMix.value = 0.0;
      this.material.uniforms.uScalePush.value = 0.0;
      this.material.uniforms.uZoomA.value = zoom;
      this.material.uniforms.uZoomB.value = zoom;
      this.material.uniforms.uOffsetA.value.set(0.0, offY);
      this.material.uniforms.uOffsetB.value.set(0.0, offY);

      this.planeMesh.rotation.y = sectorLean * 0.075 + this.smoothPointerX * 0.028;
      this.planeMesh.rotation.x = -this.smoothPointerY * 0.02 - this.smoothDragTiltY * 0.35;
      this.currentOffsetX = 0.0;
      this.currentOffsetY = offY;
      this.currentZoom = zoom;
    } else {
      const mixVal = easeInOutCubic(this.transitionProgress);
      const shotA = STAGE_SHOTS[this.fromShotIdx];
      const shotB = STAGE_SHOTS[this.toShotIdx];
      const narrow = window.innerWidth < 1120 ? 0.35 : 1.0;

      const offAX = isPortraitMobile ? shotA.mobileOffsetX : shotA.offsetX * narrow;
      const offAY = isPortraitMobile ? 0.0 : shotA.offsetY;
      const offBX = isPortraitMobile ? shotB.mobileOffsetX : shotB.offsetX * narrow;
      const offBY = isPortraitMobile ? 0.0 : shotB.offsetY;
      const zoomA = (isPortraitMobile ? shotA.mobileScale : shotA.baseScale) + breathe;
      const zoomB = (isPortraitMobile ? shotB.mobileScale : shotB.baseScale) + breathe;

      this.material.uniforms.uTexA.value = this.textures[this.fromShotIdx];
      this.material.uniforms.uTexB.value = this.textures[this.toShotIdx];
      this.material.uniforms.uMix.value = mixVal;
      this.material.uniforms.uScalePush.value = 0.045;
      this.material.uniforms.uZoomA.value = zoomA;
      this.material.uniforms.uZoomB.value = zoomB;
      this.material.uniforms.uOffsetA.value.set(offAX, offAY);
      this.material.uniforms.uOffsetB.value.set(offBX, offBY);

      const targetTiltY = THREE.MathUtils.lerp(shotA.tiltY, shotB.tiltY, mixVal);
      const targetTiltX = THREE.MathUtils.lerp(shotA.tiltX, shotB.tiltX, mixVal);
      this.planeMesh.rotation.y = targetTiltY + this.smoothPointerX * 0.04 + this.smoothDragTiltX * 0.65;
      this.planeMesh.rotation.x = targetTiltX - this.smoothPointerY * 0.028 - this.smoothDragTiltY * 0.5;

      this.currentOffsetX = THREE.MathUtils.lerp(offAX, offBX, mixVal);
      this.currentOffsetY = THREE.MathUtils.lerp(offAY, offBY, mixVal);
      this.currentZoom = THREE.MathUtils.lerp(zoomA, zoomB, mixVal);
    }

    this.material.uniforms.uPointer.value.set(
      this.smoothPointerX * 0.42 + this.smoothDragTiltX * 1.4,
      this.smoothPointerY * 0.32 + this.smoothDragTiltY * 1.3
    );
    this.smoothDimFactor += (dimFactor - this.smoothDimFactor) * 0.14;
    this.material.uniforms.uDimFactor.value = this.smoothDimFactor;
    this.material.uniforms.uRedPulse.value =
      this.inFinaleMode ? 0.28 + Math.sin(elapsedTime * 2.0) * 0.16 : 0.0;
    this.planeMesh.position.y = mobileLiftY + Math.sin(elapsedTime * 0.85) * 0.02;

    this.renderer.render(this.scene, this.camera);
  }

  public dispose(): void {
    this.isDisposed = true;
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('resize', this.onResize);
    this.textures.forEach((t) => t.dispose());
    this.spinTextures.forEach((t) => t.dispose());
    this.planeMesh.geometry.dispose();
    this.material.dispose();
    this.renderer.dispose();
  }
}
