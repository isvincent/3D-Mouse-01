/*!
 * i滑鼠立體拆解與原理互動實驗室 — 主程式
 * 相依：Three.js r128、OrbitControls、GSAP 3、Tone.js（由 index.html 以 CDN 載入）
 */

// ============================================================================
// 1. GLOBAL STATE & EDUCATIONAL DATA
// ============================================================================
const STATE = {
  soundEnabled: true,
  speechEnabled: true,
  audioReady: false,
  explodeFactor: 0,
  skin: 'matte',
  xray: false,
  rgbLights: true,
  dpi: 1600,
  pollingRate: 1000,
  switchType: 'mechanical',
  armRunning: true,
  clickCount: 0,
  selectedPartId: null,
  tourActive: false,
  tourTimeout: null,
  signalFlowActive: false,
  scrollDemoActive: false,
  scrollDemoTimer: 0,
  pressAnim: 0,
  quizScore: 0,
  quizAnswered: {}
};

const PARTS_DATA = [
  {
    id: 'shell', name: '1. 上蓋與左右鍵懸臂', en: 'Top Shell & Triggers',
    desc: '採用人體工學曲面設計，左右鍵採分離式懸臂與預壓張力結構，確保每次按壓都能精準觸發下方微動開關，無空鍵程。',
    spec: '輕量化 ABS / PBT 抗油塗層', wear: '表面打油、按鍵張力疲勞',
    explodeOffset: new THREE.Vector3(0, 2.35, 0),
    camPos: new THREE.Vector3(3.2, 4.2, 3.6), camTarget: new THREE.Vector3(0, 2.6, 0)
  },
  {
    id: 'wheel', name: '2. 滾輪與編碼器', en: 'Scroll Wheel & Encoder',
    desc: '外層包覆防滑橡膠刻度圈，軸心連接機械式旋轉編碼器（或光學飛輪），將旋轉角度轉換為脈衝訊號捲動頁面。',
    spec: '橡膠包覆 + 24段機械編碼器', wear: '編碼器進灰導致回滾亂跳',
    explodeOffset: new THREE.Vector3(0, 1.45, 1.15),
    camPos: new THREE.Vector3(2.4, 3.2, 3.4), camTarget: new THREE.Vector3(0, 2.0, 0.9)
  },
  {
    id: 'switches', name: '3. 微動開關 (左/右鍵)', en: 'Microswitches',
    desc: '滑鼠手感的靈魂！機械微動透過金屬銅片彈跳導通；光學微動則以紅外線光束遮斷觸發，壽命高達 9000 萬次且零連點。',
    spec: '機械銅片 / 紅外線光學微動', wear: '金屬接點氧化造成連點',
    explodeOffset: new THREE.Vector3(0, 0.85, 1.55),
    camPos: new THREE.Vector3(2.6, 2.7, 3.5), camTarget: new THREE.Vector3(0, 1.7, 1.0)
  },
  {
    id: 'sidebuttons', name: '4. 側鍵模組', en: 'Side Buttons',
    desc: '位於左側拇指區的「前進 / 後退」快捷鍵，搭配獨立微動子板，大幅提升瀏覽網頁與遊戲技能施放效率。',
    spec: 'ABS 鍵帽 + 側向微動子板', wear: '微動回彈變軟',
    explodeOffset: new THREE.Vector3(-1.75, 0.75, 0.1),
    camPos: new THREE.Vector3(-4.0, 2.5, 2.2), camTarget: new THREE.Vector3(-1.2, 1.7, 0.1)
  },
  {
    id: 'pcb', name: '5. 主控電路板 PCB 與 MCU', en: 'Main PCB & MCU',
    desc: '滑鼠的大腦！整合 ARM Cortex 主控晶片、2.4GHz 超低延遲無線收發天線、記憶體與穩壓元件，負責高速運算與封包傳輸。',
    spec: 'FR-4 雙層板 + 32-bit ARM MCU', wear: '靜電擊穿或受潮腐蝕',
    explodeOffset: new THREE.Vector3(0, 0.35, 0),
    camPos: new THREE.Vector3(3.0, 3.0, 3.2), camTarget: new THREE.Vector3(0, 1.5, 0)
  },
  {
    id: 'sensor', name: '6. 光學感應器與折射透鏡', en: 'Optical Sensor & Lens',
    desc: '內含紅外線 LED 光源、稜鏡導光片與 CMOS 高速影像感應晶片（如 PAW3395 等級），每秒拍攝數萬張桌面微紋理照片比對位移。',
    spec: 'CMOS 光學核心 + 精密折射稜鏡', wear: '透鏡積灰導致游標飄移',
    explodeOffset: new THREE.Vector3(0, -0.35, -0.1),
    camPos: new THREE.Vector3(2.8, 1.6, 2.8), camTarget: new THREE.Vector3(0, 1.1, 0)
  },
  {
    id: 'battery', name: '7. 鋰電池與 USB-C 模組', en: 'Battery & USB-C',
    desc: '輕量化軟包鋰聚合物電池搭配充放電保護板，前端為 USB-C 介面，支援邊充邊玩與超柔傘繩線低阻力連接。',
    spec: '300mAh 軟包鋰電 + Type-C', wear: '電池循環壽命衰減',
    explodeOffset: new THREE.Vector3(0, 0.9, -1.55),
    camPos: new THREE.Vector3(2.6, 2.6, -3.2), camTarget: new THREE.Vector3(0, 1.7, -1.0)
  },
  {
    id: 'base', name: '8. 底殼、切換鍵與鐵氟龍鼠腳', en: 'Baseplate & PTFE Skates',
    desc: '承載內部結構的堅固底座，整合電源/2.4G/藍牙切換開關、DPI 鍵與 100% 純鐵氟龍（PTFE）低摩擦圓弧鼠腳。',
    spec: '強化底殼 + 100% PTFE 鼠腳', wear: '鼠腳長期磨損變薄',
    explodeOffset: new THREE.Vector3(0, -1.0, 0),
    camPos: new THREE.Vector3(3.2, 1.0, 3.2), camTarget: new THREE.Vector3(0, 0.8, 0)
  },
  {
    id: 'dongle', name: '9. 2.4GHz 無線接收器', en: 'USB Dongle',
    desc: '平時磁吸收納於底殼槽內，插上電腦即可建立專屬 2.4GHz 高速無線通道，延遲可低至 0.125ms（8000Hz）。',
    spec: '2.4GHz 專用無線收發器', wear: '插拔磨損或遺失',
    explodeOffset: new THREE.Vector3(1.65, -0.75, -1.1),
    camPos: new THREE.Vector3(3.8, 1.5, -2.5), camTarget: new THREE.Vector3(1.4, 0.9, -0.9)
  }
];

const CHARACTERS_DATA = {
  lin: {
    name: '林總工程師', role: '硬體機構與電路專家', avatar: '👨‍🔧',
    text: '歡迎來到中央展示台！現代輕量化滑鼠透過薄壁骨架與精簡 PCB 佈局，能將重量壓低至 50 克以下。試著拉動下方的「拆解滑桿」，仔細觀察上蓋懸臂與主控晶片的精密配置吧！',
    camPos: new THREE.Vector3(2.6, 2.5, 4.8), camTarget: new THREE.Vector3(3.3, 1.5, 1.6)
  },
  chen: {
    name: '陳光學博士', role: '光學感應原理專家', avatar: '👨‍🔬',
    text: '你好！光學滑鼠其實就像一台超高速顯微相機。底部的 CMOS 感應器每秒拍攝上萬張桌面紋理影像，透過比對前後影格的位移（Delta X/Y）來計算游標移動。試著在「原理」分頁調整 DPI 與 8000Hz 回報率看看差別！',
    camPos: new THREE.Vector3(-4.2, 2.5, 4.2), camTarget: new THREE.Vector3(-5.8, 1.5, 1.2)
  },
  emily: {
    name: '艾蜜莉設計師', role: '人體工學與使用教學專家', avatar: '👩‍🎨',
    text: '嗨！挑滑鼠不能只看規格，更要符合你的握法！趴握最舒適、抓握反應快、指握最靈活。記得保持手腕中立姿勢，並到右側微動測試台體驗機械微動與光學微動的手感與波形差異喔！',
    camPos: new THREE.Vector3(4.2, 2.5, 4.2), camTarget: new THREE.Vector3(5.8, 1.5, 1.2)
  },
  bot: {
    name: '小鼠巡檢機器人', role: '互動助教', avatar: '🤖',
    text: '嗶嗶！我是實驗室巡檢助教！你可以點擊「導覽」分頁啟動一鍵自動導覽，讓我帶你巡迴整座實驗室，或挑戰 6 題隨堂測驗拿滿分喔！',
    camPos: new THREE.Vector3(-1.8, 2.2, 5.2), camTarget: new THREE.Vector3(-2.4, 1.1, 2.8)
  }
};

