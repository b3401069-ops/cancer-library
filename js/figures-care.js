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

  /* ---------- 各項處置 ---------- */
  var TX = {};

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

  /* =========================================================
     第三版圖解（2026-12-27）：全身處置地圖、輸血、幹細胞採集、膽道（整個軀幹）、三種支架（不同場景）、PICC（沿靜脈走）
     ========================================================= */

  /* ---------- 全身處置地圖（從這裡開始）---------- */
  F.careBody = function (hot) {
    var k = "cB";
    var bone = function (d, w) { return '<path d="' + d + '" stroke="#f6ecd4" stroke-width="' + w + '" fill="none" stroke-linecap="round" opacity=".55"/>'; };
    var spine = "";
    for (var i = 0; i < 20; i++) spine += '<rect x="145" y="' + (98 + i * 12) + '" width="10" height="9" rx="3" fill="#f6ecd4" opacity=".28"/>';
    var lungL = "M141 112 C 118 106 98 124 96 154 C 94 178 100 196 120 198 C 134 198 142 186 145 172 Z";
    var lungR = "M159 112 C 182 106 202 124 204 154 C 206 178 200 196 180 198 C 166 198 158 186 155 172 Z";
    var gut = "M122 258 C 132 248 148 250 150 262 S 170 274 176 262 S 186 252 182 272 C 178 286 160 286 152 278 S 132 270 126 282 S 120 296 134 298 S 160 296 170 298";
    var org =
      spine +
      // 骨盆
      '<path d="M100 300 C 104 278 132 280 146 306 L 140 318 C 126 304 110 304 100 312 Z M200 300 C 196 278 168 280 154 306 L 160 318 C 174 304 190 304 200 312 Z" fill="#f6ecd4" opacity=".32"/>' +
      // 鎖骨
      bone("M148 98 C 130 101 110 94 88 102", 5) + bone("M152 98 C 170 101 190 94 212 102", 5) +
      // 食道、氣管與支氣管
      '<path d="M156 92 C 158 140 157 176 163 202" stroke="#f0a0aa" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/>' +
      '<path d="M150 80 V 132" stroke="#bfe0ff" stroke-width="7" stroke-linecap="round" opacity=".9"/><path d="M150 82 V 130" stroke="#5a7ab0" stroke-width="7" stroke-dasharray="2 4" opacity=".6"/>' +
      '<path d="M150 132 C 144 138 136 142 128 148 M150 132 C 156 138 164 142 172 148" stroke="#bfe0ff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"/>' +
      // 肺
      '<path d="' + lungL + '" fill="url(#' + k + '-lu)" opacity=".8"/><path d="' + lungL + '" fill="url(#' + k + '-alv)"/>' +
      '<path d="' + lungR + '" fill="url(#' + k + '-lu)" opacity=".8"/><path d="' + lungR + '" fill="url(#' + k + '-alv)"/>' +
      // 心臟
      '<path d="M154 146 C 144 146 138 156 142 166 C 146 176 158 184 166 190 C 176 182 186 172 186 160 C 186 150 176 146 168 150 C 164 146 158 145 154 146 Z" fill="url(#' + k + '-ht)" opacity=".9"/>' +
      // 胰臟、胃、肝、膽
      '<path d="M146 236 C 162 230 188 232 202 240" stroke="#e8c090" stroke-width="7" fill="none" stroke-linecap="round" opacity=".9"/>' +
      '<path d="M164 198 C 184 188 204 200 200 218 C 196 232 178 236 166 228 C 158 220 158 206 164 198 Z" fill="url(#' + k + '-bw)"/>' +
      '<path d="M94 196 C 110 184 152 184 168 194 C 168 212 152 224 122 228 C 104 228 92 214 94 196 Z" fill="url(#' + k + '-lv)"/>' +
      '<path d="M128 214 C 122 224 128 234 136 230 C 142 226 142 218 138 212 Z" fill="url(#' + k + '-bile)"/>' +
      // 小腸與大腸
      '<path d="' + gut + '" stroke="#c87868" stroke-width="8" fill="none" stroke-linecap="round" opacity=".9"/><path d="' + gut + '" stroke="#f6c4b8" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<path d="M110 302 V 256 C 110 246 116 244 124 244 H 182 C 188 244 192 248 192 256 V 300 C 192 312 178 318 162 318" stroke="#d8a070" stroke-width="10" fill="none" stroke-linecap="round"/>' +
      '<path d="M110 302 V 256 C 110 246 116 244 124 244 H 182 C 188 244 192 248 192 256 V 300 C 192 312 178 318 162 318" stroke="#f6d0a8" stroke-width="10" stroke-dasharray="2 7" fill="none" opacity=".7"/>' +
      // 手臂靜脈、人工血管、PICC
      '<path d="M62 280 C 66 250 74 220 84 182 C 96 150 116 118 146 108" stroke="#6a8ae0" stroke-width="3" fill="none" opacity=".75"/>' +
      '<path d="M238 252 C 232 226 224 204 216 178 C 206 150 186 118 154 108" stroke="#6a8ae0" stroke-width="3" fill="none" opacity=".75"/>' +
      '<path d="M120 130 C 132 122 142 116 150 116 V 146" stroke="#fff" stroke-width="1.6" fill="none" opacity=".8"/>' +
      '<circle cx="116" cy="134" r="6" fill="url(#' + k + '-mt)" stroke="#fff" stroke-width="1"/>';
    var spots = (hot || []).map(function (h, i) {
      var left = h.side === "left", lx = left ? h.x - 18 : h.x + 18;
      return '<g class="bm-spot" data-id="' + h.id + '" style="cursor:pointer">' +
        '<circle class="bm-pulse" cx="' + h.x + '" cy="' + h.y + '" r="11" style="animation-delay:' + (i * .2) + 's"/>' +
        '<circle cx="' + h.x + '" cy="' + h.y + '" r="9" fill="#141a46" opacity=".7"/><circle class="bm-dot" cx="' + h.x + '" cy="' + h.y + '" r="7"/>' + txt(h.x, h.y + 4, "+", { fill: "#141a46", size: 12, weight: 700 }) +
        '<path d="M' + (left ? h.x - 9 : h.x + 9) + " " + h.y + " H " + lx + '" stroke="#f0cf86" stroke-width="1.2"/>' +
        '<g class="bm-lbl">' + tag(lx, h.y + 5, h.short || h.t, { anchor: left ? "end" : "start", size: 13, fill: "#f0cf86", stroke: "#f0cf86" }) + "</g>" +
        '<rect x="' + (left ? lx - 112 : h.x - 14) + '" y="' + (h.y - 15) + '" width="' + (Math.abs(lx - h.x) + 126) + '" height="30" fill="transparent"/></g>';
    }).join("");
    return svg("-70 0 440 486", "全身處置地圖：標出輸血、人工血管、氣道與食道支架、抽胸水、膽道引流、抽腹水、大腸支架、腰椎穿刺與骨髓檢查的位置。點選標籤查看說明",
      "<defs>" + defs2(k) + '<linearGradient id="' + k + '-gb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34408f"/><stop offset="1" stop-color="#1c2262"/></linearGradient></defs>' +
      '<path d="' + BODY + '" fill="#7fe0d4" opacity=".08" transform="translate(150 240) scale(1.03) translate(-150 -240)"/>' +
      '<path d="' + BODY + '" fill="url(#' + k + '-gb)" stroke="#9aa6f0" stroke-width="1.6"/>' +
      '<path d="' + BODY + '" fill="none" stroke="#c8d0ff" stroke-width="5" opacity=".12"/>' + org + spots, "body-fig cirr-fig care-fig");
  };

  /* ---------- 輸血：點滴架、血袋、點滴室、手臂、生命徵象監視器 ---------- */
  TX.transfusion = function (k) {
    var D = 12;
    var pole = '<path d="M36 6 V 320" stroke="#8a94c8" stroke-width="4"/><path d="M36 10 H 110 M96 10 v 12" stroke="#8a94c8" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<path d="M12 318 H 60 M18 318 l -6 -6 M54 318 l 6 -6" stroke="#8a94c8" stroke-width="4" fill="none" stroke-linecap="round"/>';
    var bag = '<g filter="url(#' + k + '-sh)"><path d="M70 22 H 122 C 128 22 130 26 130 32 V 108 C 130 122 118 132 104 134 H 88 C 74 132 62 122 62 108 V 32 C 62 26 64 22 70 22 Z" fill="url(#' + k + '-blood)"/></g>' +
      '<path d="M68 30 C 68 70 68 100 76 120" stroke="#fff" stroke-opacity=".35" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<rect x="74" y="46" width="44" height="34" rx="4" fill="#fff" opacity=".93"/>' + txt(96, 60, "紅血球", { fill: "#9c1f35", size: 10.5, weight: 700 }) +
      '<path d="M80 68 v 8 M83 68 v 8 M87 68 v 8 M89 68 v 8 M93 68 v 8 M97 68 v 8 M99 68 v 8 M103 68 v 8 M107 68 v 8 M110 68 v 8" stroke="#2a2f60" stroke-width="1.2"/>' +
      '<rect x="92" y="132" width="8" height="10" fill="#d9dcf5"/>';
    // 點滴室：前 15 分鐘慢慢滴，之後正常速度
    var drop = function (dur) { return '<ellipse cx="96" cy="152" rx="2.6" ry="3.4" fill="#e4566a"><animate attributeName="cy" values="150;170" dur="' + dur + 's" repeatCount="indefinite"/><animate attributeName="opacity" values="1;1;0" keyTimes="0;.85;1" dur="' + dur + 's" repeatCount="indefinite"/></ellipse>'; };
    var chamber = '<rect x="86" y="142" width="20" height="40" rx="6" fill="#e6f4ff" fill-opacity=".18" stroke="#d9f0ff" stroke-width="1.5"/><rect x="88" y="168" width="16" height="12" rx="4" fill="#c0283f"/>' +
      '<g opacity="0">' + during(3.4, 6.8, D) + drop(1.6) + "</g>" + '<g opacity="0">' + during(6.8, 11.8, D) + drop(.55) + "</g>" +
      '<rect x="88" y="192" width="16" height="10" rx="3" fill="#9aa3d8"/><circle cx="96" cy="197" r="3" fill="#d9dcf5"/>';
    var tubeP = "M96 182 V 200 C 96 250 150 270 214 254 C 244 246 266 238 292 232";
    var tube = '<path d="' + tubeP + '" stroke="#f3c0c8" stroke-opacity=".5" stroke-width="6" fill="none" stroke-linecap="round"/><path d="' + tubeP + '" stroke="#c0283f" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      stream(tubeP, 5, 2.6, "#ff8a9a", 1.8, 3.4, 11.8, D);
    var arm = '<path d="M262 214 C 320 204 400 204 470 212 L 470 264 C 400 270 320 270 264 262 C 248 254 246 222 262 214 Z" fill="url(#' + k + '-sk)"/>' +
      '<path d="M232 220 C 236 206 256 204 266 214 C 272 230 270 252 262 262 C 248 270 230 262 228 246 C 226 236 228 228 232 220 Z" fill="url(#' + k + '-sk)" stroke="#c8957a" stroke-width="1"/>' +
      '<path d="M240 226 h 18 M238 236 h 20 M240 246 h 18" stroke="#c8957a" stroke-width="1.2" opacity=".7"/>' +
      '<path d="M290 236 C 340 228 400 230 470 236" stroke="#6a8ae0" stroke-width="5" fill="none" opacity=".5"/>' +
      // 手圈
      '<rect x="274" y="210" width="12" height="56" rx="4" fill="#fff" opacity=".95"/><path d="M276 226 h 8 M276 230 h 8 M276 233 h 8 M276 238 h 8 M276 241 h 8 M276 246 h 8" stroke="#2a2f60" stroke-width="1.2"/>' +
      // 留置針與透明敷料
      '<rect x="296" y="222" width="36" height="24" rx="5" fill="#fff" fill-opacity=".38" stroke="#fff" stroke-width="1.2"/><path d="M292 232 L 322 234" stroke="#f0cf86" stroke-width="5" stroke-linecap="round"/><path d="M322 234 L 344 236" stroke="#dfe5fa" stroke-width="2"/>';
    // 第 1 段：兩人核對、掃描手圈與血袋
    var check = '<g opacity="0">' + during(.2, 3.4, D) +
      '<rect x="300" y="30" width="148" height="112" rx="10" fill="#0e1236" stroke="#7fdcaa"/>' + txt(374, 52, "輸血前核對", { fill: "#7fdcaa", size: 12.5, weight: 700 }) +
      ["姓名、出生年月日", "病歷號、血型", "血袋號碼、有效期限"].map(function (s, i) { return '<g opacity="0">' + tl("opacity", [[0, 0], [.6 + i * .8, 0], [.9 + i * .8, 1], [3.3, 1], [3.5, 0]], D) + txt(318, 78 + i * 22, "✔ " + s, { fill: "#e6e9ff", size: 11.5, anchor: "start" }) + "</g>"; }).join("") +
      '<path d="M200 70 L 280 226" stroke="#ff5a6e" stroke-width="2" opacity=".0">' + tl("opacity", [[0, 0], [.6, 0], [.8, .8], [1.6, .8], [1.8, 0], [2.2, 0]], D) + "</path>" +
      '<path d="M196 70 L 118 64" stroke="#ff5a6e" stroke-width="2" opacity="0">' + tl("opacity", [[0, 0], [1.8, 0], [2, .8], [2.8, .8], [3, 0]], D) + "</path>" +
      '<rect x="186" y="58" width="22" height="34" rx="5" fill="#d9dcf5" stroke="#9aa3d8"/><rect x="190" y="62" width="14" height="10" rx="2" fill="#7ec8f5"/>' + txt(197, 108, "掃描", { fill: "#d9dcf5", size: 10 }) + "</g>";
    // 第 2 段：生命徵象監視器
    var ecg = "M312 92 h 18 l 4 -10 l 5 22 l 4 -18 l 3 6 h 22 l 4 -10 l 5 22 l 4 -18 l 3 6 h 22 l 4 -10 l 5 22 l 4 -18 l 3 6 h 14";
    var monitor = '<g opacity="0">' + during(3.4, 11.8, D) + '<rect x="300" y="30" width="148" height="112" rx="10" fill="#05081e" stroke="#7ec8f5"/>' +
      '<path d="' + ecg + '" stroke="#7fdcaa" stroke-width="2" fill="none" stroke-dasharray="230" stroke-dashoffset="230"><animate attributeName="stroke-dashoffset" values="230;0" dur="2.4s" repeatCount="indefinite"/></path>' +
      txt(312, 122, "血壓 118/72", { fill: "#e6e9ff", size: 11, anchor: "start" }) + txt(312, 136, "體溫 36.6", { fill: "#e6e9ff", size: 11, anchor: "start" }) + txt(400, 128, "心跳 82", { fill: "#7fdcaa", size: 13, weight: 700 }) +
      '<g opacity="0">' + during(3.4, 6.8, D) + tag(352, 20, "前 15 分鐘慢慢輸，量生命徵象", { size: 11, fill: "#7ec8f5", stroke: "#7ec8f5" }) + "</g></g>";
    // 第 3 段：計時
    var clock = '<g opacity="0">' + during(6.8, 11.8, D) + '<g transform="translate(200 150)"><circle r="24" fill="#0e1236" stroke="#f0cf86" stroke-width="2.5"/>' +
      '<path d="M0 0 V -16" stroke="#f0cf86" stroke-width="2.5" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" values="0;360" dur="3s" repeatCount="indefinite"/></path><path d="M0 0 H 10" stroke="#f0cf86" stroke-width="2.5" stroke-linecap="round"/></g>' +
      tag(200, 196, "每袋 4 小時內輸完", { size: 11.5, fill: "#f0cf86", stroke: "#f0cf86" }) + "</g>";
    return pole + bag + chamber + tube + arm + check + monitor + clock +
      callout(106, 162, 128, 206, "點滴室", { anchor: "start", size: 10.5, fill: "#d9f0ff" }) +
      pill(230, 306, "1. 兩位醫護人員核對身分與血袋", 0, .28, D, "#7fdcaa") + pill(230, 306, "2. 前 15 分鐘慢慢滴，留意有沒有不舒服", .28, .57, D, "#7ec8f5") +
      pill(230, 306, "3. 調整到正常速度：紅血球約 1.5–4 小時", .57, .98, D);
  };

  /* ---------- 周邊血幹細胞採集：先動員，再用血液分離機收集 ---------- */
  TX.apheresis = function (k) {
    var D = 14;
    // 第 1 段：放大鏡看骨髓裡的幹細胞跑進血液
    var stem = function (x, y, s) { return '<g transform="translate(' + x + " " + y + ") scale(" + (s || 1) + ')"><circle r="9" fill="#f0b84a"/><circle r="9" fill="url(#' + k + '-glow)" opacity=".8"/><circle r="4" fill="#9a5a10"/></g>'; };
    var marrow = '<rect x="-120" y="-120" width="240" height="240" fill="url(#' + k + '-blood)"/><rect x="-120" y="-120" width="120" height="240" fill="url(#' + k + '-trb)" opacity=".85"/>' +
      '<path d="M0 -120 C 10 -40 -6 40 10 120 L 120 120 L 120 -120 Z" fill="#5a0e1e" opacity=".55"/>' +
      '<path d="M8 -120 C 18 -40 2 40 18 120" stroke="#ff8a9a" stroke-width="3" fill="none" opacity=".7"/>';
    var cellsIn = "", moving = "";
    [[-80, -60], [-50, 20], [-90, 60], [-30, -80], [-60, 90]].forEach(function (p) { cellsIn += stem(p[0], p[1], .8); });
    for (var i = 0; i < 5; i++) moving += '<g><animateMotion path="M-60 ' + (-70 + i * 34) + " C -20 " + (-60 + i * 34) + " 10 " + (-50 + i * 30) + " 60 " + (-90 + i * 40) + " L 60 140" + '" dur="3s" begin="' + (-i * .6) + 's" repeatCount="indefinite"/>' + stem(0, 0, .8) + "</g>";
    var lensG = '<g opacity="0">' + during(0, 4.6, D) + lens(k + "-lm", 300, 150, 104, marrow + cellsIn + moving +
      txt(-60, -96, "骨髓", { fill: "#fff", size: 11, weight: 700 }) + txt(70, -96, "血液", { fill: "#fff", size: 11, weight: 700 }), "放大：幹細胞從骨髓跑到血液裡") +
      '<g transform="translate(96 150)"><rect x="-34" y="-50" width="68" height="100" rx="12" fill="#0e1236" stroke="#f0cf86"/>' + txt(0, -28, "白血球", { fill: "#f0cf86", size: 11, weight: 700 }) + txt(0, -12, "生長激素", { fill: "#f0cf86", size: 11, weight: 700 }) +
      '<g transform="translate(0 18)"><rect x="-22" y="-6" width="36" height="12" rx="3" fill="#e6f4ff" stroke="#9aa3d8"/><rect x="-20" y="-4" width="20" height="8" fill="#7fdcaa"/><path d="M14 0 H 26" stroke="#dfe5fa" stroke-width="2"/><rect x="-30" y="-4" width="8" height="8" fill="#9aa3d8"/></g>' +
      txt(0, 44, "連打幾天", { fill: "#d9dcf5", size: 10.5 }) + "</g></g>";
    // 第 2–3 段：分離機
    var outP = "M60 176 C 90 150 120 120 172 118", backP = "M288 118 C 340 120 370 150 400 176", bagP = "M230 186 V 236";
    var machine = '<g opacity="0">' + during(4.4, 14, D) +
      '<path d="M0 160 C 20 150 50 152 64 164 L 64 196 C 50 206 20 206 0 198 Z" fill="url(#' + k + '-sk)"/><path d="M460 160 C 440 150 410 152 396 164 L 396 196 C 410 206 440 206 460 198 Z" fill="url(#' + k + '-sk)"/>' +
      txt(32, 222, "抽出", { fill: "#d9dcf5", size: 10.5 }) + txt(428, 222, "輸回", { fill: "#d9dcf5", size: 10.5 }) +
      '<g filter="url(#' + k + '-sh)"><rect x="160" y="56" width="140" height="136" rx="16" fill="#2a3070" stroke="#7ec8f5" stroke-width="1.5"/></g>' +
      '<rect x="172" y="66" width="44" height="18" rx="4" fill="#05081e"/>' + txt(194, 79, "04:30", { fill: "#7fdcaa", size: 11, weight: 700 }) +
      '<g transform="translate(230 128)"><circle r="46" fill="#0e1236" stroke="#9aa3d8" stroke-width="2"/>' +
      '<circle r="40" fill="#c0283f"/><circle r="27" fill="#f0b84a"/><circle r="23" fill="#f8e08a"/><circle r="8" fill="#0e1236"/>' +
      '<g><animateTransform attributeName="transform" type="rotate" values="0;360" dur="1.2s" repeatCount="indefinite"/><path d="M0 -40 V -10 M0 40 V 10 M-40 0 H -10 M40 0 H 10" stroke="#fff" stroke-opacity=".35" stroke-width="2"/></g></g>' +
      '<path d="' + outP + '" stroke="#f3c0c8" stroke-opacity=".45" stroke-width="6" fill="none"/>' + flow(outP, 5, 2, "#e4566a", 2.6) +
      '<path d="' + backP + '" stroke="#f3c0c8" stroke-opacity=".45" stroke-width="6" fill="none"/>' + flow(backP, 5, 2, "#e4566a", 2.6) +
      '<path d="' + bagP + '" stroke="#f0cf86" stroke-width="3"/>' + flow(bagP, 3, 1.4, "#f0b84a", 2.6) +
      '<path d="M206 236 H 254 C 260 236 262 240 262 246 V 286 C 262 296 254 300 246 300 H 214 C 206 300 198 296 198 286 V 246 C 198 240 200 236 206 236 Z" fill="#fff" fill-opacity=".1" stroke="#f0cf86"/>' +
      '<rect x="201" y="298" width="58" height="0" rx="4" fill="#f0b84a" opacity=".9">' + tl("height", [[5, 0], [13.6, 56], [13.8, 0]], D) + tl("y", [[5, 298], [13.6, 242], [13.8, 298]], D) + "</rect>" +
      callout(276, 112, 350, 70, "血漿", { anchor: "start", size: 10.5, fill: "#f8e08a" }) + callout(262, 128, 350, 96, "幹細胞層", { anchor: "start", size: 10.5, fill: "#f0b84a" }) + callout(266, 150, 350, 122, "紅血球", { anchor: "start", size: 10.5, fill: "#ff8a9a" }) +
      txt(230, 316, "收集到的幹細胞（冷凍保存）", { fill: "#f0cf86", size: 10.5 }) +
      '<g opacity="0">' + during(9.6, 14, D) + tag(96, 262, "嘴唇、手指發麻？告訴護理師", { size: 10.5, fill: "#ffb199", stroke: "#ffb199" }) + "</g>" +
      "</g>";
    return lensG + machine +
      pill(230, 26, "1. 動員：打幾天針，幹細胞從骨髓進入血液", 0, .32, D) + pill(230, 26, "2. 血液分離機旋轉分層，只收集幹細胞", .32, .66, D, "#7ec8f5") +
      pill(230, 26, "3. 其餘血液輸回身體，每次約 4–6 小時", .66, .98, D, "#7fdcaa");
  };

  /* ---------- 膽道（整個軀幹）：肝、膽管、胃、十二指腸、胰臟 ---------- */
  function biliary3(k, mode) {
    var D = 12;
    var torso = '<path d="M50 0 L 410 0 C 414 60 424 120 426 180 C 428 250 416 310 400 360 L 60 360 C 44 310 32 250 34 180 C 36 120 46 60 50 0 Z" fill="url(#' + k + '-sk)"/>' +
      '<path d="M72 30 C 150 20 310 20 388 30 C 402 120 406 230 394 340 L 66 340 C 54 230 58 120 72 30 Z" fill="#26182e" opacity=".92"/>';
    var eso = '<path d="M262 0 C 262 40 266 70 276 104" stroke="#b8707a" stroke-width="16" fill="none"/><path d="M262 0 C 262 40 266 70 276 104" stroke="url(#' + k + '-bw)" stroke-width="11" fill="none"/>';
    var panc = '<path d="M200 248 C 214 238 236 246 252 254 C 290 264 340 254 380 238 C 400 230 412 242 402 256 C 384 276 334 284 292 286 C 262 288 240 300 220 296 C 198 292 188 268 200 248 Z" fill="url(#' + k + '-pc)" stroke="#c09060" stroke-width="1.2"/>' +
      [[262, 270], [300, 274], [340, 268], [376, 256]].map(function (p) { return '<path d="M' + (p[0] - 8) + " " + p[1] + ' q 8 -8 16 0" stroke="#c09060" stroke-width="1.2" fill="none" opacity=".7"/>'; }).join("");
    var stomP = "M276 102 C 302 96 356 104 382 136 C 404 166 398 214 368 236 C 336 256 290 252 262 238 C 250 232 248 222 256 214 C 282 222 318 222 334 206 C 348 190 336 160 314 148 C 296 140 282 128 276 102 Z";
    var stom = '<path d="' + stomP + '" fill="url(#' + k + '-bw)" stroke="#b8707a" stroke-width="1.5"/><path d="M300 120 C 340 128 372 150 378 186" stroke="#fff" stroke-opacity=".3" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<path d="M290 140 C 320 150 340 170 344 196 M310 128 C 344 140 366 164 370 196" stroke="#c87882" stroke-width="1.2" fill="none" opacity=".5"/>';
    var duoP = "M256 226 C 232 222 206 222 192 238 C 176 254 172 284 180 304 C 190 326 230 332 272 324 C 300 318 316 306 322 292";
    var duo = '<path d="' + duoP + '" stroke="#b8707a" stroke-width="28" fill="none" stroke-linecap="round"/><path d="' + duoP + '" stroke="url(#' + k + '-bw)" stroke-width="22" fill="none" stroke-linecap="round"/>' +
      '<path d="' + duoP + '" stroke="#c8808a" stroke-width="22" stroke-dasharray="2 9" fill="none" opacity=".45"/><circle cx="190" cy="282" r="3.5" fill="#8a3a4a"/>';
    var liverP = "M72 96 C 80 62 140 50 210 54 C 270 58 320 64 344 84 C 356 96 350 110 330 116 C 296 126 260 132 230 148 C 214 158 204 168 190 178 C 160 196 112 196 88 178 C 68 164 64 126 72 96 Z";
    var liver = '<g filter="url(#' + k + '-sh)"><path d="' + liverP + '" fill="url(#' + k + '-lv)"/></g><path d="M90 80 C 130 62 190 58 250 62" stroke="#f4a88c" stroke-width="6" fill="none" opacity=".35" stroke-linecap="round"/>' +
      '<path d="M262 60 C 254 90 246 116 238 142" stroke="#6e2a20" stroke-width="1.5" fill="none" opacity=".6"/>';
    var gb = '<path d="M152 190 C 136 194 132 216 144 228 C 158 240 178 232 182 216 C 186 204 192 196 202 190" fill="url(#' + k + '-bile)" stroke="#5a7a18" stroke-width="1.5"/>';
    var br = ["M92 150 C 130 154 168 160 200 166", "M104 104 C 138 124 170 146 202 164", "M156 76 C 172 108 188 138 204 162",
      "M330 96 C 290 116 250 140 208 164", "M270 74 C 250 108 228 140 206 162", "M216 62 C 214 100 210 134 206 160"];
    var cbd = "M204 166 C 205 190 206 212 205 238";
    var ducts = br.concat([cbd]).map(function (d, i) { return '<path d="' + d + '" stroke="#4a6a10" stroke-width="' + (i === 6 ? 12 : 9) + '" fill="none" stroke-linecap="round"/><path d="' + d + '" stroke="url(#' + k + '-bile)" stroke-width="' + (i === 6 ? 8 : 5.5) + '" fill="none" stroke-linecap="round"/>'; }).join("") +
      '<path d="M204 262 C 200 270 196 276 190 280" stroke="#8aac2a" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<g opacity="0">' + during(mode === "ptcd" ? 4.4 : 4.8, mode === "ptcd" ? 6 : 6.4, D) + br.concat([cbd]).map(function (d) { return '<path d="' + d + '" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" filter="url(#' + k + '-gl)"/>'; }).join("") + "</g>";
    var tumor = '<path d="M188 238 C 190 226 214 224 222 234 C 230 244 226 262 214 268 C 200 274 186 264 188 250 Z" fill="url(#' + k + '-tm)" stroke="#d8b8ff" stroke-width="1"/>';
    var ribs = "";
    for (var i = 0; i < 5; i++) {
      ribs += '<path d="M226 ' + (44 + i * 22) + " C 176 " + (38 + i * 22) + " 110 " + (54 + i * 24) + " 70 " + (100 + i * 26) + '" stroke="#f6ecd4" stroke-width="6" fill="none" opacity=".3" stroke-linecap="round"/>' +
        '<path d="M234 ' + (44 + i * 22) + " C 284 " + (38 + i * 22) + " 350 " + (54 + i * 24) + " 390 " + (100 + i * 26) + '" stroke="#f6ecd4" stroke-width="6" fill="none" opacity=".3" stroke-linecap="round"/>';
    }
    var anat = torso + eso + panc + stom + duo + liver + gb + ducts + tumor + ribs;
    var labels = callout(144, 214, 96, 236, "膽囊", { size: 10.5, fill: "#c8e06a" }) + callout(222, 254, 150, 330, "腫瘤", { size: 10.5, fill: "#d9b8ff" }) +
      callout(372, 252, 392, 314, "胰臟", { size: 10.5, fill: "#f8dcb0" }) + callout(178, 300, 110, 300, "十二指腸", { size: 10.5, fill: "#f6b8c0" }) +
      callout(360, 180, 400, 150, "胃", { size: 10.5, fill: "#f6b8c0" }) + callout(120, 90, 110, 52, "肝臟", { size: 10.5, fill: "#f8c0a8" });
    var jaund = pill(230, 20, "膽汁出不去，膽管脹大 → 黃疸", 0, .26, D, "#e8e07a");
    if (mode === "ptcd") {
      var cath = "M-8 150 L 92 150 C 130 154 168 160 200 166 C 206 172 207 184 205 196 C 204 208 194 206 196 198 C 198 190 208 192 206 200";
      var rev = "M200 166 C 168 160 130 154 92 150 L 30 150 C 10 152 -10 170 -24 236";
      var needle = '<g>' + tl(null, [[0, "-110 0"], [3.2, "-110 0"], [4.4, "0 0"], [5.6, "0 0"], [6, "-110 0"]], D, "translate") + '<g opacity="0">' + during(3.1, 5.8, D) +
        '<path d="M-6 150 L 96 151" stroke="#dfe5fa" stroke-width="3" stroke-linecap="round"/><rect x="-22" y="143" width="16" height="13" rx="3" fill="#9aa3d8"/></g></g>';
      var tube = '<path d="' + cath + '" stroke="#e6e9ff" stroke-width="3.5" fill="none" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100">' + tl("stroke-dashoffset", [[5.4, 100], [7.4, 0], [11.7, 0], [11.8, 100]], D) + "</path>" +
        '<g opacity="0">' + during(7.2, 11.7, D) + '<path d="M30 150 C 10 152 -10 170 -24 236" stroke="#e6e9ff" stroke-width="3" fill="none"/><rect x="34" y="142" width="18" height="16" rx="4" fill="#fff" opacity=".7"/>' +
        '<rect x="-46" y="236" width="44" height="64" rx="9" fill="#c8e06a" fill-opacity=".12" stroke="#c8e06a"/></g>' +
        '<rect x="-44" y="298" width="40" height="0" rx="4" fill="url(#' + k + '-bile)">' + tl("height", [[7.6, 0], [11.4, 44], [11.7, 44], [11.8, 0]], D) + tl("y", [[7.6, 298], [11.4, 254], [11.7, 254], [11.8, 298]], D) + "</rect>" +
        stream(rev, 6, 2.2, "#d8ec7a", 2.8, 7.6, 11.6, D);
      return svg("-60 0 520 360", "經皮穿肝膽道引流（PTCD）示意：從正面看軀幹，腫瘤堵住膽管、肝內膽管脹大；在超音波與 X 光導引下，針從右側肋骨間穿過皮膚與肝臟，進入脹大的右側膽管，引流管沿著膽管放到肝門，尾端捲起固定，膽汁流到體外的引流袋",
        "<defs>" + defs2(k) + "</defs>" + anat + needle + tube + labels + tag(-24, 318, "引流袋", { size: 10.5, fill: "#c8e06a" }) + jaund +
        pill(230, 20, "2. 從右側肋骨間進針，穿過肝臟進到脹大的膽管", .26, .62, D, "#7ec8f5") +
        pill(230, 20, "3. 引流管沿膽管放好，膽汁流到體外的引流袋", .62, .98, D, "#7fdcaa"), "care-fig");
    }
    var scope = "M262 -20 C 262 40 266 70 276 104 C 310 120 368 132 378 172 C 386 210 350 234 302 236 C 278 236 264 230 254 226 C 230 222 206 222 194 238 C 184 252 182 266 182 280";
    var scopeG = '<path d="' + scope + '" stroke="#1a1e3a" stroke-width="12" fill="none" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100">' + tl("stroke-dashoffset", [[2.4, 100], [4.6, 0], [10.4, 0], [11.6, 100]], D) + "</path>" +
      '<path d="' + scope + '" stroke="#8a94d0" stroke-width="3" fill="none" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100">' + tl("stroke-dashoffset", [[2.4, 100], [4.6, 0], [10.4, 0], [11.6, 100]], D) + "</path>" +
      '<g opacity="0">' + during(4.6, 10.4, D) + '<circle cx="186" cy="280" r="11" fill="url(#' + k + '-glow)"/></g>';
    var stentP = "M188 284 C 196 278 205 262 205 238 C 206 212 205 192 204 176";
    var stentG = '<path d="' + stentP + '" stroke="#2a7ac8" stroke-width="7" fill="none" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100">' + tl("stroke-dashoffset", [[5.8, 100], [7.4, 0], [11.7, 0], [11.8, 100]], D) + "</path>" +
      '<path d="' + stentP + '" stroke="#9ad8ff" stroke-width="2.5" fill="none" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100">' + tl("stroke-dashoffset", [[5.8, 100], [7.4, 0], [11.7, 0], [11.8, 100]], D) + "</path>";
    var bileFlow = stream("M204 168 C 205 200 206 236 200 266 C 196 276 190 282 180 288", 5, 1.8, "#d8ec7a", 2.8, 7.6, 11.6, D);
    return svg("0 0 460 360", "內視鏡膽道支架（ERBD）示意：從正面看軀幹，十二指腸鏡從嘴巴經過食道、胃，到十二指腸的膽管出口；打顯影劑看清楚狹窄，從出口把支架往上放過腫瘤，膽汁流進腸子",
      "<defs>" + defs2(k) + "</defs>" + anat + scopeG + stentG + bileFlow + labels + jaund +
      '<g opacity="0">' + during(2.4, 11, D) + callout(268, 60, 300, 50, "十二指腸鏡（從嘴巴進來）", { anchor: "start", size: 10.5, fill: "#b8c0f0" }) + "</g>" +
      pill(230, 20, "2. 內視鏡經過食道、胃，到十二指腸的膽管出口", .26, .62, D, "#7ec8f5") +
      pill(230, 20, "3. 支架從出口往上撐開狹窄，膽汁流進腸子", .62, .98, D, "#7fdcaa"), "care-fig");
  }

  /* ---------- 支架的管道剖面（共用）：腫瘤、輸送導管、撐開的金屬網、通過的東西 ---------- */
  function tube3(k, kind) {
    var D = 12;
    var C = {
      esophagus: { w: ["#f2b6be", "#b0606e"], l: ["#2a0e18", "#6a2a3a"], f: "#f6c4ca", dot: "#ffe39a", r: 10, covered: true },
      airway: { w: ["#f0b8be", "#b8707a"], l: ["#0c1630", "#26406a"], f: "#f6efe2", dot: "#d9f0ff", r: 4, breath: true },
      colon: { w: ["#f0c49c", "#b07850"], l: ["#241008", "#5a3420"], f: "#f6d0b0", dot: "#a8784a", r: 9, rev: true }
    }[kind];
    var g = '<linearGradient id="' + k + '-wt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C.w[0] + '"/><stop offset="1" stop-color="' + C.w[1] + '"/></linearGradient>' +
      '<linearGradient id="' + k + '-wb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C.w[1] + '"/><stop offset="1" stop-color="' + C.w[0] + '"/></linearGradient>' +
      '<linearGradient id="' + k + '-lm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C.l[0] + '"/><stop offset=".5" stop-color="' + C.l[1] + '"/><stop offset="1" stop-color="' + C.l[0] + '"/></linearGradient>' +
      '<linearGradient id="' + k + '-ms" gradientUnits="userSpaceOnUse" x1="0" y1="100" x2="0" y2="200"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#e6ecff"/><stop offset=".8" stop-color="#8a94c0"/><stop offset="1" stop-color="#c8d0f0"/></linearGradient>' +
      '<linearGradient id="' + k + '-sf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".5" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient>' +
      '<clipPath id="' + k + '-tc"><rect x="0" y="50" width="460" height="200"/></clipPath>';
    var back = '<rect x="-10" y="96" width="480" height="108" fill="url(#' + k + '-lm)"/>';
    if (kind === "esophagus") back += [116, 134, 166, 184].map(function (y) { return '<path d="M-10 ' + y + " C 80 " + (y - 4) + " 160 " + (y + 4) + " 240 " + y + " S 400 " + (y - 4) + " 470 " + y + '" stroke="' + C.f + '" stroke-width="2" fill="none" opacity=".22"/>'; }).join("");
    if (kind === "colon") for (var h = 0; h < 8; h++) back += '<path d="M' + (20 + h * 62) + " 96 C " + (36 + h * 62) + " 130 " + (36 + h * 62) + " 170 " + (20 + h * 62) + ' 204" stroke="' + C.f + '" stroke-width="4" fill="none" opacity=".3"/>';
    if (kind === "airway") for (var a = 0; a < 14; a++) back += '<rect x="' + (4 + a * 34) + '" y="96" width="14" height="108" rx="6" fill="' + C.f + '" opacity=".14"/>';
    var walls = '<path d="M-10 62 H 470 V 96 H -10 Z" fill="url(#' + k + '-wt)"/><path d="M-10 238 H 470 V 204 H -10 Z" fill="url(#' + k + '-wb)"/>' +
      '<path d="M-10 64 H 470" stroke="#fff" stroke-opacity=".35" stroke-width="2"/><path d="M-10 96 H 470 M-10 204 H 470" stroke="' + C.w[1] + '" stroke-width="2"/>';
    if (kind === "airway") for (var b = 0; b < 14; b++) walls += '<rect x="' + (4 + b * 34) + '" y="64" width="14" height="30" rx="5" fill="' + C.f + '" opacity=".85"/><rect x="' + (4 + b * 34) + '" y="206" width="14" height="30" rx="5" fill="' + C.f + '" opacity=".85"/>';
    if (kind === "colon") for (var c = 0; c < 8; c++) walls += '<path d="M' + (20 + c * 62) + " 62 v 34 M" + (20 + c * 62) + ' 204 v 34" stroke="' + C.w[1] + '" stroke-width="3" opacity=".6"/>';
    function lump(yb, s) {
      var Y = function (dy) { return yb + dy * s; };
      var d = "M156 " + yb + " C 162 " + Y(16) + " 172 " + Y(22) + " 182 " + Y(30) + " C 190 " + Y(44) + " 204 " + Y(50) + " 216 " + Y(44) + " C 226 " + Y(52) + " 242 " + Y(52) + " 252 " + Y(44) +
        " C 264 " + Y(48) + " 278 " + Y(38) + " 284 " + Y(26) + " C 292 " + Y(18) + " 298 " + Y(10) + " 304 " + yb + " Z";
      return '<g transform="translate(0 ' + yb + ')"><g>' + tl(null, [[0, "1 1"], [5, "1 1"], [8, "1 .36"], [11.7, "1 .36"], [12, "1 1"]], D, "scale") + '<g transform="translate(0 ' + (-yb) + ')">' +
        '<path d="' + d + '" fill="url(#' + k + '-tm)" stroke="#e0c8ff" stroke-width="1"/>' +
        [[196, 30], [230, 36], [262, 30], [212, 18], [248, 20]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + Y(p[1]) + '" r="3" fill="#4a1a7a" opacity=".45"/>'; }).join("") + "</g></g></g>";
    }
    var outline = "M138 100 C 146 100 150 112 162 112 L 298 112 C 310 112 314 100 322 100 L 322 200 C 314 200 310 188 298 188 L 162 188 C 150 188 146 200 138 200 Z";
    var lat = "";
    for (var i = -12; i < 26; i++) { var x0 = 120 + i * 11; lat += "M" + x0 + " 96 L " + (x0 + 108) + " 204 M" + (x0 + 108) + " 96 L " + x0 + " 204 "; }
    var expanded = '<clipPath id="' + k + '-so"><path d="' + outline + '"/></clipPath>' +
      '<clipPath id="' + k + '-rv"><rect x="322" y="90" width="0" height="120">' + tl("x", [[0, 322], [5, 322], [8, 136], [11.7, 136], [12, 322]], D) + tl("width", [[0, 0], [5, 0], [8, 190], [11.7, 190], [12, 0]], D) + "</rect></clipPath>" +
      '<g clip-path="url(#' + k + '-rv)"><path d="' + outline + '" fill="' + (C.covered ? "#e6ecff" : "#fff") + '" fill-opacity="' + (C.covered ? ".3" : ".06") + '"/>' +
      '<g clip-path="url(#' + k + '-so)"><path d="' + lat + '" stroke="url(#' + k + '-ms)" stroke-width="1.8" fill="none"/></g>' +
      '<path d="' + outline + '" fill="url(#' + k + '-sf)" stroke="url(#' + k + '-ms)" stroke-width="2"/>' +
      '<ellipse cx="138" cy="150" rx="6" ry="50" fill="none" stroke="#e6ecff" stroke-width="2"/><ellipse cx="322" cy="150" rx="6" ry="50" fill="none" stroke="#e6ecff" stroke-width="2"/></g>';
    var packed = "";
    for (var p = 0; p < 30; p++) { var px = 140 + p * 6; packed += "M" + px + " 143 L " + (px + 6) + " 157 M" + (px + 6) + " 143 L " + px + " 157 "; }
    var delivery = '<g>' + tl(null, [[0, "-360 0"], [2.4, "-360 0"], [4.8, "0 0"], [8.2, "0 0"], [9.4, "-420 0"], [12, "-420 0"]], D, "translate") +
      '<rect x="-200" y="143" width="340" height="14" rx="7" fill="#6a74b0"/><rect x="-200" y="145" width="340" height="3" fill="#b8c0e8" opacity=".7"/>' +
      '<clipPath id="' + k + '-pk"><rect x="136" y="130" width="190" height="40">' + tl("width", [[0, 190], [5, 190], [8, 0], [11.7, 0], [12, 190]], D) + "</rect></clipPath>" +
      '<g clip-path="url(#' + k + '-pk)"><rect x="136" y="141" width="188" height="18" rx="5" fill="#8a94c0"/><path d="' + packed + '" stroke="#f0f4ff" stroke-width="1.2"/></g>' +
      '<path d="M322 141 L 346 150 L 322 159 Z" fill="#c8d0f0"/></g>' +
      '<g opacity="0">' + during(2.2, 9.6, D) + '<path d="M-10 150 H 470" stroke="#e6e9ff" stroke-width="1" stroke-dasharray="3 3" opacity=".7"/></g>';
    // 從肛門那一端放（大腸）：輸送導管與撐開方向左右相反
    if (C.rev) { expanded = '<g transform="translate(460 0) scale(-1 1)">' + expanded + "</g>"; delivery = '<g transform="translate(460 0) scale(-1 1)">' + delivery + "</g>"; }
    var stuck = "", pass = "";
    for (var q = 0; q < 4; q++) stuck += '<circle r="' + C.r + '" fill="' + C.dot + '" opacity=".9"><animateMotion path="' + (C.breath ? "M-20 150 H 128 H -20" : "M-20 150 H 128") + '" dur="2.4s" begin="' + (-q * .6) + 's" repeatCount="indefinite"/></circle>';
    for (var u = 0; u < 7; u++) pass += '<circle r="' + C.r + '" fill="' + C.dot + '" opacity=".9"><animateMotion path="' + (C.breath ? "M-20 150 H 480 H -20" : "M-20 150 H 480") + '" dur="' + (C.breath ? 3.6 : 3) + 's" begin="' + (-u * .5) + 's" repeatCount="indefinite"/></circle>';
    var flowG = '<g opacity="0">' + during(0, 2.4, D) + stuck + "</g>" + '<g opacity="0">' + during(8.6, 11.8, D) + pass + "</g>";
    return "<defs>" + g + '</defs><g clip-path="url(#' + k + '-tc)">' + back + flowG + lump(96, 1) + lump(204, -1) + walls + expanded + delivery + "</g>";
  }
  function stentText(a, b, x, y, s, color, D) { return '<g opacity="0">' + during(a, b, D) + tag(x, y, s, { size: 11.5, fill: color, stroke: color }) + "</g>"; }

  /* 食道：直立的食道，食物從上往下掉進胃；覆膜支架 */
  function stentEso(k) {
    var D = 12;
    var chest = '<path d="M150 0 C 150 30 140 50 100 62 C 60 74 20 90 0 120 L 0 330 L 460 330 L 460 120 C 440 90 400 74 360 62 C 320 50 310 30 310 0 Z" fill="url(#' + k + '-sk)"/>' +
      '<path d="M40 110 C 120 80 340 80 420 110 L 420 330 L 40 330 Z" fill="#26182e" opacity=".9"/>' +
      '<path d="M170 100 C 120 100 70 140 64 220 C 60 280 90 320 130 326 L 170 326 Z" fill="url(#' + k + '-lu)" opacity=".35"/><path d="M290 100 C 340 100 390 140 396 220 C 400 280 370 320 330 326 L 290 326 Z" fill="url(#' + k + '-lu)" opacity=".35"/>' +
      '<path d="M258 196 C 240 196 232 216 240 236 C 248 258 276 274 296 292 C 320 272 344 250 346 222 C 348 198 326 188 306 196 C 296 186 274 186 258 196 Z" fill="url(#' + k + '-ht)" opacity=".45"/>';
    var stomach = '<path d="M206 282 C 232 278 300 280 350 296 C 400 312 420 340 420 340 L 196 340 C 190 318 194 294 206 282 Z" fill="url(#' + k + '-bw)" stroke="#b8707a" stroke-width="1.5"/>' + txt(330, 324, "胃", { fill: "#7a3a4a", size: 12, weight: 700 });
    var tube = '<g transform="translate(323 0) rotate(90) scale(.62)">' + tube3(k, "esophagus") + "</g>";
    return svg("0 0 460 330", "食道支架示意：直立的食道從喉嚨通到胃，腫瘤讓中段變窄、食物卡住；內視鏡從嘴巴把收起來的覆膜支架送到狹窄處，支架從下端一段段撐開，食物就能往下掉進胃",
      "<defs>" + defs2(k) + "</defs>" + chest + tube + stomach +
      tag(126, 40, "食道", { size: 12, fill: "#f6c4ca", stroke: "#f6c4ca" }) +
      stentText(0, 2.4, 372, 150, "腫瘤讓食道變窄，食物卡住", "#d9b8ff", D) +
      stentText(2.4, 5, 372, 150, "內視鏡從嘴巴把支架送下來", "#e6ecff", D) +
      stentText(5, 8.4, 372, 150, "覆膜支架從下端一段段撐開", "#e6ecff", D) +
      stentText(8.6, 11.8, 372, 136, "支架撐開，吞得下", "#7fdcaa", D) + stentText(8.6, 11.8, 372, 164, "坐直吃，飯後坐 30 分鐘", "#ffe39a", D) +
      callout(230, 118, 100, 150, "腫瘤", { anchor: "middle", size: 11, fill: "#d9b8ff" }), "care-fig");
  }

  /* 氣管：氣管分成左右支氣管進到兩側肺；呼吸氣流上下來回，撐開後肺吸得飽 */
  function stentAirway(k) {
    var D = 12;
    var chest = '<path d="M160 0 C 160 26 150 44 112 56 C 70 70 26 86 0 116 L 0 330 L 460 330 L 460 116 C 434 86 390 70 348 56 C 310 44 300 26 300 0 Z" fill="url(#' + k + '-sk)"/>' +
      '<path d="M30 100 C 120 74 340 74 430 100 L 430 330 L 30 330 Z" fill="#141c3e" opacity=".92"/>';
    var breathe = tl(null, [[0, "1 1"], [1.5, "1.025 1.025"], [3, "1 1"], [4.5, "1.025 1.025"], [6, "1 1"], [7.5, "1.025 1.025"], [8.6, "1 1"], [9.6, "1.09 1.09"], [10.6, "1 1"], [11.4, "1.09 1.09"], [12, "1 1"]], D, "scale");
    var lung = function (m) {
      var X = function (x) { return m > 0 ? x : 460 - x; };
      var d = "M" + X(196) + " 150 C " + X(150) + " 120 " + X(80) + " 140 " + X(62) + " 210 C " + X(48) + " 270 " + X(70) + " 320 " + X(120) + " 326 C " + X(160) + " 330 " + X(196) + " 316 " + X(200) + " 270 Z";
      return '<g transform="translate(' + X(150) + ' 240)"><g>' + breathe + '<g transform="translate(' + (-X(150)) + ' -240)"><path d="' + d + '" fill="url(#' + k + '-lu)" opacity=".85"/><path d="' + d + '" fill="url(#' + k + '-alv)"/></g></g></g>';
    };
    var bron = function (d) { return '<path d="' + d + '" stroke="#b8707a" stroke-width="34" fill="none" stroke-linecap="round"/><path d="' + d + '" stroke="#f0b8be" stroke-width="30" fill="none" stroke-linecap="round"/><path d="' + d + '" stroke="#f6efe2" stroke-width="30" stroke-dasharray="7 9" fill="none" opacity=".85"/><path d="' + d + '" stroke="#26406a" stroke-width="16" fill="none" stroke-linecap="round"/>'; };
    var bronchi = bron("M216 226 C 206 248 186 262 160 276") + bron("M244 226 C 254 248 274 262 300 276");
    var air = '<g opacity="0">' + during(8.6, 11.8, D) + [0, 1, 2].map(function (i) { return '<circle r="3.5" fill="#d9f0ff"><animateMotion path="M230 230 C 210 254 186 266 150 282" keyPoints="0;1;0" keyTimes="0;.5;1" calcMode="linear" dur="3.6s" begin="' + (-i * 1.2) + 's" repeatCount="indefinite"/></circle><circle r="3.5" fill="#d9f0ff"><animateMotion path="M230 230 C 250 254 274 266 310 282" keyPoints="0;1;0" keyTimes="0;.5;1" calcMode="linear" dur="3.6s" begin="' + (-i * 1.2 - .6) + 's" repeatCount="indefinite"/></circle>'; }).join("") + "</g>";
    var tube = '<g transform="translate(305 0) rotate(90) scale(.5)">' + tube3(k, "airway") + "</g>";
    return svg("0 0 460 330", "氣道支架示意：氣管往下分成左右支氣管通到兩側的肺；腫瘤讓氣管變窄，呼吸的氣流卡住；支氣管鏡從嘴巴把支架送到狹窄處撐開，氣流順利進出，肺吸得飽",
      "<defs>" + defs2(k) + "</defs>" + chest + lung(1) + lung(-1) + bronchi + tube + air +
      tag(112, 40, "氣管", { size: 12, fill: "#f6efe2", stroke: "#f6efe2" }) + tag(90, 300, "肺", { size: 11, fill: "#ffd0d4" }) +
      stentText(0, 2.4, 360, 110, "腫瘤讓氣管變窄，氣流卡住", "#d9b8ff", D) +
      stentText(2.4, 5, 360, 110, "支氣管鏡從嘴巴送入支架", "#e6ecff", D) +
      stentText(5, 8.4, 360, 110, "支架一段段撐開，推開腫瘤", "#e6ecff", D) +
      stentText(8.6, 11.8, 360, 100, "支架撐開，呼吸順", "#7fdcaa", D) + stentText(8.6, 11.8, 360, 128, "肺可以吸飽氣", "#d9f0ff", D) +
      callout(230, 100, 100, 110, "腫瘤", { anchor: "middle", size: 11, fill: "#d9b8ff" }), "care-fig");
  }

  /* 大腸：左邊看整條大腸的位置（上游脹氣），右邊放大阻塞處；支架從肛門那一端放進去 */
  function stentColon(k) {
    var D = 12;
    var belly = '<path d="M18 40 C 22 18 172 18 182 40 C 198 120 198 220 182 286 L 18 286 C 4 220 4 120 18 40 Z" fill="url(#' + k + '-sk)"/><path d="M30 56 C 70 44 130 44 170 56 C 182 130 182 210 170 272 L 30 272 C 18 210 18 130 30 56 Z" fill="#26182e" opacity=".9"/>';
    var prox = "M56 250 L 56 112 C 56 92 68 84 86 84 L 140 84 C 156 84 162 94 162 110 L 162 178";
    var dist = "M162 178 L 162 214 C 162 234 150 240 136 244 C 118 248 104 254 100 276";
    var colon = '<path d="' + prox + '" stroke="#b07850" stroke-width="28" fill="none" stroke-linecap="round">' + tl("stroke-width", [[0, 28], [8.6, 28], [10.6, 16], [11.7, 16], [12, 28]], D) + "</path>" +
      '<path d="' + prox + '" stroke="#f0c49c" stroke-width="24" fill="none" stroke-linecap="round">' + tl("stroke-width", [[0, 24], [8.6, 24], [10.6, 12], [11.7, 12], [12, 24]], D) + "</path>" +
      '<path d="' + prox + '" stroke="#c89068" stroke-width="24" stroke-dasharray="2 10" fill="none">' + tl("stroke-width", [[0, 24], [8.6, 24], [10.6, 12], [11.7, 12], [12, 24]], D) + "</path>" +
      '<path d="' + dist + '" stroke="#b07850" stroke-width="16" fill="none" stroke-linecap="round"/><path d="' + dist + '" stroke="#f0c49c" stroke-width="12" fill="none" stroke-linecap="round"/>' +
      '<g opacity="0">' + during(0, 8.8, D) + [[60, 150], [100, 86], [150, 86], [162, 140], [58, 210]].map(function (p, i) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="#fff" opacity=".5"><animate attributeName="r" values="3;5;3" dur="' + (1.4 + i * .2) + 's" repeatCount="indefinite"/></circle>'; }).join("") + "</g>" +
      stream(prox + " " + dist.replace("M162 178", "L 162 178"), 6, 3, "#a8784a", 4, 8.6, 11.8, D) +
      '<circle cx="162" cy="178" r="9" fill="url(#' + k + '-tm)"/><circle cx="162" cy="178" r="14" fill="none" stroke="#f0cf86" stroke-width="2" stroke-dasharray="3 3"/>';
    var zoom = '<g transform="translate(200 66) scale(.56)">' + tube3(k, "colon") + "</g>" +
      '<rect x="200" y="94" width="258" height="112" rx="10" fill="none" stroke="#f0cf86" stroke-width="2"/>' + dash(176, 172, 200, 96) + dash(176, 184, 200, 204);
    return svg("0 0 460 300", "大腸支架示意：左邊是整條大腸，腫瘤堵在降結腸，上游的腸子脹氣變粗；右邊放大阻塞處，大腸鏡從肛門那一端把支架送進去撐開，糞便和氣體通過，脹氣消下去",
      "<defs>" + defs2(k) + "</defs>" + belly + colon + zoom +
      tag(100, 18, "大腸", { size: 12, fill: "#f6d0b0", stroke: "#f6d0b0" }) + callout(100, 276, 52, 286, "往肛門", { size: 10, fill: "#f6d0b0" }) +
      stentText(0, 2.4, 330, 40, "腫瘤堵住，上游的腸子脹氣", "#d9b8ff", D) +
      stentText(2.4, 5, 330, 40, "大腸鏡從肛門那一端送入支架", "#e6ecff", D) +
      stentText(5, 8.4, 330, 40, "支架一段段撐開，推開腫瘤", "#e6ecff", D) +
      stentText(8.6, 11.8, 330, 40, "排氣排便，脹氣消下去", "#7fdcaa", D) +
      txt(330, 236, "放大：阻塞的地方", { fill: "#f0cf86", size: 11, weight: 700 }) +
      stentText(8.6, 11.8, 330, 268, "可開刀者：過渡到手術；不能開刀者：長期通暢", "#ffe39a", D), "care-fig");
  }

  /* ---------- PICC：導管沿著上臂靜脈 → 腋靜脈 → 鎖骨下靜脈 → 上腔靜脈 ---------- */
  function picc3(k) {
    var D = 12;
    var body = '<path d="M-10 112 C 30 112 70 110 110 104 C 160 96 220 84 262 80 C 282 74 290 50 290 0 L 350 0 C 350 50 360 74 380 80 C 420 90 450 100 470 110 L 470 330 L 214 330 C 206 270 206 210 214 168 C 200 160 160 164 110 170 C 70 174 30 176 -10 176 Z" fill="url(#' + k + '-sk)"/>' +
      '<path d="M250 96 C 210 100 160 108 120 116" stroke="#fff" stroke-opacity=".3" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<path d="M214 168 C 226 150 236 128 246 110" stroke="#c8957a" stroke-width="1.5" fill="none" opacity=".6"/>';
    var clav = function (d) { return '<path d="' + d + '" stroke="#c8b07a" stroke-width="11" fill="none" stroke-linecap="round"/><path d="' + d + '" stroke="url(#' + k + '-bn)" stroke-width="8" fill="none" stroke-linecap="round"/>'; };
    var bones = clav("M314 94 C 290 98 266 86 236 88") + clav("M326 94 C 350 98 376 86 412 90");
    var heart = '<g opacity=".85" transform="translate(338 236) scale(.62)"><path d="M-24 -58 C -50 -58 -66 -30 -56 -4 C -46 24 -10 44 12 64 C 40 40 70 14 72 -18 C 74 -46 48 -60 26 -50 C 16 -60 -6 -62 -24 -58 Z" fill="url(#' + k + '-ht)"/></g>';
    // 靜脈：同一條路徑，導管就沿著它走
    var veinP = "M-10 160 C 40 160 90 158 130 154 C 170 150 200 140 222 128 C 240 118 262 110 290 108 C 304 108 312 114 316 126 C 318 150 318 176 318 200";
    var vein = function (d, w) { return '<path d="' + d + '" stroke="#3a5aa8" stroke-width="' + (w + 3) + '" fill="none" stroke-linecap="round" opacity=".55"/><path d="' + d + '" stroke="#6a8ae0" stroke-width="' + w + '" fill="none" stroke-linecap="round" opacity=".8"/>'; };
    var veins = vein("M298 0 C 298 40 300 80 302 108", 7) + vein("M430 104 C 390 106 350 110 318 120", 7) + vein(veinP, 9);
    var cathP = "M130 154 C 170 150 200 140 222 128 C 240 118 262 110 290 108 C 304 108 312 114 316 126 C 318 150 318 176 318 196";
    var cath = '<path d="' + cathP + '" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100">' + tl("stroke-dashoffset", [[3.4, 100], [7, 0], [11.7, 0], [11.8, 100]], D) + "</path>" +
      '<circle r="5" fill="#fff" filter="url(#' + k + '-gl)" opacity="0">' + tl("opacity", [[3.4, 0], [3.6, 1], [7, 1], [7.4, 0]], D) +
      '<animateMotion path="' + cathP + '" dur="' + D + 's" repeatCount="indefinite" calcMode="linear" keyPoints="0;0;1;1" keyTimes="0;' + (3.4 / D).toFixed(3) + ";" + (7 / D).toFixed(3) + ';1"/></circle>' +
      '<g opacity="0">' + during(6.8, 11.7, D) + '<circle cx="318" cy="196" r="4" fill="#fff"/><circle cx="318" cy="196" r="9" fill="none" stroke="#fff" stroke-opacity=".6"><animate attributeName="r" values="6;12;6" dur="1.4s" repeatCount="indefinite"/></circle></g>';
    // 穿刺針（短暫）
    var needle = '<g opacity="0">' + during(2.4, 3.6, D) + '<path d="M104 132 L 128 152" stroke="#dfe5fa" stroke-width="2.5" stroke-linecap="round"/><rect x="94" y="122" width="14" height="10" rx="2" fill="#9aa3d8" transform="rotate(40 101 127)"/></g>';
    // 外露段：接頭、雙腔延長管、固定器與透明敷料
    var ext = '<g opacity="0">' + during(7.2, 11.7, D) +
      '<path d="M130 154 C 118 160 104 164 90 160" stroke="#fff" stroke-width="3" fill="none"/>' +
      '<rect x="80" y="153" width="14" height="12" rx="3" fill="#d9dcf5"/>' +
      '<path d="M80 157 C 60 152 44 146 30 140 M80 161 C 60 166 44 170 30 174" stroke="#fff" stroke-width="2.5" fill="none"/>' +
      '<rect x="40" y="139" width="12" height="7" rx="2" fill="#b090e0"/><rect x="40" y="169" width="12" height="7" rx="2" fill="#f0f0f0"/>' +
      '<rect x="22" y="134" width="10" height="10" rx="2" fill="#b090e0"/><rect x="22" y="170" width="10" height="10" rx="2" fill="#e6e9ff"/>' +
      '<rect x="84" y="138" width="62" height="34" rx="8" fill="#fff" fill-opacity=".3" stroke="#fff" stroke-width="1.5"/><path d="M90 144 L 116 144" stroke="#fff" stroke-opacity=".7" stroke-width="2"/></g>';
    var screen = '<g opacity="0">' + during(0, 3.6, D) + '<rect x="12" y="200" width="140" height="92" rx="8" fill="#05081e" stroke="#7ec8f5"/>' +
      '<path d="M82 210 L 36 284 A 70 70 0 0 0 128 284 Z" fill="#3a4060"/><path d="M82 210 L 36 284 A 70 70 0 0 0 128 284 Z" fill="url(#' + k + '-alv)" opacity=".6"/>' +
      '<ellipse cx="82" cy="258" rx="13" ry="10" fill="#05081e"/><path d="M60 228 L 80 254" stroke="#fff" stroke-width="2" opacity="0">' + tl("opacity", [[1.8, 0], [2.4, 1], [3.6, 1], [3.8, 0]], D) + "</path>" +
      txt(82, 306, "超音波：黑色圓圈是靜脈", { fill: "#7ec8f5", size: 10, weight: 700 }) + "</g>";
    return svg("0 0 460 330", "PICC 示意：超音波找到上臂的靜脈，導管從上臂沿著同一條靜脈，經過腋下、鎖骨下方，進到上腔靜脈，尖端停在靠近心臟的位置；外面留一小段導管、雙腔接頭，用固定器與透明敷料貼好",
      "<defs>" + defs2(k) + "</defs>" + body + heart + veins + bones + probe(130, 130, 0, 0, 3.6, D) + needle + cath + ext + screen +
      callout(60, 160, 60, 190, "上臂的靜脈", { anchor: "middle", size: 10.5, fill: "#bfe6ff" }) +
      callout(222, 128, 200, 60, "腋下、鎖骨下的靜脈", { anchor: "middle", size: 10.5, fill: "#bfe6ff" }) +
      callout(318, 196, 380, 300, "尖端：上腔靜脈，靠近心臟", { anchor: "middle", size: 10.5, fill: "#fff" }) +
      '<g opacity="0">' + during(7.2, 11.7, D) + callout(116, 172, 230, 300, "外露導管＋透明敷料，每週換藥", { anchor: "middle", size: 10.5, fill: "#f0cf86" }) + "</g>" +
      pill(300, 22, "1. 超音波找到上臂的靜脈，局部麻醉", 0, .3, D) + pill(300, 22, "2. 導管沿著靜脈一路送到靠近心臟", .3, .6, D, "#7ec8f5") +
      pill(300, 22, "3. 照 X 光確認位置，外面貼透明敷料", .6, .98, D, "#7fdcaa"), "care-fig");
  }

  F.careTx = function (kind) {
    var k = "cT" + kind;
    if (kind === "ptcd" || kind === "erbd") return biliary3(k, kind);
    if (kind === "port") return port2(k);
    if (kind === "picc") return picc3(k);
    if (kind === "stent-esophagus") return stentEso(k);
    if (kind === "stent-airway") return stentAirway(k);
    if (kind === "stent-colon") return stentColon(k);
    var vb = kind === "lp" || kind === "it" ? "0 0 460 330" : kind === "transfusion" || kind === "apheresis" ? "0 0 460 320" : kind === "marrow" ? "0 0 460 330" : kind === "pleural" ? "0 0 460 322" : kind === "ascites" ? "0 0 460 324" : "0 0 460 300";
    var label = { transfusion: "輸血示意：兩位醫護人員掃描手圈與血袋核對身分；血袋掛在點滴架上，點滴室前 15 分鐘慢慢滴，監視器量血壓、體溫、心跳，之後調整到正常速度，每袋 4 小時內輸完", apheresis: "周邊血幹細胞採集示意：先連打幾天白血球生長激素，放大鏡顯示幹細胞從骨髓跑到血液裡；再接上血液分離機，旋轉分層後只收集幹細胞層，其餘血液輸回另一隻手", lp: "腰椎穿刺示意：側面看下背部，脊髓在第一、二腰椎就結束，細針從第三、四或四、五腰椎之間進入，抽取脊髓液", it: "鞘內化療示意：和腰椎穿刺一樣進針，把化療藥直接打進脊髓液", marrow: "骨髓穿刺與切片示意：從後面看骨盆，局部麻醉後，骨髓穿刺針從後腰的髂骨後上棘進入；放大鏡顯示針穿過骨皮質到海綿骨裡的紅骨髓，先抽骨髓液，再取一小段骨髓組織", pleural: "抽胸水示意：病人坐著前趴，從背後看肺與肋骨；超音波找到積水，針沿下一根肋骨的上緣進入，避開肋骨下緣的血管神經；積水流出後，被壓住的肺重新撐開", ascites: "抽腹水示意：從正面看鼓起的肚子，腹壁像一扇窗，看見浮在腹水裡的腸子；超音波找到位置後放入細管，腹水流出，肚子消下去" }[kind] || "";
    return TX[kind] ? svg(vb, label, "<defs>" + defs2(k) + "</defs>" + TX[kind](k), "care-fig") : "";
  };
})(window.Figures);
