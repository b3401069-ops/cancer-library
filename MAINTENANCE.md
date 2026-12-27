# 星夜癌症衛教書館：維護說明

每次維護請先讀這份說明，再只讀取、只修改需要的檔案。

## 檔案分工
| 檔案 | 內容 | 何時修改 |
| --- | --- | --- |
| data/cancers.js | 癌別清單：名稱、英文、主色、封面徽記、是否完成 | 新增癌別、文章完成時把 ready 改為 true |
| articles/<id>.js | 各癌別文章（固定九章） | 最常改：更新內容、影片、來源 |
| data/treatments.js | 治療小冊清單：名稱、顏色、圖示、適用癌別（cancers: "all" 或癌別 id 陣列） | 新增治療小冊時 |
| articles/tx-*.js | 治療小冊（kind: "booklet"），跨癌別共用；手術小冊依器官分開（如 tx-surgery-lung） | 更新治療內容、健保規定時 |
| js/lobby.js | 3D 書館（Three.js r128，放在 vendor/three.min.js，自行託管不經外部 CDN） | 只在調整動畫或風格時 |
| js/app.js | 切換頁面、文章排版、閱讀進度、備援書架、字體大小、列印版 | 調整文章版面時 |
| js/figures.js | 動畫圖解（SVG）與小圖示，所有癌別共用 | 新增圖解或圖示時 |
| js/figures-<id>.js | 某癌別專屬的圖解（figures-care.js：careBody〔全身處置地圖〕、careTx〔transfusion、apheresis、lp、it、marrow、pleural、ascites、ptcd、erbd、stent-esophagus、stent-airway、stent-colon、port、picc〕；figures-colorectal.js：colon、polyp、crcStage、colonSeg、stoma、egfrRas；figures-liver.js：liver、hepProg、liverMini、antiviral、cirrhosisBody、liverLocal〔resect、tx、ablate、tace、y90〕；figures-lymphoma.js：lymphSystem、lymphNode、lymphStage、lymphTx〔cd20、cart、bispecific、sct〕、petScan（正子攝影）） | 該癌別需要專屬圖解時 |
| js/widgets.js | 互動工具：篩檢計算、檢查旅程、分期地圖、治療機轉、紅黃綠燈等 | 新增互動類型時 |
| data/site.js | 醫院名稱與癌症資源中心（服務項目、個管電話與分機、LINE、地點與路線、服務時間），所有頁面共用；紅黃綠燈的黃燈也會帶出個管電話 | 資源中心資訊變更時 |
| css/site.css | 全站樣式（書館、文章、圖解夜空石板、列印版、手機） | 調整視覺時 |
| index.html | 外框、載入哪些檔案 | 新增癌別時加一行 `<script src="articles/<id>.js">` |

## 新增一個癌別
1. data/cancers.js 加一筆（id、name、en、color、sigil、ready）。sigil 可用：lung、spiral、ribbon、leaf、wave、nodes（淋巴結）、care（血滴＋十字）、star。橫式書館 8 本以上時書架弧度與相機距離會自動放寬。書館手機直式為兩欄，書的數量是奇數時最後一本置中，最下排固定在地板上方。
2. 複製 articles/lung.js 為 articles/<id>.js，把 `ARTICLES.lung` 改成 `ARTICLES.<id>`，依九章格式填內容。
3. index.html 加一行 `<script src="articles/<id>.js"></script>`（有專屬圖解再加 `js/figures-<id>.js`，放在 figures.js 之後）。
4. 內容經醫師審核後，ready 改為 true，status 改為空字串或刪除，填上 reviewer 與 updated。

