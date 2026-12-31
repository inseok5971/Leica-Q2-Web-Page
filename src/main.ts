import './styles/main.css';
import { CHAPTERS, FRAME_LINES, FULL_SPECIFICATIONS, GALLERY_SAMPLES, TURNTABLE_ANGLES, type ChapterSpec } from './data/leicaData';
import { PhotorealLeicaStage } from './scene/photorealStage';
import { MechanicalAudioEngine } from './audio/mechanicalAudio';

function getEl<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing required DOM element #${id}`);
  return el as T;
}

const STEP_VIEWFINDER = 4; // Step 05: 28-75mm Real Person Zoom-In
const STEP_FINALE_360 = 5; // Step 06: Complete Leica Q2 8-Angle Real Studio 360° Turntable
const STEP_GALLERY = 6; // Step 07: Shot on Leica Q2 Real Samples Gallery (Before Specs!)
const STEP_SPECS = 7; // Step 08: Full Technical Specifications Sheet

class LeicaQ2StepExperience {
  private readonly realCanvas = getEl<HTMLCanvasElement>('leica-canvas');
  private readonly stage: PhotorealLeicaStage;
  private readonly audio = new MechanicalAudioEngine();

  // DOM References
  private readonly stageViewport = getEl<HTMLDivElement>('stage-viewport');
  private readonly calloutLayer = getEl<HTMLDivElement>('callout-layer');
  private readonly viewfinderStage = getEl<HTMLElement>('viewfinder-stage');
  private readonly vfZoomImg = getEl<HTMLImageElement>('vf-zoom-img');
  private readonly vfMinimapBox = getEl<HTMLDivElement>('vf-minimap-box');
  private readonly vfAreaPct = getEl<HTMLSpanElement>('vf-area-pct');
  private readonly vfAreaLabel = getEl<HTMLElement>('vf-area-label');
  private readonly vfResLabel = getEl<HTMLElement>('vf-res-label');
  private readonly vfAreaBar = getEl<HTMLDivElement>('vf-area-bar');
  private readonly vfMpBar = getEl<HTMLDivElement>('vf-mp-bar');
  private readonly vfLiveBadge = getEl<HTMLSpanElement>('vf-live-badge');
  private readonly flMmTag = getEl<HTMLSpanElement>('fl-mm-tag');
  private readonly flZoomTag = getEl<HTMLSpanElement>('fl-zoom-tag');
  private readonly flMpTag = getEl<HTMLSpanElement>('fl-mp-tag');
  private readonly flResTag = getEl<HTMLSpanElement>('fl-res-tag');
  private readonly flDescText = getEl<HTMLParagraphElement>('fl-desc-text');

  // Step 07 Shot on Leica Q2 Gallery DOM
  private readonly galleryStage = getEl<HTMLElement>('gallery-stage');
  private readonly galleryTabs = getEl<HTMLDivElement>('gallery-tabs');
  private readonly galleryViewer = getEl<HTMLDivElement>('gallery-viewer');
  private readonly galleryMainImg = getEl<HTMLImageElement>('gallery-main-img');
  private readonly btnGalleryLoupe = getEl<HTMLButtonElement>('btn-gallery-loupe');
  private readonly exifFocal = getEl<HTMLSpanElement>('exif-focal');
  private readonly exifAperture = getEl<HTMLSpanElement>('exif-aperture');
  private readonly exifShutter = getEl<HTMLSpanElement>('exif-shutter');
  private readonly exifIso = getEl<HTMLSpanElement>('exif-iso');
  private readonly exifRes = getEl<HTMLSpanElement>('exif-res');
  private readonly galleryCaptionTitle = getEl<HTMLHeadingElement>('gallery-caption-title');
  private readonly galleryCaptionDesc = getEl<HTMLParagraphElement>('gallery-caption-desc');
  private readonly galleryCredit = getEl<HTMLSpanElement>('gallery-credit');
  private readonly galleryThumbs = getEl<HTMLDivElement>('gallery-thumbs');

  private readonly storyPanel = getEl<HTMLElement>('story-panel');
  private readonly storyEyebrow = getEl<HTMLSpanElement>('story-eyebrow');
  private readonly storyTitle = getEl<HTMLHeadingElement>('story-title');
  private readonly storyBody = getEl<HTMLParagraphElement>('story-body');
  private readonly storyMetrics = getEl<HTMLDivElement>('story-metrics');

  private readonly specSheetStage = getEl<HTMLElement>('spec-sheet-stage');
  private readonly specSheetScroll = getEl<HTMLDivElement>('spec-sheet-scroll');
  private readonly specSheetGrid = getEl<HTMLDivElement>('spec-sheet-grid');

  private readonly spinDegBadge = getEl<HTMLSpanElement>('spin-deg-badge');
  private readonly spinAngleLabel = getEl<HTMLSpanElement>('spin-angle-label');
  private readonly spinProgressPct = getEl<HTMLSpanElement>('spin-progress-pct');
  private readonly spinOrbitTrack = getEl<HTMLDivElement>('spin-orbit-track');
  private readonly spinProgressFill = getEl<HTMLDivElement>('spin-progress-fill');
  private readonly spinScrollHint = getEl<HTMLSpanElement>('spin-scroll-hint');

