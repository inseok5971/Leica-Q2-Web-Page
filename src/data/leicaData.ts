export interface CalloutSpec {
  id: string;
  nx: number;
  ny: number;
  label: string;
  sublabel: string;
  align: 'left' | 'right';
}

export interface ChapterSpec {
  id: string;
  index: string;
  code: string;
  shortLabel: string;
  assemblyPct: number;
  lockedParts: number;
  eyebrow: string;
  titleKo: string;
  bodyKo: string;
  metrics: Array<{ label: string; value: string }>;
  hudStatus: string;
  hudAperture: string;
  hudFocal: string;
  hudShutter: string;
  hudIso: string;
  cardSide: 'left' | 'right' | 'center' | 'frameline' | 'gallery' | 'specs';
  callouts: CalloutSpec[];
}

export interface GallerySampleSpec {
  id: string;
  tag: string;
  titleKo: string;
  url: string;
  focal: string;
  aperture: string;
  shutter: string;
  iso: string;
  resolution: string;
  captionKo: string;
  credit: string;
}

export interface FrameLineSpec {
  mm: number;
  mp: string;
  resolution: string;
  zoomScale: number; // Real optical magnification centered on pedestrian
  cropPercent: number; // Sensor area remaining (%)
  cropRatio: number; // Linear crop width/height fraction relative to 28mm
  label: string;
  description: string;
}

export interface TurntableAngleSpec {
  id: string;
  deg: number;
  label: string;
  url: string;
}

/**
 * 7 Clean Step-Snapped Chapters (Zero floating intermediate screw cuts! Zero visible price until Purchase!).
 * Step 0..5: Crisp 60fps stepped assembly showcase -> Step 6: Dedicated full technical specifications sheet.
 */
