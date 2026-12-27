/* 癌別清單：書館書架與備援清單都由這份檔案自動產生。
   新增癌別：在下方加一筆，並在 articles/ 放一份同 id 的文章檔，再到 index.html 加一行 <script>。
   ready: true 代表文章已完成，可點進閱讀；false 會顯示「撰寫中」。
   look：癌別專屬版面（breath 呼吸氣泡、river 河流旅程、botanical 植物圖鑑、constellation 星座網絡、apothecary 照護藥櫃），見 js/looks.js 與 css/looks.css。
   kind: "guide" 是不分癌別的照護指南（例如《檢查與照護》）：一樣掛在書館裡，但不列治療小冊、不當作小冊的「從哪一篇來」。 */
window.CANCERS = [
  { id: "lung",       name: "肺癌",        en: "Lung",        color: "#3d7bb8", sigil: "lung",     look: "breath", ready: true  },
  { id: "colorectal", name: "大腸直腸癌",  en: "Colorectal",  color: "#5b8a52", sigil: "spiral",   look: "river", ready: true  },
  { id: "breast",     name: "乳癌",        en: "Breast",      color: "#b8607e", sigil: "ribbon",   ready: false },
  { id: "liver",      name: "肝癌",        en: "Liver",       color: "#a8553a", sigil: "leaf",     look: "botanical", ready: true  },
  { id: "headneck",   name: "頭頸癌",      en: "Head & Neck", color: "#2f8a86", sigil: "wave",     ready: false },
  { id: "prostate",   name: "攝護腺癌",    en: "Prostate",    color: "#6a5cae", sigil: "star",     ready: false },
  { id: "lymphoma",   name: "淋巴癌",      en: "Lymphoma",    color: "#8a9e3a", sigil: "nodes",    look: "constellation", ready: true  },
  { id: "care",       name: "檢查與照護",  en: "Procedures & Care", color: "#3f8590", sigil: "care", look: "apothecary", ready: true, kind: "guide" }
];
