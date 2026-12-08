# ACC Flow 自動上架進度（排程每天一次，慢慢加）

輪值表（柬埔寨時間）：日奇數＝古書、日偶數＝AI 與創作；週一＝企業營運；週三＝語言；週四＝基礎學科；週六＝科技工程；日 1/6/11/16/21/26/31＝茶・咖啡・酒。

## 共用做法（寫給下一次的自己）
- 知識學習連載：`learn/apps/courses/series-<id>.html` ＋ `series-<id>.data.js`（必須放在 apps/courses/，閱讀紀錄才存得進去）（window.AC_SERIES，lessons 陣列尾端加一課、更新 `next`），共用 `apps/courses/series.js`／`series.css`。
  目錄登記在 `learn/course-catalog.js` 最後一段「自動連載課程」push，每加一課就更新該筆 desc 的「已上架 N 課」。
  新連載第一次上架時：建 HTML（複製 series-ai-creative.html 改 id／category）＋資料檔＋目錄一筆。
- 企業營運：`biz/trades/<slug>.js`（window.TRADE，欄位照 massage.js）＋ `<slug>.html`（複製 massage.html 改資料檔名），
  登記在 `biz/trades/trades-list.js`（TRADES_LIST 加一筆、TRADES_SOON 移掉），並更新 `os/acc-menu.js` 365 行學堂那行的「最新：xxx」。
- 語言：`modules/language-learning.html` 的 COURSES 陣列加一筆（並更新「N 種語言 · M 套課程」三語字樣），課程檔放 `modules/languages/`。
  新語言可複製 `english-starter.html`（LESSONS 陣列：[原文, 音標／拼音, 中文, 記法]，改 TTS 語言碼與 localStorage 鍵）。

## 古書與傳統文化（series：classics-daily，learn/apps/courses/series-classics-daily.*）
- 已完成：第 1 課 論語〈學而〉學而時習之（2026-12-01）、第 2 課 論語〈學而〉吾日三省吾身（2026-12-03）、第 3 課 論語〈衛靈公〉己所不欲，勿施於人（2026-12-09）
- 下一個：4 道德經「上善若水」→ 5 孫子兵法「知彼知己」→ 6 孫子兵法「上兵伐謀」→ 7 易經「天行健」→ 8 三字經「人之初」→ 9 大學「修身齊家」→ 10 中庸「博學之審問之」→ 11 菜根譚 → 12 莊子「庖丁解牛」→ 13 史記「完璧歸趙」→ 14 史記「負荊請罪」…
- 備註：既有整門課已有道德經、莊子、易經、佛學、道教，連載以「一句一課」短課為主，不重複整門課。

## AI 與創作（series：ai-creative）
- 已完成：第 1 課 提示詞入門：五個要素（2026-11-30）、第 2 課 提示詞進階：給範例、分步驟、要它先問你（2026-12-02）、第 3 課 AI 繪圖入門：畫面描述公式（2026-12-08）
- 下一個：4 AI 繪圖：風格、構圖、光線 → 5 AI 繪圖：修圖與一致性 → 6 AI 影片：一句話到 5 秒鏡頭 → 7 AI 音樂：歌曲結構與風格描述 → 8 AI 寫作：大綱到初稿 → 9 AI 寫作：改稿與語氣 → 10 AI 做簡報 → 11 AI 整理 Excel 資料 → 12 工作自動化：例行報告範本 → 13 工作自動化：排程與通知 → 14 AI 安全與查證

## 企業營運（365 行學堂 biz/trades）
- 已完成：#1 小型按摩店（2026-11-30）
- 下一個：2 麵店 → 3 早餐店 → 4 洗衣店 → 5 美髮店 → 6 手搖飲 → 7 報關行 → 8 旅行社 → 9 小貨運 → 10 補習班 → 11 診所櫃台 → 12 民宿 → 13 汽車美容 → 14 便當店 → 15 機車行 → 16 花店 → 17 寵物美容 → 18 印刷店 → 19 水電行 → 20 小型建材行…

## 語言學習（modules/language-learning.html）
- 既有：祖魯語、泰語、西班牙語、越南語、日語、馬來語、高棉語（入門＋30 天）
- 已完成（自動）：英語（modules/languages/english-starter.html，9 課 72 句：發音、打招呼、數字、時間、工廠、開會、Email 電話、接待客戶、救援句）（2026-12-02）、法語（modules/languages/french-starter.html，9 課 72 句，同英語格式，TTS fr-FR）（2026-12-09）
- 下一個：德語 → 韓語 → 義大利語 → 葡萄牙語 → 阿拉伯語 → 俄語 → 印尼語 → 印地語 → 土耳其語 → 緬甸語

## 基礎學科（category general；series：basics-weekly，learn/apps/courses/series-basics-weekly.*，每週一科＝一課）
- 既有整門課：歷史、世界地理、心算、統計、經濟學、記憶術；learning：會計、微積分、統計、經濟、國貿
- 已完成（自動）：第 1 科 數學：代數基礎（2026-12-03）
- 下一個：2 化學：物質、原子與化學反應 → 物理觀念（力與能量）→ 生物 → 地球科學 → 會計實務 → 邏輯思考 → 公民與法律常識

## 科技工程（category science）
- 既有整門課：生物技術、物理、土木、室內設計、水電、電機、食品加工
- 已完成（自動）：（無）
- 下一個：電腦網路 → 程式設計入門 → 品質管理（QC 七大手法）→ 太陽能 → 物聯網 → 機械基礎 → 空調冷凍 → 資訊安全

## 茶・咖啡・酒（category drinks；series：drinks-daily，learn/apps/courses/series-drinks-daily.*）
- 既有整門課：茶、咖啡、酒
- 已完成（自動）：第 1 杯 珍珠奶茶（2026-12-01）
- 下一個：2 冷萃咖啡 → 檸檬氣泡飲 → 港式奶茶 → 抹茶拿鐵 → 鮮榨果汁 → 甘蔗汁 → 康普茶 → 清酒 → 威士忌高球 → 熱可可 → 泰式奶茶

## 待辦（做不完的接著做）
- （無）
- 備註：2026-12-04～12-07 的排程沒有上架紀錄（可能未執行），依規則不補做，照每天輪值繼續。