export const CHAPTERS: ChapterSpec[] = [
  {
    id: 'exploded',
    index: '01',
    code: 'EXPLODED VIEW',
    shortLabel: '분해 설계',
    assemblyPct: 0,
    lockedParts: 0,
    eyebrow: 'STEP 01 · ANATOMY OF PERFECTION',
    titleKo: '하나의 완벽을 이루는\n50개의 정밀 부품',
    bodyKo:
      'CNC 알루미늄 상판과 마그네슘 합금 섀시부터 9군 11매 비구면 유리 렌즈, 4730만 화소 풀프레임 센서까지. 스크롤을 내려 각 파트가 완벽히 체결되는 순간을 단계별로 확인하세요.',
    metrics: [
      { label: 'ORIGIN', value: 'Wetzlar, Germany' },
      { label: 'COMPONENTS', value: '50 Precision Parts' },
      { label: 'BODY', value: 'Magnesium Alloy' }
    ],
    hudStatus: 'DISASSEMBLED BLUEPRINT',
    hudAperture: 'f/1.7',
    hudFocal: '28mm',
    hudShutter: '1/2000s',
    hudIso: 'ISO 100',
    cardSide: 'left',
    callouts: [
      { id: 'c-top-plate', nx: 0.45, ny: 0.24, label: 'CNC ALUMINUM TOP PLATE', sublabel: 'Milled Single-Block Deck', align: 'right' },
      { id: 'c-lens-lead', nx: 0.74, ny: 0.66, label: 'SUMMILUX 28mm', sublabel: '11 Elements in 9 Groups', align: 'right' }
    ]
  },
  {
    id: 'sensor',
    index: '02',
    code: '47.3MP SENSOR',
    shortLabel: '풀프레임 센서',
    assemblyPct: 28,
    lockedParts: 14,
    eyebrow: 'STEP 02 · FULL-FRAME HEART',
    titleKo: '빛의 미세한 결까지 포착하는\n4730만 화소 풀프레임 센서',
    bodyKo:
      '마그네슘 섀시 심장부에 빈틈없이 안착한 36×24mm 풀프레임 CMOS 센서와 Maestro II 프로세서. ISO 50–50,000 감도와 초당 10매 연사, DCI 4K 영상을 구현합니다.',
    metrics: [
      { label: 'EFFECTIVE PIXELS', value: '47.3 MP (50.4M Total)' },
      { label: 'PROCESSOR', value: 'Leica Maestro II' },
      { label: 'ISO RANGE', value: '50 – 50,000' }
    ],
    hudStatus: 'CMOS & MAESTRO II LOCKED',
    hudAperture: 'f/1.7',
    hudFocal: '28mm',
    hudShutter: '1/4000s',
    hudIso: 'ISO 50000',
    cardSide: 'right',
    callouts: [
      { id: 'c-pcb', nx: 0.38, ny: 0.52, label: 'MAESTRO II ENGINE', sublabel: '10 fps Burst · 4K 24p/30p', align: 'left' },
      { id: 'c-cmos', nx: 0.52, ny: 0.6, label: '47.3MP FULL-FRAME CMOS', sublabel: '36×24mm · 14-Bit DNG', align: 'right' }
    ]
  },
  {
    id: 'chassis',
    index: '03',
    code: 'IP52 & OLED EVF',
    shortLabel: '방진방적 · EVF',
    assemblyPct: 54,
    lockedParts: 27,
    eyebrow: 'STEP 03 · WEATHER SEALED PRECISION',
    titleKo: '빗물과 먼지를 차단하는 실링,\n368만 도트 OLED 뷰파인더',
    bodyKo:
      'IP52 방진·방적 실링과 마그네슘 섀시가 빈틈없이 일체형으로 밀폐되었습니다. 눈을 대는 즉시 반응하는 368만 도트 OLED 뷰파인더와 BP-SCL4 배터리가 극한 환경에서도 촬영을 이어갑니다.',
    metrics: [
      { label: 'SEALING', value: 'IP52 Dust & Splash' },
      { label: 'VIEWFINDER', value: '3.68M-dot OLED EVF' },
      { label: 'BATTERY', value: 'BP-SCL4 (+30% / 350 Shots)' }
    ],
    hudStatus: 'IP52 SEAL & OLED EVF LOCKED',
    hudAperture: 'f/2.8',
    hudFocal: '28mm',
    hudShutter: '1/1000s',
    hudIso: 'ISO 200',
    cardSide: 'left',
    callouts: [
      { id: 'c-evf', nx: 0.455, ny: 0.21, label: '3.68M OLED EVF', sublabel: '0.76× Eye-Sensor Optics', align: 'right' },
      { id: 'c-gasket', nx: 0.858, ny: 0.48, label: 'IP52 SEALED BODY', sublabel: 'Dust & Water Spray Resistant', align: 'left' }
    ]
  },
  {
    id: 'optics',
    index: '04',
    code: 'SUMMILUX 28',
    shortLabel: '주미룩스 렌즈',
    assemblyPct: 78,
    lockedParts: 39,
    eyebrow: 'STEP 04 · OPTICAL MASTERPIECE',
    titleKo: '9군 11매 비구면 광학 설계,\nSummilux 28mm f/1.7 ASPH.',
    bodyKo:
      '비구면 렌즈 3매를 포함한 9군 11매 광학계와 9매 조리개 날이 완벽하게 결합된 고정 단렌즈. f/1.7의 밝기와 광학식 손떨림 보정(OIS), 링 회전만으로 전환되는 17cm 매크로 모드를 제공합니다.',
    metrics: [
      { label: 'CONSTRUCTION', value: '11 Elements / 9 Groups (3 ASPH)' },
      { label: 'MAX APERTURE', value: 'f/1.7 – f/16 (9 Blades)' },
      { label: 'MACRO FOCUS', value: 'Down to 17 cm · OIS' }
    ],
    hudStatus: 'SUMMILUX 28mm f/1.7 ASPH. LOCKED',
    hudAperture: 'f/1.7',
    hudFocal: '28mm',
    hudShutter: '1/2000s',
    hudIso: 'ISO 100',
    cardSide: 'right',
    callouts: [
      { id: 'c-iris', nx: 0.51, ny: 0.58, label: 'SUMMILUX 1:1.7/28 ASPH.', sublabel: '9-Blade Iris · 11 Elements', align: 'left' },
      { id: 'c-macro', nx: 0.41, ny: 0.44, label: 'APERTURE & 17cm MACRO', sublabel: 'Mechanical Ring Control', align: 'left' }
    ]
  },
  {
    id: 'framelines',
    index: '05',
    code: 'DIGITAL ZOOM',
    shortLabel: '28–75mm 화각',
    assemblyPct: 90,
    lockedParts: 45,
    eyebrow: 'STEP 05 · ONE LENS, FOUR PERSPECTIVES',
    titleKo: '28mm 단렌즈 하나로 당겨 찍는\n네 가지 시선과 해상도',
    bodyKo:
      '버튼을 눌러 피사체가 실제로 줌인되는 체감과 함께, 28mm 원본 대비 축소되는 센서 영역(%)과 최종 JPEG 기록 해상도의 변화를 실시간으로 확인해 보세요.',
    metrics: [
      { label: 'OPTICAL BASE', value: '28mm · 47.3 MP (100%)' },
      { label: 'TELE CROP', value: '35 / 50 / 75mm Instant' },
      { label: 'RAW SAFETY', value: 'DNG 원본은 항상 28mm 보존' }
    ],
    hudStatus: 'DIGITAL CROP ZOOM SIMULATOR',
    hudAperture: 'f/1.7',
    hudFocal: '28mm',
    hudShutter: '1/1000s',
    hudIso: 'ISO 100',
    cardSide: 'frameline',
    callouts: []
  },
  {
    id: 'complete',
    index: '06',
    code: '8-ANGLE TURNTABLE',
    shortLabel: '완성 · 8각도',
    assemblyPct: 100,
    lockedParts: 50,
    eyebrow: 'STEP 06 · ASSEMBLY COMPLETE',
    titleKo: 'Perfection. In Every Detail.',
    bodyKo:
      '사각 금속 후드와 라이카 레드 닷까지 완벽히 완성되었습니다. 스크롤을 내려 8각도 실물 스튜디오 턴테이블을 360° 한 바퀴 감상해 보세요.',
    metrics: [
      { label: 'DIMENSIONS', value: '130 × 80 × 91.9 mm' },
      { label: 'WEIGHT', value: '734 g (Body 652 g)' },
      { label: 'ORIGIN', value: 'Wetzlar, Germany' }
    ],
    hudStatus: 'COMPLETE · SCROLL 360° STUDIO VIEW',
    hudAperture: 'f/1.7',
    hudFocal: '28mm',
    hudShutter: '1/2000s',
    hudIso: 'ISO 100',
    cardSide: 'center',
    callouts: []
  },
  {
    id: 'gallery',
    index: '07',
    code: 'SHOT ON LEICA Q2',
    shortLabel: '촬영 결과물',
    assemblyPct: 100,
    lockedParts: 50,
    eyebrow: 'STEP 07 · SHOT ON LEICA Q2',
    titleKo: '라이카 Q2로 담아낸 실제 결과물',
    bodyKo: '4730만 화소 풀프레임 센서와 Summilux 28mm f/1.7 ASPH.로 직접 촬영한 실사 원본 샘플과 EXIF 데이터입니다.',
    metrics: [],
    hudStatus: 'SHOT ON LEICA Q2 · REAL SAMPLES',
    hudAperture: 'f/1.7',
    hudFocal: '28mm',
    hudShutter: '1/1000s',
    hudIso: 'ISO 100',
    cardSide: 'gallery',
    callouts: []
  },
  {
    id: 'specs',
    index: '08',
    code: 'SPECIFICATIONS',
    shortLabel: '상세 스펙',
    assemblyPct: 100,
    lockedParts: 50,
    eyebrow: 'STEP 08 · TECHNICAL DATA',
    titleKo: 'Leica Q2 상세 스펙',
    bodyKo: '독일 베츨라의 광학과 정밀 기계 설계를 수치로 확인하세요.',
    metrics: [],
    hudStatus: 'TECHNICAL SPECIFICATION SHEET',
    hudAperture: 'f/1.7',
    hudFocal: '28mm',
    hudShutter: '1/2000s',
    hudIso: 'ISO 100',
    cardSide: 'specs',
    callouts: []
  }
];