  private readonly scrollCue = getEl<HTMLDivElement>('scroll-cue');
  private readonly headerPill = getEl<HTMLSpanElement>('header-chapter-pill');
  private readonly telemetryHud = getEl<HTMLDivElement>('telemetry-hud');
  private readonly hudPercent = getEl<HTMLSpanElement>('hud-percent');
  private readonly hudBarFill = getEl<HTMLDivElement>('hud-bar-fill');
  private readonly hudParts = getEl<HTMLSpanElement>('hud-parts');
  private readonly hudOptics = getEl<HTMLSpanElement>('hud-optics');
  private readonly hudExposure = getEl<HTMLSpanElement>('hud-exposure');
  private readonly hudStatus = getEl<HTMLDivElement>('hud-status');
  private readonly chapterRail = getEl<HTMLElement>('chapter-rail');
  private readonly btnMobilePrev = getEl<HTMLButtonElement>('btn-mobile-prev');
  private readonly btnMobileNext = getEl<HTMLButtonElement>('btn-mobile-next');
  private readonly mobileStepCount = getEl<HTMLSpanElement>('mobile-step-count');

  private readonly purchaseModal = getEl<HTMLDivElement>('purchase-modal');
  private readonly btnToggleContact = getEl<HTMLButtonElement>('btn-toggle-contact');
  private readonly contactDrawer = getEl<HTMLDivElement>('contact-drawer');
  private readonly btnContactEmail = getEl<HTMLAnchorElement>('btn-contact-email');
  private readonly btnContactPhone = getEl<HTMLAnchorElement>('btn-contact-phone');
  private readonly contactFeedback = getEl<HTMLDivElement>('contact-feedback');
  private readonly contactFeedbackMsg = getEl<HTMLSpanElement>('contact-feedback-msg');
  private readonly contactWebmailLinks = getEl<HTMLDivElement>('contact-webmail-links');
  private readonly linkGmailCompose = getEl<HTMLAnchorElement>('link-gmail-compose');
  private readonly linkNaverCompose = getEl<HTMLAnchorElement>('link-naver-compose');
  private contactLinksWired = false;

  // Live State
  private currentStep = 0;
  private wheelLockUntil = 0;
  private spinOrbitDeg = 0; // 0..360° scroll orbit on Step 06 (relative to Hero 45°)
  private spinEdgeReachedAt = 0;
  private spinEdgeBuffer = 0;
  private spinSnapTimerId = 0;
  private touchStartX = 0;
  private touchStartY = 0;
  private touchLastX = 0;
  private touchLastY = 0;
  private touchStartOrbitDeg = 0;
  private touchMovedSpin = false;
  private touchBlocked = false;
  private activeFrameIdx = 0;
  private activeGalleryIdx = 0;
  private galleryLoupeOn = false;

  private displayPct = 0;
  private targetPct = 0;
  private displayParts = 0;
  private targetParts = 0;

  private calloutElements: Array<{ el: HTMLDivElement; nx: number; ny: number; align: 'left' | 'right' }> = [];
  private railButtons: HTMLButtonElement[] = [];
  private frameButtons: HTMLButtonElement[] = [];
  private galleryTabButtons: HTMLButtonElement[] = [];
  private galleryThumbButtons: HTMLButtonElement[] = [];

  private rafId = 0;
  private panelTimerId = 0;
  private gallerySwapTimerId = 0;
  private startTime = performance.now();
  private lastFrameTime = performance.now();

  constructor() {
    this.stage = new PhotorealLeicaStage(
      this.realCanvas,
      (_deg, detentTick) => {
        if (detentTick && this.currentStep === STEP_FINALE_360) {
          this.audio.playDetentTick(960);
        }
      },
      (deltaDeg) => {
        if (this.currentStep !== STEP_FINALE_360) return;
        this.setSpinOrbit(this.spinOrbitDeg + deltaDeg, false);
        this.scheduleSpinDetentSnap();
      }
    );

    this.buildChapterRail();
    this.buildGalleryUI();
    this.buildSpecSheetGrid();
    this.bindEvents();
    this.applyFrameLine(0);
    this.selectGallerySample(0, true);
    this.goToStep(0, true);
    this.startLoop();
  }

  private buildChapterRail(): void {
    this.chapterRail.innerHTML = '';
    this.railButtons = CHAPTERS.map((ch, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rail-item';
      btn.dataset.step = String(idx);
      btn.innerHTML = `<span class="rail-label">${ch.index} · ${ch.shortLabel}</span><span class="rail-bar"></span>`;
      btn.addEventListener('click', () => this.goToStep(idx));
      this.chapterRail.appendChild(btn);
      return btn;
    });
  }

  private buildGalleryUI(): void {
    this.galleryTabs.innerHTML = '';
    this.galleryThumbs.innerHTML = '';

    this.galleryTabButtons = GALLERY_SAMPLES.map((sample, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'gallery-tab';
      btn.role = 'tab';
      btn.textContent = sample.tag;
      btn.addEventListener('click', () => {
        this.selectGallerySample(idx);
        this.audio.playShutterClick();
      });
      this.galleryTabs.appendChild(btn);
      return btn;
    });

    this.galleryThumbButtons = GALLERY_SAMPLES.map((sample, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'gallery-thumb-btn';
      btn.ariaLabel = sample.titleKo;
      btn.innerHTML = `<img src="${sample.url}" alt="${sample.tag}" />`;
      btn.addEventListener('click', () => {
        this.selectGallerySample(idx);
        this.audio.playShutterClick();
      });
      this.galleryThumbs.appendChild(btn);
      return btn;
    });
  }

