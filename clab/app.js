/* ===================== 画面の組み立てと操作 ===================== */
(function () {
  "use strict";

  const KW = new Set(["int", "char", "void", "return", "if", "else", "for", "while", "do", "struct",
    "typedef", "const", "switch", "case", "break", "default", "sizeof", "unsigned", "long", "NULL"]);
  const FN = new Set(["printf", "fprintf", "scanf", "sscanf", "malloc", "free", "exit", "atoi",
    "cons", "length", "insert", "delete", "reverse", "push", "pop", "enqueue", "dequeue",
    "min_index", "selection_sort", "insertion_sort", "bubble_sort", "partition", "quick_sort",
    "merge", "merge_sort", "linear_search", "binary_search", "check", "match", "eval", "main"]);

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  /* ---------- C のかんたんな色づけ ---------- */
  function hlLine(line, state) {
    let out = "", i = 0;
    if (state.inc) out += '<span class="tok-c">';
    while (i < line.length) {
      if (state.inc) {
        const e = line.indexOf("*/", i);
        if (e < 0) { out += esc(line.slice(i)); i = line.length; }
        else { out += esc(line.slice(i, e + 2)) + "</span>"; i = e + 2; state.inc = false; }
        continue;
      }
      const ch = line[i];
      if (ch === "/" && line[i + 1] === "*") { state.inc = true; out += '<span class="tok-c">'; i += 2; continue; }
      if (ch === '"' || ch === "'") {
        let j = i + 1;
        while (j < line.length) { if (line[j] === "\\") { j += 2; continue; } if (line[j] === ch) { j++; break; } j++; }
        out += '<span class="tok-s">' + esc(line.slice(i, j)) + "</span>"; i = j; continue;
      }
      if (ch >= "0" && ch <= "9" && !/[A-Za-z_0-9]/.test(line[i - 1] || "")) {
        let j = i; while (j < line.length && /[0-9A-Za-z.]/.test(line[j])) j++;
        out += '<span class="tok-n">' + esc(line.slice(i, j)) + "</span>"; i = j; continue;
      }
      if (/[A-Za-z_#]/.test(ch)) {
        let j = i; while (j < line.length && /[A-Za-z_0-9#]/.test(line[j])) j++;
        const w = line.slice(i, j);
        const cls = w[0] === "#" ? "tok-k" : KW.has(w) ? "tok-k" : FN.has(w) ? "tok-f" : null;
        out += cls ? '<span class="' + cls + '">' + esc(w) + "</span>" : esc(w);
        i = j; continue;
      }
      out += esc(ch); i++;
    }
    if (state.inc) out += "</span>";
    return out;
  }
  function renderCode(src) {
    const state = { inc: false };
    return src.replace(/\n$/, "").split("\n").map(function (ln, i) {
      return '<div class="cl" data-line="' + (i + 1) + '"><span class="ln">' + (i + 1) + '</span><span class="src">' + hlLine(ln, state) + "</span></div>";
    }).join("");
  }

  /* ---------- 図の描画 ---------- */
  const PCLASS = { i: "i", j: "j", k: "k", m: "k", p: "x", q: "x", l: "x", lo: "i", hi: "j", mid: "k", n: "x", next: "j", prev: "i" };
  function pcls(name) { return PCLASS[name] || "x"; }

  function panelArray(p) {
    const cells = p.cells || [], marks = p.marks || {}, ptrs = p.ptrs || {};
    let maxIdx = cells.length - 1;
    const byIdx = {};
    Object.keys(ptrs).forEach(function (k) {
      const v = ptrs[k];
      if (typeof v === "number" && v >= 0) { if (v > maxIdx) maxIdx = v; (byIdx[v] = byIdx[v] || []).push(k); }
    });
    let h = '<div><div class="viz-title">' + esc(p.title || "") + '</div><div class="arow">';
    for (let i = 0; i <= Math.max(maxIdx, 0); i++) {
      const has = i < cells.length && cells[i] !== null && cells[i] !== undefined;
      const mk = marks[i] ? " m-" + marks[i] : (has ? "" : " m-empty");
      const lab = (byIdx[i] || []).map(function (nm) { return '<span class="ptr p-' + pcls(nm) + '">' + esc(nm) + "↓</span>"; }).join(" ");
      h += '<div class="acell"><div class="ptr">' + lab + '</div><div class="box' + mk + '">' + (has ? esc(cells[i]) : "") + '</div><div class="idx">' + i + "</div></div>";
    }
    h += "</div>";
    if (p.bars) {
      const nums = cells.filter(function (x) { return typeof x === "number"; });
      const lo = Math.min.apply(null, nums.concat([0])), hi = Math.max.apply(null, nums.concat([1]));
      const span = (hi - lo) || 1;
      h += '<div class="bars" style="margin-top:8px">' + cells.map(function (v, i) {
        const pct = typeof v === "number" ? 12 + 88 * (v - lo) / span : 0;
        return '<div class="bar' + (marks[i] ? " m-" + marks[i] : "") + '" style="height:' + pct.toFixed(1) + '%"></div>';
      }).join("") + "</div>";
    }
    return h + "</div>";
  }

  function panelStack(p) {
    const cap = p.cap || 8, cells = p.cells || [], top = p.top || 0;
    let col = "";
    for (let i = 0; i < cap; i++) {
      const live = i < top;
      const mk = p.marks && p.marks[i] ? " m-" + p.marks[i] : "";
      const val = live && cells[i] !== null && cells[i] !== undefined ? esc(cells[i]) : "";
      col += '<div class="stack-cell' + (live ? "" : " m-empty") + mk + '"><span class="si">' + i + "</span><span>" + val + "</span></div>";
    }
    const arrow = top >= cap ? '<div class="stack-note">top = ' + top + "（満杯）</div>"
      : '<div class="stack-note" style="margin-bottom:' + (top * 32 + 6) + 'px">← top = ' + top + "</div>";
    return '<div><div class="viz-title">' + esc(p.title || "") + '</div><div class="stackbox"><div class="stack-col">' + col + "</div>" + arrow +
      '</div><div class="stack-note" style="margin-top:6px">下が底、上が「次に入れる場所」。薄い枠は top より上＝見えていない領域。</div></div>';
  }

  function panelRing(p) {
    const cap = p.cap || 5, cells = p.cells || [], head = p.head || 0, tail = p.tail || 0, count = p.count || 0;
    const R = 72, C = 108, S = 216;
    let g = "";
    for (let i = 0; i < cap; i++) {
      const ang = (-90 + 360 * i / cap) * Math.PI / 180;
      const x = C + R * Math.cos(ang), y = C + R * Math.sin(ang);
      let live = false;
      for (let t = 0; t < count; t++) if ((head + t) % cap === i) live = true;
      const mk = p.marks && p.marks[i] ? " m-" + p.marks[i] : "";
      g += '<g><rect class="ring-cell' + (live ? " live" : "") + mk + '" x="' + (x - 21).toFixed(1) + '" y="' + (y - 16).toFixed(1) + '" width="42" height="32" rx="6"/>' +
        '<text class="ring-val" x="' + x.toFixed(1) + '" y="' + (y + 5).toFixed(1) + '">' + (live && cells[i] != null ? esc(cells[i]) : "") + "</text>" +
        '<text class="ring-idx" x="' + (C + (R + 30) * Math.cos(ang)).toFixed(1) + '" y="' + (C + (R + 30) * Math.sin(ang) + 4).toFixed(1) + '">' + i + "</text></g>";
    }
    function marker(idx, label, cls, off) {
      const ang = (-90 + 360 * idx / cap) * Math.PI / 180;
      const x = C + (R - 36) * Math.cos(ang), y = C + (R - 36) * Math.sin(ang);
      return '<text class="' + cls + '" x="' + x.toFixed(1) + '" y="' + (y + off).toFixed(1) + '">' + label + "</text>";
    }
    const svg = '<svg class="ringsvg" viewBox="0 0 ' + S + " " + S + '" width="216" height="216" role="img" aria-label="リングバッファの図">' +
      '<circle class="ring-track" cx="' + C + '" cy="' + C + '" r="' + R + '"/>' +
      g + marker(head, "head", "ring-head", head === tail ? -4 : 4) + marker(tail, "tail", "ring-tail", head === tail ? 11 : 4) + "</svg>";
    return '<div><div class="viz-title">' + esc(p.title || "") + '</div><div class="qring">' + svg +
      panelArray({ title: "同じものを一列に並べた図", cells: cells, marks: p.marks, ptrs: { head: head, tail: tail } }) + "</div></div>";
  }

  function panelQueue(p) {
    const cells = p.cells || [];
    if (!cells.length) return '<div><div class="viz-title">' + esc(p.title || "") + '</div><div class="stack-note">（空）</div></div>';
    return panelArray({ title: p.title, cells: cells, marks: p.marks, ptrs: { head: 0, tail: cells.length - 1 } });
  }

  function panelList(p) {
    const nodes = p.nodes || [], ptrs = p.ptrs || {};
    const byId = {};
    Object.keys(ptrs).forEach(function (k) { const v = ptrs[k]; if (v != null) (byId[v] = byId[v] || []).push(k); });
    let h = '<div><div class="viz-title">' + esc(p.title || "") + "</div>";
    if (!nodes.length) {
      const f0 = Object.keys(ptrs);
      h += '<div class="stack-note">' + esc(p.emptyText || "（空のリスト）") +
        (f0.length ? "　" + f0.map(function (k) { return esc(k) + " = " + (ptrs[k] == null ? "NULL / 不定" : esc(ptrs[k])); }).join("、") : "") + "</div>";
      return h + "</div>";
    }
    h += '<div class="listrow">';
    nodes.forEach(function (nd, i) {
      const lab = (byId[nd.id] || []).map(function (nm) { return '<span class="ptr p-' + pcls(nm) + '">' + esc(nm) + "↓</span>"; }).join(" ");
      h += '<div class="lnode' + (nd.mark ? " m-" + nd.mark : "") + (nd.dummy ? " m-dummy" : "") + '">' +
        '<div class="lptr">' + lab + "</div>" +
        '<div class="lbox"><span class="lv">' + esc(nd.v) + '</span><span class="ln2">next</span></div></div>';
      if (i < nodes.length - 1) h += '<div class="larrow">→</div>';
    });
    h += p.noNull ? "" : '<div class="larrow">→</div><div class="lnull">NULL</div>';
    h += "</div>";
    if (p.loose) {
      h += '<div class="listrow" style="margin-top:8px"><div class="lnode' + (p.loose.mark ? " m-" + p.loose.mark : "") + '">' +
        '<div class="lptr">' + Object.keys(ptrs).filter(function (k) { return ptrs[k] === p.loose.id; })
          .map(function (nm) { return '<span class="ptr p-' + pcls(nm) + '">' + esc(nm) + "↓</span>"; }).join(" ") + "</div>" +
        '<div class="lbox"><span class="lv">' + esc(p.loose.v) + '</span><span class="ln2">next</span></div></div>' +
        '<div class="larrow">→</div><div class="lnull">NULL</div>' +
        '<div class="stack-note" style="margin-left:10px">まだつながっていない</div></div>';
    }
    const free = Object.keys(ptrs).filter(function (k) { return ptrs[k] == null; });
    if (free.length) h += '<div class="stack-note" style="margin-top:6px">' + free.map(function (k) { return esc(k) + " = NULL"; }).join("、") + "</div>";
    return h + "</div>";
  }

  function panelRecord(p) {
    const items = p.items || [];
    let h = '<div><div class="viz-title">' + esc(p.title || "") + '</div><div class="recrow">';
    items.forEach(function (it) {
      h += '<div class="rec' + (it.mark ? " m-" + it.mark : "") + '"><div class="rec-name">' + esc(it.name) + "</div>";
      if (!it.fields) h += '<div class="rec-none">（まだ実体なし）</div>';
      else h += it.fields.map(function (f) {
        return '<div class="rec-f"><span class="rk">' + esc(f[0]) + '</span><span class="rv">' + esc(f[1]) + "</span></div>";
      }).join("");
      h += "</div>";
    });
    return h + "</div></div>";
  }

  function panelTable(p) {
    const cols = p.cols || [], rows = p.rows || [], marks = p.marks || {}, ptrs = p.ptrs || {};
    const byIdx = {};
    Object.keys(ptrs).forEach(function (k) { const v = ptrs[k]; if (typeof v === "number" && v >= 0) (byIdx[v] = byIdx[v] || []).push(k); });
    let h = '<div><div class="viz-title">' + esc(p.title || "") + '</div><table class="dtable"><tr><th></th><th>#</th>' +
      cols.map(function (c) { return "<th>" + esc(c) + "</th>"; }).join("") + "</tr>";
    rows.forEach(function (r, i) {
      const lab = (byIdx[i] || []).map(function (nm) { return '<span class="ptr p-' + pcls(nm) + '">' + esc(nm) + "→</span>"; }).join(" ");
      h += '<tr class="' + (marks[i] ? "m-" + marks[i] : "") + '"><td class="pcol">' + lab + '</td><td class="icol">' + i + "</td>" +
        r.map(function (v) { return "<td>" + esc(v) + "</td>"; }).join("") + "</tr>";
    });
    h += "</table>";
    if (p.extra) h += '<div class="stack-note" style="margin-top:6px"><b>' + esc(p.extra.label) + "</b> = " + esc(p.extra.text) + "</div>";
    return h + "</div>";
  }

  function panelTree(p) {
    const nd = p.nodes || {}, root = p.root, marks = p.marks || {};
    if (root === null || root === undefined || !nd[root]) {
      return '<div><div class="viz-title">' + esc(p.title || "") + '</div><div class="stack-note">（まだ空の木）</div></div>';
    }
    const pos = {}; let ord = 0, maxD = 0;
    (function go(id, d) {
      if (id === null || id === undefined || !nd[id]) return;
      go(nd[id].l, d + 1);
      pos[id] = { x: ord++, y: d };
      if (d > maxD) maxD = d;
      go(nd[id].r, d + 1);
    })(root, 0);
    const GX = 52, GY = 56, PX = 10, PY = 14, NW = 40, NH = 26;
    const W = Math.max(ord, 1) * GX + PX * 2, H = (maxD + 1) * GY + PY * 2;
    function X(id) { return PX + pos[id].x * GX + GX / 2; }
    function Y(id) { return PY + pos[id].y * GY + NH / 2; }
    let edges = "", nodes = "";
    Object.keys(pos).forEach(function (id) {
      ["l", "r"].forEach(function (side) {
        const c = nd[id][side];
        if (c === null || c === undefined || !pos[c]) return;
        edges += '<line class="tedge" x1="' + X(id).toFixed(1) + '" y1="' + (Y(id) + NH / 2).toFixed(1) +
          '" x2="' + X(c).toFixed(1) + '" y2="' + (Y(c) - NH / 2).toFixed(1) + '"/>';
      });
    });
    Object.keys(pos).forEach(function (id) {
      const mk = marks[id] ? " m-" + marks[id] : "";
      nodes += '<g><rect class="tnode' + mk + '" x="' + (X(id) - NW / 2).toFixed(1) + '" y="' + (Y(id) - NH / 2).toFixed(1) +
        '" width="' + NW + '" height="' + NH + '" rx="7"/>' +
        '<text class="tval" x="' + X(id).toFixed(1) + '" y="' + (Y(id) + 4).toFixed(1) + '">' + esc(nd[id].v) + "</text>";
      if (p.showH && nd[id].h != null) {
        nodes += '<text class="thgt" x="' + (X(id) + NW / 2 + 3).toFixed(1) + '" y="' + (Y(id) - NH / 2 + 7).toFixed(1) + '">h' + nd[id].h + "</text>";
      }
      nodes += "</g>";
    });
    return '<div><div class="viz-title">' + esc(p.title || "") + '</div><div class="treebox">' +
      '<svg class="treesvg" viewBox="0 0 ' + W.toFixed(0) + " " + H.toFixed(0) + '" width="' + W.toFixed(0) + '" height="' + H.toFixed(0) +
      '" role="img" aria-label="木の図">' + edges + nodes + "</svg></div>" +
      (p.showH ? '<div class="stack-note" style="margin-top:4px">右肩の h は、その節点を根とする部分木の高さ。</div>' : "") + "</div>";
  }

  function panelCalls(p) {
    const fr = p.frames || [];
    if (!fr.length) return "";
    return '<div><div class="viz-title">' + esc(p.title || "") + '</div><div class="callstack">' +
      fr.map(function (f) { return '<div class="frame' + (f.top ? " top" : "") + '">' + esc(f.label) + "</div>"; }).join("") + "</div></div>";
  }

  function renderPanels(panels) {
    return (panels || []).map(function (p) {
      if (p.t === "array") return panelArray(p);
      if (p.t === "stack") return panelStack(p);
      if (p.t === "ring") return panelRing(p);
      if (p.t === "queue") return panelQueue(p);
      if (p.t === "list") return panelList(p);
      if (p.t === "calls") return panelCalls(p);
      if (p.t === "record") return panelRecord(p);
      if (p.t === "table") return panelTable(p);
      if (p.t === "tree") return panelTree(p);
      return "";
    }).join("");
  }

  /* ---------- 状態 ---------- */
  const KEY = "clab.v1";
  let state = { lesson: LESSONS[0].id, done: {}, quiz: {}, inputs: {}, speed: 650 };
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) state = Object.assign(state, JSON.parse(raw));
    } catch (e) { /* 使えなくても動く */ }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* 無視 */ }
  }

  let steps = [], cur = 0, timer = null, lesson = null;

  /* ---------- 入力 ---------- */
  function inputsFor(ls) {
    const saved = state.inputs[ls.id] || {};
    const o = {};
    (ls.inputs || []).forEach(function (f) {
      const raw = saved[f.key] != null ? saved[f.key] : f.def;
      if (f.kind === "ints") o[f.key] = parseInts(raw, parseInts(f.def, [1, 2, 3]));
      else if (f.kind === "int") { const v = parseInt(raw, 10); o[f.key] = isFinite(v) ? v : parseInt(f.def, 10); }
      else o[f.key] = String(raw);
    });
    return o;
  }
  function rawInputs(ls) {
    const saved = state.inputs[ls.id] || {}, o = {};
    (ls.inputs || []).forEach(function (f) { o[f.key] = saved[f.key] != null ? saved[f.key] : f.def; });
    return o;
  }

  /* ---------- 目次 ---------- */
  function buildNav() {
    const nav = document.getElementById("sidebar");
    let h = "", chap = null;
    LESSONS.forEach(function (ls) {
      if (ls.chapter !== chap) { chap = ls.chapter; h += '<div class="chapter-head">' + esc(chap) + "</div>"; }
      h += '<button class="nav-item' + (state.done[ls.id] ? " done" : "") + '" data-id="' + ls.id + '"' +
        (ls.id === state.lesson ? ' aria-current="true"' : "") + '><span class="nav-dot"></span><span>' + esc(ls.title) + "</span></button>";
    });
    nav.innerHTML = h;
    nav.querySelectorAll(".nav-item").forEach(function (b) {
      b.addEventListener("click", function () { go(b.dataset.id); nav.classList.remove("open"); });
    });
    const n = LESSONS.length, d = LESSONS.filter(function (l) { return state.done[l.id]; }).length;
    document.getElementById("progress-text").textContent = d + " / " + n;
    document.getElementById("progress-fill").style.width = (100 * d / n) + "%";
  }

  /* ---------- まとめの章 ---------- */
  function referenceBody() {
    return '<section class="card"><div class="card-head"><h2>データ構造の使い分け</h2></div><div class="card-body table-scroll">' +
      '<table class="ref"><tr><th>構造</th><th>得意なこと</th><th>苦手なこと</th><th>典型的な出番</th></tr>' +
      '<tr><td class="mono">配列</td><td>i 番目に一瞬で届く（O(1)）。メモリに詰まっていて速い</td><td>途中の挿入・削除が O(n)。長さを変えにくい</td><td>添字で引く表、ソート、行列</td></tr>' +
      '<tr><td class="mono">構造体</td><td>関係するデータを 1 つにまとめ、対応がずれなくなる</td><td>代入も引数もコピーなので、大きいと費用がかかる</td><td>点、学生、日付、1 行のレコード</td></tr>' +
      '<tr><td class="mono">スタック</td><td>最後に入れたものを取り出す（O(1)）</td><td>途中や底は触れない</td><td>入れ子の対応、後置記法、再帰の巻き戻し、やり直し操作</td></tr>' +
      '<tr><td class="mono">キュー</td><td>入れた順に取り出す（O(1)）</td><td>途中や末尾は触れない</td><td>待ち行列、バッファ、幅優先探索</td></tr>' +
      '<tr><td class="mono">連結リスト</td><td>場所さえ分かれば挿入・削除が O(1)。長さが自由</td><td>i 番目に届くのに O(n)。ポインタのぶん重い</td><td>頻繁に出し入れする列、多倍長の桁、集合</td></tr>' +
      '<tr><td class="mono">二分探索木</td><td>探索も挿入も削除も O(高さ)。中間順で昇順に取り出せる</td><td>偏ると高さが n になり O(n) に落ちる</td><td>出入りしながら探す集合、順序つき辞書</td></tr>' +
      '<tr><td class="mono">平衡木（AVL）</td><td>高さが常に O(log n)。最悪でも速さが保証される</td><td>回転のぶん実装が複雑。定数倍はやや重い</td><td>実用的な順序つき辞書、範囲検索</td></tr>' +
      "</table></div></section>" +

      '<section class="card"><div class="card-head"><h2>ソートの使い分け</h2></div><div class="card-body table-scroll">' +
      '<table class="ref"><tr><th>方法</th><th>平均</th><th>最悪</th><th>追加メモリ</th><th>安定</th><th>覚えておくこと</th></tr>' +
      '<tr><td class="mono">選択ソート</td><td>O(n²)</td><td>O(n²)</td><td>O(1)</td><td>×</td><td>比較は常に同じ回数。交換が n−1 回と少ない</td></tr>' +
      '<tr><td class="mono">挿入ソート</td><td>O(n²)</td><td>O(n²)</td><td>O(1)</td><td>○</td><td>ほぼ整列済みなら O(n)。小さい配列では最速クラス</td></tr>' +
      '<tr><td class="mono">バブルソート</td><td>O(n²)</td><td>O(n²)</td><td>O(1)</td><td>○</td><td>書くのが一番やさしい。打ち切り判定を足せる</td></tr>' +
      '<tr><td class="mono">クイックソート</td><td>O(n log n)</td><td>O(n²)</td><td>O(log n)</td><td>×</td><td>速いが偏りに弱い。ピボットを乱択すれば実用的</td></tr>' +
      '<tr><td class="mono">マージソート</td><td>O(n log n)</td><td>O(n log n)</td><td>O(n)</td><td>○</td><td>入力に左右されない。連結リストとも相性がよい</td></tr>' +
      "</table></div></section>" +

      '<section class="card"><div class="card-head"><h2>探索の使い分け</h2></div><div class="card-body table-scroll">' +
      '<table class="ref"><tr><th>方法</th><th>前提</th><th>1 回の探索</th><th>要素の追加</th><th>ひとこと</th></tr>' +
      '<tr><td class="mono">線形探索</td><td>なし</td><td>O(n)</td><td>O(1)</td><td>並んでいないなら、これしかない。短い配列ならむしろ速い</td></tr>' +
      '<tr><td class="mono">二分探索</td><td>整列済みの配列</td><td>O(log n)</td><td>O(n)</td><td>探すのは速いが、途中に入れるとずらしが要る</td></tr>' +
      '<tr><td class="mono">下限探索</td><td>整列済みの配列</td><td>O(log n)</td><td>O(n)</td><td>挿入位置・個数・存在判定が 1 本で済む。実戦ではこちら</td></tr>' +
      '<tr><td class="mono">二分探索木</td><td>なし</td><td>O(高さ)</td><td>O(高さ)</td><td>出し入れしながら探せる。ただし偏りに注意</td></tr>' +
      '<tr><td class="mono">平衡木</td><td>なし</td><td>O(log n)</td><td>O(log n)</td><td>どちらも速いまま。迷ったらこれ（実用の標準）</td></tr>' +
      "</table>" +
      '<p class="reftext"><b>選び方のひとこと</b>：一度作ったら探すだけなら「整列 + 二分探索」。作りながら探すなら木。' +
      "順序がどうでもよくて等しいものだけ探すなら、ハッシュ表（この教材では扱っていないが、平均 O(1)）という選択肢もある。</p>" +
      "</div></section>" +

      '<section class="card"><div class="card-head"><h2>つまずいたときの手順</h2></div><div class="card-body">' +
      '<ol class="challenge">' +
      "<li>要素 3 個で手で動かす。配列なら箱を 3 つ、リストなら矢印を 3 本、木なら節点を 3 つ、紙に描く。</li>" +
      "<li>境界を疑う。n = 0、n = 1、先頭、末尾、同じ値が並ぶ場合。バグの大半はここにいる。</li>" +
      "<li>ループの不変条件を言葉にする。「ここまでで i 個は整列済み」と言えなければ、まだ理解していない。</li>" +
      "<li>つなぎ変えは「消える情報を先に控える」。リストでも木の回転でも迷ったらこれを唱える。</li>" +
      "<li>printf を 1 行入れる。変数を毎回出すだけで、頭で追うより早く原因が見つかる。</li>" +
      "</ol></div></section>" +

      '<section class="card"><div class="card-head"><h2>次にやると力がつく課題</h2>' +
      '<span class="hint">各レッスンの演習をひととおり解いたあとに</span></div><div class="card-body">' +
      '<ol class="challenge">' +
      "<li>スタックを<b>連結リストで</b>作り直す。push は先頭への cons、pop は先頭を外して free。配列版と比べると、同じ道具でも実装は 1 つではないと分かる。</li>" +
      "<li>キューを<b>連結リストで</b>作る。末尾を指すポインタをもう 1 本持つのがコツ。</li>" +
      "<li>連結リストを<b>マージソート</b>で整列する。配列と違って分割は長さを数えず、ポインタを 1 つ飛ばし／2 つ飛ばしで進めて行う。</li>" +
      "<li>二分探索木の<b>削除</b>を書く。子が 0 個・1 個・2 個の 3 通りに分かれ、2 個のときは右部分木の最小値を持ってくる。</li>" +
      "<li>AVL 木に<b>削除</b>を足す。挿入と違い、戻りながら複数回の回転が必要になることがある。</li>" +
      "<li><b>優先度つきキュー（二分ヒープ）</b>を配列で作る。親は i/2、子は 2i と 2i+1。木を配列で表す発想を知ると世界が広がる。</li>" +
      "<li>学生の構造体配列を読み込み、<b>規準を切り替えて</b>（点数順・名前順・学籍番号順）並べ替えるプログラムを書く。授業の規準 X / Y / D と同じ設計にすること。</li>" +
      "</ol></div></section>";
  }

  /* ---------- レッスン描画 ---------- */
  function renderLesson() {
    lesson = LESSONS.filter(function (l) { return l.id === state.lesson; })[0] || LESSONS[0];
    const el = document.getElementById("lesson");
    stopPlay();

    let h = '<header class="lesson-head"><div class="eyebrow">' + esc(lesson.chapter) + "</div><h1>" + esc(lesson.title) + "</h1>" +
      '<p class="lesson-goal">' + lesson.goal + "</p></header>";

    h += '<section class="card"><div class="card-head"><h2>ここを押さえる</h2></div><div class="card-body">' +
      '<ul class="points">' + (lesson.points || []).map(function (p) { return "<li><span>" + p + "</span></li>"; }).join("") + "</ul></div></section>";

    if (lesson.type === "reference") {
      el.innerHTML = h + referenceBody() + footHTML();
      wireFoot();
      return;
    }

    const inp = inputsFor(lesson);
    let src;
    try { src = lesson.code(inp); steps = lesson.run(inp); }
    catch (e) { src = "/* 入力を見直してください */"; steps = [{ line: 1, msg: "この入力では実行できません。値を変えてください。", vars: {}, panels: [], out: "" }]; }
    cur = 0;

    h += '<section class="card"><div class="lab">' +
      '<div class="pane"><div class="pane-head"><h3>C のソース</h3><span class="step-count" id="line-badge"></span></div>' +
      '<div class="code-wrap" id="code-wrap"><pre class="code" id="code">' + renderCode(src) + "</pre></div></div>" +
      '<div class="pane"><div class="pane-head"><h3>いま起きていること</h3></div>' +
      '<div class="viz" id="viz"></div></div></div>' +
      '<div class="controls">' +
      '<button class="btn" id="b-first" title="最初へ">⏮</button>' +
      '<button class="btn" id="b-prev" title="1 つ戻る（←）">◀</button>' +
      '<button class="btn primary" id="b-play" title="自動再生（スペース）">▶ 自動</button>' +
      '<button class="btn" id="b-next" title="1 つ進む（→）">▶</button>' +
      '<button class="btn" id="b-last" title="最後へ">⏭</button>' +
      '<input type="range" class="scrub" id="scrub" min="0" max="' + Math.max(0, steps.length - 1) + '" value="0" aria-label="ステップ">' +
      '<span class="step-count" id="counter"></span>' +
      '<span class="speed"><label for="speed">速さ</label><select id="speed">' +
      '<option value="1100">ゆっくり</option><option value="650">ふつう</option><option value="280">速い</option></select></span>' +
      "</div>" +
      '<div class="narration"><span class="nline" id="n-line"></span><p id="n-msg"></p></div>' +
      "</section>";

    if (lesson.inputs && lesson.inputs.length) {
      const raw = rawInputs(lesson);
      h += '<section class="card"><div class="card-head"><h2>入力を変えて試す</h2><span class="hint">自分で境界の場合（要素 1 個、同じ値ばかり、逆順）を作ってみると力がつきます</span></div>' +
        '<div class="card-body"><div class="inputs">' +
        lesson.inputs.map(function (f) {
          return '<div class="field"><label for="in-' + f.key + '">' + esc(f.label) + '</label>' +
            '<input id="in-' + f.key + '" data-key="' + f.key + '" value="' + esc(raw[f.key]) + '"></div>';
        }).join("") +
        '<button class="btn primary" id="b-run">この入力で実行</button>' +
        '<button class="btn" id="b-reset">既定値に戻す</button>' +
        "</div></div></section>";
    }

    if (lesson.exercises && lesson.exercises.length) {
      h += '<section class="card"><div class="card-head"><h2>演習問題</h2>' +
        '<span class="hint">手を動かすのがいちばん効きます。まず自分で書いてから答えを開いてください</span></div>' +
        '<div class="card-body"><div class="exlist">' +
        lesson.exercises.map(function (x, xi) {
          return '<div class="ex" data-xi="' + xi + '">' +
            '<div class="ex-q"><span class="ex-no">演習 ' + (xi + 1) + "</span>" + x.q + "</div>" +
            '<div class="ex-btns"><button class="btn sm" data-act="hint">ヒント</button>' +
            '<button class="btn sm" data-act="ans">解答例</button></div>' +
            '<div class="ex-hint" hidden><b>ヒント　</b>' + x.hint + "</div>" +
            '<div class="ex-ans" hidden><pre class="code sm">' + renderCode(x.answer) + "</pre>" +
            '<div class="ex-note"><b>解説　</b>' + x.note + "</div></div></div>";
        }).join("") + "</div></div></section>";
    }

    if (lesson.quiz && lesson.quiz.length) {
      h += '<section class="card"><div class="card-head"><h2>理解を確かめる</h2></div><div class="card-body"><div class="quiz">' +
        lesson.quiz.map(function (q, qi) {
          const picked = (state.quiz[lesson.id] || {})[qi];
          return '<div class="q" data-qi="' + qi + '"><div class="q-text">' + (qi + 1) + ". " + q.q + "</div>" +
            '<div class="choices">' + q.choices.map(function (c, ci) {
              let cls = "";
              if (picked != null) { if (ci === q.answer) cls = " right"; else if (ci === picked) cls = " wrong"; }
              return '<button class="choice' + cls + '" data-ci="' + ci + '"' + (picked != null ? " disabled" : "") + '>' +
                '<span class="mk">' + "ABCD"[ci] + "</span><span>" + c + "</span></button>";
            }).join("") + "</div>" +
            '<div class="explain" style="' + (picked != null ? "" : "display:none") + '">' + q.explain + "</div></div>";
        }).join("") + "</div></div></section>";
    }

    h += footHTML();
    el.innerHTML = h;

    document.getElementById("b-first").addEventListener("click", function () { stopPlay(); seek(0); });
    document.getElementById("b-prev").addEventListener("click", function () { stopPlay(); seek(cur - 1); });
    document.getElementById("b-next").addEventListener("click", function () { stopPlay(); seek(cur + 1); });
    document.getElementById("b-last").addEventListener("click", function () { stopPlay(); seek(steps.length - 1); });
    document.getElementById("b-play").addEventListener("click", togglePlay);
    document.getElementById("scrub").addEventListener("input", function (e) { stopPlay(); seek(Number(e.target.value)); });
    const sp = document.getElementById("speed");
    sp.value = String(state.speed);
    sp.addEventListener("change", function () { state.speed = Number(sp.value); save(); if (timer) { stopPlay(); togglePlay(); } });

    if (lesson.inputs && lesson.inputs.length) {
      document.getElementById("b-run").addEventListener("click", function () {
        const o = {};
        document.querySelectorAll("#lesson .field input").forEach(function (i2) { o[i2.dataset.key] = i2.value; });
        state.inputs[lesson.id] = o; save(); renderLesson();
      });
      document.getElementById("b-reset").addEventListener("click", function () {
        delete state.inputs[lesson.id]; save(); renderLesson();
      });
    }

    el.querySelectorAll(".ex").forEach(function (xel) {
      xel.querySelectorAll(".ex-btns .btn").forEach(function (b) {
        b.addEventListener("click", function () {
          const box = xel.querySelector(b.dataset.act === "hint" ? ".ex-hint" : ".ex-ans");
          box.hidden = !box.hidden;
          b.classList.toggle("on", !box.hidden);
          b.textContent = (b.dataset.act === "hint" ? "ヒント" : "解答例") + (box.hidden ? "" : " を隠す");
        });
      });
    });

    el.querySelectorAll(".q").forEach(function (qel) {
      const qi = Number(qel.dataset.qi);
      qel.querySelectorAll(".choice").forEach(function (b) {
        b.addEventListener("click", function () {
          const ci = Number(b.dataset.ci);
          state.quiz[lesson.id] = state.quiz[lesson.id] || {};
          state.quiz[lesson.id][qi] = ci; save();
          const q = lesson.quiz[qi];
          qel.querySelectorAll(".choice").forEach(function (b2, i2) {
            b2.disabled = true;
            if (i2 === q.answer) b2.classList.add("right");
            else if (i2 === ci) b2.classList.add("wrong");
          });
          qel.querySelector(".explain").style.display = "";
        });
      });
    });

    wireFoot();
    seek(0);
  }

  function footHTML() {
    const idx = LESSONS.findIndex(function (l) { return l.id === lesson.id; });
    const prev = LESSONS[idx - 1], next = LESSONS[idx + 1];
    return '<div class="lesson-foot">' +
      (prev ? '<button class="btn" id="b-back">← ' + esc(prev.title) + "</button>" : "") +
      '<button class="btn" id="b-done">' + (state.done[lesson.id] ? "✓ 完了にした（取り消す）" : "このレッスンを完了にする") + "</button>" +
      '<span class="spacer"></span>' +
      (next ? '<button class="btn primary" id="b-fwd">' + esc(next.title) + " →</button>" : "") + "</div>";
  }
  function wireFoot() {
    const idx = LESSONS.findIndex(function (l) { return l.id === lesson.id; });
    const b1 = document.getElementById("b-back"), b2 = document.getElementById("b-fwd"), bd = document.getElementById("b-done");
    if (b1) b1.addEventListener("click", function () { go(LESSONS[idx - 1].id); });
    if (b2) b2.addEventListener("click", function () { go(LESSONS[idx + 1].id); });
    if (bd) bd.addEventListener("click", function () {
      if (state.done[lesson.id]) delete state.done[lesson.id]; else state.done[lesson.id] = 1;
      save(); buildNav(); bd.textContent = state.done[lesson.id] ? "✓ 完了にした（取り消す）" : "このレッスンを完了にする";
    });
  }

  function go(id) {
    state.lesson = id; save();
    buildNav(); renderLesson();
    document.getElementById("main").scrollIntoView({ block: "start", behavior: "auto" });
    window.scrollTo(0, 0);
  }

  /* ---------- ステップ送り ---------- */
  let lastVars = {};
  function seek(i) {
    if (!steps.length) return;
    cur = Math.max(0, Math.min(steps.length - 1, i));
    const s = steps[cur], prevS = cur > 0 ? steps[cur - 1] : null;
    lastVars = prevS ? prevS.vars : {};

    const codeEl = document.getElementById("code");
    if (codeEl) {
      const old = codeEl.querySelector(".cl.active");
      if (old) old.classList.remove("active");
      const line = codeEl.querySelector('.cl[data-line="' + s.line + '"]');
      if (line) {
        line.classList.add("active");
        const wrap = document.getElementById("code-wrap");
        const top = line.offsetTop, h = wrap.clientHeight;
        if (top < wrap.scrollTop + 24 || top > wrap.scrollTop + h - 40) wrap.scrollTop = Math.max(0, top - h / 2);
      }
      document.getElementById("line-badge").textContent = s.line + " 行目";
    }

    const vars = Object.keys(s.vars || {});
    let vh = "";
    if (vars.length) {
      vh = '<div><div class="viz-title">変数</div><div class="varlist">' + vars.map(function (k) {
        const ch = lastVars[k] !== s.vars[k] ? " changed" : "";
        return '<div class="var' + ch + '"><b>' + esc(k) + "</b><span>" + esc(s.vars[k]) + "</span></div>";
      }).join("") + "</div></div>";
    }
    const outH = s.out ? '<div><div class="viz-title">標準出力</div><pre class="outbox">' + esc(s.out) + "</pre></div>" : "";
    document.getElementById("viz").innerHTML = renderPanels(s.panels) + vh + outH;

    document.getElementById("n-line").textContent = "L" + s.line;
    document.getElementById("n-msg").innerHTML = s.msg;
    document.getElementById("counter").textContent = (cur + 1) + " / " + steps.length;
    document.getElementById("scrub").value = String(cur);
    document.getElementById("b-prev").disabled = cur === 0;
    document.getElementById("b-first").disabled = cur === 0;
    document.getElementById("b-next").disabled = cur === steps.length - 1;
    document.getElementById("b-last").disabled = cur === steps.length - 1;
    if (cur === steps.length - 1) stopPlay();
  }
  function togglePlay() {
    const b = document.getElementById("b-play");
    if (timer) { stopPlay(); return; }
    if (cur >= steps.length - 1) seek(0);
    b.textContent = "⏸ 停止";
    timer = setInterval(function () {
      if (cur >= steps.length - 1) { stopPlay(); return; }
      seek(cur + 1);
    }, state.speed);
  }
  function stopPlay() {
    if (timer) { clearInterval(timer); timer = null; }
    const b = document.getElementById("b-play");
    if (b) b.textContent = "▶ 自動";
  }

  /* ---------- キーボード ---------- */
  document.addEventListener("keydown", function (e) {
    if (/^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || "").toUpperCase())) return;
    if (e.key === "ArrowRight") { stopPlay(); seek(cur + 1); e.preventDefault(); }
    else if (e.key === "ArrowLeft") { stopPlay(); seek(cur - 1); e.preventDefault(); }
    else if (e.key === " ") { if (document.getElementById("b-play")) { togglePlay(); e.preventDefault(); } }
  });
  document.getElementById("menu-btn").addEventListener("click", function () {
    const sb = document.getElementById("sidebar");
    const open = sb.classList.toggle("open");
    this.setAttribute("aria-expanded", open ? "true" : "false");
  });

  /* ---------- 起動 ---------- */
  function start(hot) {
    load();
    if (hot && hot.state) state = Object.assign(state, hot.state);
    const h = (location.hash || "").replace("#", "");
    if (h && LESSONS.some(function (l) { return l.id === h; })) state.lesson = h;
    buildNav(); renderLesson();
    if (hot && typeof hot.step === "number") seek(hot.step);
  }
  window.addEventListener("hashchange", function () {
    const h = (location.hash || "").replace("#", "");
    if (h && LESSONS.some(function (l) { return l.id === h; }) && h !== state.lesson) go(h);
  });
  const hot = window.claude && window.claude.hot;
  if (hot) hot.snapshot(function () { return { state: state, step: cur }; });
  if (hot && hot.ready) hot.ready(start); else start({});
})();