export const GALLERY_SAMPLES: GallerySampleSpec[] = [
  {
    id: 'macro-bokeh',
    tag: 'Macro & Bokeh',
    titleKo: '17cm 매크로 & f/1.7 크리미 보케',
    url: './assets/leica/gallery/01-macro-bokeh.jpg',
    focal: '28mm',
    aperture: 'f/1.7',
    shutter: '1/1000s',
    iso: 'ISO 100',
    resolution: '47.3 MP (8368×5584)',
    captionKo:
      'Summilux 28mm f/1.7 최대 개방과 매크로 모드가 만들어내는 면도날 같은 초점면과 부드러운 배경 분리, 풍부한 흑백 계조.',
    credit: 'Photo by Jean-François Thibault · Shot on Leica Q2 (CC BY 2.0)'
  },
  {
    id: 'lowlight-neon',
    tag: 'Low Light & Neon',
    titleKo: '야간 네온 스트리트 · 고감도 저조도',
    url: './assets/leica/gallery/02-lowlight-neon.jpg',
    focal: '28mm',
    aperture: 'f/1.7',
    shutter: '1/250s',
    iso: 'ISO 1250',
    resolution: 'Full-Frame CMOS',
    captionKo:
      '강렬한 붉은 네온사인과 어두운 골목이 공존하는 야간 스트리트에서도 인물 피부 톤과 암부 디테일을 또렷하게 유지합니다.',
    credit: 'Photo by Kyle Tsui · Shot on Leica Q2 (CC BY 2.0)'
  },
  {
    id: 'dynamic-range',
    tag: 'Dynamic Range',
    titleKo: '블루아워 2초 장노출 · 14스톱 다이내믹 레인지',
    url: './assets/leica/gallery/03-dynamic-range.jpg',
    focal: '28mm',
    aperture: 'f/7.1',
    shutter: '2.0s',
    iso: 'ISO 50',
    resolution: '47.3 MP (8260×4914)',
    captionKo:
      'ISO 50 최저 감도와 2초 장노출에서도 밝은 실내 조명과 깊은 블루아워 하늘의 명암을 모두 담아내는 풀프레임 센서의 여유.',
    credit: 'Photo by Jimmy Baikovicius · Shot on Leica Q2 (CC BY-SA 2.0)'
  },
  {
    id: 'street-sharpness',
    tag: 'Street Sharpness',
    titleKo: '비구면 3매 · 주변부까지 왜곡 없는 건축 선예도',
    url: './assets/leica/gallery/04-street-sharpness.jpg',
    focal: '28mm',
    aperture: 'f/6.3',
    shutter: '1/160s',
    iso: 'ISO 100',
    resolution: '38.9 MP (6980×5584)',
    captionKo:
      '비구면 렌즈 3매가 포함된 9군 11매 Summilux 광학계가 고층 빌딩의 직선과 생동감 넘치는 주간 컬러를 그대로 재현합니다.',
    credit: 'Photo by Kyle Tsui · Shot on Leica Q2 (CC BY 2.0)'
  },
  {
    id: 'night-handheld',
    tag: 'Night Handheld',
    titleKo: '광학식 손떨림 보정(OIS) · 야간 핸드헬드',
    url: './assets/leica/gallery/05-night-handheld.jpg',
    focal: '28mm',
    aperture: 'f/1.7',
    shutter: '1/60s',
    iso: 'ISO 400',
    resolution: 'Full-Frame CMOS',
    captionKo:
      '내장 광학식 손떨림 보정(OIS)과 밝은 f/1.7 조리개로 어두운 축제 현장의 생생한 표정과 색감을 1/60초 핸드헬드로 포착합니다.',
    credit: 'Photo by Jimmy Baikovicius · Shot on Leica Q2 (CC BY-SA 2.0)'
  }
];

