/* 《檢查、治療與照護》專屬圖解：全身處置地圖（careBody），以及各項處置的動畫（careTx）：
   transfusion 輸血、apheresis 幹細胞採集、lp 腰椎穿刺、it 鞘內化療、marrow 骨髓、pleural 抽胸水、ascites 抽腹水、
   ptcd 經皮膽道引流、erbd 內視鏡膽道支架、stent（esophagus 食道、airway 氣道、colon 大腸）、port 人工血管、picc。掛在 window.Figures 底下。 */
(function (F) {
  "use strict";
  function txt(x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-size="' + (o.size || 13) + '" fill="' + (o.fill || "#b3b9dc") + '" text-anchor="' + (o.anchor || "middle") + '"' + (o.weight ? ' font-weight="' + o.weight + '"' : "") + ">" + s + "</text>"; }
  function svg(vb, label, body, cls) { return '<svg class="anim ' + (cls || "") + '" viewBox="' + vb + '" role="img" aria-label="' + label + '">' + body + "</svg>"; }
  function tag(x, y, s, o) {
    o = o || {};
    var size = o.size || 12, w = s.length * size + 14, a = o.anchor || "middle";
    var x0 = a === "start" ? x : a === "end" ? x - w : x - w / 2;
    return '<g><rect x="' + x0.toFixed(1) + '" y="' + (y - size - 3) + '" width="' + w + '" height="' + (size + 9) + '" rx="' + ((size + 9) / 2) + '" fill="#0e1236" fill-opacity=".85" stroke="' + (o.stroke || "#3a4382") + '"/>' +
      txt(x0 + w / 2, y + 1, s, { size: size, fill: o.fill || "#e6e9ff", weight: 700 }) + "</g>";
  }
  function callout(x1, y1, x2, y2, s, o) {
    o = o || {};
    return '<g><path d="M' + x1 + " " + y1 + " L " + x2 + " " + y2 + '" stroke="' + (o.line || "#d9dcf5") + '" stroke-width="1" stroke-opacity=".7"/><circle cx="' + x1 + '" cy="' + y1 + '" r="2.2" fill="' + (o.line || "#d9dcf5") + '"/>' +
      tag(x2, y2 + 4, s, { anchor: o.anchor || "middle", size: o.size || 11.5, fill: o.fill }) + "</g>";
  }
  function anim(attr, values, keyTimes, dur) { return '<animate attributeName="' + attr + '" values="' + values + '" keyTimes="' + keyTimes + '" dur="' + dur + 's" repeatCount="indefinite"/>'; }
  function phase(x, y, s, a, b, dur, o) {
    o = o || {};
    return '<g opacity="0">' + anim("opacity", "0;0;1;1;0;0", "0;" + a.toFixed(3) + ";" + (a + .02).toFixed(3) + ";" + (b - .02).toFixed(3) + ";" + b.toFixed(3) + ";1", dur) +
      txt(x, y, s, { fill: o.fill || "#f0cf86", size: o.size || 13.5, weight: 700 }) + "</g>";
  }
  function show(t, D, out) {
    var a = t / D, o = out ? out / D : .95;
    return anim("opacity", "0;0;1;1;0;0", "0;" + a.toFixed(3) + ";" + Math.min(o - .01, a + .04).toFixed(3) + ";" + o.toFixed(3) + ";" + Math.min(.99, o + .04).toFixed(3) + ";1", D);
  }
  // 在 [a, b] 秒之間出現（之後保持到循環結束前）
  function during(a, b, D) { return anim("opacity", "0;0;1;1;0;0", "0;" + (a / D).toFixed(3) + ";" + ((a + .3) / D).toFixed(3) + ";" + (Math.min(b, D - .2) / D).toFixed(3) + ";" + (Math.min(b + .3, D - .05) / D).toFixed(3) + ";1", D); }
  // 沿路徑流動的小點
  function flow(d, n, dur, color, r, begin) {
    var s = "";
    for (var i = 0; i < n; i++) s += '<circle r="' + (r || 3) + '" fill="' + color + '"><animateMotion dur="' + dur + 's" begin="' + ((begin || 0) - i * dur / n).toFixed(2) + 's" repeatCount="indefinite" path="' + d + '"/></circle>';
    return s;
  }
  var SKIN = "#e8c3a6", SKIN2 = "#c99a7c";
  function defs(k) {
    return '<linearGradient id="' + k + '-bd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d3688"/><stop offset="1" stop-color="#1b2160"/></linearGradient>' +
      '<linearGradient id="' + k + '-skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0d0b6"/><stop offset="1" stop-color="#d4a88a"/></linearGradient>' +
      '<linearGradient id="' + k + '-blood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e4566a"/><stop offset="1" stop-color="#9c1f35"/></linearGradient>' +
      '<linearGradient id="' + k + '-fluid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd8f0" stop-opacity=".75"/><stop offset="1" stop-color="#4f9ec8" stop-opacity=".85"/></linearGradient>' +
      '<linearGradient id="' + k + '-bile" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8e06a"/><stop offset="1" stop-color="#7f9e2a"/></linearGradient>' +
      '<radialGradient id="' + k + '-glow"><stop offset="0" stop-color="#fff3c4"/><stop offset="1" stop-color="#f0cf86" stop-opacity="0"/></radialGradient>';
  }
  var BODY = "M150 14 C 128 14 116 30 116 50 C 116 70 128 84 138 88 L 136 100 C 104 106 82 114 74 134 L 58 236 C 56 254 50 272 46 288 C 44 296 52 300 56 292 L 74 244 L 86 172 L 86 290 C 84 310 86 330 92 346 L 96 470 C 96 482 124 482 124 470 L 132 352 C 136 342 164 342 168 352 L 176 470 C 176 482 204 482 204 470 L 208 346 C 214 330 216 310 214 290 L 214 172 L 226 244 L 244 292 C 248 300 256 296 254 288 C 250 272 244 254 242 236 L 226 134 C 218 114 196 106 164 100 L 162 88 C 172 84 184 70 184 50 C 184 30 172 14 150 14 Z";

  /* ---------- 全身處置地圖 ----------
     hot：bodymap 傳入的熱點（id、x、y、short、side）。淡淡畫出肺、氣管、食道、肝膽、胃、大腸、脊椎與骨盆，標出各項處置的位置。 */
  F.careBody = function (hot) {
    var k = "cB";
    var org = '<g opacity=".9">' +
      // 肺
      '<path d="M140 116 C 120 112 100 126 98 152 C 96 172 102 188 118 190 C 132 190 140 180 142 168 Z" fill="#8fb8e8" fill-opacity=".22" stroke="#8fb8e8" stroke-opacity=".5"/>' +
      '<path d="M160 116 C 180 112 200 126 202 152 C 204 172 198 188 182 190 C 168 190 160 180 158 168 Z" fill="#8fb8e8" fill-opacity=".22" stroke="#8fb8e8" stroke-opacity=".5"/>' +
      // 氣管、食道
      '<path d="M150 92 V 138 M150 138 L 138 150 M150 138 L 162 150" stroke="#a8d4ff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".75"/>' +
      '<path d="M155 96 C 157 140 156 175 162 200" stroke="#f0a0a8" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>' +
      // 肝、膽、胃
      '<path d="M96 196 C 110 186 150 186 166 194 C 166 210 150 222 120 226 C 104 226 94 214 96 196 Z" fill="#b0614f" fill-opacity=".55"/>' +
      '<ellipse cx="136" cy="222" rx="6" ry="4" fill="#9fc24a" opacity=".85"/><path d="M136 220 C 142 228 146 234 150 240" stroke="#9fc24a" stroke-width="2.5" fill="none"/>' +
      '<path d="M164 198 C 182 190 200 200 196 216 C 192 228 176 232 166 226 C 160 220 160 206 164 198 Z" fill="#e8a0a0" fill-opacity=".4"/>' +
      // 大腸
      '<path d="M110 302 V 256 C 110 248 116 246 124 246 H 182 C 188 246 192 250 192 256 V 300 C 192 312 178 318 162 318" stroke="#e7b48a" stroke-width="9" fill="none" stroke-linecap="round" opacity=".55"/>' +
      // 脊椎與骨盆（在身體後方，虛線）
      '<path d="M150 100 V 330" stroke="#f0cf86" stroke-width="3" stroke-dasharray="4 5" opacity=".45"/>' +
      '<path d="M104 300 C 110 284 136 286 146 308 M196 300 C 190 284 164 286 154 308" stroke="#f0cf86" stroke-width="4" fill="none" opacity=".35"/>' +
      // 手臂靜脈、人工血管
      '<path d="M62 278 C 66 250 74 220 84 180" stroke="#7ec8f5" stroke-width="2" fill="none" opacity=".7"/><path d="M216 176 C 222 200 228 222 236 250" stroke="#7ec8f5" stroke-width="2" fill="none" opacity=".7"/>' +
      '<circle cx="118" cy="128" r="6" fill="#d9dcf5" opacity=".85"/><path d="M122 126 C 132 120 140 122 146 132 V 160" stroke="#d9dcf5" stroke-width="1.5" fill="none" opacity=".7"/>' +
      "</g>";
    var spots = (hot || []).map(function (h, i) {
      var left = h.side === "left", lx = left ? h.x - 16 : h.x + 16;
      return '<g class="bm-spot" data-id="' + h.id + '" style="cursor:pointer">' +
        '<circle class="bm-pulse" cx="' + h.x + '" cy="' + h.y + '" r="10" style="animation-delay:' + (i * .2) + 's"/>' +
        '<circle class="bm-dot" cx="' + h.x + '" cy="' + h.y + '" r="7"/>' + txt(h.x, h.y + 4, "+", { fill: "#141a46", size: 12, weight: 700 }) +
        '<path d="M' + (left ? h.x - 8 : h.x + 8) + " " + h.y + " H " + lx + '" stroke="#f0cf86" stroke-width="1.2"/>' +
        '<g class="bm-lbl">' + tag(lx, h.y + 5, h.short || h.t, { anchor: left ? "end" : "start", size: 13, fill: "#f0cf86", stroke: "#f0cf86" }) + "</g>" +
        '<rect x="' + (left ? lx - 110 : h.x - 14) + '" y="' + (h.y - 15) + '" width="' + (Math.abs(lx - h.x) + 124) + '" height="30" fill="transparent"/></g>';
    }).join("");
    return svg("-70 0 440 486", "全身處置地圖：標出輸血、人工血管、氣道與食道支架、抽胸水、膽道引流、抽腹水、大腸支架、腰椎穿刺與骨髓檢查的位置。點選標籤查看說明",
      "<defs>" + defs(k) + '</defs><path d="' + BODY + '" fill="url(#' + k + '-bd)" stroke="#8a94e0" stroke-width="1.4"/>' + org + spots, "body-fig cirr-fig care-fig");
  };

  /* ---------- 各項處置 ---------- */
  var TX = {};

  // 輸血：核對血袋、點滴慢慢流入手臂
  TX.transfusion = function (k) {
    var D = 10, tube = "M120 168 C 120 230 210 236 270 214 C 300 204 318 200 336 198";
    return '<line x1="120" y1="14" x2="120" y2="34" stroke="#9aa3d8" stroke-width="3"/>' +
      '<rect x="88" y="34" width="64" height="92" rx="12" fill="url(#' + k + '-blood)" stroke="#f3c0c8" stroke-width="1.5"/>' +
      '<rect x="98" y="48" width="44" height="22" rx="4" fill="#fff" opacity=".9"/>' + txt(120, 64, "紅血球", { fill: "#9c1f35", size: 11.5, weight: 700 }) +
      '<path d="M120 126 V 138" stroke="#d9dcf5" stroke-width="3"/><rect x="110" y="138" width="20" height="30" rx="5" fill="#d9f0ff" fill-opacity=".2" stroke="#d9f0ff"/>' +
      '<rect x="112" y="156" width="16" height="10" rx="3" fill="#c0283f"/>' +
      '<circle cx="120" cy="142" r="2.6" fill="#e4566a">' + anim("cy", "142;156;156", "0;.8;1", 1) + anim("opacity", "1;1;0", "0;.8;1", 1) + "</circle>" +
      '<path d="' + tube + '" fill="none" stroke="#f3c0c8" stroke-opacity=".6" stroke-width="4" stroke-linecap="round"/>' + flow(tube, 6, 3, "#e4566a", 2.6) +
      // 前臂
      '<path d="M300 182 C 340 176 400 178 450 186 V 232 C 400 236 340 236 300 228 C 286 220 286 190 300 182 Z" fill="url(#' + k + '-skin)"/>' +
      '<path d="M310 206 C 350 200 400 202 450 206" stroke="#7ec8f5" stroke-width="3" fill="none" opacity=".6"/>' +
      '<rect x="326" y="190" width="30" height="20" rx="3" fill="#fff" opacity=".85" transform="rotate(-6 341 200)"/>' +
      // 核對與量生命徵象
      '<g opacity="0">' + during(.2, 3.4, D) + tag(330, 60, "✔ 姓名・血型・血袋號碼", { size: 12, fill: "#7fdcaa" }) + tag(330, 90, "兩位醫護人員一起核對", { size: 11, fill: "#d9dcf5" }) + "</g>" +
      '<g opacity="0">' + during(3.4, 6.8, D) + '<rect x="250" y="34" width="150" height="74" rx="10" fill="#0e1236" stroke="#3a4382"/>' +
      txt(266, 60, "血壓 118/72", { anchor: "start", fill: "#7fdcaa", size: 12 }) + txt(266, 80, "體溫 36.6°C", { anchor: "start", fill: "#7fdcaa", size: 12 }) + txt(266, 100, "心跳 82", { anchor: "start", fill: "#7fdcaa", size: 12 }) + "</g>" +
      '<g opacity="0">' + during(6.8, 9.8, D) + tag(330, 66, "一袋紅血球：約 1.5–4 小時", { size: 12, fill: "#f0cf86" }) + tag(330, 96, "血小板：約 30–90 分鐘", { size: 12, fill: "#f0cf86" }) + "</g>" +
      phase(230, 286, "1. 輸血前核對身分與血袋", 0, .34, D) + phase(230, 286, "2. 前 15 分鐘慢慢輸，量血壓、體溫、心跳", .34, .68, D) +
      phase(230, 286, "3. 每袋在 4 小時內輸完", .68, .98, D, { fill: "#7fdcaa" });
  };

  // 周邊血幹細胞採集：血液進入分離機，收集幹細胞，其餘輸回
  TX.apheresis = function (k) {
    var D = 10, out = "M80 150 C 120 120 160 110 196 120", back = "M264 168 C 300 196 330 214 380 196", toBag = "M230 178 C 230 210 232 226 232 240";
    return '<path d="M20 120 C 50 112 70 116 84 130 L 84 172 C 64 178 40 178 20 170 Z" fill="url(#' + k + '-skin)"/>' + txt(50, 200, "手臂或導管", { fill: "#d9dcf5", size: 11 }) +
      '<path d="M376 176 C 400 168 424 170 446 180 L 446 222 C 424 226 400 226 376 218 Z" fill="url(#' + k + '-skin)"/>' +
      '<rect x="190" y="90" width="80" height="90" rx="12" fill="#1b2160" stroke="#7ec8f5"/>' +
      '<g transform="translate(230 128)"><circle r="24" fill="none" stroke="#7ec8f5" stroke-width="2"/><path d="M-20 0 H 20 M0 -20 V 20" stroke="#7ec8f5" stroke-width="2"><animateTransform attributeName="transform" type="rotate" values="0;360" dur="1.4s" repeatCount="indefinite"/></path></g>' +
      txt(230, 172, "血液分離機", { fill: "#7ec8f5", size: 11 }) +
      '<path d="' + out + '" fill="none" stroke="#f3c0c8" stroke-opacity=".5" stroke-width="4"/>' + flow(out, 5, 2.2, "#e4566a", 2.6) +
      '<path d="' + back + '" fill="none" stroke="#f3c0c8" stroke-opacity=".5" stroke-width="4"/>' + flow(back, 5, 2.2, "#e4566a", 2.6) +
      '<path d="' + toBag + '" stroke="#f0cf86" stroke-width="3"/>' + flow(toBag, 3, 1.6, "#f0cf86", 2.6) +
      '<rect x="210" y="240" width="44" height="40" rx="8" fill="#f0b84a" fill-opacity=".85"/>' + txt(232, 296, "收集到的幹細胞", { fill: "#f0cf86", size: 11 }) +
      '<g opacity="0">' + during(.2, 3.2, D) + tag(330, 60, "先打幾天白血球生長激素", { size: 11.5, fill: "#f0cf86" }) + tag(330, 88, "幹細胞從骨髓跑到血液裡", { size: 11, fill: "#d9dcf5" }) + "</g>" +
      '<g opacity="0">' + during(3.4, 9.8, D) + tag(340, 60, "每次約 4–6 小時", { size: 12, fill: "#7fdcaa" }) + tag(340, 88, "多數 1–2 天完成", { size: 11.5, fill: "#7fdcaa" }) + "</g>" +
      '<g opacity="0">' + during(6.4, 9.8, D) + tag(110, 240, "嘴唇、手指發麻？告訴護理師", { size: 11, fill: "#ffb199" }) + "</g>" +
      phase(230, 30, "1. 打針動員：幹細胞從骨髓進入血液", 0, .32, D) + phase(230, 30, "2. 血液進入分離機，只收集幹細胞", .32, .64, D) +
      phase(230, 30, "3. 其餘血液輸回身體", .64, .98, D, { fill: "#7fdcaa" });
  };

  // 腰椎穿刺／鞘內化療：側面看下背部的脊椎
  function spine(k, it) {
    var D = 10, v = "";
    var names = ["L1", "L2", "L3", "L4", "L5"];
    for (var i = 0; i < 5; i++) {
      var y = 26 + i * 46;
      v += '<rect x="150" y="' + y + '" width="70" height="34" rx="7" fill="#e9dcc2" stroke="#b8a37a"/>' + txt(185, y + 22, names[i], { fill: "#6b5a3a", size: 11, weight: 700 }) +
        '<path d="M262 ' + (y + 6) + ' L 300 ' + (y + 16) + ' L 296 ' + (y + 30) + ' L 262 ' + (y + 28) + ' Z" fill="#e9dcc2" stroke="#b8a37a"/>' +
        '<rect x="156" y="' + (y + 36) + '" width="58" height="8" rx="3" fill="#8fb8e8" opacity=".5"/>';
    }
    v += '<path d="M150 256 C 150 280 170 296 220 296 L 220 256 Z" fill="#e9dcc2" stroke="#b8a37a"/>' + txt(186, 284, "薦椎", { fill: "#6b5a3a", size: 10.5 });
    var canal = '<rect x="226" y="10" width="30" height="270" rx="12" fill="url(#' + k + '-fluid)"/>';
    var cord = '<path d="M234 0 V 64 C 234 80 240 92 241 104 C 242 92 248 80 248 64 V 0 Z" fill="#f0d090" stroke="#c8a050"/>' +
      [0, 1, 2, 3, 4].map(function (i) { return '<path d="M' + (236 + i * 2.5) + " 96 C " + (234 + i * 3) + " 160 " + (232 + i * 3.5) + " 220 " + (231 + i * 4) + ' 276" stroke="#e8c070" stroke-width="1.2" fill="none" opacity=".8"/>'; }).join("");
    var skin = '<path d="M330 0 C 338 80 338 200 326 300" stroke="' + SKIN2 + '" stroke-width="10" fill="none" opacity=".75"/>';
    // 針從 L3–L4 之間進入（y 約 170）
    var needle = '<g><animateTransform attributeName="transform" type="translate" values="60 0;60 0;0 0;0 0;60 0" keyTimes="0;.2;.38;.95;1" dur="' + D + 's" repeatCount="indefinite"/>' +
      '<path d="M244 170 L 366 164" stroke="#e6e9ff" stroke-width="3" stroke-linecap="round"/><rect x="366" y="156" width="24" height="16" rx="3" fill="#9aa3d8"/></g>';
    var extra = it
      ? '<g opacity="0">' + during(4, 9.8, D) + '<rect x="390" y="153" width="34" height="20" rx="4" fill="#7fdcaa" opacity=".9"/>' + txt(407, 192, "藥物", { fill: "#7fdcaa", size: 11 }) + "</g>" +
        '<rect x="228" y="168" width="26" height="0" rx="10" fill="#7fdcaa" opacity=".65">' + anim("height", "0;0;0;110;110;0", "0;.4;.45;.85;.95;1", D) + anim("y", "168;168;168;60;60;168", "0;.4;.45;.85;.95;1", D) + "</rect>"
      : '<g opacity="0">' + during(4, 9.8, D) + '<rect x="400" y="176" width="16" height="44" rx="4" fill="none" stroke="#d9dcf5"/>' +
        '<rect x="402" y="218" width="12" height="0" fill="#bfe6ff">' + anim("height", "0;0;0;30;30;0", "0;.42;.45;.85;.95;1", D) + anim("y", "218;218;218;188;188;218", "0;.42;.45;.85;.95;1", D) + "</rect>" + txt(408, 238, "脊髓液", { fill: "#bfe6ff", size: 10.5 }) + "</g>";
    return txt(120, 40, "← 肚子", { fill: "#8a94c8", size: 11 }) + txt(372, 40, "背部 →", { fill: "#8a94c8", size: 11 }) +
      canal + cord + v + skin + needle + extra +
      callout(241, 100, 76, 96, "脊髓在第 1–2 腰椎就結束", { anchor: "middle", fill: "#f0d090", size: 11 }) +
      callout(232, 236, 80, 236, "下面只有神經與脊髓液", { anchor: "middle", fill: "#bfe6ff", size: 11 }) +
      phase(230, 316, "1. 側躺抱膝像蝦子，消毒、打局部麻醉", 0, .2, D) +
      phase(230, 316, "2. 細針從第 3–4 或 4–5 腰椎之間進入", .2, .42, D) +
      (it ? phase(230, 316, "3. 先抽出少量脊髓液，再慢慢打入化療藥", .42, .98, D, { fill: "#7fdcaa" })
          : phase(230, 316, "3. 收集幾 cc 脊髓液送檢查，拔針貼紗布", .42, .98, D, { fill: "#7fdcaa" }));
  }
  TX.lp = function (k) { return spine(k, false); };
  TX.it = function (k) { return spine(k, true); };


  /* =========================================================
     第二版圖解（2026-12-27 重畫）：骨髓、胸水、腹水、膽道、支架、人工血管、PICC。
     風格：夜空石板上的醫學插畫，器官有立體漸層與陰影，重點處用放大鏡剖面說明。
     ========================================================= */
  // 時間軸動畫：pts = [[秒, 值], ...]；type 有值時是 animateTransform
  function tl(attr, pts, D, type) {
    if (pts[0][0] !== 0) pts.unshift([0, pts[0][1]]);
    if (pts[pts.length - 1][0] < D) pts.push([D, pts[0][1]]);
    var kt = pts.map(function (p) { return (p[0] / D).toFixed(4); }).join(";"), v = pts.map(function (p) { return p[1]; }).join(";");
    return type ? '<animateTransform attributeName="transform" type="' + type + '" values="' + v + '" keyTimes="' + kt + '" dur="' + D + 's" repeatCount="indefinite"/>'
      : '<animate attributeName="' + attr + '" values="' + v + '" keyTimes="' + kt + '" dur="' + D + 's" repeatCount="indefinite"/>';
  }
  // 沿路徑移動、只在 a～b 秒出現的一串點
  function stream(d, n, per, color, r, a, b, D) {
    return '<g opacity="0">' + during(a, b, D) + flow(d, n, per, color, r) + "</g>";
  }
  // 圓形放大鏡：內容以圓心為 (0,0) 繪製
  function lens(id, cx, cy, r, inner, cap) {
    return '<g transform="translate(' + cx + " " + cy + ')"><clipPath id="' + id + '"><circle r="' + (r - 2) + '"/></clipPath>' +
      '<circle r="' + (r + 5) + '" fill="#0a0e2c" opacity=".55"/><circle r="' + r + '" fill="#141a46"/>' +
      '<g clip-path="url(#' + id + ')">' + inner + "</g>" +
      '<circle r="' + r + '" fill="none" stroke="#f0cf86" stroke-width="3"/><circle r="' + (r - 4) + '" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="2"/>' +
      '<path d="M' + (-r * .72).toFixed(1) + " " + (-r * .36).toFixed(1) + " A " + (r * .82).toFixed(1) + " " + (r * .82).toFixed(1) + " 0 0 1 " + (-r * .12).toFixed(1) + " " + (-r * .82).toFixed(1) + '" stroke="#fff" stroke-opacity=".4" stroke-width="3.5" fill="none" stroke-linecap="round"/>' +
      (cap ? tag(0, r + 22, cap, { size: 11, fill: "#f0cf86", stroke: "#f0cf86" }) : "") + "</g>";
  }
  function pill(x, y, s, a, b, D, color) { return '<g opacity="0">' + during(a * D, b * D, D) + tag(x, y, s, { size: 12, fill: color || "#f0cf86", stroke: color || "#f0cf86" }) + "</g>"; }
  function dash(x1, y1, x2, y2) { return '<path d="M' + x1 + " " + y1 + " L " + x2 + " " + y2 + '" stroke="#f0cf86" stroke-width="1.4" stroke-dasharray="4 4" opacity=".8"/>'; }
  // 超音波探頭與聲波
  function probe(x, y, rot, a, b, D) {
    return '<g opacity="0">' + during(a, b, D) + '<g transform="translate(' + x + " " + y + ") rotate(" + rot + ')">' +
      '<path d="M-4 -58 C -10 -40 -12 -30 -12 -18 L 12 -18 C 12 -30 10 -40 4 -58" stroke="#8a94c8" stroke-width="3" fill="none"/>' +
      '<rect x="-14" y="-22" width="28" height="22" rx="6" fill="#d9dcf5"/><rect x="-16" y="-4" width="32" height="7" rx="3" fill="#7ec8f5"/>' +
      [0, 1, 2].map(function (i) { return '<path d="M-16 ' + (8 + i * 9) + " Q 0 " + (16 + i * 9) + " 16 " + (8 + i * 9) + '" stroke="#7ec8f5" stroke-width="1.6" fill="none" opacity="0"><animate attributeName="opacity" values="0;.9;0" dur="1.2s" begin="' + (i * .3) + 's" repeatCount="indefinite"/></path>'; }).join("") +
      "</g></g>";
  }
  function defs2(k) {
    return defs(k) +
      '<filter id="' + k + '-sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#05081e" flood-opacity=".55"/></filter>' +
      '<filter id="' + k + '-gl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>' +
      '<radialGradient id="' + k + '-sk" cx="50%" cy="35%" r="75%"><stop offset="0" stop-color="#f8e0cc"/><stop offset=".7" stop-color="#e6bb9c"/><stop offset="1" stop-color="#c8957a"/></radialGradient>' +
      '<linearGradient id="' + k + '-bn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#e2cfa6"/></linearGradient>' +
      '<radialGradient id="' + k + '-lv" cx="38%" cy="30%" r="80%"><stop offset="0" stop-color="#e08a6c"/><stop offset=".55" stop-color="#a84a38"/><stop offset="1" stop-color="#6e2a20"/></radialGradient>' +
      '<radialGradient id="' + k + '-lu" cx="45%" cy="35%" r="75%"><stop offset="0" stop-color="#ffd0d4"/><stop offset=".6" stop-color="#e48c98"/><stop offset="1" stop-color="#b05a6c"/></radialGradient>' +
      '<linearGradient id="' + k + '-fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8ecff" stop-opacity=".75"/><stop offset="1" stop-color="#3a8ac8" stop-opacity=".9"/></linearGradient>' +
      '<radialGradient id="' + k + '-tm" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#e6c8ff"/><stop offset=".55" stop-color="#9a5cd0"/><stop offset="1" stop-color="#5a2a8a"/></radialGradient>' +
      '<radialGradient id="' + k + '-pc" cx="40%" cy="35%" r="80%"><stop offset="0" stop-color="#fbe6c0"/><stop offset="1" stop-color="#d4a26a"/></radialGradient>' +
      '<radialGradient id="' + k + '-ht" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#ff9a9a"/><stop offset=".6" stop-color="#d0404e"/><stop offset="1" stop-color="#8a1a2a"/></radialGradient>' +
      '<radialGradient id="' + k + '-bw" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fbd0c4"/><stop offset="1" stop-color="#d88a7c"/></radialGradient>' +
      '<linearGradient id="' + k + '-mt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#aab4d8"/><stop offset="1" stop-color="#6a74a0"/></linearGradient>' +
      '<pattern id="' + k + '-alv" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="2.6" fill="none" stroke="#fff" stroke-opacity=".28"/></pattern>' +
      '<pattern id="' + k + '-trb" width="22" height="20" patternUnits="userSpaceOnUse"><path d="M0 10 L 6 2 L 16 4 L 22 10 L 16 18 L 6 16 Z M6 2 L 6 -4 M16 4 L 18 -2 M16 18 L 18 24 M6 16 L 4 22" fill="none" stroke="#f6ecd4" stroke-width="2.6"/></pattern>';
  }

  /* ---------- 骨髓穿刺與切片：從後面看骨盆，放大鏡看骨頭裡面 ---------- */
  TX.marrow = function (k) {
    var D = 14;
    var body = '<path d="M34 0 C 120 -6 340 -6 426 0 C 438 80 446 160 436 230 C 424 296 380 330 320 336 L 140 336 C 80 330 36 296 24 230 C 14 160 22 80 34 0 Z" fill="url(#' + k + '-sk)" opacity=".9"/>' +
      '<path d="M230 250 C 230 290 232 320 232 336" stroke="#c8957a" stroke-width="2" opacity=".6"/>';
    function wing(m) { // m = 1 左邊（畫面），-1 右邊
      var X = function (x) { return m > 0 ? x : 460 - x; };
      return '<path d="M' + X(204) + " 96 C " + X(176) + " 64 " + X(108) + " 44 " + X(68) + " 62 C " + X(40) + " 76 " + X(38) + " 118 " + X(58) + " 152 C " + X(82) + " 190 " + X(128) + " 216 " + X(170) + " 224 C " + X(190) + " 212 " + X(200) + " 190 " + X(208) + ' 168 Z" fill="url(#' + k + '-bn)" stroke="#c8b07a" stroke-width="1.5"/>' +
        '<path d="M' + X(204) + " 96 C " + X(176) + " 64 " + X(108) + " 44 " + X(68) + " 62 C " + X(40) + " 76 " + X(38) + " 118 " + X(58) + ' 152" fill="none" stroke="#fffaf0" stroke-width="7" stroke-linecap="round" opacity=".9"/>' +
        '<path d="M' + X(198) + " 110 C " + X(150) + " 96 " + X(100) + " 100 " + X(76) + ' 128" stroke="#c8b07a" stroke-width="1.2" fill="none" opacity=".6"/>';
    }
    var bones = '<g filter="url(#' + k + '-sh)">' +
      // 腰椎
      '<rect x="206" y="6" width="48" height="28" rx="7" fill="url(#' + k + '-bn)" stroke="#c8b07a"/><rect x="204" y="44" width="52" height="30" rx="7" fill="url(#' + k + '-bn)" stroke="#c8b07a"/>' +
      '<path d="M206 20 H 176 M254 20 H 284 M204 58 H 172 M256 58 H 288" stroke="#efe2c4" stroke-width="7" stroke-linecap="round"/>' +
      wing(1) + wing(-1) +
      // 薦椎與尾椎
      '<path d="M194 86 C 214 80 246 80 266 86 L 256 196 C 248 220 212 220 204 196 Z" fill="url(#' + k + '-bn)" stroke="#c8b07a" stroke-width="1.5"/>' +
      [0, 1, 2, 3].map(function (i) { var y = 104 + i * 24; return '<ellipse cx="' + (216 + i * 2) + '" cy="' + y + '" rx="4" ry="5" fill="#b8a070"/><ellipse cx="' + (244 - i * 2) + '" cy="' + y + '" rx="4" ry="5" fill="#b8a070"/>'; }).join("") +
      '<path d="M222 222 C 226 240 234 240 238 222" fill="url(#' + k + '-bn)" stroke="#c8b07a"/>' +
      // 股骨頭
      '<circle cx="112" cy="262" r="26" fill="url(#' + k + '-bn)" stroke="#c8b07a" opacity=".45"/><circle cx="348" cy="262" r="26" fill="url(#' + k + '-bn)" stroke="#c8b07a" opacity=".45"/>' +
      "</g>";
    var psis = '<circle cx="184" cy="104" r="9" fill="url(#' + k + '-glow)"><animate attributeName="r" values="7;13;7" dur="1.6s" repeatCount="indefinite"/></circle>';
    // 麻醉：細針與藥水
    var anest = '<g opacity="0">' + during(.4, 2.4, D) + '<g transform="rotate(-20 184 104)"><rect x="180" y="40" width="8" height="40" rx="2" fill="#e6f4ff" stroke="#9aa3d8"/><rect x="181" y="58" width="6" height="20" fill="#7ec8f5" opacity=".8">' + tl("height", [[.4, 20], [2.2, 4]], D) + "</rect>" +
      '<path d="M184 80 V 100" stroke="#e6e9ff" stroke-width="1.4"/></g>' + tag(120, 30, "1. 打局部麻醉", { size: 11.5, fill: "#7ec8f5" }) + "</g>";
    // 主畫面的骨髓穿刺針（T 型把手）
    var needle = '<g>' + tl(null, [[0, "0 -80"], [2.4, "0 -80"], [4.2, "0 0"], [8.6, "0 0"], [10, "0 6"], [11, "0 6"], [12.4, "0 -80"]], D, "translate") +
      '<g opacity="0">' + during(2.2, 12.4, D) +
      '<path d="M184 104 V 22" stroke="#dfe5fa" stroke-width="4" stroke-linecap="round"/>' +
      '<rect x="160" y="10" width="48" height="14" rx="7" fill="#f0cf86" stroke="#b8963a"/><rect x="178" y="4" width="12" height="22" rx="3" fill="#d9dcf5"/>' +
      // 抽吸用的針筒
      '<g opacity="0">' + during(5, 8.6, D) + '<rect x="192" y="0" width="64" height="16" rx="3" fill="#e6f4ff" fill-opacity=".85" stroke="#9aa3d8"/>' +
      '<rect x="194" y="2" width="0" height="12" fill="#c0283f">' + tl("width", [[5.6, 0], [8.2, 44], [8.6, 44], [8.7, 0]], D) + "</rect>" +
      '<rect x="256" y="5" width="18" height="6" fill="#9aa3d8"/></g>' +
      "</g></g>";
    // 放大鏡：皮膚、脂肪、骨皮質、海綿骨與紅骨髓
    var cells = "", r = 7;
    for (var i = 0; i < 26; i++) { var a = i * 2.39996, d = 14 + (i * 31) % 70; cells += '<circle cx="' + (Math.cos(a) * d).toFixed(0) + '" cy="' + (Math.sin(a) * d * .6 + 40).toFixed(0) + '" r="' + (2 + i % 3) + '" fill="#ffd0d8" opacity=".55"/>'; }
    var inner = '<rect x="-100" y="-100" width="200" height="22" fill="#f2c8b0"/><rect x="-100" y="-78" width="200" height="30" fill="#f8e2a8"/>' +
      [-70, -40, -10, 20, 50, 80].map(function (x) { return '<circle cx="' + x + '" cy="-62" r="10" fill="none" stroke="#e8c880" stroke-width="1.5"/>'; }).join("") +
      '<rect x="-100" y="-48" width="200" height="22" fill="#f6ecd4"/><path d="M-100 -42 H 100 M-100 -35 H 100" stroke="#e0cfa6" stroke-width="1"/>' +
      '<rect x="-100" y="-26" width="200" height="130" fill="url(#' + k + '-blood)"/><rect x="-100" y="-26" width="200" height="130" fill="url(#' + k + '-trb)" opacity=".95"/>' + cells +
      // 針與骨髓液、切片
      '<g>' + tl(null, [[0, "0 -90"], [2.4, "0 -90"], [4.2, "0 0"], [8.6, "0 0"], [10, "0 46"], [11, "0 46"], [12.4, "0 -120"]], D, "translate") +
      '<rect x="-6" y="-160" width="12" height="150" fill="url(#' + k + '-mt)"/><path d="M-6 -10 L 0 0 L 6 -10 Z" fill="#c8d0e8"/>' +
      '<rect x="-3" y="-12" width="6" height="0" fill="#ff5a6e"><animate attributeName="height" values="0;0;150;150;0;0" keyTimes="0;' + (5.4 / D).toFixed(3) + ";" + (8.2 / D).toFixed(3) + ";" + (8.5 / D).toFixed(3) + ";" + (8.6 / D).toFixed(3) + ';1" dur="' + D + 's" repeatCount="indefinite"/><animate attributeName="y" values="-12;-12;-162;-162;-12;-12" keyTimes="0;' + (5.4 / D).toFixed(3) + ";" + (8.2 / D).toFixed(3) + ";" + (8.5 / D).toFixed(3) + ";" + (8.6 / D).toFixed(3) + ';1" dur="' + D + 's" repeatCount="indefinite"/></rect>' +
      '<g opacity="0">' + during(10.2, 12.6, D) + '<rect x="-3.5" y="-40" width="7" height="34" rx="2" fill="#c0283f"/><path d="M-3.5 -34 H 3.5 M-3.5 -26 H 3.5 M-3.5 -18 H 3.5" stroke="#f6ecd4" stroke-width="2"/></g>' +
      "</g>";
    var lensG = lens(k + "-lc", 360, 168, 90, inner, "放大：骨頭裡的紅骨髓") + dash(192, 106, 276, 140);
    var tags = '<g opacity="0">' + during(5, 8.6, D) + tag(360, 30, "2. 抽骨髓液：幾秒鐘痠、拉扯感", { size: 11.5, fill: "#ffb199" }) + "</g>" +
      '<g opacity="0">' + during(8.6, 12.4, D) + tag(360, 30, "3. 骨髓切片：取一小段骨髓組織", { size: 11.5, fill: "#7ec8f5" }) + "</g>" +
      '<g opacity="0">' + during(12.4, 13.8, D) + tag(360, 30, "4. 拔針後壓住止血", { size: 11.5, fill: "#7fdcaa" }) + '<rect x="172" y="94" width="26" height="20" rx="4" fill="#fff" opacity=".92"/></g>' +
      callout(184, 112, 96, 128, "髂骨後上棘（後腰的骨盆骨）", { anchor: "middle", size: 10.5, fill: "#f0cf86" });
    return body + bones + psis + anest + needle + lensG + tags +
      txt(230, 324, "約 15–30 分鐘；抽骨髓液的那幾秒最有感覺", { fill: "#3b2a52", size: 12.5, weight: 700 });
  };

  /* ---------- 抽胸水：坐著前趴，從背後看；放大鏡看肋骨與血管神經 ---------- */
  TX.pleural = function (k) {
    var D = 12;
    var torso = '<path d="M118 14 C 150 4 310 4 342 14 C 372 34 390 86 394 148 C 398 208 386 256 374 296 L 86 296 C 74 256 62 208 66 148 C 70 86 88 34 118 14 Z" fill="url(#' + k + '-sk)"/>';
    function lungP(m) { var X = function (x) { return m > 0 ? x : 460 - x; }; return "M" + X(214) + " 44 C " + X(172) + " 40 " + X(128) + " 66 " + X(116) + " 118 C " + X(106) + " 170 " + X(110) + " 222 " + X(128) + " 250 C " + X(160) + " 258 " + X(198) + " 252 " + X(214) + " 240 Z"; }
    var lungs = '<g opacity=".92"><path d="' + lungP(1) + '" fill="url(#' + k + '-lu)"/><path d="' + lungP(1) + '" fill="url(#' + k + '-alv)"/>' +
      // 右肺（畫面右側）被積水壓扁，抽水後撐開
      '<g><g transform="translate(0 44)"><g>' + tl(null, [[0, "1 .8"], [5.4, "1 .8"], [10.6, "1 1"], [11.7, "1 1"], [12, "1 .8"]], D, "scale") +
      '<g transform="translate(0 -44)"><path d="' + lungP(-1) + '" fill="url(#' + k + '-lu)"/><path d="' + lungP(-1) + '" fill="url(#' + k + '-alv)"/></g></g></g></g></g>';
    var ribs = "";
    for (var i = 0; i < 8; i++) {
      var y = 40 + i * 27;
      ribs += '<path d="M216 ' + y + " C 172 " + (y - 10) + " 120 " + (y + 6) + " 96 " + (y + 38) + '" stroke="#f6ecd4" stroke-width="6" fill="none" opacity=".55" stroke-linecap="round"/>' +
        '<path d="M244 ' + y + " C 288 " + (y - 10) + " 340 " + (y + 6) + " 364 " + (y + 38) + '" stroke="#f6ecd4" stroke-width="6" fill="none" opacity=".55" stroke-linecap="round"/>';
    }
    var spine = "";
    for (var j = 0; j < 11; j++) spine += '<rect x="221" y="' + (24 + j * 25) + '" width="18" height="19" rx="5" fill="url(#' + k + '-bn)" opacity=".85"/>';
    var scap = '<path d="M150 50 L 206 60 L 176 140 Z M310 50 L 254 60 L 284 140 Z" fill="#fff" opacity=".08" stroke="#fff" stroke-opacity=".2"/>';
    // 積水（畫面右下），抽水時水位下降
    var fluid = '<g><g transform="translate(0 252)"><g>' + tl(null, [[0, "1 1"], [5.4, "1 1"], [10.6, "1 .12"], [11.7, "1 .12"], [12, "1 1"]], D, "scale") +
      '<g transform="translate(0 -252)"><path d="M246 176 C 286 168 330 172 344 184 C 350 212 346 236 334 252 C 300 258 262 254 246 242 Z" fill="url(#' + k + '-fl)"/>' +
      '<path d="M248 178 C 286 170 328 174 342 184" stroke="#e6f6ff" stroke-width="2" fill="none" opacity=".8"><animate attributeName="opacity" values=".4;.9;.4" dur="2s" repeatCount="indefinite"/></path></g></g></g></g>';
    var diaph = '<path d="M120 252 C 150 240 200 244 216 252 M244 252 C 260 244 310 240 340 252" stroke="#e6a0a8" stroke-width="2" fill="none" opacity=".6"/>';
    var mark = '<g opacity="0">' + during(2.6, 11.6, D) + '<path d="M346 206 l 8 8 m0 -8 l -8 8" stroke="#7ec8f5" stroke-width="2"/></g>';
    var needle = '<g>' + tl(null, [[0, "70 0"], [3, "70 0"], [4.4, "0 0"], [11.4, "0 0"], [11.8, "70 0"]], D, "translate") + '<g opacity="0">' + during(2.9, 11.6, D) +
      '<path d="M336 212 L 400 206" stroke="#dfe5fa" stroke-width="3.5" stroke-linecap="round"/><rect x="398" y="199" width="18" height="13" rx="3" fill="#9aa3d8"/></g></g>';
    var tube = "M416 206 C 432 214 436 236 428 256";
    var drain = '<g opacity="0">' + during(4.6, 11.6, D) + '<path d="' + tube + '" stroke="#e6f4ff" stroke-width="3" fill="none" opacity=".8"/>' + flow(tube, 4, 1.2, "#bfe6ff", 2.6) + "</g>" +
      '<rect x="408" y="256" width="40" height="40" rx="7" fill="#e6f4ff" fill-opacity=".12" stroke="#d9dcf5"/><rect x="410" y="294" width="36" height="0" rx="3" fill="url(#' + k + '-fl)">' + tl("height", [[5, 0], [10.8, 34], [11.7, 34], [11.8, 0]], D) + tl("y", [[5, 294], [10.8, 260], [11.7, 260], [11.8, 294]], D) + "</rect>";
    // 放大鏡：胸壁剖面（左外右內），針沿下一根肋骨上緣進入
    var inner = '<rect x="-80" y="-80" width="18" height="160" fill="#f2c8b0"/><rect x="-62" y="-80" width="30" height="160" fill="#f8e2a8"/><rect x="-32" y="-80" width="48" height="160" fill="#c86a6a" opacity=".85"/>' +
      [-24, -12, 0, 12].map(function (x) { return '<path d="M' + x + ' -80 V 80" stroke="#e89090" stroke-width="1" opacity=".6"/>'; }).join("") +
      '<rect x="16" y="-80" width="4" height="160" fill="#ffd0d8"/><rect x="20" y="-80" width="70" height="160" fill="url(#' + k + '-fl)"/>' +
      '<ellipse cx="-8" cy="-36" rx="20" ry="17" fill="url(#' + k + '-bn)" stroke="#c8b07a"/><ellipse cx="-8" cy="40" rx="20" ry="17" fill="url(#' + k + '-bn)" stroke="#c8b07a"/>' +
      '<circle cx="-14" cy="-13" r="4" fill="#5a7cc8"/><circle cx="-5" cy="-12" r="4" fill="#d0404e"/><circle cx="4" cy="-13" r="3.5" fill="#f0d070"/>' +
      '<g>' + tl(null, [[0, "-60 0"], [3, "-60 0"], [4.4, "0 0"], [11.4, "0 0"], [11.8, "-60 0"]], D, "translate") + '<path d="M-90 14 L 40 14" stroke="#dfe5fa" stroke-width="4" stroke-linecap="round"/></g>' +
      txt(-8, -58, "肋骨", { fill: "#5a4a2a", size: 10, weight: 700 }) + txt(14, -20, "血管神經", { fill: "#fff", size: 9, weight: 700, anchor: "start" }) + txt(56, 62, "積水", { fill: "#e6f6ff", size: 10, weight: 700 });
    var lensG = lens(k + "-lc", 92, 214, 62, inner, "沿下一根肋骨的上緣進針") + dash(150, 200, 336, 210);
    return torso + lungs + scap + ribs + spine + diaph + fluid + probe(352, 200, 70, 0, 2.8, D) + mark + needle + drain + lensG +
      callout(300, 222, 300, 282, "肋膜積水", { anchor: "middle", size: 11, fill: "#bfe6ff" }) +
      phase(230, 316, "1. 坐著前趴，超音波找積水的位置", 0, .25, D) + phase(230, 316, "2. 局部麻醉，從背後肋骨之間進針", .25, .4, D) +
      phase(230, 316, "3. 積水流出，被壓住的肺慢慢撐開", .4, .98, D, { fill: "#7fdcaa" });
  };

  /* ---------- 抽腹水：從正面看，腹壁像一扇窗，看見浮在腹水裡的腸子 ---------- */
  TX.ascites = function (k) {
    var D = 12;
    var win = "M128 46 C 196 34 264 34 332 46 C 354 104 362 182 348 252 C 300 274 160 274 112 252 C 98 182 106 104 128 46 Z";
    var gut = "M156 116 C 176 98 206 100 214 120 S 252 140 262 118 S 304 98 312 122 C 320 146 292 158 270 150 S 232 140 222 160 S 182 178 162 162 C 142 150 140 182 160 192 S 208 196 220 212 S 266 230 288 212 S 320 196 316 222";
    var loops = '<g><animateTransform attributeName="transform" type="translate" values="0 0;0 3;0 0" dur="3.6s" repeatCount="indefinite"/>' +
      '<path d="' + gut + '" stroke="#a85a4e" stroke-width="21" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="' + gut + '" stroke="url(#' + k + '-bw)" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="' + gut + '" stroke="#c87868" stroke-width="16" stroke-dasharray="1.5 7" fill="none" opacity=".45"/>' +
      '<path d="' + gut + '" stroke="#fff6f0" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6" transform="translate(-2 -4)"/></g>';
    var colon = '<path d="M130 250 V 110 C 130 84 150 76 170 76 H 290 C 312 76 330 86 330 110 V 238 C 330 254 312 262 296 262" stroke="#c89068" stroke-width="16" fill="none" opacity=".75" stroke-linecap="round"/>' +
      '<path d="M130 250 V 110 C 130 84 150 76 170 76 H 290 C 312 76 330 86 330 110 V 238" stroke="#f0c8a0" stroke-width="2" stroke-dasharray="2 12" fill="none"/>';
    var liver = '<path d="M126 48 C 170 36 236 38 258 52 C 250 76 200 86 146 84 C 130 74 124 60 126 48 Z" fill="url(#' + k + '-lv)"/>';
    // 腹水：水位由上往下降
    var fluid = '<clipPath id="' + k + '-wc"><path d="' + win + '"/></clipPath><g clip-path="url(#' + k + '-wc)"><rect x="90" y="60" width="290" height="230" fill="url(#' + k + '-fl)" opacity=".42">' +
      tl("y", [[0, 60], [5, 60], [10.6, 236], [11.7, 236], [12, 60]], D) + "</rect>" +
      '<rect x="90" y="60" width="290" height="3" fill="#e6f6ff" opacity=".9">' + tl("y", [[0, 60], [5, 60], [10.6, 236], [11.7, 236], [12, 60]], D) + "</rect></g>";
    var belly = '<g><g transform="translate(230 0)"><g>' + tl(null, [[0, "1.14 1"], [5, "1.14 1"], [10.6, "1 1"], [11.7, "1 1"], [12, "1.14 1"]], D, "scale") + '<g transform="translate(-230 0)">' +
      '<path d="M108 0 L 352 0 C 358 40 372 82 384 132 C 398 192 394 252 372 300 L 88 300 C 66 252 62 192 76 132 C 88 82 102 40 108 0 Z" fill="url(#' + k + '-sk)"/>' +
      '<path d="' + win + '" fill="#2a1a38"/><g clip-path="url(#' + k + '-wc)">' + colon + loops + liver + "</g>" + fluid +
      '<path d="' + win + '" fill="none" stroke="#f0cf86" stroke-width="2" stroke-dasharray="6 5" opacity=".7"/>' +
      "</g></g></g></g>";
    var needle = '<g>' + tl(null, [[0, "60 10"], [3, "60 10"], [4.4, "0 0"], [11.4, "0 0"], [11.8, "60 10"]], D, "translate") + '<g opacity="0">' + during(2.9, 11.6, D) +
      '<path d="M322 236 L 388 248" stroke="#dfe5fa" stroke-width="3.5" stroke-linecap="round"/><rect x="386" y="242" width="16" height="12" rx="3" fill="#9aa3d8"/></g></g>';
    var tube = "M402 248 C 420 252 428 262 428 276";
    var drain = '<g opacity="0">' + during(4.6, 11.6, D) + '<path d="' + tube + '" stroke="#fff3c4" stroke-width="3" fill="none" opacity=".8"/>' + flow(tube, 3, 1.1, "#ffe39a", 2.6) + "</g>" +
      '<rect x="402" y="276" width="52" height="38" rx="8" fill="#fff" fill-opacity=".1" stroke="#d9dcf5"/><rect x="404" y="312" width="48" height="0" rx="3" fill="#f0d27a" opacity=".85">' + tl("height", [[5, 0], [10.8, 32], [11.7, 32], [11.8, 0]], D) + tl("y", [[5, 312], [10.8, 280], [11.7, 280], [11.8, 312]], D) + "</rect>";
    return belly + probe(318, 226, -60, 0, 2.8, D) + needle + drain +
      callout(160, 230, 46, 210, "腹水", { anchor: "middle", size: 11.5, fill: "#bfe6ff" }) + callout(162, 162, 46, 150, "腸子", { anchor: "middle", size: 11.5, fill: "#f6ccc0" }) + callout(150, 64, 46, 40, "肝臟", { anchor: "middle", size: 11.5, fill: "#f0b0a0" }) +
      phase(230, 318, "1. 平躺，超音波找安全的位置（常在下腹部）", 0, .25, D) + phase(230, 318, "2. 局部麻醉，細針或細管放進腹腔", .25, .4, D) +
      phase(230, 318, "3. 腹水流出，肚子消下去，比較吃得下", .4, .98, D, { fill: "#7fdcaa" });
  };

  /* ---------- 膽道：PTCD 從體外引流、ERBD 從腸子裡放支架 ---------- */
  function biliary2(k, mode) {
    var D = 12;
    var liverP = "M24 92 C 30 52 92 28 170 30 C 250 32 330 36 390 58 C 420 70 424 92 398 104 C 360 120 300 128 250 140 C 222 148 204 158 180 172 C 140 188 94 186 62 170 C 32 156 18 128 24 92 Z";
    var liver = '<g filter="url(#' + k + '-sh)"><path d="' + liverP + '" fill="url(#' + k + '-lv)"/></g>' +
      '<path d="M60 64 C 110 40 200 38 260 44" stroke="#f4a88c" stroke-width="6" fill="none" opacity=".35" stroke-linecap="round"/>' +
      '<path d="M262 40 C 252 80 244 110 236 140" stroke="#6e2a20" stroke-width="1.5" fill="none" opacity=".6"/>';
    var br = ["M66 108 C 108 120 150 140 194 156", "M96 66 C 130 98 162 128 196 154", "M150 52 C 170 90 184 122 198 152",
      "M372 74 C 304 98 252 128 206 156", "M306 56 C 274 98 242 128 204 154", "M248 46 C 236 90 222 124 202 152"];
    var ducts = '<g>' + br.map(function (d) { return '<path d="' + d + '" stroke="#5a7a18" stroke-width="10" fill="none" stroke-linecap="round"/><path d="' + d + '" stroke="url(#' + k + '-bile)" stroke-width="6.5" fill="none" stroke-linecap="round"/>'; }).join("") +
      '<path d="M200 156 C 201 178 202 196 201 212" stroke="#5a7a18" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M200 156 C 201 178 202 196 201 212" stroke="url(#' + k + '-bile)" stroke-width="8" fill="none" stroke-linecap="round"/>' +
      '<path d="M200 240 C 198 248 194 254 188 258" stroke="#8aac2a" stroke-width="6" fill="none" stroke-linecap="round"/>' +
      // 顯影劑：膽管亮起來
      '<g opacity="0">' + (mode === "ptcd" ? during(4.4, 6, D) : during(4.6, 6.2, D)) + br.map(function (d) { return '<path d="' + d + '" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" filter="url(#' + k + '-gl)"/>'; }).join("") + "</g>" +
      "</g>";
    var gb = '<path d="M158 168 C 136 166 124 186 132 206 C 140 226 168 228 178 210 C 186 194 188 182 196 176" fill="url(#' + k + '-bile)" stroke="#5a7a18" stroke-width="1.5"/>';
    var stomach = '<path d="M300 158 C 352 140 440 146 456 186 C 466 216 432 240 392 228 C 358 218 330 204 300 198 Z" fill="#e8a0a8" opacity=".18"/>';
    var duo = "M302 198 C 252 194 198 198 178 222 C 162 246 166 282 196 300 C 236 318 316 308 362 288";
    var duod = '<path d="' + duo + '" stroke="#b8707a" stroke-width="30" fill="none" stroke-linecap="round"/><path d="' + duo + '" stroke="url(#' + k + '-bw)" stroke-width="24" fill="none" stroke-linecap="round"/>' +
      '<path d="' + duo + '" stroke="#c8808a" stroke-width="24" stroke-dasharray="2 9" fill="none" opacity=".5"/>' +
      '<circle cx="186" cy="258" r="4" fill="#9a4a5a"/>';
    var panc = '<path d="M210 236 C 228 222 262 226 290 230 C 330 234 372 224 410 214 C 432 208 446 222 434 236 C 412 256 362 262 320 266 C 282 270 250 282 226 276 C 202 270 194 252 210 236 Z" fill="url(#' + k + '-pc)" stroke="#c09060" stroke-width="1.2"/>' +
      [[250, 244], [290, 248], [330, 246], [370, 238], [404, 228], [240, 264], [280, 262]].map(function (p) { return '<path d="M' + (p[0] - 8) + " " + p[1] + " q 8 -8 16 0" + '" stroke="#c09060" stroke-width="1.2" fill="none" opacity=".7"/>'; }).join("");
    var tumor = '<path d="M184 214 C 186 200 210 198 220 208 C 230 218 226 238 214 244 C 200 250 182 240 184 226 Z" fill="url(#' + k + '-tm)" stroke="#d8b8ff" stroke-width="1"/>' +
      '<circle cx="198" cy="216" r="2.5" fill="#5a2a8a" opacity=".6"/><circle cx="212" cy="230" r="2" fill="#5a2a8a" opacity=".6"/>';
    var jaund = '<g opacity="0">' + during(.2, 3.2, D) + tag(330, 22, "膽汁出不去，膽管脹大 → 黃疸", { size: 11.5, fill: "#e8e07a", stroke: "#e8e07a" }) + "</g>";
    var labels = callout(140, 200, 70, 214, "膽囊", { size: 10.5, fill: "#c8e06a" }) + callout(220, 240, 254, 300 - 2, "腫瘤", { size: 10.5, fill: "#d9b8ff" }) +
      tag(400, 256, "胰臟", { size: 10.5, fill: "#f8dcb0" }) + tag(110, 296, "十二指腸", { size: 10.5, fill: "#f6b8c0" }) + tag(330, 82, "肝臟", { size: 11, fill: "#f8c0a8" });
    var anat = stomach + liver + gb + ducts + duod + panc + tumor;
    if (mode === "ptcd") {
      var ribs = "";
      for (var i = 0; i < 4; i++) ribs += '<path d="M-40 ' + (58 + i * 36) + " C 20 " + (40 + i * 36) + " 90 " + (46 + i * 36) + " 140 " + (70 + i * 36) + '" stroke="#f6ecd4" stroke-width="8" fill="none" opacity=".35" stroke-linecap="round"/>';
      var wall = '<path d="M-36 0 C -46 110 -46 220 -34 330 L -14 330 C -26 220 -26 110 -16 0 Z" fill="url(#' + k + '-sk)"/><path d="M-16 0 C -26 110 -26 220 -14 330" stroke="#c86a6a" stroke-width="4" fill="none" opacity=".7"/>';
      var cath = "M-50 118 L -18 118 C 30 118 80 122 120 134 C 150 144 176 150 192 156 C 204 160 210 150 202 144 C 196 140 188 146 192 152";
      var rev = "M192 152 C 176 150 150 144 120 134 C 80 122 30 118 -18 118 L -50 118 C -66 140 -76 190 -78 236";
      var needle = '<g>' + tl(null, [[0, "-130 0"], [3.2, "-130 0"], [4.4, "0 0"], [5.6, "0 0"], [6, "-130 0"]], D, "translate") + '<g opacity="0">' + during(3.1, 5.8, D) +
        '<path d="M-40 117 L 130 132" stroke="#dfe5fa" stroke-width="3" stroke-linecap="round"/><rect x="-56" y="110" width="16" height="13" rx="3" fill="#9aa3d8"/></g></g>';
      var tube = '<path d="' + cath + '" stroke="#e6e9ff" stroke-width="3.5" fill="none" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100">' + tl("stroke-dashoffset", [[5.4, 100], [7.4, 0], [11.7, 0], [11.8, 100]], D) + "</path>" +
        '<g opacity="0">' + during(7.2, 11.7, D) + '<path d="M-50 118 C -66 140 -76 190 -78 236" stroke="#e6e9ff" stroke-width="3" fill="none"/>' +
        '<rect x="-100" y="236" width="44" height="64" rx="9" fill="#c8e06a" fill-opacity=".12" stroke="#c8e06a"/>' + "</g>" +
        '<rect x="-98" y="298" width="40" height="0" rx="4" fill="url(#' + k + '-bile)">' + tl("height", [[7.6, 0], [11.4, 44], [11.7, 44], [11.8, 0]], D) + tl("y", [[7.6, 298], [11.4, 254], [11.7, 254], [11.8, 298]], D) + "</rect>" +
        stream(rev, 6, 2.2, "#d8ec7a", 2.8, 7.6, 11.6, D);
      return svg("-110 0 590 330", "經皮穿肝膽道引流（PTCD）示意：腫瘤堵住膽管，在超音波與 X 光導引下，從右側肋骨間穿過肝臟放入引流管，膽汁流到體外的引流袋",
        "<defs>" + defs2(k) + "</defs>" + anat + ribs + wall + needle + tube + jaund + labels +
        tag(-78, 316, "引流袋", { size: 10.5, fill: "#c8e06a" }) +
        '<g opacity="0">' + during(3.2, 7.4, D) + tag(330, 22, "超音波與 X 光導引，從右側肋骨間進針", { size: 11.5, fill: "#7ec8f5", stroke: "#7ec8f5" }) + "</g>" +
        '<g opacity="0">' + during(7.6, 11.7, D) + tag(330, 22, "膽汁流到體外的引流袋，黃疸慢慢退", { size: 11.5, fill: "#7fdcaa", stroke: "#7fdcaa" }) + "</g>", "care-fig");
    }
    var scope = "M480 112 C 446 132 412 160 384 184 C 356 206 316 200 278 200 C 238 200 204 214 192 248";
    var scopeG = '<path d="' + scope + '" stroke="#1e2242" stroke-width="15" fill="none" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100">' + tl("stroke-dashoffset", [[2.8, 100], [4.8, 0], [10.4, 0], [11.6, 100]], D) + "</path>" +
      '<path d="' + scope + '" stroke="#7a84c0" stroke-width="3" fill="none" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100">' + tl("stroke-dashoffset", [[2.8, 100], [4.8, 0], [10.4, 0], [11.6, 100]], D) + "</path>" +
      '<g opacity="0">' + during(4.8, 10.4, D) + '<circle cx="192" cy="250" r="10" fill="url(#' + k + '-glow)"/></g>';
    var stentG = '<g opacity="0">' + during(5.8, 11.7, D) + '<g>' + tl(null, [[0, "0 40"], [5.8, "0 40"], [7.4, "0 0"]], D, "translate") +
      '<path d="M188 262 C 196 250 201 230 201 172" stroke="#2a7ac8" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M188 262 C 196 250 201 230 201 172" stroke="#8ad0ff" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<path d="M201 182 l 6 -6 M199 252 l -6 6" stroke="#2a7ac8" stroke-width="3"/></g></g>';
    var bileFlow = stream("M201 160 C 201 200 200 236 190 258 C 186 266 180 270 172 276", 5, 1.8, "#d8ec7a", 2.8, 7.6, 11.6, D);
    return svg("0 0 480 330", "內視鏡膽道支架（ERBD）示意：腫瘤堵住膽管，十二指腸鏡從嘴巴經過胃到十二指腸，打顯影劑看清楚狹窄，放入支架撐開，膽汁流進腸子",
      "<defs>" + defs2(k) + "</defs>" + anat + scopeG + stentG + bileFlow + jaund + labels +
      '<g opacity="0">' + during(3.2, 7.4, D) + tag(330, 22, "十二指腸鏡從嘴巴經過胃，打顯影劑", { size: 11.5, fill: "#7ec8f5", stroke: "#7ec8f5" }) + "</g>" +
      '<g opacity="0">' + during(7.6, 11.7, D) + tag(330, 22, "支架撐開狹窄，膽汁流進腸子", { size: 11.5, fill: "#7fdcaa", stroke: "#7fdcaa" }) + "</g>" +
      txt(452, 100, "內視鏡", { fill: "#9aa3d8", size: 10.5, anchor: "end" }), "care-fig");
  }

  /* ---------- 支架：剖開的管道、長在管壁上的腫瘤、一段一段撐開的金屬網 ---------- */
  function stent2(k, kind) {
    var D = 12;
    var C = {
      esophagus: { w: ["#f2b6be", "#b0606e"], l: ["#2a0e18", "#6a2a3a"], f: "#f6c4ca", name: "食道", what: "食物", dot: "#ffe39a", good: "吞得下", r: 9 },
      airway: { w: ["#f0b8be", "#b8707a"], l: ["#0c1630", "#26406a"], f: "#f6efe2", name: "氣管", what: "空氣", dot: "#d9f0ff", good: "呼吸順", r: 4 },
      colon: { w: ["#f0c49c", "#b07850"], l: ["#241008", "#5a3420"], f: "#f6d0b0", name: "大腸", what: "糞便、氣體", dot: "#c89a64", good: "排得出", r: 8 }
    }[kind];
    var g = '<linearGradient id="' + k + '-wt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C.w[0] + '"/><stop offset="1" stop-color="' + C.w[1] + '"/></linearGradient>' +
      '<linearGradient id="' + k + '-wb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C.w[1] + '"/><stop offset="1" stop-color="' + C.w[0] + '"/></linearGradient>' +
      '<linearGradient id="' + k + '-lm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C.l[0] + '"/><stop offset=".5" stop-color="' + C.l[1] + '"/><stop offset="1" stop-color="' + C.l[0] + '"/></linearGradient>' +
      '<linearGradient id="' + k + '-ms" gradientUnits="userSpaceOnUse" x1="0" y1="100" x2="0" y2="200"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#e6ecff"/><stop offset=".8" stop-color="#8a94c0"/><stop offset="1" stop-color="#c8d0f0"/></linearGradient>' +
      '<linearGradient id="' + k + '-sf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".5" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient>';
    // 管腔後壁與皺褶
    var back = '<rect x="-10" y="96" width="480" height="108" fill="url(#' + k + '-lm)"/>';
    if (kind === "esophagus") back += [116, 134, 166, 184].map(function (y) { return '<path d="M-10 ' + y + " C 80 " + (y - 4) + " 160 " + (y + 4) + " 240 " + y + " S 400 " + (y - 4) + " 470 " + y + '" stroke="' + C.f + '" stroke-width="2" fill="none" opacity=".22"/>'; }).join("");
    if (kind === "colon") for (var h = 0; h < 8; h++) back += '<path d="M' + (20 + h * 62) + " 96 C " + (36 + h * 62) + " 130 " + (36 + h * 62) + " 170 " + (20 + h * 62) + ' 204" stroke="' + C.f + '" stroke-width="4" fill="none" opacity=".3"/>';
    if (kind === "airway") for (var a = 0; a < 14; a++) back += '<rect x="' + (4 + a * 34) + '" y="96" width="14" height="108" rx="6" fill="' + C.f + '" opacity=".14"/>';
    var walls = '<path d="M-10 62 C 120 58 340 58 470 62 L 470 96 L -10 96 Z" fill="url(#' + k + '-wt)"/><path d="M-10 238 C 120 242 340 242 470 238 L 470 204 L -10 204 Z" fill="url(#' + k + '-wb)"/>' +
      '<path d="M-10 64 C 120 60 340 60 470 64" stroke="#fff" stroke-opacity=".35" stroke-width="2" fill="none"/>' +
      '<path d="M-10 96 H 470 M-10 204 H 470" stroke="' + C.w[1] + '" stroke-width="2"/>';
    if (kind === "airway") for (var b = 0; b < 14; b++) walls += '<rect x="' + (4 + b * 34) + '" y="64" width="14" height="30" rx="5" fill="' + C.f + '" opacity=".85"/><rect x="' + (4 + b * 34) + '" y="206" width="14" height="30" rx="5" fill="' + C.f + '" opacity=".85"/>';
    if (kind === "colon") for (var c = 0; c < 8; c++) walls += '<path d="M' + (20 + c * 62) + " 60 v 36 M" + (20 + c * 62) + ' 204 v 36" stroke="' + C.w[1] + '" stroke-width="3" opacity=".6"/>';
    // 腫瘤：上下兩團凹凸不平的腫塊，支架撐開時被壓回管壁
    function lump(yb, s) {
      var Y = function (dy) { return yb + dy * s; };
      var d = "M156 " + yb + " C 162 " + Y(16) + " 172 " + Y(22) + " 182 " + Y(30) + " C 190 " + Y(44) + " 204 " + Y(50) + " 216 " + Y(44) + " C 226 " + Y(52) + " 242 " + Y(52) + " 252 " + Y(44) +
        " C 264 " + Y(48) + " 278 " + Y(38) + " 284 " + Y(26) + " C 292 " + Y(18) + " 298 " + Y(10) + " 304 " + yb + " Z";
      return '<g transform="translate(0 ' + yb + ')"><g>' + tl(null, [[0, "1 1"], [5, "1 1"], [8, "1 .36"], [11.7, "1 .36"], [12, "1 1"]], D, "scale") + '<g transform="translate(0 ' + (-yb) + ')">' +
        '<path d="' + d + '" fill="url(#' + k + '-tm)" stroke="#e0c8ff" stroke-width="1"/>' +
        [[196, 30], [230, 36], [262, 30], [212, 18], [248, 20]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + Y(p[1]) + '" r="3" fill="#4a1a7a" opacity=".45"/>'; }).join("") +
        "</g></g></g>";
    }
    // 撐開後的支架（兩端喇叭口）與金屬網
    var outline = "M138 100 C 146 100 150 112 162 112 L 298 112 C 310 112 314 100 322 100 L 322 200 C 314 200 310 188 298 188 L 162 188 C 150 188 146 200 138 200 Z";
    var lat = "";
    for (var i = -12; i < 26; i++) { var x0 = 120 + i * 11; lat += "M" + x0 + " 96 L " + (x0 + 108) + " 204 M" + (x0 + 108) + " 96 L " + x0 + " 204 "; }
    var expanded = '<clipPath id="' + k + '-so"><path d="' + outline + '"/></clipPath>' +
      '<clipPath id="' + k + '-rv"><rect x="322" y="90" width="0" height="120">' + tl("x", [[0, 322], [5, 322], [8, 136], [11.7, 136], [12, 322]], D) + tl("width", [[0, 0], [5, 0], [8, 190], [11.7, 190], [12, 0]], D) + "</rect></clipPath>" +
      '<g clip-path="url(#' + k + '-rv)"><path d="' + outline + '" fill="#fff" fill-opacity=".08"/>' +
      '<g clip-path="url(#' + k + '-so)"><path d="' + lat + '" stroke="url(#' + k + '-ms)" stroke-width="1.8" fill="none"/></g>' +
      '<path d="' + outline + '" fill="url(#' + k + '-sf)" stroke="url(#' + k + '-ms)" stroke-width="2"/>' +
      '<ellipse cx="138" cy="150" rx="6" ry="50" fill="none" stroke="#e6ecff" stroke-width="2"/><ellipse cx="322" cy="150" rx="6" ry="50" fill="none" stroke="#e6ecff" stroke-width="2"/></g>';
    // 輸送導管與收起來的支架
    var packed = "";
    for (var p = 0; p < 30; p++) { var px = 140 + p * 6; packed += "M" + px + " 143 L " + (px + 6) + " 157 M" + (px + 6) + " 143 L " + px + " 157 "; }
    var delivery = '<g>' + tl(null, [[0, "-360 0"], [2.4, "-360 0"], [4.8, "0 0"], [8.2, "0 0"], [9.4, "-420 0"], [12, "-420 0"]], D, "translate") +
      '<rect x="-200" y="143" width="340" height="14" rx="7" fill="#6a74b0"/><rect x="-200" y="145" width="340" height="3" fill="#b8c0e8" opacity=".7"/>' +
      '<clipPath id="' + k + '-pk"><rect x="136" y="130" width="190" height="40">' + tl("width", [[0, 190], [5, 190], [8, 0], [11.7, 0], [12, 190]], D) + "</rect></clipPath>" +
      '<g clip-path="url(#' + k + '-pk)"><rect x="136" y="141" width="188" height="18" rx="5" fill="#8a94c0"/><path d="' + packed + '" stroke="#f0f4ff" stroke-width="1.2"/></g>' +
      '<path d="M322 141 L 346 150 L 322 159 Z" fill="#c8d0f0"/></g>' +
      '<g opacity="0">' + during(2.2, 9.6, D) + '<path d="M-10 150 H 470" stroke="#e6e9ff" stroke-width="1" stroke-dasharray="3 3" opacity=".7"/></g>';
    // 食物／空氣／糞便：先卡住，撐開後順利通過
    var stuck = "", pass = "";
    for (var q = 0; q < 4; q++) stuck += '<circle r="' + C.r + '" fill="' + C.dot + '" opacity=".9"><animateMotion path="M-20 150 H 128" dur="2.4s" begin="' + (-q * .6) + 's" repeatCount="indefinite"/></circle>';
    for (var u = 0; u < 6; u++) pass += '<circle r="' + C.r + '" fill="' + C.dot + '" opacity=".9"><animateMotion path="M-20 150 H 480" dur="3s" begin="' + (-u * .5) + 's" repeatCount="indefinite"/></circle>';
    var flowG = '<g opacity="0">' + during(0, 2.4, D) + stuck + "</g>" + '<g opacity="0">' + during(8.6, 11.8, D) + pass + "</g>";
    return "<defs>" + g + "</defs>" + back + flowG + lump(96, 1) + lump(204, -1) + walls + expanded + delivery +
      tag(54, 276, C.name, { size: 12, fill: C.w[0], stroke: C.w[0] }) +
      '<g opacity="0">' + during(0, 2.4, D) + tag(260, 276, "腫瘤讓" + C.name + "變窄，" + C.what + "過不去", { size: 11.5, fill: "#d9b8ff", stroke: "#d9b8ff" }) + "</g>" +
      '<g opacity="0">' + during(5, 8.4, D) + tag(260, 276, "外鞘退開，支架從前端一段段撐開", { size: 11.5, fill: "#e6ecff" }) + "</g>" +
      '<g opacity="0">' + during(8.6, 11.8, D) + tag(260, 276, "支架撐開，" + C.good, { size: 12, fill: "#7fdcaa", stroke: "#7fdcaa" }) + "</g>" +
      phase(230, 34, "1. 腫瘤讓管道變窄", 0, .2, D) + phase(230, 34, "2. 內視鏡沿導線把收起來的支架送到狹窄處", .2, .42, D) +
      phase(230, 34, "3. 支架撐開，把腫瘤推回管壁", .42, .7, D) + phase(230, 34, "4. " + C.what + "可以通過了", .7, .98, D, { fill: "#7fdcaa" });
  }

  /* ---------- 人工血管（Port-A）：鎖骨下的注射座，放大鏡看針怎麼插進矽膠膜 ---------- */
  function port2(k) {
    var D = 12;
    var torso = '<path d="M0 330 L 0 122 C 20 92 70 72 130 64 C 172 58 190 40 196 0 L 264 0 C 270 40 288 58 330 64 C 390 72 440 92 460 122 L 460 330 Z" fill="url(#' + k + '-sk)"/>' +
      '<path d="M200 0 C 204 30 214 56 226 78 M260 0 C 256 30 246 56 234 78" stroke="#c8957a" stroke-width="2" fill="none" opacity=".5"/>';
    var clav = '<path d="M226 84 C 200 90 172 74 140 74 C 110 74 80 84 50 80" stroke="#c8b07a" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M226 84 C 200 90 172 74 140 74 C 110 74 80 84 50 80" stroke="url(#' + k + '-bn)" stroke-width="8" fill="none" stroke-linecap="round"/>' +
      '<path d="M234 84 C 260 90 288 74 320 74 C 350 74 380 84 410 80" stroke="#c8b07a" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M234 84 C 260 90 288 74 320 74 C 350 74 380 84 410 80" stroke="url(#' + k + '-bn)" stroke-width="8" fill="none" stroke-linecap="round"/>';
    var heart = '<g opacity=".8"><g transform="translate(252 214) scale(.62)"><g><animateTransform attributeName="transform" type="scale" values="1;1.035;1;1.02;1" keyTimes="0;.15;.3;.45;1" dur="1s" repeatCount="indefinite"/>' +
      '<path d="M-24 -58 C -50 -58 -66 -30 -56 -4 C -46 24 -10 44 12 64 C 40 40 70 14 72 -18 C 74 -46 48 -60 26 -50 C 16 -60 -6 -62 -24 -58 Z" fill="url(#' + k + '-ht)"/>' +
      '<path d="M-30 -40 C -40 -20 -36 0 -24 12" stroke="#ffc0c0" stroke-width="4" fill="none" opacity=".5" stroke-linecap="round"/></g></g></g>';
    var vein = function (d, w) { return '<path d="' + d + '" stroke="#3a5aa8" stroke-width="' + (w + 3) + '" fill="none" stroke-linecap="round" opacity=".55"/><path d="' + d + '" stroke="#6a8ae0" stroke-width="' + w + '" fill="none" stroke-linecap="round" opacity=".75"/>'; };
    var veins = vein("M208 0 C 208 40 210 70 214 98", 8) + vein("M56 100 C 120 102 172 104 214 104", 8) + vein("M404 100 C 344 104 284 108 238 112", 8) + vein("M216 102 C 222 112 226 124 226 176", 11);
    var cathP = "M156 134 C 176 122 196 104 214 104 C 222 106 226 118 226 172";
    var cath = '<path d="' + cathP + '" stroke="#fff" stroke-width="3" fill="none" opacity=".95"/><circle cx="226" cy="172" r="3.5" fill="#fff"/>';
    var port = '<g filter="url(#' + k + '-sh)"><ellipse cx="140" cy="142" rx="26" ry="20" fill="#e6bb9c"/><ellipse cx="140" cy="140" rx="21" ry="16" fill="url(#' + k + '-mt)"/><ellipse cx="140" cy="137" rx="12" ry="8" fill="#eef0fa" stroke="#9aa3d8"/></g>' +
      '<ellipse cx="140" cy="140" rx="30" ry="24" fill="none" stroke="#f0cf86" stroke-width="1.5" opacity="0">' + tl("opacity", [[0, 0], [.4, .9], [1.6, .2], [2.6, .9], [3, 0]], D) + "</ellipse>";
    var huber = '<g>' + tl(null, [[0, "0 -40"], [3, "0 -40"], [4.4, "0 0"], [11.4, "0 0"], [11.8, "0 -40"]], D, "translate") + '<g opacity="0">' + during(2.9, 11.6, D) +
      '<path d="M140 138 V 112 H 120" stroke="#dfe5fa" stroke-width="3" fill="none"/><path d="M128 108 h 16 v 8 h -16 z" fill="#7fdcaa"/><path d="M120 112 C 90 112 70 100 50 80" stroke="#e6f4ff" stroke-width="3" fill="none"/></g></g>';
    var drug = stream(cathP, 5, 1.8, "#7fdcaa", 3, 6, 11.6, D);
    // 放大鏡：皮膚、脂肪、注射座剖面
    var inner = '<rect x="-80" y="-80" width="160" height="16" fill="#f2c8b0"/><rect x="-80" y="-64" width="160" height="16" fill="#e8aa98"/><rect x="-80" y="-48" width="160" height="74" fill="#f8e2a8"/>' +
      [-54, -18, 18, 54].map(function (x) { return '<circle cx="' + x + '" cy="-10" r="12" fill="none" stroke="#e8c880" stroke-width="1.5"/>'; }).join("") +
      '<rect x="-80" y="26" width="160" height="60" fill="#c86a6a"/>' + [34, 46, 58, 70].map(function (y) { return '<path d="M-80 ' + y + ' H 80" stroke="#e89090" stroke-width="1" opacity=".6"/>'; }).join("") +
      '<path d="M-38 22 L -30 -22 L 30 -22 L 38 22 Z" fill="url(#' + k + '-mt)" stroke="#5a64a0"/><rect x="-20" y="-12" width="40" height="18" rx="3" fill="#2a2f60"/>' +
      '<rect x="-20" y="-12" width="40" height="18" rx="3" fill="#7fdcaa" opacity="0">' + tl("opacity", [[0, 0], [4.6, 0], [5.8, .85], [11.4, .85], [11.8, 0]], D) + "</rect>" +
      '<rect x="-26" y="-34" width="52" height="12" rx="3" fill="#d8dcea" stroke="#9aa3d8"/>' +
      '<path d="M38 -2 H 90" stroke="#fff" stroke-width="5"/><path d="M38 -2 H 90" stroke="#9aa3d8" stroke-width="2"/>' +
      stream("M38 -2 H 90", 3, 1.2, "#7fdcaa", 2.5, 6, 11.6, D) +
      '<g>' + tl(null, [[0, "0 -70"], [3, "0 -70"], [4.4, "0 0"], [11.4, "0 0"], [11.8, "0 -70"]], D, "translate") + '<path d="M0 -110 V -4" stroke="#dfe5fa" stroke-width="4"/><path d="M0 -4 L 4 0" stroke="#c8d0e8" stroke-width="3"/>' +
      '<path d="M-16 -84 h 32 v 10 h -32 z" fill="#7fdcaa"/></g>' +
      txt(-40, -68, "皮膚", { fill: "#7a3a3a", size: 9.5, weight: 700, anchor: "start" }) + txt(-6, -38, "矽膠膜", { fill: "#2a2f60", size: 9, weight: 700, anchor: "end" });
    var lensG = lens(k + "-lc", 368, 216, 76, inner, "剖面：針頭插進注射座") + dash(164, 146, 296, 200);
    return svg("0 0 460 330", "人工血管（Port-A）示意：注射座埋在鎖骨下方的皮膚下，導管沿著大靜脈到靠近心臟的位置；打藥時特殊針頭穿過皮膚插進注射座上方的矽膠膜，藥物從導管流進大靜脈",
      "<defs>" + defs2(k) + "</defs>" + torso + heart + veins + clav + cath + port + huber + drug + lensG +
      callout(118, 150, 70, 196, "注射座（埋在皮膚下）", { anchor: "middle", size: 10.5, fill: "#f0cf86" }) +
      callout(226, 172, 150, 262, "導管尖端：靠近心臟的大靜脈", { anchor: "middle", size: 10.5, fill: "#bfe6ff" }) +
      pill(118, 316, "1. 小手術把注射座埋在鎖骨下方", 0, .25, D) + pill(140, 316, "2. 特殊針頭穿過皮膚插進注射座", .25, .5, D, "#7ec8f5") +
      pill(140, 316, "3. 藥物直接流進大靜脈，不傷手臂血管", .5, .98, D, "#7fdcaa"), "care-fig");
  }

  /* ---------- PICC：超音波找上臂靜脈，導管一路送到靠近心臟 ---------- */
  function picc2(k) {
    var D = 12;
    var torso = '<path d="M460 330 L 302 330 C 292 262 288 206 284 152 C 282 112 302 82 340 72 C 380 64 420 62 460 62 Z" fill="url(#' + k + '-sk)"/>';
    var arm = '<path d="M306 86 C 252 80 182 96 122 110 C 82 118 40 120 -10 120 L -10 190 C 40 190 82 188 122 184 C 182 178 242 172 292 170 Z" fill="url(#' + k + '-sk)"/>' +
      '<path d="M296 100 C 250 98 190 108 140 120" stroke="#fff" stroke-opacity=".3" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<path d="M122 110 C 126 130 126 164 122 184" stroke="#c8957a" stroke-width="1.5" fill="none" opacity=".5"/>';
    var heart = '<g opacity=".8" transform="translate(150 86) scale(.62)"><path d="M384 214 C 362 214 350 238 358 260 C 366 284 396 300 416 318 C 440 298 462 276 462 250 C 462 226 440 216 422 224 C 414 214 398 210 384 214 Z" fill="url(#' + k + '-ht)"/></g>';
    var veinP = "M-10 174 C 40 174 100 172 140 168 C 190 162 240 150 282 136 C 312 126 332 118 362 116 C 374 118 380 132 382 210";
    var veins = '<path d="' + veinP + '" stroke="#3a5aa8" stroke-width="11" fill="none" opacity=".5" stroke-linecap="round"/><path d="' + veinP + '" stroke="#6a8ae0" stroke-width="8" fill="none" opacity=".75" stroke-linecap="round"/>';
    var cathP = "M188 162 C 230 156 260 146 282 136 C 312 126 332 118 362 116 C 374 118 380 132 382 204";
    var cath = '<path d="' + cathP + '" stroke="#fff" stroke-width="3" fill="none" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100">' + tl("stroke-dashoffset", [[3.2, 100], [6.8, 0], [11.7, 0], [11.8, 100]], D) + "</path>" +
      '<circle r="5" fill="#fff" filter="url(#' + k + '-gl)" opacity="0">' + tl("opacity", [[3.2, 0], [3.4, 1], [6.8, 1], [7.2, 0]], D) +
      '<animateMotion path="' + cathP + '" dur="' + D + 's" repeatCount="indefinite" calcMode="linear" keyPoints="0;0;1;1" keyTimes="0;' + (3.2 / D).toFixed(3) + ";" + (6.8 / D).toFixed(3) + ';1"/></circle>';
    // 超音波小螢幕
    var screen = '<g opacity="0">' + during(0, 3.4, D) + '<rect x="12" y="12" width="140" height="92" rx="8" fill="#05081e" stroke="#7ec8f5"/>' +
      '<path d="M82 22 L 36 96 A 70 70 0 0 0 128 96 Z" fill="#3a4060"/><path d="M82 22 L 36 96 A 70 70 0 0 0 128 96 Z" fill="url(#' + k + '-alv)" opacity=".6"/>' +
      '<ellipse cx="82" cy="70" rx="13" ry="10" fill="#05081e"/><path d="M60 40 L 80 66" stroke="#fff" stroke-width="2" opacity="0">' + tl("opacity", [[1.6, 0], [2.2, 1], [3.4, 1], [3.6, 0]], D) + "</path>" +
      txt(82, 120, "超音波畫面：黑色圓圈是靜脈", { fill: "#7ec8f5", size: 10, weight: 700 }) + "</g>";
    var dress = '<g opacity="0">' + during(7, 11.7, D) + '<path d="M188 162 C 172 156 160 150 146 150" stroke="#fff" stroke-width="3" fill="none"/>' +
      '<rect x="128" y="142" width="22" height="9" rx="3" fill="#b090e0"/><rect x="122" y="152" width="22" height="9" rx="3" fill="#f0f0f0"/>' +
      '<rect x="164" y="142" width="48" height="36" rx="8" fill="#fff" fill-opacity=".3" stroke="#fff" stroke-width="1.5"/><path d="M170 148 L 190 148" stroke="#fff" stroke-opacity=".7" stroke-width="2"/></g>';
    return svg("0 0 460 330", "PICC 示意：超音波找到上臂的靜脈，導管從上臂沿著靜脈送到靠近心臟的大靜脈；外面留一小段導管與接頭，用透明敷料固定",
      "<defs>" + defs2(k) + "</defs>" + torso + heart + arm + veins + probe(196, 130, 0, 0, 3.4, D) + cath + dress + screen +
      callout(70, 174, 70, 226, "上臂的靜脈（貴要靜脈）", { anchor: "middle", size: 10.5, fill: "#bfe6ff" }) +
      callout(382, 204, 300, 236, "導管尖端：靠近心臟", { anchor: "middle", size: 10.5, fill: "#bfe6ff" }) +
      '<g opacity="0">' + during(7, 11.7, D) + callout(188, 178, 188, 262, "外露一小段，透明敷料每週換", { anchor: "middle", size: 10.5, fill: "#f0cf86" }) + "</g>" +
      pill(160, 312, "1. 超音波找到上臂的靜脈，局部麻醉", 0, .27, D) + pill(160, 312, "2. 細導管沿著靜脈送到靠近心臟", .27, .58, D, "#7ec8f5") +
      pill(160, 312, "3. 照 X 光確認位置，外面貼透明敷料", .58, .98, D, "#7fdcaa"), "care-fig");
  }

  F.careTx = function (kind) {
    var k = "cT" + kind;
    if (kind === "ptcd" || kind === "erbd") return biliary2(k, kind);
    if (kind === "port") return port2(k);
    if (kind === "picc") return picc2(k);
    if (/^stent-/.test(kind)) return svg("0 0 460 290", "支架示意：腫瘤讓管道變窄，內視鏡沿導線把收起來的支架送到狹窄處，外鞘退開後支架一段段撐開，把腫瘤推回管壁，管道恢復暢通", "<defs>" + defs2(k) + "</defs>" + stent2(k, kind.slice(6)), "care-fig");
    var vb = kind === "lp" || kind === "it" ? "0 0 460 330" : kind === "marrow" ? "0 0 460 330" : kind === "pleural" ? "0 0 460 322" : kind === "ascites" ? "0 0 460 324" : "0 0 460 300";
    var label = { transfusion: "輸血示意：核對身分與血袋後，血液從血袋經過點滴慢慢流入手臂靜脈", apheresis: "周邊血幹細胞採集示意：血液進入分離機，只收集幹細胞，其餘血液輸回身體", lp: "腰椎穿刺示意：側面看下背部，脊髓在第一、二腰椎就結束，細針從第三、四或四、五腰椎之間進入，抽取脊髓液", it: "鞘內化療示意：和腰椎穿刺一樣進針，把化療藥直接打進脊髓液", marrow: "骨髓穿刺與切片示意：從後面看骨盆，局部麻醉後，骨髓穿刺針從後腰的髂骨後上棘進入；放大鏡顯示針穿過骨皮質到海綿骨裡的紅骨髓，先抽骨髓液，再取一小段骨髓組織", pleural: "抽胸水示意：病人坐著前趴，從背後看肺與肋骨；超音波找到積水，針沿下一根肋骨的上緣進入，避開肋骨下緣的血管神經；積水流出後，被壓住的肺重新撐開", ascites: "抽腹水示意：從正面看鼓起的肚子，腹壁像一扇窗，看見浮在腹水裡的腸子；超音波找到位置後放入細管，腹水流出，肚子消下去" }[kind] || "";
    return TX[kind] ? svg(vb, label, "<defs>" + defs2(k) + "</defs>" + TX[kind](k), "care-fig") : "";
  };
})(window.Figures);
