# 🖱️ i滑鼠立體拆解與原理互動實驗室

以 **Three.js** 打造的沉浸式 3D 滑鼠教學實驗室。在科技感的研發實驗室中旋轉、縮放並「爆炸拆解」一隻電競滑鼠，透過機械臂測試台、微動開關示波器與虛擬專家角色，認識滑鼠的結構與運作原理。

> 原始檔：`滑鼠介紹 .html`

## ✨ 功能特色

- **🔧 9 大精密結構分解**：上蓋、滾輪編碼器、微動開關、側鍵、主控 PCB／MCU、光學感測器、電池、底殼鼠腳、無線接收器，點選零件即自動運鏡特寫並朗讀說明。
- **💥 爆炸視圖**：一鍵拆解／復原，或用滑桿控制拆解程度。
- **⚡ 原理實驗**：調整 DPI（400～6400）與回報率（125／1000／8000 Hz），即時觀察機械臂軌跡與 CMOS 掃描；比較機械、光學、靜音三種微動開關；滾輪編碼與 2.4 GHz 無線訊號示範。
- **📖 使用與保養**：趴握／抓握／指握三種握法、人體工學建議、清潔與故障排除。
- **🎯 自動導覽 + 6 題隨堂測驗**。
- **🎨 外觀切換**：霧黑、透明 RGB、雪白；X 光透視、氛圍燈。
- **🔊 音效（Tone.js）與 🗣️ 中文語音導覽（Web Speech API）**。

## 🛠️ 本次優化內容

| 項目 | 說明 |
| --- | --- |
| 檔案結構 | 單一 HTML 拆成 `index.html`、`css/style.css`、`js/app.js`，方便維護與瀏覽器快取 |
| 載入速度 | CDN 函式庫改用 `defer`、加入 `preconnect` 預先連線 |
| 修正錯誤 | 桌機版「教學面板」按鈕第一次點擊沒有反應的問題 |
| 效能 | 手機／低效能裝置自動降低像素比、陰影解析度並關閉反鋸齒；滑鼠懸停偵測改為每畫格最多一次；觸控時不做懸停偵測 |
| 相容性 | CDN 載入失敗、裝置不支援 WebGL 時顯示友善提示，而不是一片空白 |
| 無障礙 | 移除禁止縮放（`user-scalable=no`）；圖示按鈕加上 `aria-label`／`aria-pressed`／`aria-expanded` |
| 直向手機 | 自動加大鏡頭視角，整個實驗室都能入鏡；頂部按鈕不再被擠出畫面 |
| SEO／分享 | 加入 description、Open Graph、theme-color |

## 🚀 上傳到 GitHub 並發佈成網站（GitHub Pages）

### 方法 A：網頁操作（不需安裝任何軟體）

1. 登入 GitHub，按右上角 **＋ → New repository**，Repository name 填 `mouse-3d-lab`，選 **Public**，按 **Create repository**。
2. 在新倉庫頁面點 **uploading an existing file**，把本資料夾**裡面的所有檔案與資料夾**（不是資料夾本身）拖曳上去，按 **Commit changes**。
   > `.nojekyll`、`.gitignore` 是隱藏檔，若拖曳時沒帶上，可在 GitHub 上用 **Add file → Create new file** 建立（`.nojekyll` 內容留空即可）。
3. 進入 **Settings → Pages**，Source 選 **Deploy from a branch**，Branch 選 `main`、資料夾選 `/ (root)`，按 **Save**。
4. 約 1～2 分鐘後，網址會是：`https://<你的帳號>.github.io/mouse-3d-lab/`

### 方法 B：使用 Git 指令

```powershell
cd mouse-3d-lab
git init
git add .
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/<你的帳號>/mouse-3d-lab.git
git push -u origin main
```

推送後同樣到 **Settings → Pages** 啟用。

## 💻 在本機預覽

Service Worker 只能在 `http://localhost` 或 `https://` 下運作，直接雙擊 `index.html` 會看不到 PWA 功能。請在本資料夾執行：

```powershell
python -m http.server 8000
```

再用瀏覽器開啟 <http://localhost:8000/>。（也可用 VS Code 的 Live Server 擴充功能。）

## 📱 PWA（安裝成 App、離線使用）

- **安裝**：Chrome／Edge 網址列右側會出現「安裝」圖示，頁面上方也會跳出「安裝」提示；Android 可用選單 →「加到主畫面」；iPhone／iPad 請用 Safari 的 **分享 → 加入主畫面**。
- **離線**：第一次連網開啟後，網站檔案與 CDN 函式庫（Tailwind、Three.js、GSAP、Tone.js、Google 字型）會存入快取，之後沒有網路也能開啟。
- **發佈新版本**：修改內容後，請把 `sw.js` 第一行附近的 `const VERSION = 'v1';` 改成 `'v2'`（依序遞增），使用者下次開啟時會收到「網站已更新」提示。

## 📐 RWD 響應式設計

| 裝置 | 版面 |
| --- | --- |
| 手機直向（< 640px） | 全螢幕 3D；教學面板由右側滑入覆蓋；底部工具列可左右滑動 |
| 手機橫向（高度 ≤ 500px） | 面板縮為右側 45% 寬，工具列移至左下 |
| 平板／筆電（≥ 768px） | 教學面板預設展開於右側 |
| 大螢幕（≥ 1536px） | 面板加寬、文字放大 |

另外支援：瀏海／動態島安全區（`viewport-fit=cover` + `env(safe-area-inset-*)`）、手機網址列伸縮（`100dvh`）、觸控裝置加大按鈕、「減少動態效果」系統設定。

## 📁 檔案結構

```
mouse-3d-lab/
├── index.html              # 首頁（頁面結構）
├── manifest.webmanifest    # PWA 設定（名稱、圖示、主題色）
├── sw.js                   # Service Worker（離線快取）
├── css/
│   └── style.css           # 自訂樣式 + RWD
├── js/
│   ├── app.js              # 3D 場景與互動主程式
│   └── pwa.js              # 註冊 Service Worker、安裝／更新提示
├── icons/                  # App 圖示（192、512、maskable、Apple、SVG）
├── .nojekyll               # 讓 GitHub Pages 原樣提供檔案
├── .gitignore
└── README.md
```

## 🧰 使用技術

[Three.js r128](https://threejs.org/)（MIT）· [GSAP 3](https://gsap.com/) · [Tone.js](https://tonejs.github.io/)（MIT）· [Tailwind CSS](https://tailwindcss.com/)（MIT，Play CDN）· Web Speech API · Google Fonts（Inter、Noto Sans TC）

> ⚠️ 本專案透過 CDN 載入函式庫，**第一次開啟需要網路**。Tailwind Play CDN 會在瀏覽器即時產生樣式，主控台出現「不建議用於正式環境」的提示屬正常現象。

## 🌐 瀏覽器支援

建議使用最新版 Chrome、Edge、Safari、Firefox；需支援 WebGL。