export const FRAME_LINES: FrameLineSpec[] = [
  {
    mm: 28,
    mp: '47.3 MP',
    resolution: '8368 × 5584 px',
    zoomScale: 1.0,
    cropPercent: 100,
    cropRatio: 1.0,
    label: '28mm WIDE',
    description: '센서 100% 전체 활용 · 광장 건축과 빛의 공간감을 모두 담는 28mm 풀프레임 화각'
  },
  {
    mm: 35,
    mp: '30.0 MP',
    resolution: '6704 × 4472 px',
    zoomScale: 1.25,
    cropPercent: 64,
    cropRatio: 0.8,
    label: '35mm REPORTAGE',
    description: '28mm 대비 64% 영역 크롭 · 인물과 거리의 맥락을 균형 있게 당겨 담는 35mm 스냅'
  },
  {
    mm: 50,
    mp: '14.7 MP',
    resolution: '4688 × 3128 px',
    zoomScale: 1.78,
    cropPercent: 31,
    cropRatio: 0.56,
    label: '50mm STANDARD',
    description: '28mm 대비 31% 영역 크롭 · 불필요한 배경을 정리하고 걷는 인물에 집중하는 50mm 표준'
  },
  {
    mm: 75,
    mp: '6.6 MP',
    resolution: '3136 × 2096 px',
    zoomScale: 2.68,
    cropPercent: 14,
    cropRatio: 0.375,
    label: '75mm PORTRAIT',
    description: '28mm 대비 14% 영역 크롭 · 햇살 속 인물 실루엣을 극적으로 당겨 담는 75mm 준망원'
  }
];

