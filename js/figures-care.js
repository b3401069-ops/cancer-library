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

  // 骨髓穿刺與切片：從後面看骨盆
  TX.marrow = function (k) {
    var D = 12;
    var pelvis = '<path d="M60 150 C 50 90 90 50 150 60 C 180 66 200 90 206 120 L 214 200 C 190 214 160 216 140 206 C 100 196 70 186 60 150 Z" fill="#e9dcc2" stroke="#b8a37a" stroke-width="1.5"/>' +
      '<path d="M400 150 C 410 90 370 50 310 60 C 280 66 260 90 254 120 L 246 200 C 270 214 300 216 320 206 C 360 196 390 186 400 150 Z" fill="#e9dcc2" stroke="#b8a37a" stroke-width="1.5"/>' +
      '<path d="M206 120 C 220 112 240 112 254 120 L 246 220 C 236 246 224 246 214 220 Z" fill="#dccca8" stroke="#b8a37a"/>' + txt(230, 170, "薦椎", { fill: "#6b5a3a", size: 11 }) +
      '<path d="M100 120 C 120 100 150 96 176 110" stroke="#c0283f" stroke-opacity=".35" stroke-width="18" fill="none" stroke-linecap="round"/>';
    var needle = '<g><animateTransform attributeName="transform" type="translate" values="0 -90;0 -90;0 0;0 0;0 -90" keyTimes="0;.15;.28;.9;1" dur="' + D + 's" repeatCount="indefinite"/>' +
      '<path d="M176 112 L 176 20" stroke="#e6e9ff" stroke-width="4" stroke-linecap="round"/><rect x="164" y="6" width="24" height="14" rx="4" fill="#9aa3d8"/></g>';
    // 放大鏡：骨頭裡的骨髓
    var lens = '<g transform="translate(384 226)"><circle r="52" fill="#141a46" stroke="#f0cf86" stroke-width="2"/>' +
      '<clipPath id="' + k + '-lc"><circle r="50"/></clipPath><g clip-path="url(#' + k + '-lc)">' +
      '<rect x="-60" y="-60" width="120" height="16" fill="#e9dcc2"/><rect x="-60" y="-44" width="120" height="110" fill="#b4404e"/>' +
      [[-30, -20], [-6, -26], [20, -14], [-18, 6], [10, 10], [34, 18], [-36, 26], [0, 34]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="7" fill="#f6dccb" opacity=".55"/>'; }).join("") +
      '<rect x="-4" y="-60" width="8" height="0" fill="#e6e9ff">' + anim("height", "0;0;64;64;64;0", "0;.2;.3;.9;.95;1", D) + "</rect>" +
      '<rect x="-3" y="-30" width="6" height="0" fill="#ff8a8a">' + anim("height", "0;0;0;30;30;0", "0;.36;.4;.55;.95;1", D) + "</rect>" +
      "</g></g>" + txt(384, 296, "骨頭裡的紅骨髓", { fill: "#f0cf86", size: 11 });
    return pelvis + needle + lens + callout(150, 100, 70, 36, "後腰骨盆骨（髂骨）", { anchor: "middle", fill: "#f0cf86", size: 11 }) +
      '<g opacity="0">' + during(4.4, 6.6, D) + tag(330, 34, "抽骨髓液：會痠、拉扯感（幾秒）", { size: 11, fill: "#ffb199" }) + "</g>" +
      '<g opacity="0">' + during(6.6, 9.4, D) + tag(330, 34, "切片：取一小段骨髓組織", { size: 11.5, fill: "#7ec8f5" }) + "</g>" +
      '<g opacity="0">' + during(9.4, 11.8, D) + tag(330, 34, "拔針後壓住傷口止血", { size: 11.5, fill: "#7fdcaa" }) + "</g>" +
      phase(200, 322, "1. 趴著或側躺，消毒後打局部麻醉", 0, .3, D) + phase(200, 322, "2. 抽骨髓液，再取骨髓切片", .3, .78, D) +
      phase(200, 322, "3. 拔針後壓迫止血，約 15–30 分鐘", .78, .98, D, { fill: "#7fdcaa" });
  };

  // 抽胸水：坐著，從背後肋骨之間抽出積水，肺重新撐開
  TX.pleural = function (k) {
    var D = 10, ribs = "";
    for (var i = 0; i < 6; i++) ribs += '<path d="M120 ' + (70 + i * 28) + " C 160 " + (56 + i * 28) + " 300 " + (56 + i * 28) + " 340 " + (70 + i * 28) + '" stroke="#e9dcc2" stroke-width="5" fill="none" opacity=".45"/>';
    var drain = "M330 210 C 380 220 400 240 410 260";
    return '<path d="M110 50 C 140 30 320 30 350 50 L 360 250 C 300 270 160 270 100 250 Z" fill="#1b2160" stroke="#8a94e0"/>' + ribs +
      '<path d="M150 70 C 130 90 124 170 140 220 C 170 228 200 222 214 200 L 214 80 C 200 66 170 60 150 70 Z" fill="#8fb8e8" fill-opacity=".45" stroke="#8fb8e8"/>' + txt(176, 150, "肺", { fill: "#d9ecff", size: 12, weight: 700 }) +
      // 右側（畫面右邊）的肺被積水壓住，積水慢慢減少、肺撐開
      '<g style="transform-origin:280px 70px"><animateTransform attributeName="transform" type="scale" values="1 .62;1 .62;1 .62;1 1;1 1;1 .62" keyTimes="0;.3;.4;.85;.95;1" dur="' + D + 's" repeatCount="indefinite"/>' +
      '<path d="M310 70 C 330 90 336 170 320 220 C 290 228 260 222 246 200 L 246 80 C 260 66 290 60 310 70 Z" fill="#8fb8e8" fill-opacity=".45" stroke="#8fb8e8"/></g>' +
      '<path d="M244 150 C 270 140 320 140 338 148 L 330 228 C 300 240 260 236 244 222 Z" fill="url(#' + k + '-fluid)">' + anim("opacity", "1;1;1;.08;.08;1", "0;.3;.4;.85;.95;1", D) + "</path>" +
      '<path d="M352 196 L 318 202" stroke="#e6e9ff" stroke-width="3" stroke-linecap="round" opacity="0">' + anim("opacity", "0;0;1;1;0;0", "0;.18;.24;.88;.92;1", D) + "</path>" +
      '<g opacity="0">' + during(2.4, 8.8, D) + '<path d="' + drain + '" stroke="#bfe6ff" stroke-width="3" fill="none"/>' + flow(drain, 4, 1.4, "#bfe6ff", 2.6) + "</g>" +
      '<rect x="392" y="258" width="40" height="34" rx="6" fill="none" stroke="#d9dcf5"/><rect x="394" y="290" width="36" height="0" fill="url(#' + k + '-fluid)">' + anim("height", "0;0;0;28;28;0", "0;.3;.32;.85;.95;1", D) + anim("y", "290;290;290;262;262;290", "0;.3;.32;.85;.95;1", D) + "</rect>" +
      callout(300, 190, 410, 120, "胸水", { anchor: "middle", fill: "#bfe6ff", size: 11.5 }) +
      phase(230, 300, "1. 坐著前趴，超音波找到積水的位置", 0, .24, D) + phase(230, 300, "2. 從背後肋骨之間抽出積水，送檢查", .24, .56, D) +
      phase(230, 300, "3. 肺重新撐開；一次不會抽太多", .56, .98, D, { fill: "#7fdcaa" });
  };

  // 抽腹水
  TX.ascites = function (k) {
    var D = 10, loops = "", drain = "M300 214 C 330 238 350 252 370 264";
    [[180, 130], [230, 120], [280, 136], [200, 175], [255, 172], [230, 210]].forEach(function (p, i) {
      loops += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="26" ry="16" fill="#e7b48a" fill-opacity=".7" stroke="#c98a5e"><animateTransform attributeName="transform" type="translate" values="0 0;0 ' + (i % 2 ? 3 : -3) + ';0 0" dur="' + (3 + i * .3) + 's" repeatCount="indefinite"/></ellipse>';
    });
    return '<g style="transform-origin:230px 160px"><animateTransform attributeName="transform" type="scale" values="1.18 1;1.18 1;1.18 1;1 1;1 1;1.18 1" keyTimes="0;.3;.38;.85;.95;1" dur="' + D + 's" repeatCount="indefinite"/>' +
      '<path d="M130 70 C 160 50 300 50 330 70 C 352 120 352 210 320 250 C 280 272 180 272 140 250 C 108 210 108 120 130 70 Z" fill="#1b2160" stroke="#8a94e0"/>' +
      '<path d="M140 80 C 170 66 290 66 320 80 C 338 120 338 210 312 240 C 276 258 184 258 148 240 C 122 210 122 120 140 80 Z" fill="url(#' + k + '-fluid)">' + anim("opacity", "1;1;1;.15;.15;1", "0;.3;.38;.85;.95;1", D) + "</path></g>" +
      loops +
      '<g opacity="0">' + during(2.6, 8.8, D) + '<path d="' + drain + '" stroke="#ffe39a" stroke-width="3" fill="none"/>' + flow(drain, 4, 1.4, "#ffe39a", 2.6) + "</g>" +
      '<rect x="356" y="262" width="56" height="34" rx="8" fill="none" stroke="#d9dcf5"/><rect x="358" y="294" width="52" height="0" fill="#f0d27a" opacity=".8">' + anim("height", "0;0;0;28;28;0", "0;.3;.32;.85;.95;1", D) + anim("y", "294;294;294;266;266;294", "0;.3;.32;.85;.95;1", D) + "</rect>" +
      callout(150, 200, 70, 230, "腹水", { anchor: "middle", fill: "#bfe6ff", size: 11.5 }) + callout(205, 150, 80, 110, "腸子", { anchor: "middle", fill: "#f0c9a8", size: 11.5 }) +
      phase(230, 26, "1. 平躺，超音波找位置（常在下腹部）", 0, .26, D) + phase(230, 26, "2. 細針或細管把腹水引流出來", .26, .56, D) +
      phase(230, 26, "3. 肚子消下去，比較吃得下、呼吸也順", .56, .98, D, { fill: "#7fdcaa" });
  };

  // 膽道：PTCD 從體外引流、ERBD 從腸子裡放支架
  function biliary(k, mode) {
    var D = 11;
    var liver = '<path d="M50 70 C 80 30 230 28 300 50 C 330 60 336 90 316 110 C 280 140 220 150 170 162 C 120 172 70 160 52 130 C 42 112 42 88 50 70 Z" fill="#b0614f" stroke="#e0907a" stroke-width="1.5"/>';
    var ducts = '<g stroke="url(#' + k + '-bile)" stroke-linecap="round" fill="none">' +
      '<path d="M90 90 C 130 100 160 120 190 150 M140 70 C 160 100 175 120 190 150 M250 70 C 230 100 210 120 194 150 M290 90 C 250 110 220 130 196 150" stroke-width="8"/>' +
      '<path d="M194 150 V 196" stroke-width="10"/></g>' +
      '<path d="M194 230 V 262" stroke="#9fc24a" stroke-width="6" stroke-linecap="round"/>' +
      '<ellipse cx="244" cy="184" rx="18" ry="11" fill="#9fc24a" opacity=".85" transform="rotate(-25 244 184)"/>';
    var tumor = '<ellipse cx="194" cy="212" rx="17" ry="20" fill="#b07ae0" opacity=".85"/>' + txt(150, 216, "腫瘤", { fill: "#d9b8ff", size: 11, anchor: "end" });
    var duod = '<path d="M330 214 C 330 286 260 292 210 286 C 168 282 150 268 140 252" stroke="#e8a0a0" stroke-width="22" fill="none" stroke-linecap="round" opacity=".75"/>' + txt(380, 268, "十二指腸", { fill: "#f0b0b0", size: 11 });
    var jaundice = '<g opacity="0">' + during(.2, 3.6, D) + tag(330, 160, "膽汁積在肝裡→黃疸", { size: 11.5, fill: "#e8e07a" }) + "</g>";
    var tool, flowPath, steps;
    if (mode === "ptcd") {
      var cath = "M150 116 C 110 112 60 110 0 100";
      tool = '<g opacity="0">' + during(3.6, 10.8, D) + '<path d="M150 116 C 110 112 60 110 -10 100" stroke="#e6e9ff" stroke-width="3.5" fill="none"/>' +
        '<path d="M-10 100 C -30 140 -30 200 -10 240" stroke="#e6e9ff" stroke-width="3" fill="none"/>' + flow(cath + " C -30 140 -30 200 -10 240", 5, 2.4, "#c8e06a", 2.8) +
        '<rect x="-34" y="236" width="48" height="56" rx="8" fill="#9fc24a" fill-opacity=".35" stroke="#c8e06a"/>' + txt(-10, 306, "引流袋", { fill: "#c8e06a", size: 11 }) + "</g>" +
        '<path d="M20 20 V 300" stroke="' + SKIN2 + '" stroke-width="6" opacity=".6"/>' + txt(30, 30, "皮膚", { fill: SKIN, size: 10.5, anchor: "start" });
      steps = phase(200, 20, "1. 膽管被腫瘤堵住，膽汁流不出去", 0, .32, D) + phase(200, 20, "2. 從右側肋骨間，穿過肝臟放入引流管", .32, .62, D) + phase(200, 20, "3. 膽汁流到體外的引流袋，黃疸慢慢退", .62, .98, D, { fill: "#7fdcaa" });
      return svg("-50 0 520 320", "經皮穿肝膽道引流（PTCD）示意：腫瘤堵住膽管，從右側腹部皮膚穿過肝臟放入引流管，把膽汁引流到體外的引流袋", "<defs>" + defs(k) + "</defs>" + liver + ducts + duod + tumor + tool + jaundice + steps, "care-fig");
    }
    flowPath = "M194 150 V 230 C 196 254 200 266 206 278";
    tool = '<g opacity="0">' + during(3.4, 10.8, D) + '<path d="M470 40 C 420 60 380 100 360 150 C 340 200 340 230 300 250" stroke="#2a2f60" stroke-width="12" fill="none" stroke-linecap="round"/>' +
      '<path d="M470 40 C 420 60 380 100 360 150 C 340 200 340 230 300 250" stroke="#9aa3d8" stroke-width="3" fill="none"/>' + txt(474, 204, "內視鏡（從嘴巴、經過胃）", { fill: "#9aa3d8", size: 10.5, anchor: "end" }) + "</g>" +
      '<g opacity="0">' + during(6, 10.8, D) + '<rect x="186" y="184" width="16" height="86" rx="4" fill="#d9dcf5" opacity=".9"/>' +
      [190, 200, 210, 220, 230, 240, 250, 260].map(function (y) { return '<path d="M186 ' + y + ' H 202" stroke="#8a94c8" stroke-width="1"/>'; }).join("") + flow(flowPath, 5, 2, "#c8e06a", 2.8) + "</g>" +
      '<g opacity="0">' + during(6.4, 10.8, D) + tag(330, 160, "支架撐開，膽汁流進腸子", { size: 11.5, fill: "#7fdcaa" }) + "</g>";
    steps = phase(230, 20, "1. 膽管被腫瘤堵住，膽汁流不出去", 0, .3, D) + phase(230, 20, "2. 內視鏡從嘴巴經過胃，到十二指腸", .3, .54, D) + phase(230, 20, "3. 放入支架，膽汁流進腸子，身上沒有管子", .54, .98, D, { fill: "#7fdcaa" });
    return svg("0 0 480 320", "內視鏡膽道支架（ERBD）示意：腫瘤堵住膽管，內視鏡從嘴巴經過胃到十二指腸，放入支架撐開阻塞，膽汁流進腸子", "<defs>" + defs(k) + "</defs>" + liver + ducts + duod + tumor + tool + jaundice + steps, "care-fig");
  }

  // 支架：腫瘤讓管道變窄，支架撐開
  function stent(k, kind) {
    var D = 10;
    var C = { esophagus: ["#e8a0a8", "食道", "食物", "#ffe39a"], airway: ["#9fc8f0", "氣管", "空氣", "#d9f0ff"], colon: ["#e7b48a", "大腸", "糞便、氣體", "#c8a070"] }[kind] || ["#e8a0a8", "", "", "#fff"];
    var wall = '<path d="M0 90 C 120 86 340 86 460 90 M0 210 C 120 214 340 214 460 210" stroke="' + C[0] + '" stroke-width="16" fill="none" opacity=".85"/>';
    if (kind === "airway") for (var i = 0; i < 12; i++) wall += '<rect x="' + (12 + i * 38) + '" y="82" width="12" height="16" rx="3" fill="#e6f4ff" opacity=".55"/><rect x="' + (12 + i * 38) + '" y="202" width="12" height="16" rx="3" fill="#e6f4ff" opacity=".55"/>';
    if (kind === "colon") for (var j = 0; j < 7; j++) wall += '<path d="M' + (30 + j * 66) + " 98 C " + (40 + j * 66) + " 118 " + (40 + j * 66) + " 182 " + (30 + j * 66) + ' 202" stroke="' + C[0] + '" stroke-opacity=".35" stroke-width="3" fill="none"/>';
    // 腫瘤：上下兩塊，長在管壁上；支架撐開時被壓扁、推回管壁
    var tumor = function (y, dir) {
      return '<g transform="translate(0 ' + y + ')"><g><animateTransform attributeName="transform" type="scale" values="1 1;1 1;1 .38;1 .38;1 1" keyTimes="0;.5;.62;.95;1" dur="' + D + 's" repeatCount="indefinite"/>' +
        '<path d="M166 0 C 188 ' + (dir * 66) + " 272 " + (dir * 66) + ' 294 0 Z" fill="#b07ae0" opacity=".88"/></g></g>';
    };
    var mesh = "";
    for (var m = 0; m < 12; m++) { var x = 170 + m * 10; mesh += '<path d="M' + x + " 116 L " + (x + 10) + " 150 L " + x + ' 184" stroke="#e6e9ff" stroke-width="1.6" fill="none"/>'; }
    var st = '<g opacity="0">' + during(2.4, 9.8, D) + '<g style="transform-origin:230px 150px"><animateTransform attributeName="transform" type="scale" values="1 .18;1 .18;1 .18;1 1;1 1;1 .18" keyTimes="0;.24;.5;.62;.95;1" dur="' + D + 's" repeatCount="indefinite"/>' +
      '<g><animateTransform attributeName="transform" type="translate" values="-260 0;-260 0;0 0;0 0;0 0;-260 0" keyTimes="0;.24;.46;.62;.95;1" dur="' + D + 's" repeatCount="indefinite"/>' +
      '<rect x="166" y="116" width="128" height="68" rx="8" fill="#d9dcf5" fill-opacity=".12" stroke="#e6e9ff" stroke-width="2"/>' + mesh + "</g></g></g>";
    var items = "";
    for (var p = 0; p < 5; p++) items += '<g opacity="0">' + during(6.4, 9.8, D) + '<circle r="' + (kind === "airway" ? 4 : 8) + '" fill="' + C[3] + '" opacity=".85"><animateMotion dur="2.6s" begin="' + (-p * .52) + 's" repeatCount="indefinite" path="M-10 150 H 470"/></circle></g>';
    var label = { esophagus: "吞得下", airway: "呼吸順", colon: "排得出" }[kind];
    return wall + tumor(98, 1) + tumor(202, -1) + st + items +
      tag(60, 60, C[1], { size: 12, fill: C[0] }) +
      '<g opacity="0">' + during(.2, 2.4, D) + tag(230, 254, "腫瘤讓" + C[1] + "變窄，" + C[2] + "過不去", { size: 11.5, fill: "#d9b8ff" }) + "</g>" +
      '<g opacity="0">' + during(6.4, 9.8, D) + tag(230, 254, "支架撐開，" + label, { size: 12, fill: "#7fdcaa" }) + "</g>" +
      phase(230, 30, "1. 腫瘤讓管道變窄", 0, .24, D) + phase(230, 30, "2. 內視鏡把收起來的支架送到狹窄處", .24, .6, D) + phase(230, 30, "3. 支架撐開，" + C[2] + "能通過", .6, .98, D, { fill: "#7fdcaa" });
  }

  // 人工血管（Port-A）與 PICC
  function access(k, mode) {
    var D = 10;
    var torso = '<path d="M190 0 C 190 30 200 40 230 40 C 260 40 270 30 270 0 M150 54 C 180 44 280 44 310 54 C 340 64 360 80 372 104 L 380 300 H 80 L 88 104 C 100 80 120 64 150 54 Z" fill="url(#' + k + '-skin)" opacity=".92"/>' +
      '<path d="M224 120 C 236 112 252 114 260 126 C 270 150 262 190 240 210 C 222 196 212 160 214 140 C 216 130 218 124 224 120 Z" fill="#c0283f" opacity=".45"/>' + txt(240, 230, "心臟", { fill: "#9c1f35", size: 11, weight: 700 });
    var veins = '<path d="M120 84 C 160 92 200 92 228 98 M340 84 C 300 92 262 92 236 98 M232 96 V 140" stroke="#5a7ec0" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/>';
    if (mode === "port") {
      var cath = "M150 140 C 170 120 190 96 210 96 C 226 96 232 104 232 120 V 140";
      return svg("60 -10 340 320", "人工血管（Port-A）示意：注射座埋在鎖骨下方的皮膚下，導管沿著大靜脈到靠近心臟的位置；打藥時用特殊針頭穿過皮膚插進注射座",
        "<defs>" + defs(k) + "</defs>" + torso + veins +
        '<path d="' + cath + '" stroke="#e6e9ff" stroke-width="2.5" fill="none"/>' +
        '<circle cx="150" cy="148" r="15" fill="#9aa3d8" stroke="#e6e9ff" stroke-width="2"/><circle cx="150" cy="148" r="7" fill="#d9dcf5"/>' +
        '<g><animateTransform attributeName="transform" type="translate" values="0 -60;0 -60;0 0;0 0;0 -60" keyTimes="0;.25;.38;.9;1" dur="' + D + 's" repeatCount="indefinite"/>' +
        '<path d="M150 148 V 112 H 124" stroke="#e6e9ff" stroke-width="3" fill="none"/><rect x="104" y="104" width="22" height="16" rx="4" fill="#7ec8f5"/></g>' +
        '<g opacity="0">' + during(4, 9.6, D) + flow(cath, 5, 2, "#7fdcaa", 2.6) + "</g>" +
        callout(150, 162, 72, 226, "注射座：約十元硬幣大，埋在皮膚下", { anchor: "start", fill: "#f0cf86", size: 10.5 }) +
        callout(232, 136, 330, 160, "導管尖端在靠近心臟的大靜脈", { anchor: "middle", fill: "#bfe6ff", size: 10.5 }) +
        phase(230, 290, "1. 小手術把注射座埋在鎖骨下方", 0, .25, D, { fill: "#2a2f60" }) +
        phase(230, 290, "2. 打藥時，用特殊針頭穿過皮膚插進注射座", .25, .5, D, { fill: "#2a2f60" }) +
        phase(230, 290, "3. 藥物直接進入大靜脈，不傷手臂血管", .5, .98, D, { fill: "#2a6a4a" }), "care-fig");
    }
    var arm = '<path d="M360 70 C 380 66 420 70 460 74 L 460 116 C 420 118 384 118 368 120 Z" fill="url(#' + k + '-skin)"/>';
    var line = "M420 96 C 380 94 350 88 320 86 C 280 86 250 92 236 98 V 140";
    return svg("60 -10 400 320", "PICC 示意：導管從上臂的靜脈放入，沿著靜脈到靠近心臟的大靜脈；手臂外面留有一小段導管與接頭，需要每週換藥沖洗",
      "<defs>" + defs(k) + "</defs>" + torso + arm + veins + '<path d="M340 86 C 380 88 420 94 460 96" stroke="#5a7ec0" stroke-width="6" fill="none" opacity=".8"/>' +
      '<path d="' + line + '" stroke="#e6e9ff" stroke-width="2.5" fill="none" stroke-dasharray="320" stroke-dashoffset="320">' + anim("stroke-dashoffset", "320;320;0;0;320", "0;.1;.4;.95;1", D) + "</path>" +
      '<g opacity="0">' + during(4, 9.8, D) + '<rect x="418" y="84" width="30" height="24" rx="4" fill="#fff" fill-opacity=".45" stroke="#fff"/><path d="M432 96 H 456" stroke="#7ec8f5" stroke-width="4"/><rect x="452" y="90" width="10" height="12" rx="2" fill="#7ec8f5"/></g>' +
      callout(430, 108, 420, 170, "外露一小段，要每週換藥沖洗", { anchor: "middle", fill: "#f0cf86", size: 10.5 }) +
      callout(236, 136, 140, 210, "導管尖端在靠近心臟的大靜脈", { anchor: "middle", fill: "#bfe6ff", size: 10.5 }) +
      phase(250, 290, "1. 超音波找到上臂的靜脈，局部麻醉", 0, .2, D, { fill: "#2a2f60" }) +
      phase(250, 290, "2. 細導管沿著靜脈送到靠近心臟的位置", .2, .45, D, { fill: "#2a2f60" }) +
      phase(250, 290, "3. 外面貼上透明敷料，打藥、抽血都從這裡", .45, .98, D, { fill: "#2a6a4a" }), "care-fig");
  }

  F.careTx = function (kind) {
    var k = "cT" + kind;
    if (kind === "ptcd" || kind === "erbd") return biliary(k, kind);
    if (kind === "port" || kind === "picc") return access(k, kind);
    if (/^stent-/.test(kind)) return svg("0 0 460 300", "支架示意：腫瘤讓管道變窄，內視鏡把收起來的支架送到狹窄處，支架撐開後管道恢復暢通", "<defs>" + defs(k) + "</defs>" + stent(k, kind.slice(6)), "care-fig");
    var vb = kind === "lp" || kind === "it" || kind === "marrow" ? "0 0 460 330" : kind === "pleural" ? "0 0 460 310" : "0 0 460 300";
    var label = { transfusion: "輸血示意：核對身分與血袋後，血液從血袋經過點滴慢慢流入手臂靜脈", apheresis: "周邊血幹細胞採集示意：血液進入分離機，只收集幹細胞，其餘血液輸回身體", lp: "腰椎穿刺示意：側面看下背部，脊髓在第一、二腰椎就結束，細針從第三、四或四、五腰椎之間進入，抽取脊髓液", it: "鞘內化療示意：和腰椎穿刺一樣進針，把化療藥直接打進脊髓液", marrow: "骨髓穿刺與切片示意：從後腰的骨盆骨進針，抽取骨髓液並取一小段骨髓", pleural: "抽胸水示意：從背後肋骨之間抽出肋膜腔的積水，被壓住的肺重新撐開", ascites: "抽腹水示意：從下腹部放入細管，把腹水引流出來，肚子消下去" }[kind] || "";
    return TX[kind] ? svg(vb, label, "<defs>" + defs(k) + "</defs>" + TX[kind](k), "care-fig") : "";
  };
})(window.Figures);
