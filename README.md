# 客韻・聲創 Hakka Sound Lab

「讓客語，成為音樂。」

這是大學實作考試的靜態網頁專案，讓客語初學者、親子家庭、母語教育工作者與音樂創作者，從四縣腔詞彙查詢開始，逐步發展歌曲構想與音樂生成提示詞。

## 專案與線上網站

- [GitHub Repository](https://github.com/709071532-spec/hakka-sound-lab)
- [GitHub Pages](https://709071532-spec.github.io/hakka-sound-lab/)
- [Render 正式部署](https://hakka-sound-lab.onrender.com)

## 核心功能

- **客語拼音多語對照表**提供 32 筆詞彙，可即時查詢客語詞目、四縣腔拼音、漢語拼音、英文、日文近似音和日文詞義，並依分類與查證狀態篩選。
- **歌曲創作工坊**提供五種主題、五種曲風、四種情緒與四種情境，支援手動選擇、隨機組合、重新生成三組歌名與主歌／副歌／橋段大綱。
- **AI Music Prompt**即時產生英文 Style Prompt 和可填寫的 Lyrics Template，附一鍵複製、手動複製備援和 Suno／Udio 官方連結。

## 技術與專案結構

使用 UTF-8、HTML5、CSS3、Vanilla JavaScript 與本地 SVG。核心功能在瀏覽器端執行，無前端框架、建置程序、後端、資料庫或 API Key。

~~~text
hakka-sound-lab/
├── index.html
├── css/
│   └── styles.css
├── js/
│   ├── data.js
│   └── app.js
├── assets/
│   └── favicon.svg
├── docs/
│   ├── requirements.md
│   └── testing.md
├── README.md
└── .gitignore
~~~

## 本地操作

1. 以瀏覽器直接開啟 `index.html`。
2. 從導覽進入「詞彙對照」或「創作工坊」。變更創作設定時，歌名、大綱及提示詞會立即更新。
3. 複製功能會向瀏覽器要求寫入剪貼簿。若受瀏覽器限制，視窗會選取待複製內容，可按 Ctrl+C、⌘C 或使用觸控選單複製。

若電腦已安裝 Python，可在專案根目錄執行 `python -m http.server 8000 --bind 127.0.0.1`，再開啟 [本機網站](http://127.0.0.1:8000/)。

## 客語資料來源與查證限制

32 筆詞彙取自使用者提供的 Gemini 系統分析附件第 8.2 節。附件未提供逐筆官方詞條或音檔佐證，資料全數標示為「AI 整理・待人工核對」。複製出的拼音與創作歌名均沿用附件詞庫。創作歌名逐詞列示拼音，實際唱讀須確認句中變調。英文欄是詞義翻譯，日文近似音只供記憶輔助，不能替代標準客語發音。正式教學或錄音前請查詢四縣腔詞條與音檔。[教育部《臺灣客語辭典》](https://hakkadict.moe.edu.tw/)

提示詞和大綱由本地模板組合引擎產生。外部平台是否能準確演唱四縣腔需另行聆聽確認。

## AI 協作與開發紀錄

1. **Gemini｜需求分析。** 整理使用情境、資訊架構、驗收構想、32 筆詞彙與童謠模板範例。
2. **Codex｜開發與本機測試。** 建立靜態頁面，保留原始拼音並標明查證狀態，補足各主題與曲風，實作即時互動、響應式版型與剪貼簿備援。設計決策見 [需求與實作對照](docs/requirements.md)。
3. **GitHub｜版本控制與網站發布。** 將專案推送到 `main`，保留六筆原始階段性提交，並提供 GitHub Pages 線上入口。[GitHub Repository](https://github.com/709071532-spec/hakka-sound-lab) · [GitHub Pages](https://709071532-spec.github.io/hakka-sound-lab/)
4. **Render｜正式部署。** 使用者已完成 Render Static Site 部署，正式網站已可透過 HTTPS 開啟。[Render 正式部署](https://hakka-sound-lab.onrender.com)

## GitHub 版本控制

本機 `main` 追蹤 `origin/main`。使用 `git log --oneline` 可查閱初始化、詞庫、創作、提示詞、響應式樣式及文件等既有提交。後續可用 `git push origin main` 同步提交。[GitHub 提交紀錄](https://github.com/709071532-spec/hakka-sound-lab/commits/main/)

## Render 靜態部署

使用者已完成正式部署。本次更新直接檢查 GitHub Pages 與 Render 首頁，兩者皆回傳 HTTP 200，且 HTML 標題包含「Hakka Sound Lab」。[GitHub Pages](https://709071532-spec.github.io/hakka-sound-lab/) · [Render 正式部署](https://hakka-sound-lab.onrender.com)

如需重建部署，在 Render Dashboard 選擇 **New → Static Site**，連結專案的 GitHub 儲存庫，並選擇 `main` 分支。Root Directory 留空以使用儲存庫根目錄，Build Command 留空，Publish Directory 設為 `.`。完成設定後選擇 **Deploy Static Site**。[Render Static Sites 文件](https://render.com/docs/static-sites)

## 功能測試

使用 Chrome 實測本機直接開啟與本機 HTTP 靜態服務，涵蓋 32 筆詞彙、400 組創作設定、剪貼簿與六種寬度。完整結果及未執行項目見 [測試紀錄](docs/testing.md)。

本次線上檢查涵蓋首頁 HTTP 回應與 HTML 標題。遠端 HTTPS 的完整互動驗收、Safari、Firefox、實體手機、`file://` 剪貼簿權限矩陣、逐筆客語官方查證及外部音樂平台發音驗證仍待進行。