const QUIZ_DATA = [
  {
    q: '1. 現代光學滑鼠主要是透過什麼原理來偵測移動方向與距離？',
    opts: ['內部滾球帶動齒輪旋轉', '高速 CMOS 影像感應器連續拍攝桌面紋理並比對位移', '內建 GPS 衛星定位'],
    ans: 1,
    exp: '光學滑鼠透過 LED/IR 照亮桌面微紋理，由 CMOS 感應器每秒拍攝數萬張影像比對 Delta X/Y 位移。'
  },
  {
    q: '2. 關於「光學微動開關」相較於傳統機械微動的優勢，何者正確？',
    opts: ['靠金屬銅片碰撞發聲，壽命較短', '以紅外線光束遮斷觸發，幾乎零彈跳延遲且不易產生連點', '只能用於有線滑鼠'],
    ans: 1,
    exp: '光學微動沒有金屬接點氧化問題，因此無需 Debounce 防彈跳延遲，也不易發生按一下變兩下的連點故障。'
  },
  {
    q: '3. 滑鼠規格中的「回報率（Polling Rate）」1000Hz 代表什麼意義？',
    opts: ['滑鼠每秒向電腦回報 1000 次位置資料（每 1 毫秒一次）', '滑鼠電池可以使用 1000 小時', '滑鼠最高靈敏度為 1000 DPI'],
    ans: 0,
    exp: '回報率越高，電腦接收滑鼠位置的間隔越短（1000Hz = 1ms，8000Hz = 0.125ms），軌跡更細膩流暢。'
  },
  {
    q: '4. 哪一種滑鼠握法是整個手掌與手指完全貼合上蓋，最省力舒適？',
    opts: ['指握（Fingertip Grip）', '抓握（Claw Grip）', '趴握（Palm Grip）'],
    ans: 2,
    exp: '趴握讓手掌獲得完整支撐，最不易疲勞，適合長時間辦公與中大型人體工學滑鼠。'
  },
  {
    q: '5. 滑鼠底部的白色低摩擦貼片，常見的高階材質是什麼？',
    opts: ['100% PTFE（鐵氟龍）', '一般橡膠墊', '不鏽鋼片'],
    ans: 0,
    exp: '純 PTFE（鐵氟龍）具有極低的摩擦係數，能讓滑鼠在鼠墊上滑動順暢且啟動阻力低。'
  },
  {
    q: '6. 若 2.4GHz 無線滑鼠出現偶發卡頓或斷線，最有效的排除方式是？',
    opts: ['把 DPI 調到最高', '用延長線將 USB 接收器遠離電腦 USB 3.0 埠並靠近鼠墊', '把滑鼠電池拔掉重裝即可永遠解決'],
    ans: 1,
    exp: 'USB 3.0 介面會散發 2.4GHz 頻段電磁干擾，將接收器拉近滑鼠並遠離主機接口能大幅改善訊號品質。'
  }
];

// ============================================================================
// 2. AUDIO ENGINE (TONE.JS) & WEB SPEECH API
// ============================================================================
let synths = {};

async function initAudio() {
  if (STATE.audioReady) return;
  try {
    await Tone.start();
    synths.mechClick = new Tone.MembraneSynth({ pitchDecay: 0.008, octaves: 4, envelope: { attack: 0.001, decay: 0.035, sustain: 0 } }).toDestination();
    synths.optClick = new Tone.Synth({ oscillator: { type: 'triangle' }, envelope: { attack: 0.001, decay: 0.02, sustain: 0 } }).toDestination();
    synths.silentClick = new Tone.MembraneSynth({ pitchDecay: 0.02, octaves: 2, envelope: { attack: 0.002, decay: 0.025, sustain: 0 } }).toDestination();
    synths.silentClick.volume.value = -12;
    synths.scrollTick = new Tone.MetalSynth({ frequency: 320, envelope: { attack: 0.001, decay: 0.015, release: 0.01 }, harmonicity: 3.1, modulationIndex: 12, resonance: 1800, octaves: 0.5 }).toDestination();
    synths.scrollTick.volume.value = -16;
    synths.ui = new Tone.Synth({ oscillator: { type: 'sine' }, envelope: { attack: 0.005, decay: 0.08, sustain: 0 } }).toDestination();
    synths.ui.volume.value = -10;
    synths.whoosh = new Tone.NoiseSynth({ noise: { type: 'pink' }, envelope: { attack: 0.05, decay: 0.25, sustain: 0 } }).toDestination();
    synths.whoosh.volume.value = -18;
    STATE.audioReady = true;
  } catch (e) {
    console.warn('Audio init skipped:', e);
  }
}

function playSound(type) {
  if (!STATE.soundEnabled) return;
  if (!STATE.audioReady) { initAudio(); return; }
  try {
    const now = Tone.now();
    if (type === 'mechanical') synths.mechClick.triggerAttackRelease('C5', '32n', now);
    else if (type === 'optical') synths.optClick.triggerAttackRelease('E6', '64n', now);
    else if (type === 'silent') synths.silentClick.triggerAttackRelease('G2', '32n', now);
    else if (type === 'scroll') synths.scrollTick.triggerAttackRelease('32n', now);
    else if (type === 'ui') synths.ui.triggerAttackRelease('A5', '32n', now);
    else if (type === 'explode') synths.whoosh.triggerAttackRelease('8n', now);
    else if (type === 'correct') {
      synths.ui.triggerAttackRelease('C5', '16n', now);
      synths.ui.triggerAttackRelease('G5', '16n', now + 0.09);
    } else if (type === 'wrong') {
      synths.ui.triggerAttackRelease('D3', '16n', now);
    }
  } catch (e) {}
}

function speakText(text) {
  if (!STATE.speechEnabled || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'zh-TW';
    utter.rate = 1.08;
    const voices = window.speechSynthesis.getVoices();
    const twVoice = voices.find(v => v.lang.includes('zh-TW') || v.lang.includes('zh_TW')) || voices.find(v => v.lang.includes('zh'));
    if (twVoice) utter.voice = twVoice;
    window.speechSynthesis.speak(utter);
  } catch (e) {}
}

function stopSpeech() {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
}

// ============================================================================
// 3. THREE.JS SCENE, LIGHTING, LAB ARCHITECTURE & OBJECTS
// ============================================================================
let scene, camera, renderer, controls, raycaster, mouseNDC;
let clock = null; // created in initThree() so a missing CDN script cannot crash the page

// Interactive collections
const mouseParts = {};        // id -> { group, basePos, materials }
const clickableObjects = [];  // meshes with userData.type ('part' | 'character' | 'equipment')
const characters = {};        // id -> { group, rightArm, head, basePos }
let pedestalRing, droneGroup, droneRotors = [];
let armGantryX, armHeadY, testMouseMesh, armBeamMesh;
let pressRodMesh, enlargedSwitchPlunger, enlargedSwitchLeaf, switchSparkMesh;
let rgbPointLights = [];
let signalParticles, opticalBeamGroup;
let serverLEDs = [];

// Dynamic Canvas Monitors
let mainMonitorCtx, mainMonitorTex;
let oscMonitorCtx, oscMonitorTex;
let leftMonitorCtx, leftMonitorTex;
let monitorFrameCount = 0;
let trackPoints = [];

// Materials for skin switching
let shellMaterials = [];
let allMouseMaterials = [];
let hoveredObject = null;

// Device-aware quality: phones / small screens / weak CPUs get lighter settings
const IS_SMALL_SCREEN = window.matchMedia('(max-width: 767px)').matches;
const IS_LOW_POWER = IS_SMALL_SCREEN || (navigator.hardwareConcurrency || 8) <= 4;

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (e) { return false; }
}

function showFatal(msg) {
  const box = document.getElementById('fatal-msg');
  if (!box) return;
  box.querySelector('p').textContent = msg;
  box.classList.remove('hidden');
}

