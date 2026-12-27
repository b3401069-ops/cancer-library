/* 互動工具：文章資料裡的互動區塊由這裡產生，所有癌別共用。
   每個工具都有「列印版」：printMode 為 true 時改成全部展開的靜態內容。 */
window.Widgets = (function () {
  "use strict";
  var F = window.Figures;
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || "null"); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  // 每篇文章裡的選擇器依出現順序編號，記住使用者選到哪一項（返回時還原）
  var STATE = {}, SCOPE = "", COUNT = 0;
  // 一排選擇按鈕 + 內容面板
  function picker(items, label, render, opts) {
    opts = opts || {};
    var key = SCOPE + ":" + (COUNT++);
    var wrap = el("div", "picker" + (opts.cls ? " " + opts.cls : "")); wrap.dataset.key = key;
    var bar = el("div", "pick"); bar.setAttribute("role", "tablist"); bar.setAttribute("aria-label", label);
    var panel = el("div", "panel"); panel.setAttribute("role", "tabpanel");
    var btns = items.map(function (it, i) {
      var b = el("button", null, opts.btn ? opts.btn(it, i) : it.t); b.type = "button"; b.setAttribute("role", "tab");
      bar.appendChild(b); return b;
    });
    function select(i, user) {
      STATE[key] = i;
      btns.forEach(function (b, j) { b.setAttribute("aria-selected", j === i ? "true" : "false"); });
      // 手機上選單改成可左右滑動的一排時，把選到的按鈕帶進畫面
      if (bar.scrollWidth > bar.clientWidth + 4) bar.scrollLeft = Math.max(0, btns[i].offsetLeft - bar.offsetLeft - 24);
      panel.classList.remove("swap"); void panel.offsetWidth; panel.classList.add("swap");
      panel.innerHTML = ""; var c = render(items[i], i, panel); if (typeof c === "string") panel.innerHTML = c; else if (c) panel.appendChild(c);
      if (opts.footNav && items.length > 1) panel.appendChild(footNav(i));
      if (opts.onSelect) opts.onSelect(i);
      // 已經往下讀到面板中間時，換項目後把畫面帶回這組選單的開頭
      if (user) { var top = wrap.getBoundingClientRect().top, off = window.App ? window.App.barH() : 100; if (top < off) window.scrollTo({ top: scrollY + top - off - 8, behavior: "smooth" }); }
    }
    function footNav(i) {
      var n = el("div", "pk-foot"), prev = items[i - 1], next = items[i + 1];
      var name = function (it) { return it.t || (it[1] && it[1].t) || ""; };
      if (prev) { var p = el("button", "btn-s", "← " + name(prev)); p.type = "button"; p.addEventListener("click", function () { select(i - 1, true); }); n.appendChild(p); } else n.appendChild(el("span"));
      var m = el("button", "btn-s pk-menu", "↑ 回到選單"); m.type = "button";
      m.addEventListener("click", function () { var off = window.App ? window.App.barH() : 100; window.scrollTo({ top: scrollY + wrap.getBoundingClientRect().top - off - 8, behavior: "smooth" }); });
      n.appendChild(m);
      if (next) { var x = el("button", "btn-s", name(next) + " →"); x.type = "button"; x.addEventListener("click", function () { select(i + 1, true); }); n.appendChild(x); } else n.appendChild(el("span"));
      return n;
    }
    btns.forEach(function (b, i) { b.addEventListener("click", function () { select(i, true); }); });
    wrap.append(bar, panel);
    var st = STATE[key]; select(st != null && st < items.length ? st : (opts.start || 0)); return wrap;
  }
  function staticList(items, render) { var w = el("div", "print-stack"); items.forEach(function (it, i) { var p = el("div", "panel"); var c = render(it, i, p); if (typeof c === "string") p.innerHTML = c; else if (c) p.appendChild(c); w.appendChild(p); }); return w; }

  var W = {}, VIDS = {};
  W.beginRender = function (scope) { SCOPE = scope; COUNT = 0; };

  /* ---------- 影片連結卡 ---------- */
  W.setVideos = function (list) { VIDS = {}; (list || []).forEach(function (v) { VIDS[v.n] = v; }); };
  // src：其他癌別的影片（治療小冊依讀者從哪一篇點進來，列出那一癌別的影片）
  function vmap(id) { var a = (window.ARTICLES || {})[id], m = {}; ((a && a.videos) || []).forEach(function (v) { m[v.n] = v; }); return m; }
  function vcards(eps, pm, src) {
    var V = src || VIDS;
    return '<div class="vgrid">' + eps.filter(function (n) { return V[n]; }).map(function (n) {
      var v = V[n], url = "https://www.youtube.com/watch?v=" + v.id;
      return '<a class="vcard" href="' + url + '" target="_blank" rel="noopener" data-yt="' + v.id + '" data-n="' + n + '" data-k="' + (v.k || "") + '" data-t="' + v.t.replace(/"/g, "&quot;") + '"><span class="vc-art" aria-hidden="true">' + (pm ? "" : '<img src="https://i.ytimg.com/vi/' + v.id + '/mqdefault.jpg" alt="" loading="lazy" decoding="async" onerror="this.remove()">') + '<i></i><b>' + (v.b || n) + '</b></span>' +
        '<span class="vc-txt"><small>' + (v.k || "第 " + n + " 集") + '</small><span class="vc-t">' + v.t + "</span>" +
        (pm ? '<span class="vc-u">youtu.be/' + v.id + "</span>" : '<span class="vc-go">' + (EMBED ? "點一下直接播放 ▶" : "在 YouTube 觀看 ↗") + "</span>") + "</span></a>";
    }).join("") + "</div>";
  }
  function vrelated(eps, pm) { return eps && eps.length ? '<div class="vrel"><span class="vrel-h">相關影片</span>' + vcards(eps, pm) + "</div>" : ""; }
  /* ---------- 影片播放視窗 ----------
     正式網站（cancer-library.mingneo.dev 等）點影片卡直接在頁面上播放，使用 youtube-nocookie（不追蹤）；
     claude.ai 預覽版不能嵌入，維持在 YouTube 開啟。播放器只在點開時才載入，關閉即停止播放。 */
  var EMBED = /(^|\.)mingneo\.dev$|\.pages\.dev$|^localhost$|^127\.0\.0\.1$/.test(location.hostname);
  var player = null, playList = [], playIdx = 0, lastFocus = null;
  function openPlayer(cards, i) {
    playList = cards; playIdx = i; lastFocus = document.activeElement;
    if (!player) {
      player = el("div", "yt-modal"); player.setAttribute("role", "dialog"); player.setAttribute("aria-modal", "true"); player.setAttribute("aria-label", "影片播放");
      player.innerHTML = '<div class="yt-box"><div class="yt-top"><div class="yt-title"><small></small><b></b></div><button type="button" class="yt-x" aria-label="關閉影片">✕</button></div>' +
        '<div class="yt-frame"></div><div class="yt-bar"><button type="button" class="btn-s yt-prev">← 上一集</button><a class="yt-ext" target="_blank" rel="noopener">在 YouTube 開啟 ↗</a><button type="button" class="btn-s yt-next">下一集 →</button></div></div>';
      document.body.appendChild(player);
      player.addEventListener("click", function (e) { if (e.target === player) closePlayer(); });
      player.querySelector(".yt-x").addEventListener("click", closePlayer);
      player.querySelector(".yt-prev").addEventListener("click", function () { showClip(playIdx - 1); });
      player.querySelector(".yt-next").addEventListener("click", function () { showClip(playIdx + 1); });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape" && player.classList.contains("on")) closePlayer(); });
    }
    showClip(i); player.classList.add("on"); document.documentElement.classList.add("yt-lock");
    if (window.Music) Music.duck(true); // 看影片時背景音樂暫停
    player.querySelector(".yt-x").focus();
  }
  function showClip(i) {
    if (i < 0 || i >= playList.length) return;
    playIdx = i; var c = playList[i], id = c.dataset.yt;
    player.querySelector(".yt-title small").textContent = c.dataset.k || "第 " + c.dataset.n + " 集";
    player.querySelector(".yt-title b").textContent = c.dataset.t;
    player.querySelector(".yt-frame").innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&playsinline=1" title="' + c.dataset.t.replace(/"/g, "&quot;") + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
    player.querySelector(".yt-ext").href = "https://www.youtube.com/watch?v=" + id;
    player.querySelector(".yt-prev").hidden = i === 0;
    player.querySelector(".yt-next").hidden = i === playList.length - 1;
  }
  function closePlayer() {
    player.classList.remove("on"); player.querySelector(".yt-frame").innerHTML = "";
    document.documentElement.classList.remove("yt-lock"); if (lastFocus && lastFocus.focus) lastFocus.focus();
    if (window.Music) Music.duck(false);
  }
  if (EMBED) document.addEventListener("click", function (e) {
    var c = e.target.closest && e.target.closest(".vcard[data-yt]"); if (!c || document.body.classList.contains("printview")) return;
    if (e.ctrlKey || e.metaKey || e.shiftKey) return; // 想在新分頁開啟時，照原本的連結
    e.preventDefault();
    var cards = [].slice.call(c.closest(".vgrid").querySelectorAll(".vcard[data-yt]"));
    openPlayer(cards, cards.indexOf(c));
  });

  /* ---------- 治療小冊入口 ---------- */
  W.booklets = function (b, pm) {
    var list = (window.TREATMENTS || []).filter(function (t) { return t.cancers === "all" || t.cancers.indexOf(b.cancer) > -1; });
    var w = el("div", "booklets");
    w.innerHTML = (b.title ? '<h4 class="vg-h">' + b.title + "</h4>" : "") + '<div class="bk-grid">' + list.map(function (t) {
      return '<a class="bk-card" href="#' + t.id + '" style="--c:' + t.color + '"><span class="bk-spine" aria-hidden="true">' + F.icon(t.icon, 26) + "</span>" +
        '<span class="bk-txt"><b>' + t.name + "</b><span>" + t.short + "</span></span>" + (pm ? "" : '<span class="bk-go" aria-hidden="true">→</span>') + "</a>";
    }).join("") + "</div>";
    return w;
  };
  function bookLink(id) {
    var t = (window.TREATMENTS || []).filter(function (x) { return x.id === id; })[0];
    return t ? '<a class="bk-link" href="#' + t.id + '">閱讀《' + t.name + "》治療小冊 →</a>" : "";
  }

  /* ---------- 化療週期 ---------- */
  W.cycle = function (b, pm) {
    var tone = function (p) { return "var(--" + (p.tone === "red" ? "red" : p.tone === "amber" ? "amber" : p.tone === "good" ? "good" : "gold") + ")"; };
    var r = function (p) { return "<h4>第 " + p.from + (p.to > p.from ? "–" + p.to : "") + " 天：" + p.t + "</h4><p>" + p.d + "</p>"; };
    if (pm) return staticList(b.phases, r);
    var w = el("div", "tool cycle");
    var bar = '<div class="cy-bar">' + b.phases.map(function (p) {
      return '<i style="flex:' + (p.to - p.from + 1) + ";background:" + tone(p) + '"></i>';
    }).join("") + '<span class="cy-mark"></span></div>';
    w.innerHTML = '<div class="cy-head"><span class="cy-day">第 <b>1</b> 天</span><span class="cy-of">/ ' + b.days + " 天一個週期</span><span class='cy-hint'>← 拖動圓圈看每一天 →</span></div>" + bar +
      '<label class="cy-lbl" for="cy-range-' + b.days + '">拖動選擇第幾天</label><input type="range" id="cy-range-' + b.days + '" min="1" max="' + b.days + '" value="1">' +
      '<div class="cy-ticks" aria-hidden="true">' + (b.ticks || [1, 7, 14, 21]).map(function (d) { return "<span>第 " + d + " 天</span>"; }).join("") + '</div><div class="panel cy-panel" aria-live="polite"></div>';
    if (b.title) w.insertAdjacentHTML("afterbegin", '<h4 class="vg-h">' + b.title + "</h4>");
    var rg = w.querySelector("input[type=range]"), day = w.querySelector(".cy-day b"), mk = w.querySelector(".cy-mark"), pn = w.querySelector(".cy-panel"), last = null;
    function upd() {
      var d = +rg.value, p = b.phases.filter(function (x) { return d >= x.from && d <= x.to; })[0];
      day.textContent = d; mk.style.left = ((d - .5) / b.days * 100) + "%"; mk.style.borderColor = tone(p);
      if (p !== last) { pn.classList.remove("swap"); void pn.offsetWidth; pn.classList.add("swap"); pn.style.borderLeftColor = tone(p); pn.innerHTML = r(p); last = p; }
    }
    rg.addEventListener("input", upd);
    // 直接拖動彩色條上的大圓圈（或點彩色條任一處）；原生滑桿保留給鍵盤與讀屏使用，畫面上不顯示
    var track = w.querySelector(".cy-bar"), drag = false;
    function at(e) { var r = track.getBoundingClientRect(); rg.value = Math.min(b.days, Math.max(1, Math.ceil((e.clientX - r.left) / r.width * b.days))); upd(); }
    track.addEventListener("pointerdown", function (e) { drag = true; track.classList.add("drag"); try { track.setPointerCapture(e.pointerId); } catch (x) {} at(e); e.preventDefault(); });
    track.addEventListener("pointermove", function (e) { if (drag) at(e); });
    ["pointerup", "pointercancel"].forEach(function (t) { track.addEventListener(t, function () { drag = false; track.classList.remove("drag"); }); });
    upd(); return w;
  };

  /* ---------- 手術：切除範圍 ---------- */
  function meter(n, of, label) {
    var d = ""; for (var i = 0; i < of; i++) d += '<i class="' + (i < n ? "on" : "") + '"></i>';
    return '<div class="meter"><span>' + label + '</span><span class="m-dots" aria-label="' + n + " / " + of + '">' + d + "</span></div>";
  }
  // 圖解選單：fig 指定圖解（預設肺部切除範圍）；keep 顯示保留功能的刻度；dl 為額外的說明欄位 [[標題, 內容], ...]
  W.resections = function (b, pm) {
    var fig = F[b.fig || "resection"];
    var r = function (x) {
      return (pm ? "" : '<div class="fig mini-fig">' + fig(x.k) + "</div>") +
        "<h4>" + x.t + "</h4><p>" + x.d + "</p>" + (x.keep != null ? meter(x.keep, 4, b.meter || "保留的肺功能") : "") +
        "<dl>" + (x.fit ? "<dt>適合情況</dt><dd>" + x.fit + "</dd>" : "") + (x.dl || []).map(function (d) { return "<dt>" + d[0] + "</dt><dd>" + d[1] + "</dd>"; }).join("") + "</dl>";
    };
    return pm ? staticList(b.items, r) : picker(b.items, b.label || "選擇切除範圍", r, { cls: "split-pick", footNav: true, onSelect: function () { if (window.App) window.App.watchAnims(); } });
  };
  W.approaches = function (b, pm) {
    var r = function (x) {
      return (pm ? "" : '<div class="fig mini-fig">' + F.approach(x.k) + "</div>") +
        "<h4>" + x.t + "</h4><p>" + x.d + '</p><dl><dt>恢復</dt><dd>' + x.recover + "</dd><dt>費用</dt><dd>" + x.cost + "</dd></dl>";
    };
    return pm ? staticList(b.items, r) : picker(b.items, "選擇手術方式", r, { cls: "split-pick", footNav: true, onSelect: function () { if (window.App) window.App.watchAnims(); } });
  };
  /* ---------- 放射治療技術比較 ---------- */
  W.rttech = function (b, pm) {
    var r = function (x) {
      var cal = ""; for (var i = 0; i < x.n; i++) cal += "<i></i>";
      return (pm ? "" : '<div class="fig mini-fig">' + F.rtTech(x.k, b.site) + "</div>") +
        "<h4>" + x.t + "</h4>" +
        '<div class="rt-cal"><span class="rt-cal-l">治療次數</span><span class="rt-dots' + (x.n > 12 ? " many" : "") + '">' + cal + '</span><span class="rt-cal-t">' + x.sessions + "</span></div>" +
        '<dl class="rt-dl"><dt>劑量形狀</dt><dd>' + x.shape + "</dd><dt>適合情況</dt><dd>" + x.fit + "</dd><dt>健保</dt><dd>" + x.nhi + "</dd></dl>";
    };
    return pm ? staticList(b.items, r) : picker(b.items, "選擇放射治療技術", r, { cls: "split-pick rt-pick", footNav: true, onSelect: function () { if (window.App) window.App.watchAnims(); } });
  };
  /* ---------- 免疫治療的合併方式 ---------- */
  W.combos = function (b) {
    var col = { "免疫": "#6a5cae", "化療": "#a8553a", "抗血管新生": "#2f8a86", "放療": "#c08a2e", "化放療": "#c08a2e", "手術": "#4f78b0", "另一種免疫": "#8a6fd1" };
    var w = el("div", "combos");
    w.innerHTML = (b.title ? '<h4 class="vg-h">' + b.title + "</h4>" : "") + b.items.map(function (c, i) {
      var parts = c.parts.map(function (p) {
        if (p === "+" || p === "→") return '<span class="cb-op">' + p + "</span>";
        return '<span class="cb-pill" style="--pc:' + (col[p] || "#3b418f") + '">' + p + "</span>";
      }).join("");
      return '<div class="cb-row' + (c.common ? " common" : "") + '" style="--d:' + (i * .08) + 's"><div class="cb-eq">' + parts + "</div>" +
        '<div class="cb-txt"><b>' + c.t + "</b><span>" + c.when + "</span></div>" + (c.common ? '<span class="cb-tag">很常見</span>' : "") + "</div>";
    }).join("");
    return w;
  };
  /* ---------- 全身圖：點選部位看副作用 ---------- */
  W.bodymap = function (b, pm) {
    // tags：三列的標題，可自訂（例如淋巴系統圖用「這裡是／淋巴癌在這裡時／怎麼檢查」）
    var tg = b.tags || ["常見表現", "要立即就醫", "怎麼處理"];
    var r = function (x) {
      return '<h4>' + x.t + "</h4>" +
        '<div class="bm-row"><span class="bm-tag ok">' + tg[0] + "</span><p>" + x.common + "</p></div>" +
        '<div class="bm-row"><span class="bm-tag warn">' + tg[1] + "</span><p>" + x.warn + "</p></div>" +
        (x.tip ? '<div class="bm-row"><span class="bm-tag tip">' + tg[2] + "</span><p>" + x.tip + "</p></div>" : "");
    };
    if (pm) return staticList(b.items, r);
    var w = el("div", "bodymap");
    var fig = el("div", "fig bm-fig" + (b.fig ? " bm-wide" : "")); fig.innerHTML = (b.fig && F[b.fig] ? F[b.fig](b.items) : F.body(b.items, b.plain)) + '<p class="bm-hint">' + (b.hint || (b.fig ? "點身上的標籤，看看每個警訊" : "點身上發光的地方")) + "</p>" + (b.fig && b.tap !== false ? '<span class="bm-tap" aria-hidden="true">👆 點點看</span>' : "");
    var side = el("div", "bm-side");
    var chips = el("div", "bm-chips"); chips.setAttribute("role", "group"); chips.setAttribute("aria-label", "選擇身體部位");
    var panel = el("div", "panel bm-panel"); panel.setAttribute("aria-live", "polite");
    var btns = b.items.map(function (x, i) {
      var c = el("button", "bm-chip", x.t); c.type = "button"; c.addEventListener("click", function () { pick(i, true); }); chips.appendChild(c); return c;
    });
    var spots = fig.querySelectorAll(".bm-spot");
    spots.forEach(function (sp) {
      sp.addEventListener("click", function () { b.items.forEach(function (x, i) { if (x.id === sp.dataset.id) pick(i, true); }); });
    });
    // 「點點看」提示本身也可以點：點了就打開第一個部位
    var tap0 = fig.querySelector(".bm-tap"); if (tap0) tap0.addEventListener("click", function () { pick(0, true); });
    function pick(i, user) {
      if (user) { var tp = fig.querySelector(".bm-tap"); if (tp) tp.remove(); }
      btns.forEach(function (c, j) { c.setAttribute("aria-pressed", j === i ? "true" : "false"); });
      spots.forEach(function (sp) { sp.classList.toggle("on", sp.dataset.id === b.items[i].id); });
      panel.classList.remove("swap"); void panel.offsetWidth; panel.classList.add("swap"); panel.innerHTML = r(b.items[i]);
    }
    side.append(chips, panel); w.append(fig, side); pick(0); return w;
  };

  /* ---------- 小測驗 ---------- */
  W.quiz = function (b, pm) {
    var r = function (q, i) { return "<h4>" + (i + 1) + ". " + q.q + "</h4><p><b>答案：" + q.opts[q.a] + "</b>。" + q.why + "</p>"; };
    if (pm) return staticList(b.items, r);
    var w = el("div", "tool quiz"), i = 0, score = 0, answered = false;
    w.innerHTML = '<div class="qz-top"><span class="qz-n"></span><span class="qz-bar"><i></i></span></div><div class="qz-body" aria-live="polite"></div>';
    var body = w.querySelector(".qz-body"), n = w.querySelector(".qz-n"), bar = w.querySelector(".qz-bar i");
    function show() {
      var q = b.items[i]; answered = false;
      n.textContent = "第 " + (i + 1) + " / " + b.items.length + " 題"; bar.style.width = (i / b.items.length * 100) + "%";
      body.innerHTML = '<h4 class="qz-q">' + q.q + '</h4><div class="qz-opts"></div><div class="qz-fb" hidden></div>';
      var box = body.querySelector(".qz-opts"), fb = body.querySelector(".qz-fb");
      q.opts.forEach(function (o, k) {
        var btn = el("button", "qz-opt", o); btn.type = "button";
        btn.addEventListener("click", function () {
          if (answered) return; answered = true;
          var ok = k === q.a; if (ok) score++;
          box.querySelectorAll("button").forEach(function (x, m) { x.disabled = true; if (m === q.a) x.classList.add("right"); else if (m === k) x.classList.add("wrong"); });
          fb.hidden = false; fb.className = "qz-fb " + (ok ? "ok" : "no");
          fb.innerHTML = "<b>" + (ok ? "答對了！" : "再想想看：") + "</b>" + q.why;
          var next = el("button", "btn-p", i < b.items.length - 1 ? "下一題 →" : "看結果"); next.type = "button";
          next.addEventListener("click", function () { i++; if (i < b.items.length) show(); else done(); });
          fb.appendChild(next);
        });
        box.appendChild(btn);
      });
    }
    function done() {
      bar.style.width = "100%"; n.textContent = "完成";
      var all = score === b.items.length;
      body.innerHTML = '<div class="qz-done"><div class="qz-score"><b>' + score + "</b>/" + b.items.length + "</div><p>" +
        (all ? "全部答對，你已經很了解" + (b.topic || "這個主題") + "了！" : "答錯的地方，可以回到前面的章節再看看，或在看診時問問醫療團隊。") + "</p></div>";
      var again = el("button", "btn-s", "再做一次"); again.type = "button"; again.addEventListener("click", function () { i = 0; score = 0; show(); });
      body.querySelector(".qz-done").appendChild(again);
    }
    show(); return w;
  };

  /* ---------- 本院癌症資源中心 ---------- */
  W.resource = function (b) {
    var S = (window.SITE && window.SITE.resource) || null; if (!S) return el("div");
    var w = el("aside", "resource");
    w.innerHTML = '<div class="rs-head"><span class="rs-ico" aria-hidden="true">' + F.icon("heart", 26) + "</span><div><small>" + window.SITE.hospital + "</small><b>" + S.name + "</b>" +
      (S.slogan ? '<span class="rs-slogan">' + S.slogan + "</span>" : "") + "</div></div>" +
      "<p>" + (b.text || S.intro) + "</p>" +
      '<div class="rs-svc">' + S.services.map(function (x) { return '<div class="rs-card"><b>' + x.t + "</b><span>" + x.d + "</span></div>"; }).join("") + "</div>" +
      '<div class="rs-contact">' +
      '<div class="rs-c"><span class="rs-l">個管聯絡電話</span><a class="rs-tel" href="tel:' + S.tel + '">' + S.phone + '</a><span class="rs-ext">分機 ' + S.ext.join("、") + "</span></div>" +
      '<div class="rs-c"><span class="rs-l">LINE 官方帳號</span><a class="rs-line" href="' + S.lineUrl + '" target="_blank" rel="noopener">' + S.line + ' ↗</a><span class="rs-ext">加入好友，隨時詢問</span></div>' +
      '<div class="rs-c"><span class="rs-l">地點</span><b class="rs-place">' + S.place + '</b><button type="button" class="btn-s rs-map-btn" aria-expanded="false">怎麼走？</button></div>' +
      (S.hours ? '<div class="rs-c"><span class="rs-l">服務時間</span><b>' + S.hours + "</b>" + (S.afterHours ? '<span class="rs-ext">' + S.afterHours + "</span>" : "") + "</div>" : "") +
      "</div>" +
      '<div class="rs-map" hidden><div class="fig">' + F.resourceMap() + '</div><p class="rs-route">' + S.route + "</p></div>";
    var btn = w.querySelector(".rs-map-btn"), map = w.querySelector(".rs-map");
    btn.addEventListener("click", function () { map.hidden = !map.hidden; btn.setAttribute("aria-expanded", map.hidden ? "false" : "true"); btn.textContent = map.hidden ? "怎麼走？" : "收起地圖"; });
    return w;
  };

  W.videos = function (b, pm) {
    var w = el("div", "videos");
    if (b.groups) b.groups.forEach(function (g) { w.insertAdjacentHTML("beforeend", '<h4 class="vg-h">' + g.t + "</h4>" + vcards(g.eps, pm, b.from ? vmap(b.from) : null)); });
    else w.innerHTML = (b.title ? '<h4 class="vg-h">' + (b.tag ? '<span class="vg-tag" style="background:' + (((window.CANCERS || []).filter(function (c) { return c.name === b.tag; })[0] || {}).color || "#3d7bb8") + '">' + b.tag + "</span>" : "") + b.title + "</h4>" : "") + vcards(b.eps, pm, b.from ? vmap(b.from) : null);
    return w;
  };

  W.tabs = function (b, pm) {
    var r = function (it) { return (pm ? "<h4>" + it.t + "</h4>" : "") + it.html; };
    return pm ? staticList(b.items, r) : picker(b.items, "分類", r);
  };

  W.risks = function (b) {
    return el("ul", "chips", b.items.map(function (r) { return '<li class="chip"><span class="chip-ico">' + F.icon(r.icon) + "</span><div><b>" + r.t + "</b><span>" + r.d + "</span></div></li>"; }).join(""));
  };
  W.symptoms = function (b) {
    return el("ul", "chips sym", b.items.map(function (r) { return '<li class="chip"><span class="chip-ico">' + F.icon(r.icon) + "</span><div><b>" + r.t + "</b><span>" + r.d + "</span></div></li>"; }).join(""));
  };

  /* ---------- 篩檢資格計算 ---------- */
  W.screening = function (b, pm) {
    if (pm) return el("div");
    if (b.kind === "crc") return crcScreen();
    if (b.kind === "liver") return liverScreen();
    var w = el("form", "tool screen-tool"); w.setAttribute("aria-label", "肺癌篩檢資格檢查");
    w.innerHTML =
      '<div class="row"><span class="lbl">性別</span><div class="seg2" role="radiogroup" aria-label="性別">' +
      '<label><input type="radio" name="sx" id="sx-m" value="m" checked><span>男性</span></label><label><input type="radio" name="sx" id="sx-f" value="f"><span>女性</span></label></div></div>' +
      '<div class="row"><label class="lbl" for="sc-age">年齡</label><div class="num"><button type="button" data-d="-1" data-t="sc-age" aria-label="年齡減一">−</button><input id="sc-age" type="number" inputmode="numeric" min="18" max="100" value="55"><button type="button" data-d="1" data-t="sc-age" aria-label="年齡加一">＋</button><span>歲</span></div></div>' +
      '<div class="row"><span class="lbl">家族史</span><label class="tg"><input type="checkbox" id="sc-fam"><span>父母、子女或兄弟姊妹曾得肺癌</span></label></div>' +
      '<div class="row"><span class="lbl">吸菸</span><div class="seg2" role="radiogroup" aria-label="吸菸狀況">' +
      '<label><input type="radio" name="sm" id="sm-n" value="n" checked><span>從不吸菸</span></label><label><input type="radio" name="sm" id="sm-y" value="y"><span>仍在吸菸</span></label><label><input type="radio" name="sm" id="sm-q" value="q"><span>已戒菸</span></label></div></div>' +
      '<div class="row smk" hidden><label class="lbl" for="sc-ppd">每天幾包</label><div class="num"><button type="button" data-d="-0.5" data-t="sc-ppd" aria-label="減半包">−</button><input id="sc-ppd" type="number" inputmode="decimal" step="0.5" min="0" max="5" value="1"><button type="button" data-d="0.5" data-t="sc-ppd" aria-label="加半包">＋</button><span>包</span></div></div>' +
      '<div class="row smk" hidden><label class="lbl" for="sc-yrs">吸了幾年</label><div class="num"><button type="button" data-d="-1" data-t="sc-yrs" aria-label="減一年">−</button><input id="sc-yrs" type="number" inputmode="numeric" min="0" max="80" value="20"><button type="button" data-d="1" data-t="sc-yrs" aria-label="加一年">＋</button><span>年</span></div></div>' +
      '<div class="row quit" hidden><label class="lbl" for="sc-q">戒菸幾年</label><div class="num"><button type="button" data-d="-1" data-t="sc-q" aria-label="減一年">−</button><input id="sc-q" type="number" inputmode="numeric" min="0" max="80" value="5"><button type="button" data-d="1" data-t="sc-q" aria-label="加一年">＋</button><span>年</span></div></div>' +
      '<div class="result" aria-live="polite"></div>';
    var res = w.querySelector(".result");
    function v(id) { return parseFloat(w.querySelector("#" + id).value) || 0; }
    function calc() {
      var sex = w.querySelector('input[name="sx"]:checked').value, sm = w.querySelector('input[name="sm"]:checked').value, age = v("sc-age");
      w.querySelectorAll(".smk").forEach(function (r) { r.hidden = sm === "n"; });
      w.querySelector(".quit").hidden = sm !== "q";
      var why = [], ok = false;
      if (w.querySelector("#sc-fam").checked) {
        var lo = sex === "m" ? 45 : 40;
        if (age >= lo && age <= 74) { ok = true; why.push("有肺癌家族史，且年齡在 " + lo + "–74 歲"); }
        else why.push("家族史族群的年齡範圍是" + (sex === "m" ? "男性 45" : "女性 40") + "–74 歲");
      }
      var py = 0;
      if (sm !== "n") {
        py = Math.round(v("sc-ppd") * v("sc-yrs") * 10) / 10;
        var quitOk = sm === "y" || v("sc-q") < 15;
        if (age >= 50 && age <= 74 && py >= 20 && quitOk) { ok = true; why.push("重度吸菸者：" + py + " 包-年，年齡 50–74 歲"); }
        else {
          var miss = [];
          if (py < 20) miss.push("吸菸量 " + py + " 包-年（需 20 以上）");
          if (age < 50 || age > 74) miss.push("年齡需 50–74 歲");
          if (!quitOk) miss.push("戒菸已滿 15 年");
          why.push("吸菸族群條件未符合：" + miss.join("、"));
        }
      }
      res.className = "result " + (ok ? "yes" : "no");
      res.innerHTML = ok
        ? '<div class="res-ico">✓</div><div><b>你符合公費肺癌篩檢資格</b><span>' + why.filter(function (x) { return x.indexOf("未") < 0 && x.indexOf("範圍") < 0; }).join("；") + "。可以向門診或國健署合作醫院預約低劑量電腦斷層。</span></div>"
        : '<div class="res-ico">i</div><div><b>目前不符合公費篩檢資格</b><span>' + (why.length ? why.join("；") + "。" : "沒有肺癌家族史，也不是重度吸菸者。") + "有症狀或其他擔心，仍可以和醫師討論是否需要檢查。</span></div>";
      if (sm !== "n") res.innerHTML += '<div class="py">你的吸菸量：<b>' + py + "</b> 包-年</div>";
    }
    w.addEventListener("input", calc); w.addEventListener("change", calc);
    w.addEventListener("submit", function (e) { e.preventDefault(); });
    w.addEventListener("click", function (e) {
      var t = e.target.closest("button[data-d]"); if (!t) return;
      var inp = w.querySelector("#" + t.dataset.t), n = (parseFloat(inp.value) || 0) + parseFloat(t.dataset.d);
      inp.value = Math.max(+inp.min, Math.min(+inp.max, n)); calc();
    });
    calc(); return w;
  };

  /* ---------- 對照卡：某癌別和其他癌別的差異（hi 為要強調的欄） ---------- */
  W.compare = function (b, pm) {
    var w = el("div", "compare" + (pm ? " pm" : "")); if (b.color) w.style.setProperty("--c", b.color);
    var hi = b.hi || 0;
    w.innerHTML = (b.title ? '<div class="cmp-title">' + (b.badge ? '<span class="cmp-badge">' + b.badge + "</span>" : "") + "<b>" + b.title + "</b></div>" : "") +
      '<div class="cmp-grid" style="--cols:' + b.cols.length + '"><span class="cmp-h"></span>' +
      b.cols.map(function (c, i) { return '<span class="cmp-h' + (i === hi || hi === "all" ? " hi" : "") + '">' + c + "</span>"; }).join("") +
      b.rows.map(function (r) {
        return '<span class="cmp-l">' + r[0] + "</span>" + r.slice(1).map(function (c, i) { return '<span class="cmp-c' + (i === hi || hi === "all" ? " hi" : "") + '" data-col="' + b.cols[i] + '">' + c + "</span>"; }).join("");
      }).join("") + "</div>" + (b.note ? '<p class="cmp-note">' + b.note + "</p>" : "");
    return w;
  };

  /* ---------- 運動量評估：說話測試＋自覺費力，以及一週運動紀錄 ----------
     中等強度 1 分鐘算 1 分、費力 1 分鐘算 2 分、輕鬆不計；目標每週 150 分＋肌力訓練 2 天。紀錄只存在使用者自己的瀏覽器。 */
  var RPE = [
    { max: 2, t: "很輕鬆", c: "#7fb4e8", talk: "可以唱歌", ex: "慢慢散步、做家事", tip: "這樣的活動對身體也有好處，但還不算運動量。試著稍微加快速度。", lvl: 0 },
    { max: 4, t: "輕鬆", c: "#6fcf9f", talk: "可以唱歌", ex: "一般速度散步", tip: "再快一點，到「會微喘、還能說話」的程度，就是中等強度。", lvl: 0 },
    { max: 6, t: "中等強度（目標）", c: "#e8c77f", talk: "可以說話，但沒辦法唱歌", ex: "快走、騎腳踏車、游泳、跳舞", tip: "就是這個強度！會微喘、微微流汗，還能和旁邊的人聊天。", lvl: 1 },
    { max: 8, t: "費力", c: "#f0a35e", talk: "只能說幾個字就要換氣", ex: "慢跑、爬山、爬樓梯", tip: "體力好的時候可以，這樣的 1 分鐘可以算 2 分鐘。治療期間不必勉強到這個程度。", lvl: 2 },
    { max: 10, t: "太喘了，請放慢或停下", c: "#e2604e", talk: "幾乎無法說話", ex: "全力衝刺", tip: "請放慢速度休息。如果胸痛、頭暈、心跳很亂，立即停止並就醫。", lvl: 3 }
  ];
  W.exercise = function (b, pm) {
    if (pm) return el("div", "tool", "<h4>怎麼知道運動量夠不夠？</h4><p><b>說話測試</b>：運動時可以說話、但沒辦法唱歌，就是中等強度（自覺費力 0–10 分中的 5–6 分）。</p><p><b>每週目標</b>：中等強度累積 150 分鐘（費力的運動 1 分鐘算 2 分鐘），加上 2 天肌力訓練。體力不好時，從每天 10 分鐘開始，每週比前一週多一點就好。</p>");
    var w = el("div", "tool exer");
    var days = ["一", "二", "三", "四", "五", "六", "日"], key = "exercise-week";
    var data = store(key) || {}; if (!data.d) data = { d: days.map(function () { return { m: 0, i: 1, s: 0 }; }) };
    w.innerHTML =
      '<h4 class="ex-h"><span class="ex-n">1</span>這樣算運動嗎？用「說話測試」評估強度</h4>' +
      '<p class="ex-p">下次運動時，拖動下方的刻度，選出你覺得有多喘（0 是完全不費力、10 是最喘）：</p>' +
      '<div class="ex-rpe"><input type="range" min="0" max="10" value="5" aria-label="自覺費力程度 0 到 10"><div class="ex-scale" aria-hidden="true">' +
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) { return "<span>" + n + "</span>"; }).join("") + '</div></div>' +
      '<div class="ex-out" aria-live="polite"></div>' +
      '<h4 class="ex-h"><span class="ex-n">2</span>記下這一週的活動，看看夠不夠</h4>' +
      '<p class="ex-p">每天填上運動幾分鐘、強度，有做肌力訓練（例如彈力帶、坐站起立、扶牆蹲）就勾選：</p>' +
      '<div class="ex-week"></div>' +
      '<div class="ex-sum"><div class="ex-bar"><span>每週中等強度 150 分鐘</span><div class="ex-track"><i></i></div><b class="ex-min"></b></div>' +
      '<div class="ex-bar"><span>肌力訓練 2 天</span><div class="ex-track str"><i></i></div><b class="ex-str"></b></div>' +
      '<p class="ex-fb" aria-live="polite"></p><button type="button" class="btn-s ex-clear">清除這週紀錄</button></div>';
    // 1. 強度
    var rg = w.querySelector(".ex-rpe input"), out = w.querySelector(".ex-out");
    function rpe() {
      var v = +rg.value, z = RPE.filter(function (r) { return v <= r.max; })[0];
      rg.style.setProperty("--zc", z.c); rg.style.setProperty("--p", (v * 10) + "%");
      out.style.setProperty("--zc", z.c);
      out.innerHTML = '<div class="ex-zone"><span class="ex-dot"></span><b>' + v + " 分：" + z.t + '</b></div><dl><dt>說話測試</dt><dd>' + z.talk + "</dd><dt>像是</dt><dd>" + z.ex + "</dd></dl><p>" + z.tip + "</p>";
    }
    rg.addEventListener("input", rpe); rpe();
    // 2. 一週紀錄
    var wk = w.querySelector(".ex-week"), lv = ["輕鬆", "中等", "費力"];
    days.forEach(function (dname, i) {
      var r = el("div", "ex-day");
      r.innerHTML = '<span class="ex-dn">週' + dname + '</span>' +
        '<div class="num"><button type="button" data-d="-10" aria-label="週' + dname + '減 10 分鐘">−</button><input type="number" inputmode="numeric" min="0" max="300" step="5" aria-label="週' + dname + '運動分鐘"><button type="button" data-d="10" aria-label="週' + dname + '加 10 分鐘">＋</button><span>分</span></div>' +
        '<div class="ex-lv" role="radiogroup" aria-label="週' + dname + '強度">' + lv.map(function (l, j) { return '<button type="button" role="radio" data-i="' + j + '">' + l + "</button>"; }).join("") + "</div>" +
        '<label class="ex-st"><input type="checkbox"><span>肌力</span></label>';
      wk.appendChild(r);
    });
    var rows = wk.querySelectorAll(".ex-day");
    function paint() {
      rows.forEach(function (r, i) {
        var d = data.d[i];
        r.querySelector("input[type=number]").value = d.m;
        r.querySelectorAll(".ex-lv button").forEach(function (x, j) { x.setAttribute("aria-checked", j === d.i ? "true" : "false"); });
        r.querySelector("input[type=checkbox]").checked = !!d.s;
      });
      var pts = 0, light = 0, st = 0;
      data.d.forEach(function (d) { if (d.i === 1) pts += d.m; else if (d.i === 2) pts += d.m * 2; else light += d.m; if (d.s) st++; });
      w.querySelector(".ex-track i").style.width = Math.min(100, pts / 150 * 100) + "%";
      w.querySelector(".ex-track.str i").style.width = Math.min(100, st / 2 * 100) + "%";
      w.querySelector(".ex-min").textContent = pts + " / 150";
      w.querySelector(".ex-str").textContent = st + " / 2 天";
      var fb;
      if (pts >= 150 && st >= 2) fb = "🎉 太棒了！這週已經達到建議的運動量，維持下去。";
      else if (pts >= 150) fb = "有氧運動已經達標！再加上每週 2 天的肌力訓練會更好。";
      else if (pts >= 75) fb = "已經完成一半以上，再多 " + (150 - pts) + " 分鐘就達標。也可以把散步加快到「會微喘」的程度。";
      else if (pts + light > 0) fb = "好的開始！治療期間體力不好很正常，每週比上一週多一點就好。" + (light ? "輕鬆的活動也很有幫助，試著慢慢加快到中等強度。" : "");
      else fb = "從每天散步 10 分鐘開始就很好。填上你這週的活動吧！";
      w.querySelector(".ex-fb").textContent = fb;
      store(key, data);
    }
    wk.addEventListener("click", function (e) {
      var r = e.target.closest(".ex-day"); if (!r) return; var i = [].indexOf.call(rows, r), d = data.d[i];
      var bt = e.target.closest("button[data-d]"); if (bt) { d.m = Math.max(0, Math.min(300, d.m + +bt.dataset.d)); paint(); return; }
      var lvb = e.target.closest(".ex-lv button"); if (lvb) { d.i = +lvb.dataset.i; if (!d.m) d.m = 10; paint(); }
    });
    wk.addEventListener("change", function (e) {
      var r = e.target.closest(".ex-day"); if (!r) return; var i = [].indexOf.call(rows, r), d = data.d[i];
      if (e.target.type === "number") d.m = Math.max(0, Math.min(300, parseInt(e.target.value, 10) || 0));
      if (e.target.type === "checkbox") d.s = e.target.checked ? 1 : 0;
      paint();
    });
    w.querySelector(".ex-clear").addEventListener("click", function () { data = { d: days.map(function () { return { m: 0, i: 1, s: 0 }; }) }; paint(); });
    paint();
    w.insertAdjacentHTML("beforeend", '<p class="ex-note">中等強度 1 分鐘算 1 分、費力 1 分鐘算 2 分，輕鬆的活動不計入。紀錄只存在你自己的手機或電腦裡。正在化療、剛開完刀，或有心臟病、骨頭轉移的人，開始新的運動前請先問醫師。</p>');
    return w;
  };

  /* ---------- 肝癌：B、C 肝篩檢資格與追蹤建議 ---------- */
  function liverScreen() {
    var w = el("form", "tool screen-tool"); w.setAttribute("aria-label", "B、C 型肝炎篩檢與肝癌追蹤建議");
    var risks = [["hb", "B 型肝炎帶原"], ["hc", "C 型肝炎（正在感染，或曾經感染已治癒）"], ["ci", "醫師說過我有肝硬化"], ["fh", "父母、兄弟姊妹或子女得過肝癌"], ["al", "長期喝酒，或有脂肪肝"]];
    w.innerHTML =
      '<div class="row"><label class="lbl" for="lv-age">年齡</label><div class="num"><button type="button" data-d="-1" data-t="lv-age" aria-label="年齡減一">−</button><input id="lv-age" type="number" inputmode="numeric" min="18" max="100" value="50"><button type="button" data-d="1" data-t="lv-age" aria-label="年齡加一">＋</button><span>歲</span></div></div>' +
      '<div class="row"><span class="lbl">身分</span><label class="tg"><input type="checkbox" id="lv-ab"><span>原住民</span></label></div>' +
      '<div class="row lv-risks"><span class="lbl">我的情況</span><div class="lv-chk">' + risks.map(function (r) { return '<label class="tg"><input type="checkbox" id="lv-' + r[0] + '"><span>' + r[1] + "</span></label>"; }).join("") + "</div></div>" +
      '<div class="result" aria-live="polite"></div><div class="result lv-follow" aria-live="polite"></div>';
    var res = w.querySelectorAll(".result");
    function on(id) { return w.querySelector("#lv-" + id).checked; }
    function calc() {
      var age = parseFloat(w.querySelector("#lv-age").value) || 0, lo = on("ab") ? 40 : 45, ok = age >= lo && age <= 79;
      res[0].className = "result " + (ok ? "yes" : "no");
      res[0].innerHTML = ok
        ? '<div class="res-ico">✓</div><div><b>你符合公費 B、C 型肝炎篩檢</b><span>' + lo + "–79 歲" + (on("ab") ? "（原住民）" : "") + "，一生一次免費抽血檢查，不用空腹，可以在成人健康檢查時一起做。已經做過、知道結果的人不需要再做。</span></div>"
        : '<div class="res-ico">i</div><div><b>不在公費 B、C 肝篩檢的年齡範圍</b><span>公費篩檢是 45–79 歲（原住民 40–79 歲）一生一次。不知道自己有沒有 B、C 肝的人，仍可以和醫師討論抽血檢查。</span></div>';
      var f, lvl = "no";
      if (on("ci")) { f = "<b>肝硬化：每 3–6 個月追蹤一次</b><span>腹部超音波＋抽血驗胎兒蛋白。肝硬化是肝癌風險最高的族群，也要依醫師安排照胃鏡檢查食道靜脈曲張。</span>"; lvl = "hi"; }
      else if (on("hb") || on("hc")) { f = "<b>B、C 肝：每 6 個月追蹤一次</b><span>腹部超音波＋抽血驗胎兒蛋白。" + (on("hb") ? "B 肝依醫師評估使用抗病毒藥物，健保有給付。" : "") + (on("hc") ? "C 肝可以用口服抗病毒藥物治癒，健保全面給付；治癒後如果已經有肝纖維化或肝硬化，仍要持續追蹤。" : "") + "</span>"; lvl = "hi"; }
      else if (on("fh") || on("al")) { f = "<b>請和醫師討論追蹤頻率</b><span>" + (on("fh") ? "家族有肝癌，自己也要先確認有沒有 B、C 肝。" : "") + (on("al") ? "戒酒、控制體重與血糖，可以減少肝臟繼續受傷；醫師可能會安排超音波了解肝臟狀況。" : "") + "</span>"; lvl = "mid"; }
      else f = "<b>目前沒有已知的高風險因素</b><span>如果還不知道自己有沒有 B、C 肝，先完成一次篩檢。少喝酒、維持體重，就是保護肝臟最好的方法。</span>";
      res[1].className = "result lv-follow " + (lvl === "hi" ? "warn" : lvl === "mid" ? "mid" : "no");
      res[1].innerHTML = '<div class="res-ico">' + (lvl === "hi" ? "!" : "i") + "</div><div>" + f + "</div>";
    }
    w.addEventListener("input", calc); w.addEventListener("change", calc);
    w.addEventListener("submit", function (e) { e.preventDefault(); });
    w.addEventListener("click", function (e) {
      var t = e.target.closest("button[data-d]"); if (!t) return;
      var inp = w.querySelector("#" + t.dataset.t), n = (parseFloat(inp.value) || 0) + parseFloat(t.dataset.d);
      inp.value = Math.max(+inp.min, Math.min(+inp.max, n)); calc();
    });
    calc(); return w;
  }

  /* ---------- 肝癌分期互動：腫瘤狀況 × 肝功能 → 期別與常見治療 ----------
     資料在文章裡：tumors、funcs 兩組選項；map 以「腫瘤 k + 肝功能 k」查詢，可用 * 當萬用字元（例如 "*C"）。 */
  W.liverstage = function (b, pm) {
    function find(tk, fk) { return b.map[tk + fk] || b.map["*" + fk] || b.map[tk + "*"]; }
    function result(r) {
      return '<div class="ls-stage" style="--sc:' + (r.color || "#e8c77f") + '"><small>' + (r.code || "") + "</small><b>" + r.stage + "</b></div>" +
        '<h4 class="ls-h">常見的治療方向</h4><ul class="ls-tx">' + r.tx.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>" +
        (r.note ? '<p class="ls-note">' + r.note + "</p>" : "") + (r.book && !pm ? bookLink(r.book) : "");
    }
    if (pm) return staticList(b.tumors.map(function (t) { return t; }), function (t) {
      return "<h4>" + t.t + "（肝功能良好）</h4>" + result(find(t.k, "A"));
    });
    var w = el("div", "tool lstage"), tk = b.tumors[0].k, fk = b.funcs[0].k;
    w.innerHTML = '<div class="ls-fig fig"></div><div class="ls-side">' +
      '<div class="ls-q"><span class="ls-l">① 腫瘤狀況</span><div class="ls-btns ls-t" role="radiogroup" aria-label="腫瘤狀況">' + b.tumors.map(function (t) { return '<button type="button" role="radio" data-k="' + t.k + '">' + t.t + "</button>"; }).join("") + "</div></div>" +
      '<div class="ls-q"><span class="ls-l">② 肝功能</span><div class="ls-btns ls-f" role="radiogroup" aria-label="肝功能">' + b.funcs.map(function (f) { return '<button type="button" role="radio" data-k="' + f.k + '"><b>' + f.t + "</b><small>" + f.d + "</small></button>"; }).join("") + "</div></div>" +
      '<div class="panel ls-res" aria-live="polite"></div></div>';
    var fig = w.querySelector(".ls-fig"), res = w.querySelector(".ls-res");
    function upd() {
      w.querySelectorAll(".ls-t button").forEach(function (x) { x.setAttribute("aria-checked", x.dataset.k === tk ? "true" : "false"); });
      w.querySelectorAll(".ls-f button").forEach(function (x) { x.setAttribute("aria-checked", x.dataset.k === fk ? "true" : "false"); });
      fig.innerHTML = F.liverMini(tk, fk);
      res.classList.remove("swap"); void res.offsetWidth; res.classList.add("swap");
      res.innerHTML = result(find(tk, fk));
    }
    w.addEventListener("click", function (e) {
      var x = e.target.closest(".ls-btns button"); if (!x) return;
      if (x.closest(".ls-t")) tk = x.dataset.k; else fk = x.dataset.k; upd();
    });
    upd(); return w;
  };

  /* ---------- 大腸癌篩檢資格（糞便潛血檢查） ---------- */
  function crcScreen() {
    var w = el("form", "tool screen-tool"); w.setAttribute("aria-label", "大腸癌篩檢資格檢查");
    w.innerHTML =
      '<div class="row"><label class="lbl" for="cr-age">年齡</label><div class="num"><button type="button" data-d="-1" data-t="cr-age" aria-label="年齡減一">−</button><input id="cr-age" type="number" inputmode="numeric" min="18" max="100" value="50"><button type="button" data-d="1" data-t="cr-age" aria-label="年齡加一">＋</button><span>歲</span></div></div>' +
      '<div class="row"><span class="lbl">家族史</span><label class="tg"><input type="checkbox" id="cr-fam"><span>父母、子女或兄弟姊妹曾得大腸直腸癌</span></label></div>' +
      '<div class="row"><span class="lbl">症狀</span><label class="tg"><input type="checkbox" id="cr-sym"><span>最近有血便、排便習慣改變、糞便變細或不明原因貧血</span></label></div>' +
      '<div class="result" aria-live="polite"></div>';
    var res = w.querySelector(".result");
    function calc() {
      var age = parseFloat(w.querySelector("#cr-age").value) || 0, fam = w.querySelector("#cr-fam").checked, sym = w.querySelector("#cr-sym").checked;
      var ok = (age >= 45 && age <= 74) || (fam && age >= 40 && age <= 44), html;
      if (ok) html = '<div class="res-ico">✓</div><div><b>你符合公費大腸癌篩檢資格</b><span>' + (age < 45 ? "有大腸直腸癌家族史，40–44 歲也可以篩檢。" : "45–74 歲民眾可以篩檢。") + "每 2 年一次免費糞便潛血檢查，可以在健保特約的醫院、診所或衛生所領取採便管。</span></div>";
      else html = '<div class="res-ico">i</div><div><b>目前不在公費篩檢的年齡範圍</b><span>' + (age > 74 ? "75 歲以上是否需要檢查，請和醫師討論。" : age >= 40 ? "40–44 歲需要有大腸直腸癌家族史才符合。" : "公費篩檢從 45 歲開始（有家族史從 40 歲）。") + (fam ? "有家族史的人，可以和醫師討論是否直接安排大腸鏡。" : "") + "</span></div>";
      if (sym) html += '<div class="py"><b>有症狀不用等篩檢</b>：請直接看腸胃科或大腸直腸外科，由醫師安排檢查。</div>';
      res.className = "result " + (ok ? "yes" : "no"); res.innerHTML = html;
    }
    w.addEventListener("input", calc); w.addEventListener("change", calc);
    w.addEventListener("submit", function (e) { e.preventDefault(); });
    w.addEventListener("click", function (e) {
      var t = e.target.closest("button[data-d]"); if (!t) return;
      var inp = w.querySelector("#" + t.dataset.t), n = (parseFloat(inp.value) || 0) + parseFloat(t.dataset.d);
      inp.value = Math.max(+inp.min, Math.min(+inp.max, n)); calc();
    });
    calc(); return w;
  }

  /* ---------- 檢查旅程 ---------- */
  W.journey = function (b, pm) {
    var r = function (s, i) {
      return '<div class="j-head"><span class="j-ico">' + F.icon(s.icon, 28) + '</span><div><small>第 ' + (i + 1) + " 站</small><h4>" + s.t + "</h4></div></div><p>" + s.d +
        '</p><dl><dt>會有什麼感覺</dt><dd>' + s.feel + "</dd><dt>需要準備什麼</dt><dd>" + s.prep + "</dd></dl>";
    };
    if (pm) return staticList(b.items, r);
    var w = el("div", "journey"); w.style.setProperty("--n", b.items.length);
    var track = el("div", "j-track"); track.setAttribute("aria-hidden", "true");
    track.innerHTML = '<div class="j-line"><i></i></div>';
    var p = picker(b.items, "檢查站", r, {
      cls: "j-pick",
      btn: function (s, i) { return '<span class="j-dot">' + F.icon(s.icon, 22) + "</span><span class=\"j-t\">" + (s.s || s.t) + "</span>"; },
      onSelect: function (i) { track.style.setProperty("--p", (i / (b.items.length - 1)).toFixed(3)); }
    });
    w.append(track, p);
    var nav = el("div", "j-nav"), prev = el("button", "btn-s", "← 上一站"), next = el("button", "btn-s", "下一站 →");
    prev.type = next.type = "button";
    var btns = p.querySelectorAll(".pick button");
    function cur() { var c = 0; btns.forEach(function (b, i) { if (b.getAttribute("aria-selected") === "true") c = i; }); return c; }
    prev.addEventListener("click", function () { btns[Math.max(0, cur() - 1)].click(); });
    next.addEventListener("click", function () { btns[Math.min(btns.length - 1, cur() + 1)].click(); });
    nav.append(prev, next); w.appendChild(nav);
    return w;
  };

  W.tnm = function (b) {
    return el("div", "tnm", b.items.map(function (x) { return '<div class="tnm-c"><span class="tnm-k">' + x.k + "</span><b>" + x.t + "</b><span>" + x.d + "</span></div>"; }).join(""));
  };

  /* ---------- 分期地圖 ---------- */
  W.stagemap = function (b, pm) {
    var r = function (s) { return "<h4>" + s.t + "</h4><p>" + s.d + '</p><div class="tx"><b>常見治療方向：</b>' + s.tx + "</div>"; };
    if (pm) return staticList(b.items, r);
    var w = el("div", "stagewrap");
    var fig = el("div", "stagefig"); fig.innerHTML = (F[b.fig] || F.stagemap)();
    var svg = fig.querySelector("svg");
    var p = picker(b.items, "選擇期別", r, {
      cls: "stage-pick",
      btn: function (s) { return s.t.replace("第 ", "").replace(" 期", "") + "<small>期</small>"; },
      start: 1,
      onSelect: function (i) { svg.setAttribute("data-stage", b.items[i].k); }
    });
    var info = el("div", "stage-side"); info.appendChild(p);
    w.append(fig, info); return w;
  };

  /* ---------- 治療路徑 ---------- */
  W.paths = function (b, pm) {
    var r = function (p) {
      return "<h4>" + p.t + '</h4><span class="goal">' + p.goal + '</span><ol class="flow">' + p.steps.map(function (s) { return "<li>" + s + "</li>"; }).join("") + '</ol><p class="alt">' + p.alt + "</p>" + vrelated(p.eps, pm) + (p.book && !pm ? bookLink(p.book) : "");
    };
    return pm ? staticList(b.items, r) : picker(b.items, b.label || "選擇病情階段", r, { cls: "path-pick sticky-pick", footNav: true });
  };

  /* ---------- 亞型探索（淋巴癌）：每一型的生長速度、治療方向、相關影片 ----------
     items：{ t, short, pace: 1 慢｜2 中｜3 快, d, goal, steps[], alt, eps[], book } */
  W.subtypes = function (b, pm) {
    var PACE = ["", "慢慢長（惰性）", "中等", "長得快（侵襲性）"];
    var r = function (s) {
      var m = '<span class="pace p' + s.pace + '" aria-label="生長速度：' + PACE[s.pace] + '"><i></i><i></i><i></i><em>' + PACE[s.pace] + "</em></span>";
      return "<h4>" + s.t + "</h4>" + '<div class="sub-meta">' + m + '<span class="goal">' + s.goal + "</span></div><p>" + s.d + '</p><ol class="flow">' +
        s.steps.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ol>" + (s.alt ? '<p class="alt">' + s.alt + "</p>" : "") + vrelated(s.eps, pm) + (s.book && !pm ? bookLink(s.book) : "");
    };
    return pm ? staticList(b.items, r) : picker(b.items, b.label || "選擇淋巴癌的類型", r, {
      cls: "sub-pick", footNav: true,
      btn: function (s) { return "<b>" + s.t + "</b><small>" + s.short + "</small>"; }
    });
  };

  /* ---------- 治療機轉 ---------- */
  W.mechanisms = function (b, pm) {
    var r = function (m) {
      var d = el("div", "mech");
      // m.fig 可指定其他圖解（例如大腸手術用 colonSeg），m.arg 為傳入參數
      var fig = el("div", "mech-fig"); if (!pm) fig.innerHTML = m.fig && F[m.fig] ? F[m.fig](m.arg) : F.mech[m.id] ? F.mech[m.id]() : "";
      var t = el("div", "mech-txt",
        "<h4>" + m.t + '<small>' + m.short + "</small></h4>" +
        '<dl><dt>怎麼作用</dt><dd>' + m.how + "</dd><dt>怎麼進行</dt><dd>" + m.when + "</dd><dt>常見副作用</dt><dd>" + m.se + '</dd><dt>小提醒</dt><dd>' + m.tip + "</dd></dl>" + (m.book && !pm ? bookLink(m.book) : "") + vrelated(m.eps, pm));
      if (!pm) d.appendChild(fig); d.appendChild(t);
      // extra：只屬於這一項治療的補充區塊（例如大腸直腸癌免疫治療的對照卡），放在這一頁的下方
      if (m.extra && W[m.extra.type]) { var x = W[m.extra.type](m.extra, pm); x.classList.add("mech-extra"); d.appendChild(x); }
      return d;
    };
    if (pm) return staticList(b.items, r);
    var pk = picker(b.items, "選擇治療方式", r, {
      cls: "mech-pick sticky-pick", footNav: true,
      btn: function (m) { return "<b>" + m.t + "</b><small>" + m.short + "</small>"; },
      onSelect: function () { if (window.App) window.App.watchAnims(); }
    });
    // 左側動畫在閱讀右側文字時固定在畫面上：記下上方選單的高度，給 CSS 計算黏住的位置
    var bar = pk.querySelector(".pick");
    function setH() { pk.style.setProperty("--pickh", bar.offsetHeight + "px"); }
    if (window.ResizeObserver) new ResizeObserver(setH).observe(bar); else window.addEventListener("resize", setH);
    return pk;
  };

  /* ---------- 檢查與處置（照護指南）----------
     每一項：t 名稱、short 副標、fig（F.careTx 的參數）、why 為什麼要做、steps 過程、feel 會痛嗎／要多久、after 做完注意、warn 立即就醫、eps 相關影片。
     版面沿用 mechanisms：桌機左側動畫固定、右側文字；上方選單依項目數量平均分欄。 */
  W.procs = function (b, pm) {
    var li = function (x) { return "<li>" + x + "</li>"; };
    var r = function (p) {
      var d = el("div", "mech proc");
      var fig = el("div", "mech-fig"); if (!pm && F.careTx) fig.innerHTML = F.careTx(p.fig);
      var t = el("div", "mech-txt",
        "<h4>" + p.t + "<small>" + p.short + "</small></h4>" +
        '<dl><dt>為什麼要做</dt><dd>' + p.why + "</dd>" +
        '<dt>當天怎麼進行</dt><dd><ol class="flow">' + p.steps.map(li).join("") + "</ol></dd>" +
        "<dt>會痛嗎？要多久？</dt><dd>" + p.feel + "</dd>" +
        '<dt>做完要注意</dt><dd><ul class="l">' + p.after.map(li).join("") + "</ul></dd></dl>" +
        (p.warn ? '<aside class="call danger proc-warn"><span class="call-ico" aria-hidden="true">!</span><div><h4>出現這些情況，請立即就醫</h4><ul class="l">' + p.warn.map(li).join("") + "</ul></div></aside>" : "") +
        vrelated(p.eps, pm));
      if (!pm) d.appendChild(fig); d.appendChild(t);
      return d;
    };
    if (pm) return staticList(b.items, r);
    var pk = picker(b.items, b.label || "選擇處置", r, {
      cls: "mech-pick sticky-pick proc-pick", footNav: true,
      btn: function (p) { return "<b>" + p.t + "</b><small>" + p.short + "</small>"; },
      onSelect: function () { if (window.App) window.App.watchAnims(); }
    });
    pk.style.setProperty("--n", b.items.length);
    var bar = pk.querySelector(".pick");
    function setH() { pk.style.setProperty("--pickh", bar.offsetHeight + "px"); }
    if (window.ResizeObserver) new ResizeObserver(setH).observe(bar); else window.addEventListener("resize", setH);
    return pk;
  };

  /* ---------- 問題清單 ---------- */
  W.checklist = function (b, pm) {
    var key = "check-" + b.id, saved = store(key) || {};
    var ul = el("ul", "checklist");
    b.items.forEach(function (q, i) {
      var li = el("li"); var id = b.id + "-" + i;
      li.innerHTML = '<input type="checkbox" id="' + id + '"' + (saved[i] ? " checked" : "") + (pm ? " disabled" : "") + '><label for="' + id + '"><span class="box" aria-hidden="true"></span>' + q + "</label>";
      ul.appendChild(li);
    });
    if (pm) return ul;
    var w = el("div", "tool");
    var foot = el("div", "check-foot");
    var count = el("span"), clear = el("button", "btn-s", "清除勾選"); clear.type = "button";
    function upd() { var n = ul.querySelectorAll("input:checked").length; count.textContent = n ? "已勾選 " + n + " 題，看診時打開這頁給醫師看" : "勾選你想問的問題"; }
    ul.addEventListener("change", function () { var s = {}; ul.querySelectorAll("input").forEach(function (x, i) { if (x.checked) s[i] = 1; }); store(key, s); upd(); });
    clear.addEventListener("click", function () { ul.querySelectorAll("input").forEach(function (x) { x.checked = false; }); store(key, {}); upd(); });
    foot.append(count, clear); w.append(ul, foot); upd(); return w;
  };

  /* ---------- 紅黃綠燈 ---------- */
  W.triage = function (b, pm) {
    var levels = [["red", b.red], ["yellow", b.yellow], ["green", b.green]];
    var S = window.SITE && window.SITE.resource;
    var call = S ? '<p class="tri-call">個管聯絡電話：<a href="tel:' + S.tel + '">' + S.phone + "</a> 分機 " + S.ext.join("、") + (S.hours ? "（" + S.hours + "）" : "") + (S.afterHours ? '<span class="tri-after">' + S.afterHours + "</span>" : "") + "</p>" : "";
    var r = function (lv) { return '<div class="tri-' + lv[0] + '"><h4>' + lv[1].t + '</h4><ul>' + lv[1].items.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>" + (lv[0] === "yellow" ? call : "") + "</div>"; };
    if (pm) return staticList(levels, r);
    var w = el("div", "triage");
    var p = picker(levels, "症狀分級", r, {
      cls: "tri-pick",
      btn: function (lv) { return '<span class="lamp lamp-' + lv[0] + '"></span><span>' + lv[1].t.split("：")[0] + "</span>"; }
    });
    w.appendChild(p); return w;
  };

  /* ---------- 副作用選單 ---------- */
  W.sidefx = function (b, pm) {
    var r = function (g) {
      return (pm ? "<h4>" + g.t + "</h4>" : "") + '<dl class="fx">' + g.list.map(function (x) { return "<dt>" + x[0] + "</dt><dd>" + x[1] + "</dd>"; }).join("") + "</dl>";
    };
    return pm ? staticList(b.items, r) : picker(b.items, "選擇治療方式", r);
  };

  /* ---------- 戒菸時間軸 ---------- */
  W.quit = function (b) {
    var w = el("div", "quit");
    var ol = el("ol", "quit-line");
    b.items.forEach(function (x, i) { ol.appendChild(el("li", null, '<span class="q-t">' + x[0] + '</span><span class="q-d">' + x[1] + "</span>")); });
    w.appendChild(ol);
    if (b.note) w.appendChild(el("p", "note", b.note));
    return w;
  };

  /* ---------- 噘嘴呼吸 ---------- */
  W.breathe = function (b, pm) {
    if (pm) return el("p", null, "練習方法：用鼻子吸氣 2 秒，噘嘴慢慢吐氣 4 秒，重複 5–10 次。");
    var w = el("div", "tool breath");
    w.innerHTML = '<div class="b-fig fig">' + F.pursed() + '</div>' +
      '<div class="b-side"><div class="b-cue" aria-live="polite">準備好了嗎？</div>' +
      '<div class="b-ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" class="b-track"/><circle cx="60" cy="60" r="52" class="b-prog"/></svg><span class="b-count">6</span><small class="b-unit">回</small></div>' +
      '<div class="b-dots" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>' +
      '<button type="button" class="btn-p" id="breath-go">開始練習</button><span class="b-round">吸 2 秒、吐 4 秒，共 6 回</span></div>';
    var svg = w.querySelector(".pursed-fig"), cue = w.querySelector(".b-cue"), cnt = w.querySelector(".b-count"), unit = w.querySelector(".b-unit"),
        prog = w.querySelector(".b-prog"), dots = w.querySelectorAll(".b-dots i"), go = w.querySelector("#breath-go"), rd = w.querySelector(".b-round");
    var C = 2 * Math.PI * 52, timer = null, running = false;
    prog.style.strokeDasharray = C; prog.style.strokeDashoffset = C;
    svg.classList.add("idle");
    function ring(sec) {
      prog.style.transition = "none"; prog.style.strokeDashoffset = C; void prog.getBoundingClientRect();
      prog.style.transition = "stroke-dashoffset " + sec + "s linear"; prog.style.strokeDashoffset = 0;
    }
    function stop(done) {
      running = false; clearInterval(timer); svg.setAttribute("class", "anim pursed-fig idle"); go.textContent = done ? "再練一次" : "開始練習";
      cue.textContent = done ? "完成了，做得很好！" : "準備好了嗎？"; cnt.textContent = "6"; unit.textContent = "回";
      prog.style.transition = "none"; prog.style.strokeDashoffset = C; rd.textContent = "吸 2 秒、吐 4 秒，共 6 回";
      dots.forEach(function (d) { d.className = done ? "on" : ""; });
    }
    go.addEventListener("click", function () {
      if (running) return stop(false);
      running = true; go.textContent = "停止";
      var round = 1, phase = "in", left = 2;
      function show(start) {
        svg.setAttribute("class", "anim pursed-fig " + phase);
        cue.textContent = phase === "in" ? "用鼻子吸氣" : "噘嘴慢慢吐氣"; cue.className = "b-cue " + phase;
        cnt.textContent = left; unit.textContent = "秒"; rd.textContent = "第 " + round + " / 6 回";
        dots.forEach(function (d, i) { d.className = i < round - 1 ? "on" : (i === round - 1 ? "now" : ""); });
        if (start) ring(phase === "in" ? 2 : 4);
      }
      show(true);
      timer = setInterval(function () {
        left--;
        if (left <= 0) {
          if (phase === "in") { phase = "out"; left = 4; }
          else { round++; if (round > 6) return stop(true); phase = "in"; left = 2; }
          return show(true);
        }
        show(false);
      }, 1000);
    });
    return w;
  };

  return W;
})();