## 照護指南（不分癌別）
- 《檢查、治療與照護》（articles/care.js，#care）：data/cancers.js 裡 `kind: "guide"`，一樣掛在書館（第 8 本書，徽記 care），但不列治療小冊、不當作小冊的「從哪一篇來」，開場眉標為「照護指南」。
- 搭配 YouTube 播放清單「血液腫瘤科｜檢查、治療與照護」（15 支：EP01–EP12 加 3 支人工血管影片）。沒有集數的影片在 videos 裡用 `n`（內部代號 PA、PI、PX）、`k`（卡片上的文字，例如「人工血管篇」）、`b`（角標）。
- 乳癌內容與乳癌影片暫不放入（影片重做中，2026-12-27）。
- 圖解風格（2026-12-27 第三版）：夜空石板上的立體醫學插畫，重點處用放大鏡剖面；膽道兩支（PTCD、ERBD）共用整個軀幹的解剖圖，PTCD 沿右側膽管進到肝門，ERBD 走食道→胃→十二指腸的膽管出口；三種支架各有場景：食道直立（覆膜支架、食物往下掉進胃）、氣管分岔到兩側會呼吸的肺、大腸是全景（上游脹氣）加阻塞處放大、支架從肛門端放；PICC 導管與靜脈共用同一條路徑（上臂→腋下→鎖骨下→上腔靜脈）。
- 建銘審定（2026-12-27）：腰椎穿刺後平躺 6–8 小時；鞘內化療後「依指示躺著休息，讓藥物分布」。第 5、6 章附健保規定：金屬膽道支架（2024-06-01 起，第 3、4 期惡性腫瘤或無法手術的惡性總膽管／總肝管阻塞，每次一支）、大腸金屬支架（2021-12 起，大腸直腸癌嚴重阻塞且無法治癒性手術、距肛門 5 公分以上、預計用抗血管新生標靶藥物者排除、以一次為原則）。健保規定每季檢查一次。
- 章節：從這裡開始（全身處置地圖＋一覽表）、輸血與幹細胞採集、穿刺檢查與鞘內化療、抽胸水與抽腹水、膽管阻塞（PTCD、ERBD）、食道氣道大腸支架、化療人工血管（Port-A、PICC）、共同提醒（告知清單＋紅黃綠燈）、影片、小測驗與常見問題、參考來源。

## 治療小冊
- 目前有：肺部手術、大腸直腸手術（含造口照顧）、肝癌局部治療（手術、移植、電燒微波、栓塞、釔90）、移植與細胞治療（淋巴癌專用：自體／異體幹細胞移植、CAR-T、雙特異性抗體）、放射治療、化學治療、標靶治療、免疫治療。藥物只寫類別，不寫藥名；每本都有「健保給付規定」一章。
- 小冊以網址 #tx-xxx 開啟；從某癌別文章點進去時，左上角返回鍵會回到該癌別。
- 癌別文章最後和第 4 章會自動列出適用的小冊（依 treatments.js 的 cancers 欄位）。
- 小冊可用 `videosFrom: "lung"` 借用某癌別的影片清單；新癌別有自己的影片時，在小冊裡加對應的 videos 區塊。
- 新增癌別時：在 treatments.js 把共用小冊的 cancers 維持 "all" 即可；需要該癌別專屬手術小冊時，新增 tx-surgery-<id>.js。
- 共用小冊裡某癌別專屬的區塊加上 `only: "<癌別 id>"`：從其他癌別點進來時不顯示，直接開啟小冊時全部顯示。影片區塊加 `from: "<癌別 id>"` 就會用那個癌別的影片清單。
- 專屬某癌別的小冊（cancers 只列一個癌別），返回鍵一律回到該癌別。
- 健保規定常變動，建議每季檢查一次。