function initThree() {
  const container = document.getElementById('canvas-container');
  clock = new THREE.Clock();

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x060b14);
  scene.fog = new THREE.FogExp2(0x060b14, 0.022);

  camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 5.2, 11.5);
  fitCameraToViewport();

  renderer = new THREE.WebGLRenderer({ antialias: !IS_LOW_POWER, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, IS_LOW_POWER ? 1.5 : 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  container.appendChild(renderer.domElement);

  controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.maxPolarAngle = Math.PI / 2 - 0.03;
  controls.minDistance = 2.0;
  controls.maxDistance = 22.0;
  controls.target.set(0, 1.6, 0);
  controls.touches = {
    ONE: THREE.TOUCH.ROTATE,
    TWO: THREE.TOUCH.DOLLY_PAN
  };

  raycaster = new THREE.Raycaster();
  mouseNDC = new THREE.Vector2();

  setupLights();
  buildLabArchitecture();
  buildCentralPedestalAndMouse();
  buildLeftOpticalBench();
  buildRightMicroswitchBench();
  buildMonitors();
  buildCharacters();
  buildDrone();

  // Events
  window.addEventListener('resize', onWindowResize);
  window.addEventListener('orientationchange', () => setTimeout(onWindowResize, 250));
  if (window.visualViewport) window.visualViewport.addEventListener('resize', onWindowResize);
  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('pointerleave', () => {
    document.getElementById('hover-tooltip').classList.add('hidden');
  });
  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointerup', onPointerUp);
}

function setupLights() {
  const hemi = new THREE.HemisphereLight(0x88ccff, 0x0f172a, 0.75);
  scene.add(hemi);

  const dir = new THREE.DirectionalLight(0xffffff, 1.15);
  dir.position.set(6, 12, 8);
  dir.castShadow = true;
  dir.shadow.mapSize.set(IS_LOW_POWER ? 1024 : 2048, IS_LOW_POWER ? 1024 : 2048);
  dir.shadow.camera.near = 1;
  dir.shadow.camera.far = 35;
  dir.shadow.camera.left = -12;
  dir.shadow.camera.right = 12;
  dir.shadow.camera.top = 12;
  dir.shadow.camera.bottom = -12;
  dir.shadow.bias = -0.0005;
  scene.add(dir);

  const spot = new THREE.SpotLight(0x38bdf8, 2.2, 18, Math.PI / 4, 0.45, 1);
  spot.position.set(0, 8.5, 1.5);
  spot.target.position.set(0, 1.5, 0);
  spot.castShadow = true;
  scene.add(spot);
  scene.add(spot.target);

  // Gaming RGB Ambient Point Lights
  const l1 = new THREE.PointLight(0x00f0ff, 1.4, 14);
  l1.position.set(-6, 3.5, -2);
  const l2 = new THREE.PointLight(0xa855f7, 1.4, 14);
  l2.position.set(6, 3.5, -2);
  const l3 = new THREE.PointLight(0x38bdf8, 1.0, 10);
  l3.position.set(0, 1.0, 3.5);
  scene.add(l1, l2, l3);
  rgbPointLights.push(l1, l2, l3);
}

function createGridFloorTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0b1322';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 10);
  return tex;
}

function buildLabArchitecture() {
  // Anti-static Floor
  const floorGeo = new THREE.PlaneGeometry(36, 36);
  const floorMat = new THREE.MeshStandardMaterial({
    map: createGridFloorTexture(),
    roughness: 0.35, metalness: 0.4
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Back Wall & Glass Partitions
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x0f1a2e, roughness: 0.7, metalness: 0.2 });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(24, 8, 0.4), wallMat);
  backWall.position.set(0, 4, -7.5);
  backWall.receiveShadow = true;
  scene.add(backWall);

  // Architectural Columns
  const colMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.6 });
  [-10, -4.5, 4.5, 10].forEach(x => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.65, 8, 0.65), colMat);
    col.position.set(x, 4, -7.1);
    col.castShadow = true;
    scene.add(col);
  });

  // Side Glass Partition Walls
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8, transparent: true, opacity: 0.14, roughness: 0.1, metalness: 0.1
  });
  [-11, 11].forEach(x => {
    const gWall = new THREE.Mesh(new THREE.BoxGeometry(0.15, 6.5, 14), glassMat);
    gWall.position.set(x, 3.25, -0.5);
    scene.add(gWall);
  });

  // Suspended Linear LED Ceiling Lights
  const ledMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
  [-4, 0, 4].forEach(x => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 8), ledMat);
    bar.position.set(x, 7.6, -1);
    scene.add(bar);
  });

  // Server Racks (Back Left & Back Right)
  const rackMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.7 });
  [-8.5, 8.5].forEach(rx => {
    const rack = new THREE.Mesh(new THREE.BoxGeometry(1.6, 4.2, 1.2), rackMat);
    rack.position.set(rx, 2.1, -6.4);
    rack.castShadow = true;
    scene.add(rack);
    // Blinking LEDs
    for (let i = 0; i < 10; i++) {
      const led = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.05, 0.05),
        new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? 0x22c55e : 0x38bdf8 })
      );
      led.position.set(rx - 0.45 + (i % 4) * 0.25, 0.8 + Math.floor(i / 2) * 0.6, -5.78);
      scene.add(led);
      serverLEDs.push({ mesh: led, phase: Math.random() * 10 });
    }
  });
}

// ============================================================================
// 4. CENTRAL HOLOGRAPHIC PEDESTAL & 9-PART EXPLODABLE 3D MOUSE
// ============================================================================
function buildCentralPedestalAndMouse() {
  // Pedestal Base
  const pedGroup = new THREE.Group();
  const baseCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(2.5, 2.9, 0.45, 48),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.25 })
  );
  baseCyl.position.y = 0.225;
  baseCyl.receiveShadow = true;
  pedGroup.add(baseCyl);

  const topDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(2.2, 2.2, 0.08, 48),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.8, roughness: 0.15 })
  );
  topDisc.position.y = 0.48;
  topDisc.receiveShadow = true;
  pedGroup.add(topDisc);

  // Rotating Holographic Status Ring
  pedestalRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.35, 0.045, 16, 64),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  pedestalRing.rotation.x = Math.PI / 2;
  pedestalRing.position.y = 0.52;
  pedGroup.add(pedestalRing);
  scene.add(pedGroup);

  // Main Mouse Root (Floating above pedestal)
  const mouseRoot = new THREE.Group();
  mouseRoot.position.set(0, 1.55, 0);
  scene.add(mouseRoot);

  // Helper to register a part
  function registerPart(id, group) {
    mouseRoot.add(group);
    const mats = [];
    group.traverse(child => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        child.userData = { type: 'part', partId: id };
        clickableObjects.push(child);
        if (child.material) {
          mats.push(child.material);
          allMouseMaterials.push(child.material);
        }
      }
    });
    mouseParts[id] = { group, basePos: group.position.clone(), materials: mats };
  }

  // --- PART 1: Top Shell & Triggers ---
  const shellGroup = new THREE.Group();
  const shellMat = new THREE.MeshStandardMaterial({ color: 0x1e2430, roughness: 0.35, metalness: 0.25 });
  shellMaterials.push(shellMat);

  // Rear Palm Dome
  const palmGeo = new THREE.SphereGeometry(1.12, 36, 24, 0, Math.PI * 2, 0, Math.PI * 0.52);
  palmGeo.scale(0.92, 0.72, 1.55);
  const palmMesh = new THREE.Mesh(palmGeo, shellMat);
  palmMesh.position.set(0, 0.15, -0.15);
  shellGroup.add(palmMesh);

  // Left & Right Split Triggers
  const trigMat = shellMat.clone();
  shellMaterials.push(trigMat);
  [-0.44, 0.44].forEach(x => {
    const trig = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.12, 1.25), trigMat);
    trig.position.set(x, 0.48, 0.85);
    trig.rotation.x = 0.24;
    shellGroup.add(trig);
  });
  // RGB Logo Accent on Palm
  const logoRing = new THREE.Mesh(
    new THREE.RingGeometry(0.16, 0.22, 24),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide })
  );
  logoRing.rotation.x = -Math.PI / 2 - 0.25;
  logoRing.position.set(0, 0.88, -0.65);
  shellGroup.add(logoRing);
  registerPart('shell', shellGroup);

  // --- PART 2: Scroll Wheel & Encoder ---
  const wheelGroup = new THREE.Group();
  const wheelTire = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.24, 24),
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 })
  );
  wheelTire.rotation.z = Math.PI / 2;
  wheelTire.position.set(0, 0.45, 0.82);
  wheelGroup.add(wheelTire);

  const wheelRim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.2, 0.26, 16),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.6, metalness: 0.7 })
  );
  wheelRim.rotation.z = Math.PI / 2;
  wheelRim.position.set(0, 0.45, 0.82);
  wheelGroup.add(wheelRim);

  // Encoder Box
  const encoder = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.32, 0.32),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.25 })
  );
  encoder.position.set(-0.26, 0.42, 0.82);
  wheelGroup.add(encoder);
  registerPart('wheel', wheelGroup);

  // --- PART 3: Microswitches (L & R) ---
  const swGroup = new THREE.Group();
  [-0.45, 0.45].forEach(x => {
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.24, 0.48),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 })
    );
    body.position.set(x, 0.18, 0.92);
    swGroup.add(body);
    const plunger = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.1, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0369a1, emissiveIntensity: 0.5 })
    );
    plunger.position.set(x, 0.34, 1.0);
    swGroup.add(plunger);
  });
  registerPart('switches', swGroup);

  // --- PART 4: Side Buttons ---
  const sideGroup = new THREE.Group();
  [-0.05, 0.48].forEach(z => {
    const btn = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.16, 0.42),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.3, metalness: 0.4 })
    );
    btn.position.set(-0.96, 0.28, z);
    sideGroup.add(btn);
  });
  registerPart('sidebuttons', sideGroup);

  // --- PART 5: Main PCB & MCU ---
  const pcbGroup = new THREE.Group();
  const pcbBoard = new THREE.Mesh(
    new THREE.BoxGeometry(1.55, 0.08, 2.55),
    new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.4, metalness: 0.35 })
  );
  pcbBoard.position.set(0, 0.0, 0);
  pcbGroup.add(pcbBoard);

  // ARM MCU Chip
  const mcu = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.1, 0.42),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2, metalness: 0.5 })
  );
  mcu.position.set(0.32, 0.09, -0.35);
  pcbGroup.add(mcu);

  // Gold RF Antenna Trace
  const antenna = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.03, 0.18),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.2 })
  );
  antenna.position.set(0, 0.06, 1.12);
  pcbGroup.add(antenna);
  registerPart('pcb', pcbGroup);

  // --- PART 6: Optical Sensor & Lens ---
  const sensorGroup = new THREE.Group();
  const sensorIC = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.14, 0.46),
    new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.6, roughness: 0.2 })
  );
  sensorIC.position.set(0, -0.1, -0.05);
  sensorGroup.add(sensorIC);

  // Translucent Refraction Prism Lens
  const lens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.22, 0.18, 24),
    new THREE.MeshPhysicalMaterial({ color: 0xef4444, transparent: true, opacity: 0.65, roughness: 0.1, emissive: 0xdc2626, emissiveIntensity: 0.4 })
  );
  lens.position.set(0, -0.24, -0.05);
  sensorGroup.add(lens);
  registerPart('sensor', sensorGroup);

  // --- PART 7: Li-Po Battery & USB-C ---
  const batGroup = new THREE.Group();
  const batPack = new THREE.Mesh(
    new THREE.BoxGeometry(0.82, 0.22, 0.95),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.75, roughness: 0.25 })
  );
  batPack.position.set(0, 0.22, -0.78);
  batGroup.add(batPack);

  const usbc = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.14, 0.28),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.2 })
  );
  usbc.position.set(0, 0.08, 1.38);
  batGroup.add(usbc);
  registerPart('battery', batGroup);

  // --- PART 8: Baseplate & PTFE Skates ---
  const baseGroup = new THREE.Group();
  const basePlate = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.12, 2.85),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.3 })
  );
  basePlate.position.set(0, -0.36, 0);
  baseGroup.add(basePlate);

  // White PTFE Skates
  const skateMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.15, metalness: 0.05 });
  [1.1, -1.1].forEach(z => {
    const skate = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.05, 0.42), skateMat);
    skate.position.set(0, -0.44, z);
    baseGroup.add(skate);
  });
  registerPart('base', baseGroup);

  // --- PART 9: 2.4GHz Wireless USB Dongle ---
  const dongleGroup = new THREE.Group();
  const dongleCap = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.14, 0.28),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3 })
  );
  dongleCap.position.set(0.45, -0.25, -1.15);
  dongleGroup.add(dongleCap);
  const dongleMetal = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.1, 0.36),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 })
  );
  dongleMetal.position.set(0.45, -0.25, -0.88);
  dongleGroup.add(dongleMetal);
  registerPart('dongle', dongleGroup);

  // --- Optical Refraction Beam & Rising Data Particles ---
  opticalBeamGroup = new THREE.Group();
  const beamCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.42, 1.05, 24, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xff2a55, transparent: true, opacity: 0.28, side: THREE.DoubleSide })
  );
  beamCone.position.set(0, 1.0, -0.05);
  opticalBeamGroup.add(beamCone);
  scene.add(opticalBeamGroup);

  // Data Particles
  const pCount = 45;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 1.4;
    pPos[i * 3 + 1] = 0.6 + Math.random() * 2.5;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 2.0;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  signalParticles = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({ color: 0x38bdf8, size: 0.08, transparent: true, opacity: 0.85 })
  );
  scene.add(signalParticles);
}