  private buildSpecSheetGrid(): void {
    this.specSheetGrid.innerHTML = FULL_SPECIFICATIONS.map(
      (group) => `
      <article class="spec-block">
        <h3 class="spec-block-title">${group.category}</h3>
        ${group.rows
          .map(
            (r) => `
          <div class="spec-block-row">
            <span class="spec-block-label">${r.label}</span>
            <span class="spec-block-value">${r.value}</span>
          </div>`
          )
          .join('')}
      </article>`
    ).join('');
  }

  private bindEvents(): void {
    window.addEventListener('wheel', this.onWheel, { passive: false });
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('touchstart', this.onTouchStart, { passive: true });
    window.addEventListener('touchmove', this.onTouchMove, { passive: false });
    window.addEventListener('touchend', this.onTouchEnd, { passive: true });

    // Sound toggle
    const soundBtn = getEl<HTMLButtonElement>('btn-sound-toggle');
    const soundLabel = getEl<HTMLSpanElement>('sound-label');
    soundBtn.addEventListener('click', () => {
      const active = this.audio.toggle();
      soundBtn.setAttribute('aria-pressed', String(active));
      soundLabel.textContent = active ? 'SOUND ON' : 'SOUND OFF';
    });

    // Header & Sticky Bar Navigation
    getEl<HTMLAnchorElement>('brand-home').addEventListener('click', (e) => {
      e.preventDefault();
      this.goToStep(0);
    });
    getEl<HTMLButtonElement>('btn-jump-exploded').addEventListener('click', () => this.goToStep(0));
    getEl<HTMLButtonElement>('btn-jump-360').addEventListener('click', () => this.goToStep(STEP_FINALE_360));
    getEl<HTMLButtonElement>('btn-jump-gallery').addEventListener('click', () => this.goToStep(STEP_GALLERY));
    getEl<HTMLButtonElement>('btn-jump-specs').addEventListener('click', () => this.goToStep(STEP_SPECS));
    this.btnMobilePrev.addEventListener('click', () => this.stepBy(-1));
    this.btnMobileNext.addEventListener('click', () => this.stepBy(1));

    getEl<HTMLButtonElement>('btn-goto-gallery').addEventListener('click', () => this.goToStep(STEP_GALLERY));
    getEl<HTMLButtonElement>('btn-goto-specs-from-gallery').addEventListener('click', () => this.goToStep(STEP_SPECS));
    getEl<HTMLButtonElement>('btn-back-to-gallery').addEventListener('click', () => this.goToStep(STEP_GALLERY));

    // Purchase Modal + Inline Contact Drawer (native mailto:/tel: links + webmail/clipboard fallback)
    const openPurchase = () => this.openPurchaseModal();
    getEl<HTMLButtonElement>('btn-open-purchase').addEventListener('click', openPurchase);
    getEl<HTMLButtonElement>('btn-purchase-from-specs').addEventListener('click', openPurchase);
    getEl<HTMLButtonElement>('btn-close-purchase').addEventListener('click', () => this.closePurchaseModal());
    getEl<HTMLDivElement>('purchase-modal-backdrop').addEventListener('click', () => this.closePurchaseModal());
    this.btnToggleContact.addEventListener('click', () => this.toggleContactDrawer());
    this.btnContactEmail.addEventListener('click', () => this.onEmailContactClick());
    this.btnContactPhone.addEventListener('click', () => this.onPhoneContactClick());

    // Step 05: 28 / 35 / 50 / 75mm Real Person Zoom-In buttons
    this.frameButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.fl-btn'));
    this.frameButtons.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        this.applyFrameLine(idx);
        this.audio.playShutterClick();
      });
    });

    // Step 06: Subtle click-to-scrub on the minimal orbit progress bar
    this.spinOrbitTrack.addEventListener('click', (e) => {
      if (this.currentStep !== STEP_FINALE_360) return;
      const rect = this.spinOrbitTrack.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width)));
      const snappedOrbit = Math.round(ratio * 8) * 45;
      this.spinEdgeReachedAt = snappedOrbit === 0 || snappedOrbit === 360 ? performance.now() : 0;
      this.spinEdgeBuffer = 0;
      this.setSpinOrbit(snappedOrbit, false);
      this.audio.playShutterClick();
    });

    // Step 07 Shot on Leica Q2 Gallery controls & 2× Detail Loupe
    getEl<HTMLButtonElement>('btn-gallery-prev').addEventListener('click', (e) => {
      e.stopPropagation();
      const next = (this.activeGalleryIdx - 1 + GALLERY_SAMPLES.length) % GALLERY_SAMPLES.length;
      this.selectGallerySample(next);
      this.audio.playShutterClick();
    });
    getEl<HTMLButtonElement>('btn-gallery-next').addEventListener('click', (e) => {
      e.stopPropagation();
      const next = (this.activeGalleryIdx + 1) % GALLERY_SAMPLES.length;
      this.selectGallerySample(next);
      this.audio.playShutterClick();
    });

    const toggleLoupe = (e: MouseEvent) => {
      e.stopPropagation();
      this.setGalleryLoupe(!this.galleryLoupeOn);
    };
    this.btnGalleryLoupe.addEventListener('click', toggleLoupe);
    this.galleryViewer.addEventListener('click', (e) => {
      if ((e.target as HTMLElement).closest('button')) return;
      this.setGalleryLoupe(!this.galleryLoupeOn);
    });
    this.galleryViewer.addEventListener('pointermove', (e) => {
      if (!this.galleryLoupeOn) return;
      const rect = this.galleryViewer.getBoundingClientRect();
      const px = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
      const py = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
      this.galleryMainImg.style.transformOrigin = `${px.toFixed(1)}% ${py.toFixed(1)}%`;
    });
  }

  private setGalleryLoupe(enabled: boolean): void {
    this.galleryLoupeOn = enabled;
    this.galleryViewer.classList.toggle('loupe-active', enabled);
    this.btnGalleryLoupe.setAttribute('aria-pressed', String(enabled));
    this.btnGalleryLoupe.textContent = enabled ? '2× 확대 해제' : '2× 디테일 확대';
    if (!enabled) {
      this.galleryMainImg.style.transformOrigin = '50% 50%';
    }
  }

  private selectGallerySample(idx: number, immediate = false): void {
    const sample = GALLERY_SAMPLES[idx] ?? GALLERY_SAMPLES[0];
    this.activeGalleryIdx = idx;
    this.setGalleryLoupe(false);

    this.galleryTabButtons.forEach((btn, i) => {
      btn.classList.toggle('active', i === idx);
      btn.setAttribute('aria-selected', String(i === idx));
    });
    this.galleryThumbButtons.forEach((btn, i) => btn.classList.toggle('active', i === idx));

    window.clearTimeout(this.gallerySwapTimerId);
    const applySample = () => {
      this.galleryMainImg.src = sample.url;
      this.galleryMainImg.alt = `${sample.titleKo} — Shot on Leica Q2`;
      this.exifFocal.textContent = sample.focal;
      this.exifAperture.textContent = sample.aperture;
      this.exifShutter.textContent = sample.shutter;
      this.exifIso.textContent = sample.iso;
      this.exifRes.textContent = sample.resolution;
      this.galleryCaptionTitle.textContent = sample.titleKo;
      this.galleryCaptionDesc.textContent = sample.captionKo;
      this.galleryCredit.textContent = sample.credit;
      this.galleryMainImg.classList.remove('swapping');
    };

    if (immediate) {
      applySample();
    } else {
      this.galleryMainImg.classList.add('swapping');
      this.gallerySwapTimerId = window.setTimeout(applySample, 140);
    }
  }

  private onTouchStart = (e: TouchEvent): void => {
    const target = e.target as HTMLElement | null;
    const tx = e.touches[0]?.clientX ?? 0;
    const ty = e.touches[0]?.clientY ?? 0;
    this.touchStartX = tx;
    this.touchStartY = ty;
    this.touchLastX = tx;
    this.touchLastY = ty;
    this.touchStartOrbitDeg = this.spinOrbitDeg;
    this.touchMovedSpin = false;
    this.touchBlocked = Boolean(
      target?.closest('button, a, input[type="range"], .orbit-track, .gallery-tabs, .purchase-sheet, .sticky-bottom-bar, .top-header')
    );
  };

  private onTouchMove = (e: TouchEvent): void => {
    if (!this.purchaseModal.hidden || this.touchBlocked || this.currentStep !== STEP_FINALE_360) return;
    const curX = e.touches[0]?.clientX ?? this.touchLastX;
    const curY = e.touches[0]?.clientY ?? this.touchLastY;
    const stepDx = this.touchLastX - curX;
    const stepDy = this.touchLastY - curY;
    this.touchLastX = curX;
    this.touchLastY = curY;

    const dominant = Math.abs(stepDy) >= Math.abs(stepDx) ? stepDy : stepDx;
    if (Math.abs(dominant) < 0.5) return;

    e.preventDefault();
    this.touchMovedSpin = true;
    const nextOrbit = Math.max(0, Math.min(360, this.spinOrbitDeg + dominant * 0.58));
    this.setSpinOrbit(nextOrbit, false);
  };

  private onTouchEnd = (e: TouchEvent): void => {
    if (!this.purchaseModal.hidden || this.touchBlocked) return;
    const endX = e.changedTouches[0]?.clientX ?? 0;
    const endY = e.changedTouches[0]?.clientY ?? 0;
    const dx = this.touchStartX - endX;
    const dy = this.touchStartY - endY;

    if (this.currentStep === STEP_FINALE_360) {
      if (dy > 48 && Math.abs(dy) >= Math.abs(dx) * 1.15 && this.touchStartOrbitDeg >= 355 && this.spinOrbitDeg >= 355) {
        this.stepBy(1);
        return;
      }
      if (dy < -48 && Math.abs(dy) >= Math.abs(dx) * 1.15 && this.touchStartOrbitDeg <= 5 && this.spinOrbitDeg <= 5) {
        this.stepBy(-1);
        return;
      }
      if (this.touchMovedSpin) {
        const snapped = Math.round(this.spinOrbitDeg / 45) * 45;
        this.spinEdgeReachedAt = snapped === 0 || snapped === 360 ? performance.now() : 0;
        this.spinEdgeBuffer = 0;
        this.setSpinOrbit(snapped, false);
      }
      return;
    }

    if (Math.abs(dy) < 48 || Math.abs(dy) < Math.abs(dx) * 1.35) return;
    if (this.currentStep === STEP_SPECS) {
      const el = this.specSheetScroll;
      const atTop = el.scrollTop <= 4;
      if (dy < 0 && atTop) {
        this.stepBy(-1);
      }
      return;
    }
    if (this.currentStep === STEP_GALLERY) {
      const el = this.galleryStage;
      const canScroll = el.scrollHeight > el.clientHeight + 8;
      if (canScroll) {
        const atTop = el.scrollTop <= 4;
        const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 4;
        if ((dy < 0 && !atTop) || (dy > 0 && !atBottom)) return;
      }
    }
    this.stepBy(dy > 0 ? 1 : -1);
  };

  private onWheel = (e: WheelEvent): void => {
    if (!this.purchaseModal.hidden) return;

    if (this.currentStep === STEP_SPECS) {
      const el = this.specSheetScroll;
      const atTop = el.scrollTop <= 2;
      if (e.deltaY < -18 && atTop) {
        e.preventDefault();
        this.triggerWheelStep(-1);
      }
      return;
    }

    if (this.currentStep === STEP_FINALE_360) {
      e.preventDefault();
      const now = performance.now();
      if (now < this.wheelLockUntil) return;
      if (Math.abs(e.deltaY) < 2) return;

      const rawDelta = Math.max(-140, Math.min(140, e.deltaY));

      // Boundary exit downward after completing full 360° orbit
      if (rawDelta > 0 && this.spinOrbitDeg >= 359.5) {
        if (this.spinEdgeReachedAt === 0) {
          this.spinEdgeReachedAt = now;
          this.spinEdgeBuffer = 0;
          return;
        }
        if (now - this.spinEdgeReachedAt >= 240) {
          this.spinEdgeBuffer += rawDelta;
          if (this.spinEdgeBuffer >= 100) {
            this.spinEdgeReachedAt = 0;
            this.spinEdgeBuffer = 0;
            this.triggerWheelStep(1);
          }
        }
        return;
      }

      // Boundary exit upward when rewound back to 0°
      if (rawDelta < 0 && this.spinOrbitDeg <= 0.5) {
        if (this.spinEdgeReachedAt === 0) {
          this.spinEdgeReachedAt = now;
          this.spinEdgeBuffer = 0;
          return;
        }
        if (now - this.spinEdgeReachedAt >= 240) {
          this.spinEdgeBuffer += Math.abs(rawDelta);
          if (this.spinEdgeBuffer >= 100) {
            this.spinEdgeReachedAt = 0;
            this.spinEdgeBuffer = 0;
            this.triggerWheelStep(-1);
          }
        }
        return;
      }

      const prevOrbit = this.spinOrbitDeg;
      const nextOrbit = Math.max(0, Math.min(360, prevOrbit + rawDelta * 0.25));

      if (nextOrbit >= 359.5 && prevOrbit < 359.5) {
        this.spinEdgeReachedAt = now;
        this.spinEdgeBuffer = 0;
      } else if (nextOrbit <= 0.5 && prevOrbit > 0.5) {
        this.spinEdgeReachedAt = now;
        this.spinEdgeBuffer = 0;
      } else if (nextOrbit > 0.5 && nextOrbit < 359.5) {
        this.spinEdgeReachedAt = 0;
        this.spinEdgeBuffer = 0;
      }

      this.setSpinOrbit(nextOrbit, false);
      this.scheduleSpinDetentSnap();
      return;
    }

    e.preventDefault();
    if (Math.abs(e.deltaY) < 14) return;
    this.triggerWheelStep(e.deltaY > 0 ? 1 : -1);
  };

  private triggerWheelStep(dir: 1 | -1): void {
    const now = performance.now();
    if (now < this.wheelLockUntil) return;
    this.wheelLockUntil = now + 640;
    this.stepBy(dir);
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    if (!this.purchaseModal.hidden) {
      if (e.key === 'Escape') this.closePurchaseModal();
      return;
    }
    if (this.currentStep === STEP_FINALE_360) {
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ' || e.key === 'ArrowRight') {
        e.preventDefault();
        if (this.spinOrbitDeg < 359) {
          const nextOrbit = Math.min(360, Math.round(this.spinOrbitDeg / 45) * 45 + 45);
          this.spinEdgeReachedAt = nextOrbit === 360 ? performance.now() : 0;
          this.spinEdgeBuffer = 0;
          this.setSpinOrbit(nextOrbit, false);
        } else {
          this.stepBy(1);
        }
        return;
      }
      if (e.key === 'ArrowUp' || e.key === 'PageUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        if (this.spinOrbitDeg > 1) {
          const nextOrbit = Math.max(0, Math.round(this.spinOrbitDeg / 45) * 45 - 45);
          this.spinEdgeReachedAt = nextOrbit === 0 ? performance.now() : 0;
          this.spinEdgeBuffer = 0;
          this.setSpinOrbit(nextOrbit, false);
        } else {
          this.stepBy(-1);
        }
        return;
      }
    }
    if (this.currentStep === STEP_GALLERY) {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        this.selectGallerySample((this.activeGalleryIdx + 1) % GALLERY_SAMPLES.length);
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this.selectGallerySample((this.activeGalleryIdx - 1 + GALLERY_SAMPLES.length) % GALLERY_SAMPLES.length);
        return;
      }
    }
    if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
      if (this.currentStep < CHAPTERS.length - 1) {
        e.preventDefault();
        this.stepBy(1);
      }
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      if (this.currentStep === STEP_SPECS && this.specSheetScroll.scrollTop > 4) return;
      if (this.currentStep > 0) {
        e.preventDefault();
        this.stepBy(-1);
      }
    }
  };

  private stepBy(delta: 1 | -1): void {
    const next = Math.min(CHAPTERS.length - 1, Math.max(0, this.currentStep + delta));
    if (next !== this.currentStep) {
      this.goToStep(next);
    }
  }

  private setSpinOrbit(orbitDeg: number, immediate = false): void {
    const clamped = Math.max(0, Math.min(360, orbitDeg));
    this.spinOrbitDeg = clamped;
    this.stage.setScrollOrbit(clamped, immediate);
    this.syncSpinUI(clamped);
  }

  private scheduleSpinDetentSnap(): void {
    window.clearTimeout(this.spinSnapTimerId);
    this.spinSnapTimerId = window.setTimeout(() => {
      if (this.currentStep !== STEP_FINALE_360) return;
      const snapped = Math.round(this.spinOrbitDeg / 45) * 45;
      if (Math.abs(snapped - this.spinOrbitDeg) > 0.4) {
        this.setSpinOrbit(snapped, false);
      }
    }, 180);
  }

  private syncSpinUI(orbitDeg: number): void {
    const clamped = Math.max(0, Math.min(360, orbitDeg));
    const displayDeg = (((Math.round((45 + clamped) / 45) * 45) % 360) + 360) % 360;
    const angleSpec = TURNTABLE_ANGLES.find((a) => a.deg === displayDeg) ?? TURNTABLE_ANGLES[1];
    const completed = clamped >= 358;

    this.spinDegBadge.textContent = `${String(displayDeg).padStart(3, '0')}°`;
    this.spinAngleLabel.textContent = completed ? '360° 완주' : angleSpec.label;
    this.spinProgressPct.textContent = `${Math.round(clamped)}° / 360°`;
    this.spinProgressFill.style.width = `${((clamped / 360) * 100).toFixed(1)}%`;
    this.spinOrbitTrack.setAttribute('aria-valuenow', String(Math.round(clamped)));

    if (completed) {
      this.spinScrollHint.textContent = '한 바퀴 완주 · 한 번 더 내리면 촬영 결과물';
    } else if (clamped <= 2) {
      this.spinScrollHint.textContent = '스크롤을 내려 360° 회전 · 완주 시 다음 단계';
    } else {
      this.spinScrollHint.textContent = '계속 스크롤해 모든 각도를 확인하세요';
    }
  }

  public goToStep(stepIndex: number, immediate = false): void {
    const prevStep = this.currentStep;
    const clamped = Math.min(CHAPTERS.length - 1, Math.max(0, stepIndex));
    this.currentStep = clamped;
    const ch: ChapterSpec = CHAPTERS[clamped];

    if (!immediate) {
      this.audio.playDetentTick(820 + clamped * 65);
    }

    // Pure #000000 blackout behind Step 05 (Zoom), Step 07 (Gallery), and Step 08 (Specs)
    const comingFromBlackout =
      prevStep === STEP_VIEWFINDER || prevStep === STEP_GALLERY || prevStep === STEP_SPECS;

    if (clamped <= 3) {
      this.stage.goToShot(clamped, immediate ? 0.1 : 0.88, comingFromBlackout);
    } else if (clamped === STEP_FINALE_360) {
      const startOrbit = prevStep > STEP_FINALE_360 ? 360 : 0;
      window.clearTimeout(this.spinSnapTimerId);
      this.spinOrbitDeg = startOrbit;
      this.spinEdgeReachedAt = 0;
      this.spinEdgeBuffer = 0;
      this.stage.goToShot(5, immediate ? 0.1 : 0.88, comingFromBlackout, startOrbit);
      this.syncSpinUI(startOrbit);
    }

    if (clamped !== STEP_GALLERY) {
      this.setGalleryLoupe(false);
    }
    if (clamped === STEP_SPECS) {
      this.specSheetScroll.scrollTop = 0;
    }

    // Toggle Dedicated Stage Overlays
    this.stageViewport.dataset.step = String(clamped);
    this.scrollCue.classList.toggle('hidden', clamped > 0);
    this.viewfinderStage.classList.toggle('visible', clamped === STEP_VIEWFINDER);
    this.galleryStage.classList.toggle('visible', clamped === STEP_GALLERY);
    this.specSheetStage.classList.toggle('visible', clamped === STEP_SPECS);
    this.telemetryHud.classList.toggle('hidden', clamped === STEP_GALLERY || clamped === STEP_SPECS);

    // Header, Right Rail & Mobile Stepper
    this.headerPill.textContent = `${ch.index} / 0${CHAPTERS.length} · ${ch.code}`;
    this.mobileStepCount.textContent = `${ch.index}/0${CHAPTERS.length}`;
    this.btnMobilePrev.disabled = clamped === 0;
    this.btnMobileNext.disabled = clamped === CHAPTERS.length - 1;
    this.railButtons.forEach((btn, i) => btn.classList.toggle('active', i === clamped));

    // HUD targets
    this.targetPct = ch.assemblyPct;
    this.targetParts = ch.lockedParts;
    if (immediate) {
      this.displayPct = this.targetPct;
      this.displayParts = this.targetParts;
    }
    this.hudStatus.textContent = ch.hudStatus;
    this.hudOptics.textContent = `${ch.hudFocal} · ${ch.hudAperture}`;
    this.hudExposure.textContent = `${ch.hudShutter} · ${ch.hudIso}`;

    // Silky 2-Phase Story Panel Transition (hidden on full-screen Gallery & Specs stages)
    window.clearTimeout(this.panelTimerId);
    const applyPanelContent = () => {
      this.storyPanel.classList.remove(
        'panel-exiting',
        'panel-hidden',
        'side-left',
        'side-right',
        'side-center',
        'side-frameline'
      );
      this.storyPanel.classList.add(`side-${ch.cardSide}`);

      this.storyEyebrow.textContent = ch.eyebrow;
      this.storyTitle.textContent = ch.titleKo;
      this.storyBody.textContent = ch.bodyKo;

      this.storyMetrics.innerHTML = ch.metrics
        .map(
          (m) => `
          <div class="metric-item">
            <span class="metric-label">${m.label}</span>
            <span class="metric-value">${m.value}</span>
          </div>`
        )
        .join('');
    };

    if (clamped === STEP_GALLERY || clamped === STEP_SPECS) {
      this.storyPanel.classList.remove('panel-entering');
      this.storyPanel.classList.add('panel-hidden');
    } else if (immediate) {
      applyPanelContent();
      this.storyPanel.classList.remove('panel-entering');
    } else {
      this.storyPanel.classList.remove('panel-entering');
      this.storyPanel.classList.add('panel-exiting');

      this.panelTimerId = window.setTimeout(() => {
        this.storyPanel.classList.add('panel-entering');
        applyPanelContent();
        void this.storyPanel.offsetHeight;
        window.requestAnimationFrame(() => {
          this.storyPanel.classList.remove('panel-entering');
        });
      }, 250);
    }

    // Callout Pins with staggered reveal delays
    this.calloutLayer.innerHTML = '';
    this.calloutElements = ch.callouts.map((c, idx) => {
      const pin = document.createElement('div');
      pin.className = `callout-pin align-${c.align}`;
      pin.style.transitionDelay = `${idx * 120}ms`;
      pin.innerHTML = `
        <span class="callout-anchor"></span>
        <span class="callout-line"></span>
        <div class="callout-card">
          <span class="callout-label">${c.label}</span>
          <span class="callout-sub">${c.sublabel}</span>
        </div>`;
      this.calloutLayer.appendChild(pin);
      return { el: pin, nx: c.nx, ny: c.ny, align: c.align };
    });

    if (clamped === STEP_VIEWFINDER) {
      this.applyFrameLine(this.activeFrameIdx);
    }
  }

  private applyFrameLine(idx: number): void {
    const fl = FRAME_LINES[idx] ?? FRAME_LINES[0];
    this.activeFrameIdx = idx;

    this.vfZoomImg.style.transform = `scale(${fl.zoomScale.toFixed(2)})`;

    const boxPct = `${(fl.cropRatio * 100).toFixed(1)}%`;
    this.vfMinimapBox.style.width = boxPct;
    this.vfMinimapBox.style.height = boxPct;

    this.vfAreaPct.textContent = `${fl.cropPercent}%`;
    this.vfAreaLabel.textContent =
      fl.cropPercent === 100 ? '100% (풀프레임 전체)' : `${fl.cropPercent}% (원본 대비 축소 크롭)`;
    this.vfResLabel.textContent = `${fl.mp} · ${fl.resolution}`;
    this.vfAreaBar.style.width = `${fl.cropPercent}%`;
    this.vfMpBar.style.width = `${Math.max(14, (parseFloat(fl.mp) / 47.3) * 100).toFixed(1)}%`;

    this.vfLiveBadge.textContent = `${fl.label} · ${fl.zoomScale.toFixed(2)}× · ${fl.mp}`;
    this.flMmTag.textContent = `${fl.mm}mm`;
    this.flZoomTag.textContent = `${fl.zoomScale.toFixed(2)}×`;
    this.flMpTag.textContent = fl.mp;
    this.flResTag.textContent = fl.resolution;
    this.flDescText.textContent = fl.description;

    if (this.currentStep === STEP_VIEWFINDER) {
      this.hudOptics.textContent = `${fl.mm}mm · f/1.7`;
    }
    this.frameButtons.forEach((btn, i) => btn.classList.toggle('active', i === idx));
  }

  private wireContactLinks(): void {
    if (this.contactLinksWired) return;
    const email = ['jis5971', 'naver.com'].join('@');
    const phone = ['010', '5545', '5971'].join('-');
    const subject = encodeURIComponent('[포트폴리오 문의] 정인석님께 연락드립니다');

    // Genuine native <a> protocol links so OS/browser Mail & Phone/FaceTime apps launch directly
    this.btnContactEmail.href = `mailto:${email}?subject=${subject}`;
    this.btnContactPhone.href = `tel:${phone}`;
    this.linkGmailCompose.href = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&su=${subject}`;
    this.linkNaverCompose.href = `https://mail.naver.com/write/popup?to=${encodeURIComponent(email)}`;
    this.contactLinksWired = true;
  }

  private copySilently(value: string): void {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).catch(() => this.fallbackCopy(value));
    } else {
      this.fallbackCopy(value);
    }
  }

  private fallbackCopy(value: string): void {
    const ta = document.createElement('textarea');
    ta.value = value;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
    } finally {
      document.body.removeChild(ta);
    }
  }

  private onEmailContactClick(): void {
    this.wireContactLinks();
    this.audio.playShutterClick();
    this.copySilently(['jis5971', 'naver.com'].join('@'));
    this.contactFeedbackMsg.textContent = '기본 메일 앱을 연결했습니다 · 메일 주소가 복사되었으며 웹메일로도 바로 작성할 수 있습니다.';
    this.contactWebmailLinks.hidden = false;
    this.contactFeedback.hidden = false;
  }

  private onPhoneContactClick(): void {
    this.wireContactLinks();
    this.audio.playShutterClick();
    this.copySilently(['010', '5545', '5971'].join('-'));
    this.contactFeedbackMsg.textContent = '전화 연결을 요청했습니다 (모바일 통화 · 맥 FaceTime 연동 / 번호 클립보드 복사됨 ✓)';
    this.contactWebmailLinks.hidden = true;
    this.contactFeedback.hidden = false;
  }

  private toggleContactDrawer(): void {
    const willOpen = this.contactDrawer.hidden;
    if (willOpen) {
      this.wireContactLinks();
    }
    this.contactDrawer.hidden = !willOpen;
    this.btnToggleContact.setAttribute('aria-expanded', String(willOpen));
    this.audio.playDetentTick(willOpen ? 1040 : 820);
  }

  private openPurchaseModal(): void {
    this.purchaseModal.hidden = false;
    this.audio.playShutterClick();
  }

  private closePurchaseModal(): void {
    this.purchaseModal.hidden = true;
    this.contactDrawer.hidden = true;
    this.contactFeedback.hidden = true;
    this.btnToggleContact.setAttribute('aria-expanded', 'false');
  }

  private startLoop(): void {
    const tick = (now: number) => {
      this.rafId = window.requestAnimationFrame(tick);
      const deltaSec = Math.min(0.05, Math.max(0.001, (now - this.lastFrameTime) / 1000));
      this.lastFrameTime = now;
      const elapsed = (now - this.startTime) / 1000;

      const isBlackout =
        this.currentStep === STEP_VIEWFINDER ||
        this.currentStep === STEP_GALLERY ||
        this.currentStep === STEP_SPECS;
      this.stage.render(deltaSec, elapsed, isBlackout ? 1.0 : 0.0);

      this.displayPct += (this.targetPct - this.displayPct) * 0.14;
      this.displayParts += (this.targetParts - this.displayParts) * 0.14;
      const shownPct = Math.abs(this.targetPct - this.displayPct) < 0.08 ? this.targetPct : this.displayPct;
      const shownParts = Math.round(this.displayParts);

      this.hudPercent.textContent = shownPct.toFixed(1).padStart(4, '0');
      this.hudBarFill.style.width = `${shownPct}%`;
      this.hudParts.textContent = `${String(shownParts).padStart(2, '0')} / 50`;

      const showCallouts = this.stage.isSettled() && this.currentStep <= 3 && window.innerWidth > 960;
      const storyRect = this.storyPanel.getBoundingClientRect();
      const hudRect = this.telemetryHud.getBoundingClientRect();

      const overlapsRect = (x1: number, y1: number, w1: number, h1: number, r: DOMRect, pad = 16): boolean =>
        !(x1 + w1 < r.left - pad || x1 > r.right + pad || y1 + h1 < r.top - pad || y1 > r.bottom + pad);

      for (const item of this.calloutElements) {
        if (!showCallouts) {
          item.el.classList.remove('visible');
          continue;
        }
        const screen = this.stage.projectNormalizedPoint(item.nx, item.ny);
        const w = item.el.offsetWidth || 210;
        const h = item.el.offsetHeight || 42;
        const tx = item.align === 'left' ? screen.x - w : screen.x;
        const ty = screen.y - h / 2;

        const inside =
          screen.visible &&
          tx > 24 &&
          tx + w < window.innerWidth - 54 &&
          ty > 84 &&
          ty + h < window.innerHeight - 84;
        const collides = overlapsRect(tx, ty, w, h, storyRect, 18) || overlapsRect(tx, ty, w, h, hudRect, 18);

        const visible = inside && !collides;
        item.el.classList.toggle('visible', visible);
        if (visible) {
          item.el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
        }
      }
    };

    this.rafId = window.requestAnimationFrame(tick);
  }

  public dispose(): void {
    window.cancelAnimationFrame(this.rafId);
    window.clearTimeout(this.panelTimerId);
    window.clearTimeout(this.gallerySwapTimerId);
    window.clearTimeout(this.spinSnapTimerId);
    window.removeEventListener('wheel', this.onWheel);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('touchstart', this.onTouchStart);
    window.removeEventListener('touchmove', this.onTouchMove);
    window.removeEventListener('touchend', this.onTouchEnd);
    this.stage.dispose();
  }
}

const app = new LeicaQ2StepExperience();
window.addEventListener('beforeunload', () => app.dispose());
