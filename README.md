# D2R Trade Scanner (暗黑破壞神二交易爬蟲系統)

<div align="center">
  <h3>Search the realms of Sanctuary for your desired runes and items</h3>
</div>

## 📖 關於專案 (About)
**D2R Trade Scanner** 是一個專為《暗黑破壞神二：獄火重生》(Diablo II: Resurrected) 玩家打造的開源交易資訊聚合平台。
玩家不再需要逐一造訪各大論壇，只需輸入關鍵字 (如：`貝`、`羅`、`Shako`)，系統就會並行爬取四大交易集中地，為您篩選出 24 小時內最新鮮的交易文章！

### 🛡️ 支援的交易平台
- 😈 **PTT DIABLO 板**
- ⚔️ **巴哈姆特暗黑破壞神板 (哈啦區)**
- 🌐 **D2JSP (D2R Trading)**
- 🤖 **Traderie** (透過 Puppeteer 繞過 Cloudflare 阻擋)

---

## 🛠️ 技術堆疊 (Tech Stack)
本專案為前後端分離架構，全面採用 **TypeScript** 開發以確保型別安全。

- **Frontend (前端)**
  - **Vite + React**: 提供極速的開發體驗與模組化 UI。
  - **Vanilla CSS**: 打造客製化、具有羊皮紙與金屬質感的原汁原味暗黑破壞神深色主題。
  - **Axios & Date-fns**: 處理 API 請求與人性化的相對時間顯示 (如 _5 minutes ago_)。
  - **Lucide-react**: 提供清晰的平台識別 Icons。

- **Backend (後端)**
  - **Node.js + Express**: 輕量級的 API 伺服器，負責處理前端請求。
  - **Axios + Cheerio**: 高效解析繁體中文論壇 (PTT, 巴哈) 與 D2JSP 的靜態 HTML 結構。
  - **Puppeteer + Stealth Plugin**: 模擬真實無頭瀏覽器，處理具備動態載入與 Cloudflare 保護的 Traderie 平台。
  - **Promise.all**: 達成非同步並行抓取，極大化搜尋效率。

---

## 🚀 快速開始 (Quick Start)

### 前置需求
- [Node.js](https://nodejs.org/) (建議 v18 以上版本)
- Git

### 1️⃣ 安裝依賴 (Install Dependencies)
透過我們準備的「一鍵安裝腳本」，一次搞定根目錄、前端與後端的 npm 套件：
```bash
npm run install:all
```

### 2️⃣ 一鍵啟動 (Run Development Servers)
使用 `concurrently` 同時啟動背景的 API 伺服器與前端 Vite 伺服器：
```bash
npm run dev
```

成功啟動後，請開啟瀏覽器前往 👉 [http://localhost:5173](http://localhost:5173) 探索聖休亞瑞的交易市集！

---

## 📁 專案架構 (Project Structure)
```text
d2r-trade-scanner/
├── backend/                  # Node.js + Express API 伺服器
│   ├── src/
│   │   ├── scrapers/         # 爬蟲模組實作 (PTT, Bahamut, D2JSP, Traderie)
│   │   ├── index.ts          # /api/search 端點與伺服器進入點
│   │   └── types.ts          # 共用的 TypeScript 型別 (TradeItem)
│   └── package.json
├── frontend/                 # Vite + React 前端應用程式
│   ├── src/
│   │   ├── components/       # UI 元件 (SearchForm, ResultList)
│   │   ├── App.tsx           # 主頁面邏輯
│   │   ├── index.css         # D2R 全域主題變數與字體設定
│   │   └── types.ts          # 接收來自 API 的型別定義 (TradeResult)
│   └── package.json
└── package.json              # 專案一鍵啟動腳本配置
```

---

## ⚠️ 免責聲明 (Disclaimer)
此專案僅為社群開發之開源工具，方便玩家蒐集公開論壇上的交易資訊。
本專案與 Blizzard Entertainment、PTT、巴哈姆特、D2JSP及 Traderie **無任何官方合作關係與隸屬關係**。請遵守各大論壇與平台之使用者規範，切勿利用本工具進行惡意請求或阻斷服務攻擊 (DDoS)。