## 文章區塊類型
文章最上方可放 `facts`（三個重點數字）。每章可設 `emblem`（章節圖示名稱）與 `intro`（一句導言）。
- 基本：p、h3（章內小標）、list、callout（level: info / danger）、table、steps、faq、video、sources
- 動畫圖解：figure，id 可用 breathe（呼吸與肺泡氣體交換）、cells（細胞分裂）、genes（標靶阻斷生長訊號）、plate（國健署我的餐盤）；治療動畫用 mech:surgery、mech:radiation、mech:chemo、mech:immuno；需要傳參數的圖解寫成「圖解名:參數」，例如 lymphTx:cart
- 互動工具（js/widgets.js）：tabs、risks、symptoms、screening（肺癌篩檢資格）、journey（檢查旅程）、tnm、stagemap（分期地圖，目前為肺部）、paths（治療路徑）、mechanisms（治療機轉動畫：surgery、radiation、chemo、targeted、immuno）、checklist（看診問題，勾選存在使用者自己的瀏覽器）、videos（分集影片卡）、booklets（治療小冊入口）、cycle（化療 21 天週期）、resections（手術切除範圍動畫）、approaches（手術方式）、rttech（放射治療技術比較）、combos（免疫治療合併方式）、bodymap（全身圖點選看免疫副作用，熱點座標 x/y 以 220×440 人形為準）、quiz（小測驗，a 為正確選項的序號，從 0 開始）、resource（本院癌症資源中心）、triage（紅黃綠燈）、sidefx（依治療看副作用）、quit（戒菸時間軸）、breathe（噘嘴呼吸練習，含吸氣、吹蠟燭動畫）
- 共用工具的參數：stagemap 用 `fig` 指定分期圖（肺癌預設、大腸直腸用 crcStage）；resections 用 `fig` 指定圖解、`label` 選單名稱、`dl` 額外欄位（大腸手術用 colonSeg、造口用 stoma）；mechanisms 每項可用 `fig`、`arg` 換圖；screening 用 `kind: "crc"` 變成大腸癌糞便潛血資格、`kind: "liver"` 變成 B、C 肝篩檢與肝癌追蹤建議；liverstage 是肝癌分期互動（腫瘤狀況 × 肝功能，map 以兩個 k 組合查詢，可用 * 萬用）；bodymap 加 `plain: true` 不畫器官、`fig: "cirrhosisBody"` 換成專屬人形（熱點旁顯示 short 標籤，side: "left" 放左邊）；`fig: "lymphSystem"` 是淋巴系統全身圖（淋巴液流動動畫＋可點選的部位）；`tags` 可改三列標題、`hint` 改圖下提示、`tap: false` 不顯示「點點看」提示（提示本身點了會打開第一個部位）；compare 的 `hi: "all"` 讓每一欄都強調；區塊加 `except: ["癌別 id"]` 可在從該癌別點進小冊時隱藏；小冊可用 `factsBy: { 癌別: [...] }` 換開頭重點數字；mechanisms 每項可加 `extra`（例如對照卡 compare）只在該分頁顯示；quiz 用 `topic` 指定完成時的癌別名稱；journey 站數不限；cycle 可直接拖動彩色條上的圓圈（原生滑桿保留給鍵盤與讀屏）；mechanisms 在桌機閱讀右側文字時，左側動畫會固定在選單下方；手機上 mechanisms 與 subtypes 的選單是一排左右滑動；paths 可用 `label` 改選單名稱；subtypes 是淋巴癌的亞型探索（每項 t、short、pace 1 慢／2 中／3 快、d、goal、steps、alt、eps、book）；stagemap 用 `fig: "lymphStage"` 時是以橫膈膜為界的淋巴癌分期（4 個期別按鈕）；procs 是照護指南的處置選單（每項 t、short、fig〔careTx 參數〕、why、steps、feel、after、warn、eps），版面同 mechanisms；文字裡可放 `<a class="go-sec" data-sec="章節 id" data-pick="第幾項">`，點了跳到該章並打開那一項（bodymap 的 careBody 就是這樣連到各章）。
- 其他癌別若需要專屬圖解（例如大腸、乳房分期圖），在 js/figures.js 新增，再於文章引用。

## 版面設計
- 書館入口（js/lobby.js）：夜晚的水晶溫室。玻璃穹頂、月亮與月光、垂下的發光藤蔓與花、四周大葉植物、地面花環、螢火；中央一棵樹依書本位置長出枝條，書像果實一樣用細藤掛在枝頭（buildTree 在每次排版時重建）。手機直式為兩欄、奇數本時最後一本置中。
- 癌別專屬版面（js/looks.js＋css/looks.css）：在 data/cancers.js 加 `look`。
  - breath（肺癌）：呼吸的星光肺葉與氣泡、置中開場、氣泡形狀的重點數字、章節大字編號「01」、圓角卡片；寬螢幕（≥1360px）改用左側章節導覽。
  - river（大腸直腸癌）：月光河流與燈籠、章節是沿河的「第 n 站」，寬螢幕左側有河道線。
  - botanical（肝癌）：植物圖鑑，葉脈描繪動畫與飄落的葉子、標本標籤式重點數字、置中章節標題與葉形裝飾、較窄的書頁。
  - constellation（淋巴癌）：星座網絡，開場右側是可點的章節星圖；偶數章節換成深夜色帶，和白天章節交錯。
  - apothecary（檢查與照護）：夜裡的照護藥櫃，開場右側的木櫃抽屜就是章節目錄（點抽屜跳章）、櫃頂發光的玻璃瓶；章節標題是黃銅標籤的小抽屜與「No. 01」編號；藍綠、木頭與黃銅色。
  - 治療小冊與列印版維持原本的星夜書本版面。新增癌別可沿用其中一種，或在 looks.js、looks.css 新增一種。