// ============================================================================
// 5. LEFT WORKBENCH: AUTOMATED OPTICAL ENDURANCE ROBOTIC ARM
// ============================================================================
function buildLeftOpticalBench() {
  const bench = new THREE.Group();
  bench.position.set(-6.2, 0, -1.2);
  scene.add(bench);

  // Desk
  const desk = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.15, 2.4),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.5 })
  );
  desk.position.y = 1.1;
  desk.receiveShadow = true;
  desk.castShadow = true;
  bench.add(desk);

  // Legs
  [[-1.7, -1.0], [1.7, -1.0], [-1.7, 1.0], [1.7, 1.0]].forEach(([x, z]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.1, 0.12), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
    leg.position.set(x, 0.55, z);
    bench.add(leg);
  });

  // Ruled Mousepad
  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.03, 1.7),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 })
  );
  pad.position.set(0, 1.19, 0.1);
  bench.add(pad);

  // Gantry Frame
  const railMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.8, roughness: 0.25 });
  [-1.35, 1.35].forEach(x => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.1, 0.1), railMat);
    post.position.set(x, 1.72, -0.75);
    bench.add(post);
  });
  const topRail = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.1, 0.12), railMat);
  topRail.position.set(0, 2.25, -0.75);
  bench.add(topRail);

  // Movable X Gantry Arm
  armGantryX = new THREE.Group();
  armGantryX.position.set(0, 2.2, 0);
  const yRail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 1.8), railMat);
  yRail.position.set(0, 0, 0.1);
  armGantryX.add(yRail);
  bench.add(armGantryX);

  // Movable Y Head & Test Mouse
  armHeadY = new THREE.Group();
  armHeadY.position.set(0, -0.5, 0.1);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.85, 12), railMat);
  rod.position.y = 0.05;
  armHeadY.add(rod);

  testMouseMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.18, 0.62),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3, metalness: 0.4 })
  );
  testMouseMesh.position.y = -0.38;
  armHeadY.add(testMouseMesh);

  armBeamMesh = new THREE.Mesh(
    new THREE.CircleGeometry(0.18, 16),
    new THREE.MeshBasicMaterial({ color: 0xff2244, transparent: true, opacity: 0.75, side: THREE.DoubleSide })
  );
  armBeamMesh.rotation.x = -Math.PI / 2;
  armBeamMesh.position.y = -0.48;
  armHeadY.add(armBeamMesh);

  armGantryX.add(armHeadY);
}

// ============================================================================
// 6. RIGHT WORKBENCH: MICROSWITCH LIFECYCLE PRESS RIG
// ============================================================================
function buildRightMicroswitchBench() {
  const bench = new THREE.Group();
  bench.position.set(6.2, 0, -1.2);
  scene.add(bench);

  // Desk
  const desk = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.15, 2.4),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.5 })
  );
  desk.position.y = 1.1;
  desk.receiveShadow = true;
  desk.castShadow = true;
  bench.add(desk);

  [[-1.7, -1.0], [1.7, -1.0], [-1.7, 1.0], [1.7, 1.0]].forEach(([x, z]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.1, 0.12), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
    leg.position.set(x, 0.55, z);
    bench.add(leg);
  });

  // Enlarged Transparent Microswitch Housing
  const swBase = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.75, 0.7),
    new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.25, roughness: 0.1 })
  );
  swBase.position.set(0, 1.56, 0.1);
  bench.add(swBase);

  // Internal Copper Leaf Spring
  enlargedSwitchLeaf = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.05, 0.24),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.2 })
  );
  enlargedSwitchLeaf.position.set(0, 1.58, 0.1);
  bench.add(enlargedSwitchLeaf);

  // Plunger
  enlargedSwitchPlunger = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.25, 0.28),
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.5 })
  );
  enlargedSwitchPlunger.position.set(-0.22, 2.02, 0.1);
  bench.add(enlargedSwitchPlunger);

  // Spark / Optical Pulse
  switchSparkMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0 })
  );
  switchSparkMesh.position.set(0.32, 1.58, 0.1);
  bench.add(switchSparkMesh);

  // Actuator Press Frame & Rod
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.7, roughness: 0.3 });
  const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.8, 0.18), frameMat);
  pillar.position.set(-1.1, 2.05, 0.1);
  bench.add(pillar);
  const armTop = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.16, 0.22), frameMat);
  armTop.position.set(-0.6, 2.9, 0.1);
  bench.add(armTop);

  pressRodMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.07, 0.75, 16),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.15 })
  );
  pressRodMesh.position.set(-0.22, 2.55, 0.1);
  bench.add(pressRodMesh);
}

// ============================================================================
// 7. DYNAMIC 3D CANVAS MONITORS (3 LIVE DASHBOARDS)
// ============================================================================
function createMonitor(w, h, pos, rotY) {
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 320;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);

  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.18, h + 0.18, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.6, roughness: 0.3 })
  );
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  screen.position.z = 0.065;

  const group = new THREE.Group();
  group.add(frame, screen);
  group.position.copy(pos);
  group.rotation.y = rotY;
  scene.add(group);
  return { ctx, tex };
}

function buildMonitors() {
  // 1. Center Rear Giant Tactical Screen
  const m1 = createMonitor(6.8, 3.6, new THREE.Vector3(0, 4.3, -6.9), 0);
  mainMonitorCtx = m1.ctx; mainMonitorTex = m1.tex;

  // 2. Left Optical & Tracking Monitor
  const m2 = createMonitor(2.8, 1.75, new THREE.Vector3(-6.2, 3.1, -2.5), 0.25);
  leftMonitorCtx = m2.ctx; leftMonitorTex = m2.tex;

  // 3. Right Microswitch Oscilloscope Monitor
  const m3 = createMonitor(2.8, 1.75, new THREE.Vector3(6.2, 3.1, -2.5), -0.25);
  oscMonitorCtx = m3.ctx; oscMonitorTex = m3.tex;
}