export const TURNTABLE_ANGLES: TurntableAngleSpec[] = [
  { id: 'deg000', deg: 0, label: '정면 0°', url: './assets/leica/spin360/000.jpg' },
  { id: 'deg045', deg: 45, label: '히어로 45°', url: './assets/leica/spin360/045.jpg' },
  { id: 'deg090', deg: 90, label: '우측 90°', url: './assets/leica/spin360/090.jpg' },
  { id: 'deg135', deg: 135, label: '우후면 135°', url: './assets/leica/spin360/135.jpg' },
  { id: 'deg180', deg: 180, label: '후면 180°', url: './assets/leica/spin360/180.jpg' },
  { id: 'deg225', deg: 225, label: '좌후면 225°', url: './assets/leica/spin360/225.jpg' },
  { id: 'deg270', deg: 270, label: '좌측 270°', url: './assets/leica/spin360/270.jpg' },
  { id: 'deg315', deg: 315, label: '좌전면 315°', url: './assets/leica/spin360/315.jpg' }
];

export interface SpecGroup {
  category: string;
  rows: Array<{ label: string; value: string }>;
}

/**
 * Full technical specification sheet (Price intentionally omitted so browsing stays calm & luxury;
 * price & market range appear ONLY when the user clicks "구매하기").
 */
export const FULL_SPECIFICATIONS: SpecGroup[] = [
  {
    category: '센서 및 이미지 프로세서',
    rows: [
      { label: '이미지 센서', value: '35mm 풀프레임 CMOS 센서 (유효화소 4,730만 / 총화소 5,040만)' },
      { label: '이미지 프로세서', value: 'Leica Maestro II 시리즈' },
      { label: '파일 포맷', value: 'DNG (14-bit, 46.7MP), JPEG (28/35/50/75mm 크롭 지원)' },
      { label: 'ISO 감도', value: '자동, ISO 50 – 50,000' }
    ]
  },
  {
    category: '광학 렌즈 (고정식 단렌즈)',
    rows: [
      { label: '렌즈 명칭', value: 'Leica Summilux 28mm f/1.7 ASPH.' },
      { label: '광학 구성', value: '9군 11매 (비구면 렌즈 3매 포함)' },
      { label: '손떨림 보정', value: '광학식 손떨림 보정 (OIS)' },
      { label: '최소 초점 거리', value: '일반 30 cm – ∞ / 매크로 모드 17 cm – 30 cm' },
      { label: '디지털 프레임라인', value: '28mm (47.3MP) · 35mm (30.0MP) · 50mm (14.7MP) · 75mm (6.6MP)' },
      { label: '필터 구경', value: 'E49 (49mm) · 전용 사각 금속 렌즈 후드 기본 구성' }
    ]
  },
  {
    category: '셔터, AF 및 연사',
    rows: [
      { label: '셔터 방식', value: '기계식 리프 셔터 (60초 – 1/2,000초) / 전자식 셔터 (최대 1/40,000초)' },
      { label: '연속 촬영', value: '최대 초당 10매 (풀 해상도 기준)' },
      { label: '자동 초점 (AF)', value: '컨트라스트 AF (225개 측거점, 얼굴 인식, 트래킹, AFS/AFC)' }
    ]
  },
  {
    category: '뷰파인더 및 디스플레이',
    rows: [
      { label: '전자식 뷰파인더 (EVF)', value: '368만 도트 OLED, 0.76× 배율, 시야율 약 100%, 아이센서 자동 전환' },
      { label: '후면 모니터', value: '3.0인치 고정식 TFT LCD (약 104만 도트, 터치 컨트롤 지원)' }
    ]
  },
  {
    category: '비디오 촬영',
    rows: [
      { label: '4K 시네마 / UHD', value: 'DCI 4K (4096×2160) 24p · UHD 4K (3840×2160) 24p / 30p' },
      { label: 'Full HD', value: '1920×1080 (24p / 30p / 60p / 120p 슬로우모션), MP4 포맷' }
    ]
  },
  {
    category: '바디, 방진방적 및 전원',
    rows: [
      { label: '바디 소재 & 방진방적', value: '마그네슘 합금 다이캐스트 & CNC 알루미늄 상판 · IP52 방진·방적 실링' },
      { label: '크기 (W × H × D)', value: '130 × 80 × 91.9 mm (956 cc)' },
      { label: '무게', value: '734 g (배터리 포함) / 약 652 g (바디 단품)' },
      { label: '배터리 & 저장매체', value: 'BP-SCL4 (7.2V, 1860mAh, 약 350매, +30% 향상) · SD/SDHC/SDXC (UHS-II)' },
      { label: '연결성 & 원산지', value: 'Wi-Fi, Bluetooth LE, Leica FOTOS 앱 연동 · Made in Germany' }
    ]
  }
];