## 背景音樂（js/music.js，2026-12-27 上線）
- 在瀏覽器裡即時合成，不用音檔、沒有版權問題。每個場景一首：lobby 書館、breath 肺癌、river 大腸直腸癌、botanical 肝癌、constellation 淋巴癌、apothecary 檢查與照護（音樂盒圓舞曲＋木頭時鐘聲）、book 治療小冊。
- 預設關閉，按「♪」開啟（瀏覽器規定要由使用者啟動）；開關狀態記在使用者自己的瀏覽器，下次開網頁點一下畫面就會接著播。
- 換場景時淡出再淡入；閱讀文章時音量較小；播放衛教影片、切到其他分頁時暫停。
- 新增版面時，在 music.js 的 THEMES 加一首（和弦、旋律音、樂器、節奏、環境聲）。

## 導覽
- 從癌別文章點進治療小冊，再按左上角或左下角「回到《肺癌》」，會回到剛才讀到的位置，選單也會停在剛才選的項目。
- 治療路徑、治療機轉等選單在電腦上會固定在畫面上方；每個面板底部有「上一個／回到選單／下一個」。

## 發佈
- 正式網址：https://cancer-library.mingneo.dev/ ，肺癌直達加 #lung（Cloudflare Pages，連動 GitHub main 分支自動部署；備用網址 https://cancer-library.pages.dev/）。
- 原始檔在 GitHub 專案 b3401069-ops/cancer-library 的 main 分支；推送後約 1 分鐘 Cloudflare 自動重新部署，網址與 QR code 不變。
- index.html 在 GitHub 版需要完整的 `<!doctype html>`、`<head>`、`<body>` 外框（claude.ai 預覽版由平台自動加上）。
- claude.ai 上的預覽版只給自己看；要給別人看一律用 cancer-library.mingneo.dev。
- 草稿期間 index.html 有 `<meta name="robots" content="noindex, nofollow">`，搜尋引擎不會收錄；正式上線時刪除。
- GitHub 專案是公開的：程式碼與內容任何人都看得到，不可放入任何病人資料。
- img/logo.png 為院徽，院方同意使用（2026-10-21）。

## 快取
- index.html 裡每個 js、css 後面都有 `?v=日期` 版本號；每次上線前改成新的日期，手機和瀏覽器才會抓到新檔案。_headers 也設定 js、css、資料檔每次都要向伺服器確認是否有更新。

## 平台限制
- 影片：正式網站（mingneo.dev、pages.dev）點影片卡會在頁面上直接播放（youtube-nocookie，點開才載入，關閉即停止，可切換上一集／下一集）；claude.ai 預覽版不能嵌入，仍在 YouTube 開啟。影片需在 YouTube 設定為「允許嵌入」。
- 網頁不能自己開啟列印視窗；「列印版」按鈕切換成適合列印的版面，再由使用者用瀏覽器選單列印。
- 網站不載入任何外部程式：Three.js 放在 vendor/ 自行託管（2026-10-22 起）。外部只連 Google Fonts 字型。圖片請用 SVG 內嵌或放在網站檔案中。
- 純靜態網站：沒有 PHP、資料庫、表單或登入，不收集任何資料。Cloudflare 的安全標頭設定在 GitHub 版的 _headers 檔。

## 規則
- 台灣慣用醫療用語，避免中國用語。
- 醫學內容附參考來源，上線前由建銘審核。
- 每篇頁尾保留免責聲明。