function updateDynamicMonitors(time) {
  monitorFrameCount++;
  if (monitorFrameCount % 3 !== 0) return; // 20fps canvas update for smooth performance

  // --- 1. Main Tactical Monitor (CMOS 16x16 Matrix + Telemetry) ---
  const ctx1 = mainMonitorCtx;
  ctx1.fillStyle = '#071121';
  ctx1.fillRect(0, 0, 512, 320);
  ctx1.strokeStyle = '#0ea5e9';
  ctx1.lineWidth = 2;
  ctx1.strokeRect(8, 8, 496, 304);

  ctx1.fillStyle = '#38bdf8';
  ctx1.font = 'bold 18px sans-serif';
  ctx1.fillText('PAW-3395 光學感應即時戰情監控', 20, 34);

  // 16x16 CMOS Texture Matrix
  const cell = 12;
  const ox = 22, oy = 52;
  const shiftX = Math.floor(time * (STATE.dpi / 250));
  const shiftY = Math.floor(Math.sin(time * 2) * 4);
  for (let r = 0; r < 16; r++) {
    for (let c = 0; c < 16; c++) {
      const v = Math.abs(Math.sin((c + shiftX) * 0.7) * Math.cos((r + shiftY) * 0.8));
      const b = Math.floor(40 + v * 195);
      ctx1.fillStyle = `rgb(15, ${b}, ${Math.min(255, b + 40)})`;
      ctx1.fillRect(ox + c * cell, oy + r * cell, cell - 1, cell - 1);
    }
  }
  ctx1.fillStyle = '#94a3b8';
  ctx1.font = '12px monospace';
  ctx1.fillText('16x16 CMOS 表面紋理矩陣', ox, oy + 208);

  // Telemetry Readouts
  ctx1.fillStyle = '#e2e8f0';
  ctx1.font = 'bold 24px monospace';
  ctx1.fillText(`DPI: ${STATE.dpi}`, 245, 85);
  ctx1.fillStyle = '#34d399';
  ctx1.fillText(`RATE: ${STATE.pollingRate} Hz`, 245, 125);
  ctx1.fillStyle = '#fbbf24';
  ctx1.font = 'bold 16px monospace';
  const dx = (Math.cos(time * 3) * (STATE.dpi / 400)).toFixed(1);
  const dy = (Math.sin(time * 3) * (STATE.dpi / 400)).toFixed(1);
  ctx1.fillText(`ΔX: ${dx}  ΔY: ${dy}`, 245, 165);
  ctx1.fillStyle = '#38bdf8';
  ctx1.fillText(`BATTERY: 94% [USB-C]`, 245, 200);
  ctx1.fillText(`MODE: 2.4GHz 超低延遲`, 245, 232);
  ctx1.fillStyle = '#a855f7';
  ctx1.fillText(`EXPLODE: ${Math.round(STATE.explodeFactor * 100)}%`, 245, 265);
  mainMonitorTex.needsUpdate = true;

  // --- 2. Left Tracking Monitor (Polling Rate Dot Density) ---
  const ctx2 = leftMonitorCtx;
  ctx2.fillStyle = '#07131e';
  ctx2.fillRect(0, 0, 512, 320);
  ctx2.strokeStyle = '#10b981';
  ctx2.lineWidth = 2;
  ctx2.strokeRect(8, 8, 496, 304);
  ctx2.fillStyle = '#34d399';
  ctx2.font = 'bold 18px sans-serif';
  ctx2.fillText(`軌跡採樣密度 (${STATE.pollingRate} Hz)`, 20, 36);

  // Draw Lissajous trail with dot density based on pollingRate
  const count = STATE.pollingRate === 125 ? 18 : (STATE.pollingRate === 1000 ? 60 : 140);
  for (let i = 0; i < count; i++) {
    const t = time * 1.5 - (i / count) * 2.2;
    const px = 256 + Math.sin(t * 2) * 180;
    const py = 175 + Math.cos(t * 3) * 95;
    ctx2.fillStyle = i === 0 ? '#ffffff' : `rgba(52, 211, 153, ${1 - i / count})`;
    ctx2.beginPath();
    ctx2.arc(px, py, STATE.pollingRate === 125 ? 6 : 3.5, 0, Math.PI * 2);
    ctx2.fill();
  }
  leftMonitorTex.needsUpdate = true;

  // --- 3. Right Microswitch Oscilloscope ---
  const ctx3 = oscMonitorCtx;
  ctx3.fillStyle = '#110c1c';
  ctx3.fillRect(0, 0, 512, 320);
  ctx3.strokeStyle = '#f59e0b';
  ctx3.lineWidth = 2;
  ctx3.strokeRect(8, 8, 496, 304);
  ctx3.fillStyle = '#fbbf24';
  ctx3.font = 'bold 18px sans-serif';
  const swName = STATE.switchType === 'mechanical' ? '機械微動 (含彈跳雜訊)' : (STATE.switchType === 'optical' ? '光學微動 (零延遲方波)' : '靜音微動 (低噪緩衝)');
  ctx3.fillText(`示波器：${swName}`, 20, 36);
  ctx3.fillStyle = '#94a3b8';
  ctx3.font = '15px monospace';
  ctx3.fillText(`總點擊計數: ${STATE.clickCount} 次`, 20, 296);

  // Waveform
  ctx3.strokeStyle = STATE.switchType === 'optical' ? '#38bdf8' : '#fbbf24';
  ctx3.lineWidth = 3;
  ctx3.beginPath();
  for (let x = 20; x < 490; x += 4) {
    const phase = ((x + time * 180) % 220) / 220;
    let y = 215;
    if (phase > 0.35 && phase < 0.72) {
      y = 105;
      // Add mechanical bounce noise at rising edge
      if (STATE.switchType === 'mechanical' && phase < 0.42) {
        y += (Math.random() - 0.5) * 65;
      }
    }
    if (x === 20) ctx3.moveTo(x, y); else ctx3.lineTo(x, y);
  }
  ctx3.stroke();
  oscMonitorTex.needsUpdate = true;
}

// ============================================================================
// 8. FOUR INTERACTIVE 3D CHARACTERS
// ============================================================================
function buildHumanoid(id, pos, rotY, coatColor, shirtColor, hasGlasses) {
  const g = new THREE.Group();
  g.position.copy(pos);
  g.rotation.y = rotY;

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.6 });
  const coatMat = new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.5 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });

  // Legs
  [-0.14, 0.14].forEach(x => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.85, 12), pantsMat);
    leg.position.set(x, 0.425, 0);
    g.add(leg);
  });

  // Torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.72, 0.28), coatMat);
  torso.position.y = 1.18;
  g.add(torso);

  // ID Badge
  const badge = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.13, 0.02), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  badge.position.set(0.14, 1.32, 0.15);
  g.add(badge);

  // Head
  const head = new THREE.Group();
  head.position.set(0, 1.72, 0);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.21, 18, 18), skinMat);
  head.add(skull);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshStandardMaterial({ color: 0x1e1b18 }));
  hair.position.y = 0.02;
  head.add(hair);
  if (hasGlasses) {
    const gl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.07, 0.06), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
    gl.position.set(0, 0.02, 0.19);
    head.add(gl);
  }
  g.add(head);

  // Arms
  const leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.62, 10), coatMat);
  leftArm.position.set(-0.34, 1.18, 0);
  g.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.34, 1.46, 0);
  const rArmMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.62, 10), coatMat);
  rArmMesh.position.y = -0.28;
  rightArm.add(rArmMesh);
  g.add(rightArm);

  g.traverse(c => {
    if (c.isMesh) {
      c.castShadow = true;
      c.userData = { type: 'character', charId: id };
      clickableObjects.push(c);
    }
  });
  scene.add(g);
  characters[id] = { group: g, head, rightArm, basePos: pos.clone(), waveTimer: 0 };
}

function buildCharacters() {
  buildHumanoid('lin', new THREE.Vector3(3.3, 0, 1.6), -0.6, 0x1e3a8a, 0xffffff, false);
  buildHumanoid('chen', new THREE.Vector3(-5.8, 0, 1.2), 0.55, 0xf1f5f9, 0x38bdf8, true);
  buildHumanoid('emily', new THREE.Vector3(5.8, 0, 1.2), -0.55, 0xe11d48, 0xffffff, false);

  // Cute Lab Assistant Robot (小鼠巡檢機器人)
  const bot = new THREE.Group();
  bot.position.set(-2.4, 0.65, 2.8);
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.38, 24, 24),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.4, roughness: 0.25 })
  );
  bot.add(body);
  const visor = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.18, 0.12),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  visor.position.set(0, 0.08, 0.32);
  bot.add(visor);
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.28), new THREE.MeshStandardMaterial({ color: 0x94a3b8 }));
  ant.position.y = 0.48;
  bot.add(ant);
  const antTip = new THREE.Mesh(new THREE.SphereGeometry(0.05), new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
  antTip.position.y = 0.63;
  bot.add(antTip);

  bot.traverse(c => {
    if (c.isMesh) {
      c.castShadow = true;
      c.userData = { type: 'character', charId: 'bot' };
      clickableObjects.push(c);
    }
  });
  scene.add(bot);
  characters['bot'] = { group: bot, head: visor, rightArm: null, basePos: bot.position.clone(), waveTimer: 0 };
}

// ============================================================================
// 9. FLOATING INSPECTION DRONE
// ============================================================================
function buildDrone() {
  droneGroup = new THREE.Group();
  const core = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.14, 0.45),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.7, roughness: 0.2 })
  );
  droneGroup.add(core);

  [[-0.35, -0.35], [0.35, -0.35], [-0.35, 0.35], [0.35, 0.35]].forEach(([x, z]) => {
    const rotor = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.02, 0.05),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    rotor.position.set(x, 0.1, z);
    droneGroup.add(rotor);
    droneRotors.push(rotor);
  });

  const scanCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.6, 1.8, 16, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.14, side: THREE.DoubleSide })
  );
  scanCone.position.y = -0.95;
  droneGroup.add(scanCone);

  droneGroup.position.set(0, 5.8, 0);
  scene.add(droneGroup);
}

// ============================================================================
// 10. RAYCASTER & INTERACTION HANDLERS
// ============================================================================
let pointerDownPos = { x: 0, y: 0 };

// Hover raycasting is throttled to once per frame and skipped for touch input
let pointerMoveQueued = false;
let lastPointerEvent = null;
function onPointerMove(e) {
  if (e.pointerType === 'touch') return;
  lastPointerEvent = e;
  if (pointerMoveQueued) return;
  pointerMoveQueued = true;
  requestAnimationFrame(() => {
    pointerMoveQueued = false;
    handlePointerHover(lastPointerEvent);
  });
}

function handlePointerHover(e) {
  const rect = renderer.domElement.getBoundingClientRect();
  mouseNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  mouseNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(mouseNDC, camera);
  const hits = raycaster.intersectObjects(clickableObjects, false);
  const tooltip = document.getElementById('hover-tooltip');
  const ttText = document.getElementById('tooltip-text');

  if (hits.length > 0) {
    const obj = hits[0].object;
    renderer.domElement.style.cursor = 'pointer';
    const ud = obj.userData;
    if (ud.type === 'part') {
      const p = PARTS_DATA.find(x => x.id === ud.partId);
      ttText.textContent = `🔧 ${p.name}`;
    } else if (ud.type === 'character') {
      const ch = CHARACTERS_DATA[ud.charId];
      ttText.textContent = `${ch.avatar} ${ch.name} (${ch.role})`;
    }
    tooltip.style.left = e.clientX + 'px';
    tooltip.style.top = e.clientY + 'px';
    tooltip.classList.remove('hidden');
    hoveredObject = obj;
  } else {
    renderer.domElement.style.cursor = 'grab';
    tooltip.classList.add('hidden');
    hoveredObject = null;
  }
}

function onPointerDown(e) {
  initAudio();
  pointerDownPos = { x: e.clientX, y: e.clientY };
}

function onPointerUp(e) {
  const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  if (dist > 6) return; // Ignore drag

  const rect = renderer.domElement.getBoundingClientRect();
  mouseNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  mouseNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(mouseNDC, camera);
  const hits = raycaster.intersectObjects(clickableObjects, false);
  if (hits.length > 0) {
    const ud = hits[0].object.userData;
    if (ud.type === 'part') selectPart(ud.partId);
    else if (ud.type === 'character') interactCharacter(ud.charId);
  }
}

// ============================================================================
// 11. CAMERA, EXPLODE, SKIN, X-RAY & INTERACTIVE FEATURES
// ============================================================================
function moveCameraTo(pos, target, duration = 1.1) {
  gsap.to(camera.position, { x: pos.x, y: pos.y, z: pos.z, duration, ease: 'power2.inOut' });
  gsap.to(controls.target, { x: target.x, y: target.y, z: target.z, duration, ease: 'power2.inOut' });
}

function resetCameraPanorama() {
  playSound('ui');
  stopAutoTour();
  closeDialogue();
  moveCameraTo(new THREE.Vector3(0, 5.2, 11.5), new THREE.Vector3(0, 1.6, 0), 1.1);
}

function focusZone(zone) {
  playSound('ui');
  if (zone === 'left') moveCameraTo(new THREE.Vector3(-4.2, 3.2, 3.0), new THREE.Vector3(-6.2, 1.8, -1.2));
  else if (zone === 'right') moveCameraTo(new THREE.Vector3(4.2, 3.2, 3.0), new THREE.Vector3(6.2, 1.8, -1.2));
}

function applyExplode(val) {
  STATE.explodeFactor = val;
  document.getElementById('explode-slider').value = Math.round(val * 100);
  document.getElementById('explode-pct').textContent = Math.round(val * 100) + '%';
  PARTS_DATA.forEach(p => {
    const part = mouseParts[p.id];
    if (!part) return;
    part.group.position.set(
      part.basePos.x + p.explodeOffset.x * val,
      part.basePos.y + p.explodeOffset.y * val,
      part.basePos.z + p.explodeOffset.z * val
    );
  });
}

function onExplodeSlider(v) {
  applyExplode(v / 100);
}

function toggleExplode() {
  playSound('explode');
  const target = STATE.explodeFactor > 0.5 ? 0 : 1;
  gsap.to(STATE, {
    explodeFactor: target,
    duration: 1.0,
    ease: 'power2.inOut',
    onUpdate: () => applyExplode(STATE.explodeFactor)
  });
}

function selectPart(partId) {
  playSound('ui');
  STATE.selectedPartId = partId;
  const p = PARTS_DATA.find(x => x.id === partId);
  if (!p) return;

  // Highlight selected part
  Object.keys(mouseParts).forEach(id => {
    mouseParts[id].materials.forEach(m => {
      if (m.emissive) m.emissive.setHex(id === partId ? 0x0284c7 : 0x000000);
    });
  });

  // Ensure slightly exploded if inner part selected
  if (STATE.explodeFactor < 0.5 && ['pcb', 'sensor', 'switches', 'battery', 'wheel'].includes(partId)) {
    gsap.to(STATE, { explodeFactor: 0.85, duration: 0.8, onUpdate: () => applyExplode(STATE.explodeFactor) });
  }

  moveCameraTo(p.camPos, p.camTarget, 1.0);

  // Update Part Detail Card & Switch to Parts Tab
  document.getElementById('part-detail-card').classList.remove('hidden');
  document.getElementById('pd-title').textContent = p.name;
  document.getElementById('pd-desc').textContent = p.desc;
  document.getElementById('pd-spec').textContent = p.spec;
  document.getElementById('pd-wear').textContent = p.wear;

  // Show Dialogue card too (great for mobile when panel is closed)
  showDialogue('🔧', p.name, p.en, p.desc);
  speakText(`${p.name}。${p.desc}`);
}

function speakCurrentPart() {
  const p = PARTS_DATA.find(x => x.id === STATE.selectedPartId);
  if (p) speakText(`${p.name}。${p.desc}`);
}

function interactCharacter(charId) {
  playSound('ui');
  const ch = CHARACTERS_DATA[charId];
  if (!ch) return;
  if (characters[charId]) characters[charId].waveTimer = 2.5;
  moveCameraTo(ch.camPos, ch.camTarget, 1.0);
  showDialogue(ch.avatar, ch.name, ch.role, ch.text);
  speakText(`${ch.name}為您解說：${ch.text}`);
}

function showDialogue(avatar, name, role, text) {
  document.getElementById('dlg-avatar').textContent = avatar;
  document.getElementById('dlg-name').textContent = name;
  document.getElementById('dlg-role').textContent = role;
  document.getElementById('dlg-text').textContent = text;
  document.getElementById('dialogue-card').classList.remove('hidden');
}

function closeDialogue() {
  document.getElementById('dialogue-card').classList.add('hidden');
  stopSpeech();
}

function setMouseSkin(skin) {
  playSound('ui');
  STATE.skin = skin;
  document.querySelectorAll('.skin-btn').forEach(b => b.classList.remove('bg-slate-700', 'text-white', 'border', 'border-sky-400/60'));
  const active = document.getElementById('skin-' + skin);
  if (active) active.classList.add('bg-slate-700', 'text-white', 'border', 'border-sky-400/60');

  shellMaterials.forEach(m => {
    if (skin === 'matte') {
      m.color.setHex(0x1e2430); m.transparent = false; m.opacity = 1; m.roughness = 0.4;
    } else if (skin === 'rgb') {
      m.color.setHex(0x38bdf8); m.transparent = true; m.opacity = 0.42; m.roughness = 0.15;
    } else if (skin === 'white') {
      m.color.setHex(0xf1f5f9); m.transparent = false; m.opacity = 1; m.roughness = 0.25;
    }
    m.needsUpdate = true;
  });
}

function toggleXRay() {
  playSound('ui');
  STATE.xray = !STATE.xray;
  const btn = document.getElementById('btn-xray');
  btn.classList.toggle('bg-cyan-500/40', STATE.xray);
  btn.classList.toggle('border-cyan-400', STATE.xray);
  allMouseMaterials.forEach(m => {
    m.wireframe = STATE.xray;
  });
}

function toggleLabRGB() {
  playSound('ui');
  STATE.rgbLights = !STATE.rgbLights;
  rgbPointLights.forEach(l => l.visible = STATE.rgbLights);
  document.getElementById('btn-rgb-lights').classList.toggle('opacity-50', !STATE.rgbLights);
}

// ============================================================================
// 12. PRINCIPLES LAB CONTROLS
// ============================================================================
function setDPI(val) {
  playSound('ui');
  STATE.dpi = val;
  document.getElementById('dpi-val-label').textContent = `${val} DPI`;
  document.querySelectorAll('.dpi-btn').forEach(b => {
    const active = Number(b.dataset.dpi) === val;
    b.className = active
      ? 'dpi-btn py-1 rounded-lg bg-sky-500/40 text-white border border-sky-400/50 text-[10px]'
      : 'dpi-btn py-1 rounded-lg bg-slate-800 hover:bg-sky-500/30 text-[10px]';
  });
}

function setPollingRate(val) {
  playSound('ui');
  STATE.pollingRate = val;
  const ms = (1000 / val).toFixed(val === 8000 ? 3 : 0);
  document.getElementById('hz-val-label').textContent = `${val} Hz (${ms}ms)`;
  document.querySelectorAll('.hz-btn').forEach(b => {
    const active = Number(b.dataset.hz) === val;
    b.className = active
      ? 'hz-btn py-1.5 rounded-lg bg-emerald-500/35 text-white border border-emerald-400/50 text-[11px]'
      : 'hz-btn py-1.5 rounded-lg bg-slate-800 hover:bg-emerald-500/30 text-[11px]';
  });
}

function toggleRoboticArm() {
  playSound('ui');
  STATE.armRunning = !STATE.armRunning;
  document.getElementById('btn-arm-toggle').textContent = STATE.armRunning ? '⏸️ 暫停機械臂測試' : '▶️ 啟動機械臂測試';
}

function setSwitchType(type) {
  STATE.switchType = type;
  playSound(type);
  ['mechanical', 'optical', 'silent'].forEach(t => {
    const b = document.getElementById('sw-btn-' + t);
    b.className = t === type
      ? 'sw-btn py-1.5 px-1 rounded-lg bg-amber-500/35 text-white border border-amber-400/50 text-[11px] font-medium'
      : 'sw-btn py-1.5 px-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-medium';
  });
  const desc = {
    mechanical: '金屬銅片物理接觸導通，手感清脆明確，但存在約 5ms 物理彈跳（Debounce），長期氧化可能產生連點。',
    optical: '按壓時遮斷內部紅外線光束觸發，無金屬摩擦、零連點、零防彈跳延遲，壽命高達 9000 萬次！',
    silent: '內部加入矽膠緩衝墊吸收撞擊聲，按鍵音極低沉安靜，適合圖書館與深夜辦公使用。'
  };
  document.getElementById('switch-desc-text').textContent = desc[type];
}

function triggerManualSwitchPress() {
  playSound(STATE.switchType);
  STATE.clickCount++;
  STATE.pressAnim = 1.0;
}

function triggerScrollDemo() {
  STATE.scrollDemoActive = true;
  STATE.scrollDemoTimer = 2.0;
  for (let i = 0; i < 6; i++) setTimeout(() => playSound('scroll'), i * 110);
  selectPart('wheel');
}

function triggerSignalDemo() {
  playSound('explode');
  STATE.signalFlowActive = true;
  setTimeout(() => { STATE.signalFlowActive = false; }, 4000);
  showDialogue('📡', '無線訊號傳輸鏈演示', '2.4GHz Low Latency', '光學感應器擷取桌面位移 → ARM MCU 封包運算 → 2.4GHz 天線高速發射 → USB 接收器即時回報電腦！');
  speakText('正在演示無線訊號傳輸鏈：光學感應器將位移傳送至主控晶片，再經由 2.4GHz 天線低延遲發射至無線接收器。');
}

// ============================================================================
// 13. AUTO GUIDED TOUR & 6-QUESTION QUIZ
// ============================================================================
const TOUR_STEPS = [
  { fn: () => resetCameraPanorama(), text: '歡迎來到 i滑鼠立體拆解與原理互動實驗室！這裡展示了現代高階無線滑鼠的內部構造與測試儀器。', dur: 5500 },
  { fn: () => { gsap.to(STATE, { explodeFactor: 1, duration: 1.2, onUpdate: () => applyExplode(STATE.explodeFactor) }); moveCameraTo(new THREE.Vector3(4.2, 3.6, 4.8), new THREE.Vector3(0, 1.8, 0)); }, text: '現在我們將中央滑鼠完全爆炸拆解，您可以清楚看見上蓋、滾輪、微動、主控板、光學感應器與電池等九大精密組件。', dur: 6500 },
  { fn: () => focusZone('left'), text: '左側是自動化光學耐力測試台，機械臂正夾持滑鼠高速移動，上方螢幕即時呈現不同回報率的軌跡點密度。', dur: 6000 },
  { fn: () => { focusZone('right'); triggerManualSwitchPress(); }, text: '右側是微動開關壽命實驗台與示波器，您可以即時比較機械微動的彈跳雜訊與光學微動的零延遲方波。', dur: 6000 },
  { fn: () => interactCharacter('emily'), text: '最後，艾蜜莉設計師提醒您：選擇適合自己握法的滑鼠並保持手腕中立，才能享受健康又精準的操作體驗！', dur: 6500 }
];

function startAutoTour() {
  stopAutoTour();
  STATE.tourActive = true;
  document.getElementById('tour-status-badge').textContent = '導覽中...';
  document.getElementById('tour-status-badge').className = 'text-[10px] px-2 py-0.5 rounded-full bg-sky-500/30 text-sky-300';
  document.getElementById('btn-start-tour').classList.add('hidden');
  document.getElementById('btn-stop-tour').classList.remove('hidden');

  let idx = 0;
  function runStep() {
    if (!STATE.tourActive) return;
    if (idx >= TOUR_STEPS.length) { stopAutoTour(); return; }
    const s = TOUR_STEPS[idx];
    s.fn();
    showDialogue('🎬', `自動導覽 (${idx + 1}/${TOUR_STEPS.length})`, '實驗室巡禮', s.text);
    speakText(s.text);
    idx++;
    STATE.tourTimeout = setTimeout(runStep, s.dur);
  }
  runStep();
}

function stopAutoTour() {
  STATE.tourActive = false;
  if (STATE.tourTimeout) clearTimeout(STATE.tourTimeout);
  document.getElementById('tour-status-badge').textContent = '待命中';
  document.getElementById('tour-status-badge').className = 'text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400';
  document.getElementById('btn-start-tour').classList.remove('hidden');
  document.getElementById('btn-stop-tour').classList.add('hidden');
}

function renderPartsList() {
  const container = document.getElementById('parts-list');
  container.innerHTML = PARTS_DATA.map(p => `
    <button onclick="selectPart('${p.id}')" class="w-full text-left px-3 py-2 rounded-xl bg-slate-900/60 hover:bg-sky-500/25 border border-slate-700/60 hover:border-sky-400/50 transition flex items-center justify-between group">
      <div>
        <div class="font-semibold text-slate-100 group-hover:text-sky-300 text-xs">${p.name}</div>
        <div class="text-[10px] text-slate-400">${p.en}</div>
      </div>
      <span class="text-sky-400 text-xs opacity-60 group-hover:opacity-100">➜</span>
    </button>
  `).join('');
}

function renderQuiz() {
  const container = document.getElementById('quiz-container');
  container.innerHTML = QUIZ_DATA.map((item, qi) => `
    <div class="bg-slate-900/60 rounded-xl p-2.5 space-y-1.5 border border-slate-700/50" id="quiz-q-${qi}">
      <div class="font-semibold text-slate-100 text-xs">${item.q}</div>
      <div class="space-y-1">
        ${item.opts.map((opt, oi) => `
          <button onclick="answerQuiz(${qi}, ${oi})" id="qbtn-${qi}-${oi}" class="w-full text-left px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-sky-500/25 text-[11px] text-slate-200 transition">
            ${String.fromCharCode(65 + oi)}. ${opt}
          </button>
        `).join('')}
      </div>
      <div id="qexp-${qi}" class="hidden text-[11px] p-2 rounded-lg mt-1"></div>
    </div>
  `).join('');
}

function answerQuiz(qi, oi) {
  if (STATE.quizAnswered[qi] !== undefined) return;
  STATE.quizAnswered[qi] = oi;
  const item = QUIZ_DATA[qi];
  const isCorrect = oi === item.ans;
  if (isCorrect) {
    STATE.quizScore++;
    playSound('correct');
  } else {
    playSound('wrong');
  }
  document.getElementById('quiz-score-badge').textContent = `得分：${STATE.quizScore} / ${QUIZ_DATA.length}`;

  const chosenBtn = document.getElementById(`qbtn-${qi}-${oi}`);
  const rightBtn = document.getElementById(`qbtn-${qi}-${item.ans}`);
  if (isCorrect) {
    chosenBtn.className = 'w-full text-left px-2.5 py-1.5 rounded-lg bg-emerald-500/35 border border-emerald-400 text-[11px] text-white font-semibold';
  } else {
    chosenBtn.className = 'w-full text-left px-2.5 py-1.5 rounded-lg bg-rose-500/35 border border-rose-400 text-[11px] text-white';
    rightBtn.className = 'w-full text-left px-2.5 py-1.5 rounded-lg bg-emerald-500/30 border border-emerald-400 text-[11px] text-emerald-200 font-semibold';
  }
  const expEl = document.getElementById(`qexp-${qi}`);
  expEl.classList.remove('hidden');
  expEl.className = `text-[11px] p-2 rounded-lg mt-1 ${isCorrect ? 'bg-emerald-950/60 text-emerald-200' : 'bg-rose-950/60 text-rose-200'}`;
  expEl.textContent = (isCorrect ? '✅ 答對了！' : '❌ 答錯囉！') + item.exp;
}

// ============================================================================
// 14. UI HELPERS
// ============================================================================
function switchTab(tabId) {
  playSound('ui');
  document.querySelectorAll('.tab-content').forEach(el => el.classList.add('hidden'));
  document.getElementById('tab-' + tabId).classList.remove('hidden');
  document.querySelectorAll('.tab-btn').forEach(b => {
    b.className = 'tab-btn py-2 px-1 rounded-xl text-[11px] font-semibold transition text-slate-400 hover:text-white';
  });
  document.getElementById('tab-btn-' + tabId).className = 'tab-btn py-2 px-1 rounded-xl text-[11px] font-semibold transition bg-sky-500/25 text-sky-300 border border-sky-400/40';
}

// Panel state is tracked explicitly. (The original class-based check failed on
// desktop, where the panel starts open, so the first click did nothing.)
const DESKTOP_MQ = window.matchMedia('(min-width: 768px)');
let sidePanelOpen = DESKTOP_MQ.matches;

function applySidePanelState() {
  const panel = document.getElementById('side-panel');
  panel.classList.toggle('is-open', sidePanelOpen);
  panel.setAttribute('aria-hidden', String(!sidePanelOpen));
  if ('inert' in panel) panel.inert = !sidePanelOpen;
  const btn = document.getElementById('btn-toggle-panel');
  btn.setAttribute('aria-expanded', String(sidePanelOpen));
  document.getElementById('panel-toggle-icon').textContent = sidePanelOpen ? '✖️' : '📋';
}

function toggleSidePanel(force) {
  playSound('ui');
  sidePanelOpen = typeof force === 'boolean' ? force : !sidePanelOpen;
  applySidePanelState();
}

// Crossing the desktop/mobile breakpoint resets to that layout's default
DESKTOP_MQ.addEventListener('change', e => { sidePanelOpen = e.matches; applySidePanelState(); });

function toggleSound() {
  STATE.soundEnabled = !STATE.soundEnabled;
  const b = document.getElementById('btn-sound');
  b.textContent = STATE.soundEnabled ? '🔊' : '🔇';
  b.setAttribute('aria-pressed', String(STATE.soundEnabled));
  if (STATE.soundEnabled) playSound('ui');
}

function toggleSpeech() {
  STATE.speechEnabled = !STATE.speechEnabled;
  const b = document.getElementById('btn-speech');
  b.textContent = STATE.speechEnabled ? '🗣️' : '🔕';
  b.setAttribute('aria-pressed', String(STATE.speechEnabled));
  if (!STATE.speechEnabled) stopSpeech();
}

// Portrait phones: widen the field of view so the whole lab stays in frame
function fitCameraToViewport() {
  const aspect = window.innerWidth / window.innerHeight;
  camera.aspect = aspect;
  camera.fov = aspect < 0.75 ? 62 : aspect < 1.1 ? 54 : 48;
  camera.updateProjectionMatrix();
}

let resizeQueued = false;
function onWindowResize() {
  if (!renderer || resizeQueued) return;
  resizeQueued = true;
  requestAnimationFrame(() => {
    resizeQueued = false;
    fitCameraToViewport();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

// ============================================================================
// 15. MAIN ANIMATION LOOP
// ============================================================================
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.getElapsedTime();

  controls.update();

  // 1. Pedestal holographic ring rotation
  if (pedestalRing) {
    pedestalRing.rotation.z = t * (0.4 + STATE.explodeFactor * 1.2);
  }

  // 2. Optical beam & rising data particles
  if (signalParticles) {
    const pos = signalParticles.geometry.attributes.position;
    const speed = STATE.signalFlowActive ? 2.4 : 0.65;
    for (let i = 0; i < pos.count; i++) {
      let y = pos.getY(i) + dt * speed;
      if (y > 3.2) y = 0.6;
      pos.setY(i, y);
    }
    pos.needsUpdate = true;
  }

  // 3. Scroll wheel demo rotation
  if (STATE.scrollDemoActive && mouseParts['wheel']) {
    STATE.scrollDemoTimer -= dt;
    mouseParts['wheel'].group.children[0].rotation.x += dt * 12;
    if (STATE.scrollDemoTimer <= 0) STATE.scrollDemoActive = false;
  }

  // 4. Left Workbench Robotic Arm (speed reflects DPI)
  if (STATE.armRunning && armGantryX && armHeadY) {
    const spd = 0.9 + (STATE.dpi / 3200);
    armGantryX.position.x = Math.sin(t * spd) * 0.95;
    armHeadY.position.z = 0.1 + Math.cos(t * spd * 1.5) * 0.55;
  }

  // 5. Right Workbench Microswitch Press Rig (auto periodic + manual)
  const autoCycle = Math.sin(t * 3.2);
  let pressDepth = autoCycle > 0.85 ? (autoCycle - 0.85) / 0.15 : 0;
  if (STATE.pressAnim > 0) {
    pressDepth = Math.max(pressDepth, STATE.pressAnim);
    STATE.pressAnim = Math.max(0, STATE.pressAnim - dt * 4.5);
  }
  if (pressRodMesh) {
    pressRodMesh.position.y = 2.55 - pressDepth * 0.22;
    enlargedSwitchPlunger.position.y = 2.02 - pressDepth * 0.1;
    enlargedSwitchLeaf.rotation.z = -pressDepth * 0.12;
    switchSparkMesh.material.opacity = pressDepth > 0.5 ? 0.9 : 0;
  }

  // 6. Inspection Drone Patrol
  if (droneGroup) {
    droneGroup.position.x = Math.cos(t * 0.45) * 5.2;
    droneGroup.position.z = Math.sin(t * 0.45) * 3.6 - 0.5;
    droneGroup.position.y = 5.6 + Math.sin(t * 2.2) * 0.2;
    droneGroup.rotation.y = -t * 0.45;
    droneRotors.forEach(r => r.rotation.y += dt * 28);
  }

  // 7. Characters Idle Breathing & Waving
  Object.keys(characters).forEach((id, idx) => {
    const ch = characters[id];
    if (id === 'bot') {
      ch.group.position.y = ch.basePos.y + Math.sin(t * 2.5) * 0.12;
      ch.group.rotation.y = Math.sin(t * 0.8) * 0.35;
    } else {
      ch.head.rotation.x = Math.sin(t * 1.4 + idx) * 0.06;
      if (ch.waveTimer > 0 && ch.rightArm) {
        ch.waveTimer -= dt;
        ch.rightArm.rotation.z = 2.4 + Math.sin(t * 14) * 0.35;
      } else if (ch.rightArm) {
        ch.rightArm.rotation.z = THREE.MathUtils.lerp(ch.rightArm.rotation.z, 0, dt * 6);
      }
    }
  });

  // 8. Server Rack Blinking LEDs
  serverLEDs.forEach(l => {
    l.mesh.visible = Math.sin(t * 6 + l.phase) > -0.2;
  });

  // 9. Update Live Canvas Monitors
  updateDynamicMonitors(t);

  renderer.render(scene, camera);
}

// Start once the DOM and the deferred libraries are ready
function boot() {
  applySidePanelState();
  try {
    renderPartsList();
    renderQuiz();
  } catch (err) {
    console.error('UI init error:', err);
  }
  if (typeof THREE === 'undefined' || typeof THREE.OrbitControls === 'undefined' || typeof gsap === 'undefined') {
    showFatal('3D 函式庫載入失敗，請確認網路連線後重新整理。（首次開啟需要連網，之後可離線使用）');
    return;
  }
  if (!hasWebGL()) {
    showFatal('此瀏覽器或裝置未啟用 WebGL，無法顯示 3D 場景；教學面板內容仍可閱讀。');
    return;
  }
  try {
    initThree();
    animate();
  } catch (err) {
    console.error('Initialization error:', err);
    showFatal('3D 場景啟動失敗，請改用新版 Chrome、Edge 或 Safari。');
  }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
