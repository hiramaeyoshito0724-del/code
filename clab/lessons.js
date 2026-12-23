/* ============================================================
   レッスン定義
   各レッスンは  code(input) -> C のソース文字列
                 run(input)  -> ステップの配列
   を持つ。ステップ: { line, msg, vars, panels, out }
   ============================================================ */

/* ソース中の文字列から行番号(1始まり)を引く。手で数えないための道具。 */
function lineFinder(code) {
  const ls = code.split("\n");
  return function (frag, nth) {
    let c = 0;
    for (let i = 0; i < ls.length; i++) {
      if (ls[i].indexOf(frag) >= 0) { c++; if (c === (nth || 1)) return i + 1; }
    }
    return 1;
  };
}

function parseInts(s, fallback) {
  const v = String(s).split(/[\s,]+/).filter(function (x) { return x.length; }).map(Number);
  if (!v.length || v.some(function (x) { return !isFinite(x) || Math.abs(x) > 9999; })) return fallback.slice();
  return v.slice(0, 14);
}

/* =========================== 第1章 配列 =========================== */

const L1_SCAN = {
  id: "arr-scan", chapter: "第1章 配列を使いこなす", title: "配列を走査する",
  goal: "配列の全要素を順に見て、合計と最大値を求める。すべてのアルゴリズムの土台になる「添字を1つずつ進めるループ」を体に入れる。",
  points: [
    "<b>添字 i は「いま見ている場所」</b>。<span class='kw'>a[i]</span> と書くたびに i 番目の箱を指している。",
    "<b>最大値は「値」ではなく「場所」で覚えることも多い</b>。ソートでは添字のほうが役に立つ。",
    "<b>max の初期値を 0 にしてはいけない</b>。負の数しかない配列で壊れる。<span class='kw'>a[0]</span> から始めるのが安全。"
  ],
  inputs: [{ key: "a", label: "配列 a（空白か , 区切り）", def: "5 3 9 1 7", kind: "ints" }],
  code: function (inp) {
    return '#include <stdio.h>\n\n' +
      'int main(void) {\n' +
      '  int a[] = {' + inp.a.join(", ") + '};\n' +
      '  int n = ' + inp.a.length + ';\n' +
      '  int i, sum = 0, max = a[0];\n\n' +
      '  for (i = 0; i < n; i++) {\n' +
      '    sum += a[i];\n' +
      '    if (a[i] > max) {\n' +
      '      max = a[i];\n' +
      '    }\n' +
      '  }\n\n' +
      '  printf("sum = %d\\n", sum);\n' +
      '  printf("max = %d\\n", max);\n' +
      '  return 0;\n' +
      '}\n';
  },
  run: function (inp) {
    const a = inp.a, n = a.length, L = lineFinder(this.code(inp));
    const st = [], vars = {}; let out = "";
    function S(line, msg, marks, ptrs) {
      st.push({ line: line, msg: msg, vars: Object.assign({}, vars), out: out,
        panels: [{ t: "array", title: "配列 a", cells: a.slice(), marks: marks || {}, ptrs: ptrs || {} }] });
    }
    vars.n = n; S(L("int n ="), "要素数 n に " + n + " を入れる。");
    vars.sum = 0; vars.max = a[0];
    S(L("int i, sum"), "sum は 0 から。max は「とりあえず先頭」の a[0] = " + a[0] + " から始める。", { 0: "active" });
    for (let i = 0; i < n; i++) {
      vars.i = i;
      S(L("for (i = 0"), "i = " + i + "。" + i + " < " + n + " は真なので、ループの中に入る。", { [i]: "active" }, { i: i });
      vars.sum += a[i];
      S(L("sum += a[i]"), "sum に a[" + i + "] = " + a[i] + " を足して " + vars.sum + " になった。", { [i]: "active" }, { i: i });
      const hit = a[i] > vars.max;
      S(L("if (a[i] > max)"), "a[" + i + "] = " + a[i] + " と max = " + vars.max + " を比べる → " + (hit ? "大きいので更新する。" : "大きくないので何もしない。"), { [i]: "cmp" }, { i: i });
      if (hit) { vars.max = a[i]; S(L("max = a[i]"), "max を " + a[i] + " に書き換えた。", { [i]: "done" }, { i: i }); }
    }
    vars.i = n;
    S(L("for (i = 0"), "i = " + n + " になり " + n + " < " + n + " は偽。ここでループを抜ける。", {}, { i: n });
    out = "sum = " + vars.sum + "\n"; S(L('printf("sum'), "合計 " + vars.sum + " を出力。");
    out += "max = " + vars.max + "\n"; S(L('printf("max'), "最大値 " + vars.max + " を出力。これで走査は終わり。");
    return st;
  },
  quiz: [
    { q: "<span class='kw'>int max = a[0];</span> を <span class='kw'>int max = 0;</span> に書き換えると、どんな入力で答えが狂うか。",
      choices: ["要素が1個だけの配列", "すべての要素が負の数の配列", "すでに昇順に並んでいる配列", "要素数が偶数の配列"], answer: 1,
      explain: "すべて負なら本当の最大値も負だが、max は 0 のまま一度も更新されず 0 を返してしまう。初期値は「配列の外の値」ではなく「配列の中の値」から取るのが鉄則。" },
    { q: "最大値そのものではなく<b>最大値の添字</b>が欲しいとき、ループの中はどう変わるか。",
      choices: ["<span class='kw'>if (a[i] &gt; max) max = i;</span>", "<span class='kw'>if (a[i] &gt; a[m]) m = i;</span>", "<span class='kw'>if (i &gt; m) m = a[i];</span>", "変える必要はない"], answer: 1,
      explain: "候補の添字を m として持ち、比較は a[i] と a[m] の間で行う。この形は選択ソートでそのまま使う。" }
  ]
};

const L1_INS = {
  id: "arr-insert", chapter: "第1章 配列を使いこなす", title: "配列に挿入する（後ろからずらす）",
  goal: "配列の途中に値を割り込ませる。「空ける」ためにどちらの端からずらすのかを、図で確かめる。",
  points: [
    "<b>ずらすのは後ろから</b>。前から <span class='kw'>a[i] = a[i-1]</span> をやると同じ値で全部塗りつぶしてしまう。",
    "<b>配列には余白が要る</b>。n 個入っていても、箱は MAX 個確保しておかないと挿入できない。",
    "<b>挿入は重い</b>。pos が先頭に近いほど移動が増え、最悪 n 回。これが連結リストを学ぶ動機になる。"
  ],
  inputs: [
    { key: "a", label: "配列 a", def: "10 20 30 40", kind: "ints" },
    { key: "pos", label: "入れる位置 pos", def: "2", kind: "int" },
    { key: "v", label: "入れる値 v", def: "99", kind: "int" }
  ],
  code: function (inp) {
    return '#include <stdio.h>\n\n' +
      '#define MAX 12\n\n' +
      'int insert(int a[], int n, int pos, int v) {\n' +
      '  int i;\n\n' +
      '  if (pos < 0 || pos > n || n >= MAX) {\n' +
      '    return n;\n' +
      '  }\n' +
      '  for (i = n; i > pos; i--) {\n' +
      '    a[i] = a[i-1];\n' +
      '  }\n' +
      '  a[pos] = v;\n' +
      '  return n + 1;\n' +
      '}\n\n' +
      'int main(void) {\n' +
      '  int a[MAX] = {' + inp.a.join(", ") + '};\n' +
      '  int n = ' + inp.a.length + ';\n\n' +
      '  n = insert(a, n, ' + inp.pos + ', ' + inp.v + ');\n' +
      '  return 0;\n' +
      '}\n';
  },
  run: function (inp) {
    const MAX = 12, L = lineFinder(this.code(inp));
    const a = inp.a.slice(); let n = a.length;
    while (a.length < MAX) a.push(null);
    const pos = inp.pos, v = inp.v, st = [], vars = { n: n, pos: pos, v: v };
    function S(line, msg, marks, ptrs) {
      const cells = a.slice(), empty = {};
      for (let k = 0; k < MAX; k++) if (cells[k] === null) empty[k] = "empty";
      st.push({ line: line, msg: msg, vars: Object.assign({}, vars), out: "",
        panels: [{ t: "array", title: "配列 a（薄い箱は未使用）", cells: cells, marks: Object.assign(empty, marks || {}), ptrs: ptrs || {} }] });
    }
    S(L("n = insert("), "insert を呼ぶ。a の " + pos + " 番目に " + v + " を割り込ませたい。", { [pos]: "target" });
    const bad = pos < 0 || pos > n || n >= MAX;
    S(L("if (pos < 0"), bad ? "pos が範囲外（または満杯）なので、何もせず n を返す。" : "pos = " + pos + " は 0 以上 n = " + n + " 以下。配列にも空きがある。挿入できる。");
    if (bad) { S(L("    return n;"), "挿入せずに終了。"); return st; }
    for (let i = n; i > pos; i--) {
      vars.i = i;
      S(L("for (i = n;"), "i = " + i + "。i > pos(" + pos + ") なので、まだずらす。", { [i]: "active", [i - 1]: "cmp" }, { i: i });
      a[i] = a[i - 1];
      S(L("a[i] = a[i-1]"), "a[" + (i - 1) + "] = " + a[i] + " を 1 つ後ろの a[" + i + "] に複製した。元の a[" + (i - 1) + "] はまだ残っているが、次の代入で上書きされる。", { [i]: "swap", [i - 1]: "cmp" }, { i: i });
    }
    vars.i = pos;
    S(L("for (i = n;"), "i = " + pos + " になり i > pos が偽。ずらし終わり。a[" + pos + "] が空席になった。", { [pos]: "target" }, { i: pos });
    a[pos] = v;
    S(L("a[pos] = v"), "空いた " + pos + " 番目に " + v + " を入れる。", { [pos]: "done" }, { i: pos });
    vars.n = n + 1;
    S(L("return n + 1"), "要素数が 1 つ増えたので n + 1 = " + (n + 1) + " を返す。<b>呼び出し側で n を受け取り直すのを忘れないこと。</b>");
    return st;
  },
  quiz: [
    { q: "ループを <span class='kw'>for (i = pos; i &lt; n; i++) a[i+1] = a[i];</span>（前から後ろへ）に変えると何が起きるか。",
      choices: ["同じ結果になる", "pos 以降が a[pos] の値だけで埋まる", "コンパイルエラーになる", "末尾の要素だけ消える"], answer: 1,
      explain: "前から複製すると、いま書き込んだ値を次の回でまた読むことになり、a[pos] の値が後ろへ伝染していく。空けるときは必ず後ろから。" },
    { q: "要素数 n の配列の先頭 (pos = 0) に挿入するとき、代入 <span class='kw'>a[i] = a[i-1]</span> は何回実行されるか。",
      choices: ["1 回", "n/2 回", "n 回", "n² 回"], answer: 2,
      explain: "i = n から 1 まで動くので n 回。先頭挿入が最も重く、これが O(n) と言われる理由。連結リストなら先頭挿入は 1 手で済む。" }
  ]
};

const L1_DEL = {
  id: "arr-delete", chapter: "第1章 配列を使いこなす", title: "配列から削除する（前に詰める）",
  goal: "挿入の逆。穴を埋めるために、今度はどちら向きにずらすのかを確かめる。",
  points: [
    "<b>詰めるのは前から</b>。挿入とは逆向きに走る。",
    "<b>最後の箱は消えない</b>。n を 1 減らすことで「無いこと」にするだけ。ゴミの値は残る。",
    "<b>ループの終わりは <span class='kw'>i &lt; n - 1</span></b>。<span class='kw'>i &lt; n</span> にすると a[n] という配列の外を読んでしまう。"
  ],
  inputs: [
    { key: "a", label: "配列 a", def: "10 20 30 40 50", kind: "ints" },
    { key: "pos", label: "消す位置 pos", def: "1", kind: "int" }
  ],
  code: function (inp) {
    return '#include <stdio.h>\n\n' +
      '#define MAX 12\n\n' +
      'int delete(int a[], int n, int pos) {\n' +
      '  int i;\n\n' +
      '  if (pos < 0 || pos >= n) {\n' +
      '    return n;\n' +
      '  }\n' +
      '  for (i = pos; i < n - 1; i++) {\n' +
      '    a[i] = a[i+1];\n' +
      '  }\n' +
      '  return n - 1;\n' +
      '}\n\n' +
      'int main(void) {\n' +
      '  int a[MAX] = {' + inp.a.join(", ") + '};\n' +
      '  int n = ' + inp.a.length + ';\n\n' +
      '  n = delete(a, n, ' + inp.pos + ');\n' +
      '  return 0;\n' +
      '}\n';
  },
  run: function (inp) {
    const MAX = 12, L = lineFinder(this.code(inp));
    const a = inp.a.slice(); const n0 = a.length;
    while (a.length < MAX) a.push(null);
    const pos = inp.pos, st = [], vars = { n: n0, pos: pos };
    let live = n0;
    function S(line, msg, marks, ptrs) {
      const cells = a.slice(), mk = {};
      for (let k = 0; k < MAX; k++) if (cells[k] === null || k >= live) mk[k] = "empty";
      st.push({ line: line, msg: msg, vars: Object.assign({}, vars), out: "",
        panels: [{ t: "array", title: "配列 a（薄い箱は n の外）", cells: cells, marks: Object.assign(mk, marks || {}), ptrs: ptrs || {} }] });
    }
    S(L("n = delete("), "delete を呼ぶ。" + pos + " 番目の " + a[pos] + " を消したい。", { [pos]: "target" });
    const bad = pos < 0 || pos >= n0;
    S(L("if (pos < 0"), bad ? "pos が範囲外。何もせず n を返す。" : "pos = " + pos + " は 0 以上 n = " + n0 + " 未満。削除できる。");
    if (bad) { S(L("    return n;"), "削除せずに終了。"); return st; }
    for (let i = pos; i < n0 - 1; i++) {
      vars.i = i;
      S(L("for (i = pos;"), "i = " + i + "。i < n-1 = " + (n0 - 1) + " なので、まだ詰める。", { [i]: "active", [i + 1]: "cmp" }, { i: i });
      a[i] = a[i + 1];
      S(L("a[i] = a[i+1]"), "a[" + (i + 1) + "] = " + a[i] + " を 1 つ前の a[" + i + "] に持ってきた。", { [i]: "swap", [i + 1]: "cmp" }, { i: i });
    }
    vars.i = n0 - 1;
    S(L("for (i = pos;"), "i = " + (n0 - 1) + " で条件が偽。詰め終わり。末尾にはまだ古い値 " + a[n0 - 1] + " が残っている。", { [n0 - 1]: "target" }, { i: n0 - 1 });
    live = n0 - 1; vars.n = n0 - 1;
    S(L("return n - 1"), "n を 1 減らして返す。末尾の " + a[n0 - 1] + " は消えていないが、n の外なので「無いもの」として扱われる。");
    return st;
  },
  quiz: [
    { q: "ループ条件を <span class='kw'>i &lt; n</span> に書き換えると何が起きるか。",
      choices: ["何も変わらない", "最後の要素が消えなくなる", "配列の外 a[n] を読んでしまう", "無限ループになる"], answer: 2,
      explain: "i が n-1 のとき a[n-1] = a[n] を実行する。a[n] は確保した領域の外かもしれず、読めてもゴミ。境界は必ず n-1 で止める。" },
    { q: "「順序を保たなくてよい」場合、削除をもっと速くするには。",
      choices: ["末尾の要素を pos に移して n を減らす", "配列を毎回ソートし直す", "pos から前方向に詰める", "速くする方法はない"], answer: 0,
      explain: "a[pos] = a[n-1]; n--; の 2 行で済み、移動は 1 回（O(1)）。順序が要るかどうかで最適な実装が変わる、という典型例。" }
  ]
};

const L1_SEARCH = {
  id: "arr-search", chapter: "第1章 配列を使いこなす", title: "線形探索と二分探索",
  goal: "同じ「探す」でも、前提（並んでいるか）が違うだけで手数がまるで変わることを、比較回数で実感する。",
  points: [
    "<b>線形探索はどんな配列でも使える</b>。最悪 n 回の比較。",
    "<b>二分探索は昇順に並んでいることが前提</b>。毎回候補が半分になるので、最悪でも約 log₂n 回。",
    "<b>見つからなかったことを −1 で返す</b>のが C の定石。0 は「0 番目で見つかった」と区別がつかない。"
  ],
  inputs: [
    { key: "a", label: "配列 a（自動で昇順に並べ替えます）", def: "2 5 8 12 16 23 38 56 72 91", kind: "ints" },
    { key: "key", label: "探す値 key", def: "23", kind: "int" }
  ],
  code: function (inp) {
    const a = inp.a.slice().sort(function (x, y) { return x - y; });
    return '#include <stdio.h>\n\n' +
      'int linear_search(int a[], int n, int key) {\n' +
      '  int i;\n\n' +
      '  for (i = 0; i < n; i++) {\n' +
      '    if (a[i] == key) {\n' +
      '      return i;\n' +
      '    }\n' +
      '  }\n' +
      '  return -1;\n' +
      '}\n\n' +
      'int binary_search(int a[], int n, int key) {\n' +
      '  int lo = 0, hi = n - 1, mid;\n\n' +
      '  while (lo <= hi) {\n' +
      '    mid = (lo + hi) / 2;\n' +
      '    if (a[mid] == key) {\n' +
      '      return mid;\n' +
      '    } else if (a[mid] < key) {\n' +
      '      lo = mid + 1;\n' +
      '    } else {\n' +
      '      hi = mid - 1;\n' +
      '    }\n' +
      '  }\n' +
      '  return -1;\n' +
      '}\n\n' +
      'int main(void) {\n' +
      '  int a[] = {' + a.join(", ") + '};\n' +
      '  int n = ' + a.length + ';\n\n' +
      '  printf("linear: %d\\n", linear_search(a, n, ' + inp.key + '));\n' +
      '  printf("binary: %d\\n", binary_search(a, n, ' + inp.key + '));\n' +
      '  return 0;\n' +
      '}\n';
  },
  run: function (inp) {
    const a = inp.a.slice().sort(function (x, y) { return x - y; });
    const n = a.length, key = inp.key, L = lineFinder(this.code(inp));
    const st = [], vars = { key: key, n: n }; let out = "", cmp = 0;
    function S(line, msg, marks, ptrs, range) {
      const p = { t: "array", title: "配列 a（昇順）", cells: a.slice(), marks: marks || {}, ptrs: ptrs || {} };
      st.push({ line: line, msg: msg, vars: Object.assign({}, vars), out: out, panels: [p] });
    }
    /* --- 線形探索 --- */
    cmp = 0; vars.比較回数 = 0;
    S(L('printf("linear'), "まず線形探索。先頭から順に 1 つずつ見ていく。");
    let found = -1;
    for (let i = 0; i < n; i++) {
      vars.i = i;
      S(L("for (i = 0;"), "i = " + i + "。まだ範囲内。", { [i]: "active" }, { i: i });
      cmp++; vars.比較回数 = cmp;
      const hit = a[i] === key;
      S(L("if (a[i] == key)"), "a[" + i + "] = " + a[i] + " と key = " + key + " を比べる（" + cmp + " 回目）→ " + (hit ? "一致！" : "違う。次へ。"), { [i]: "cmp" }, { i: i });
      if (hit) { found = i; S(L("      return i;"), "添字 " + i + " を返して終了。", { [i]: "done" }, { i: i }); break; }
    }
    if (found < 0) { vars.i = n; S(L("  return -1;", 1), "最後まで一致しなかったので −1 を返す。", {}, { i: n }); }
    out = "linear: " + found + "\n";
    S(L('printf("linear'), "線形探索の結果 " + found + "。比較は " + cmp + " 回だった。", found >= 0 ? { [found]: "done" } : {});

    /* --- 二分探索 --- */
    let lo = 0, hi = n - 1, mid = 0, cmp2 = 0, res = -1;
    delete vars.i; vars.比較回数 = 0; vars.lo = lo; vars.hi = hi;
    function rangeMarks(extra) {
      const m = {};
      for (let k = 0; k < n; k++) if (k < lo || k > hi) m[k] = "dim";
      return Object.assign(m, extra || {});
    }
    S(L('printf("binary'), "次に二分探索。候補の範囲を lo〜hi で表し、毎回まん中と比べる。", rangeMarks(), { lo: lo, hi: hi });
    S(L("int lo = 0, hi"), "lo = 0、hi = n-1 = " + (n - 1) + "。いまは配列全体が候補。", rangeMarks(), { lo: lo, hi: hi });
    while (lo <= hi) {
      S(L("while (lo <= hi)"), "lo(" + lo + ") <= hi(" + hi + ") なので、まだ候補が残っている。", rangeMarks(), { lo: lo, hi: hi });
      mid = Math.floor((lo + hi) / 2); vars.mid = mid;
      S(L("mid = (lo + hi)"), "まん中 mid = (" + lo + " + " + hi + ") / 2 = " + mid + "。", rangeMarks({ [mid]: "active" }), { lo: lo, hi: hi, mid: mid });
      cmp2++; vars.比較回数 = cmp2;
      if (a[mid] === key) {
        S(L("if (a[mid] == key)"), "a[" + mid + "] = " + a[mid] + " は key と一致（" + cmp2 + " 回目の比較）。", rangeMarks({ [mid]: "done" }), { lo: lo, hi: hi, mid: mid });
        res = mid; S(L("      return mid;"), "添字 " + mid + " を返して終了。", rangeMarks({ [mid]: "done" }), { mid: mid }); break;
      } else if (a[mid] < key) {
        S(L("} else if (a[mid] < key)"), "a[" + mid + "] = " + a[mid] + " は key より小さい。key があるなら右半分。<b>左半分 " + (mid - lo + 1) + " 個を一気に捨てる。</b>", rangeMarks({ [mid]: "cmp" }), { lo: lo, hi: hi, mid: mid });
        lo = mid + 1; vars.lo = lo;
        S(L("lo = mid + 1"), "lo を " + lo + " に動かした。", rangeMarks(), { lo: lo, hi: hi });
      } else {
        S(L("} else if (a[mid] < key)"), "a[" + mid + "] = " + a[mid] + " は key より大きい。key があるなら左半分。<b>右半分 " + (hi - mid + 1) + " 個を一気に捨てる。</b>", rangeMarks({ [mid]: "cmp" }), { lo: lo, hi: hi, mid: mid });
        hi = mid - 1; vars.hi = hi;
        S(L("hi = mid - 1"), "hi を " + hi + " に動かした。", rangeMarks(), { lo: lo, hi: hi });
      }
    }
    if (res < 0) S(L("  return -1;", 2), "lo > hi になり候補が尽きた。−1 を返す。", rangeMarks(), { lo: lo, hi: hi });
    out += "binary: " + res + "\n";
    S(L('printf("binary'), "二分探索の結果 " + res + "。比較は " + cmp2 + " 回（線形は " + cmp + " 回）。", res >= 0 ? { [res]: "done" } : {});
    return st;
  },
  quiz: [
    { q: "要素が 1000 個あるとき、二分探索の比較回数は最悪で約何回か。",
      choices: ["約 10 回", "約 32 回", "約 500 回", "約 1000 回"], answer: 0,
      explain: "毎回半分になるので 2¹⁰ = 1024 より log₂1000 ≒ 10 回。線形探索の 1000 回と比べると差は歴然で、これが「並べておく」価値。" },
    { q: "並んでいない配列に二分探索を使うとどうなるか。",
      choices: ["必ず −1 が返る", "遅くなるだけで答えは正しい", "本当はあるのに −1 を返すことがある", "無限ループになる"], answer: 2,
      explain: "「mid より大きいなら右にある」という前提が崩れるので、正しい側を捨ててしまう。二分探索の正しさは昇順という前提に全面的に依存している。" }
  ]
};

/* =========================== 第3章 スタック =========================== */

function parseStackOps(s) {
  const toks = String(s).split(/[\s,]+/).filter(function (x) { return x.length; });
  const ops = [];
  for (let i = 0; i < toks.length && ops.length < 14; i++) {
    const t = toks[i].toLowerCase();
    if (t === "push" && /^-?\d+$/.test(toks[i + 1] || "")) { ops.push({ op: "push", v: Number(toks[i + 1]) }); i++; }
    else if (t === "pop") ops.push({ op: "pop" });
    else if (/^-?\d+$/.test(t)) ops.push({ op: "push", v: Number(t) });
  }
  if (!ops.length) return [{ op: "push", v: 3 }, { op: "push", v: 1 }, { op: "push", v: 4 }, { op: "pop" }, { op: "push", v: 5 }, { op: "pop" }, { op: "pop" }, { op: "pop" }];
  return ops;
}

function stackSource(ops) {
  const head = [
    "#include <stdio.h>", "",
    "#define MAX 5", "",
    "int stack[MAX];",
    "int top = 0;        /* 次に入れる場所。いまの要素数でもある */", "",
    "void push(int v) {",
    "  if (top >= MAX) {",
    '    printf("overflow\\n");',
    "    return;",
    "  }",
    "  stack[top] = v;",
    "  top++;",
    "}", "",
    "int pop(void) {",
    "  if (top <= 0) {",
    '    printf("underflow\\n");',
    "    return -1;",
    "  }",
    "  top--;",
    "  return stack[top];",
    "}", "",
    "int main(void) {"
  ];
  const opLine = [];
  const body = ops.map(function (o, i) {
    opLine[i] = head.length + i + 1;
    return o.op === "push" ? "  push(" + o.v + ");" : '  printf("%d\\n", pop());';
  });
  const tail = ["  return 0;", "}", ""];
  return { text: head.concat(body, tail).join("\n"), opLine: opLine };
}

const L2_STACK = {
  id: "stack-basic", chapter: "第3章 スタック", title: "配列でスタックを作る",
  goal: "後入れ先出し（LIFO）を、たった 1 つの変数 top で実現する。push と pop が top をどう動かすかを目で追う。",
  points: [
    "<b>データ本体は普通の配列</b>。スタックらしさを作っているのは <span class='kw'>top</span> ただ 1 つ。",
    "<b>top は「次に入れる場所」</b>。だから push は <span class='kw'>stack[top] = v; top++;</span>、pop は <span class='kw'>top--; return stack[top];</span> と順序が逆になる。",
    "<b>pop しても配列の値は消えない</b>。top の下にある値は「無いこと」になっているだけ。",
    "<b>空と満杯の検査を忘れない</b>。これを怠るのが配列外アクセスの定番。"
  ],
  inputs: [{ key: "ops", label: "操作列（push 3 / pop を並べる）", def: "push 3, push 1, push 4, pop, push 5, pop, pop, pop", kind: "text" }],
  code: function (inp) { return stackSource(parseStackOps(inp.ops)).text; },
  run: function (inp) {
    const ops = parseStackOps(inp.ops), src = stackSource(ops), L = lineFinder(src.text);
    const MAX = 5, buf = [null, null, null, null, null];
    let top = 0, out = "";
    const st = [], vars = { top: 0 };
    function S(line, msg, marks) {
      st.push({ line: line, msg: msg, vars: Object.assign({}, vars), out: out,
        panels: [{ t: "stack", title: "stack[] と top", cells: buf.slice(), cap: MAX, top: top, marks: marks || {} }] });
    }
    S(L("int top = 0;"), "最初、top は 0。スタックは空。");
    for (let k = 0; k < ops.length; k++) {
      const o = ops[k];
      if (o.op === "push") {
        S(src.opLine[k], "push(" + o.v + ") を呼ぶ。");
        if (top >= MAX) { S(L("if (top >= MAX)"), "top = " + top + " は MAX = " + MAX + " に達している。<b>満杯なので入らない。</b>"); out += "overflow\n"; S(L('printf("overflow'), "overflow と表示して戻る。"); continue; }
        S(L("if (top >= MAX)"), "top = " + top + " < MAX = " + MAX + "。空きがあるので入れられる。");
        buf[top] = o.v;
        S(L("stack[top] = v"), "stack[" + top + "] に " + o.v + " を書き込む。", { [top]: "active" });
        top++; vars.top = top;
        S(L("top++"), "top を " + top + " に進める。これで " + top + " 個入っていることになる。", { [top - 1]: "done" });
      } else {
        S(src.opLine[k], "pop() を呼ぶ。");
        if (top <= 0) { S(L("if (top <= 0)"), "top = 0。<b>空なので取り出せない。</b>"); out += "underflow\n"; S(L('printf("underflow'), "underflow と表示して −1 を返す。"); continue; }
        S(L("if (top <= 0)"), "top = " + top + " > 0。中身があるので取り出せる。");
        top--; vars.top = top;
        S(L("top--"), "まず top を " + top + " に戻す。これで stack[" + top + "] が「一番上」を指す。", { [top]: "active" });
        out += buf[top] + "\n";
        S(L("return stack[top]"), "stack[" + top + "] = " + buf[top] + " を返す。<b>配列の値はそのまま残っている</b>が、top の外なので見えない。", { [top]: "cmp" });
      }
    }
    S(L("  return 0;"), "操作終わり。最後に残っているのは " + top + " 個。");
    return st;
  },
  quiz: [
    { q: "push を <span class='kw'>top++; stack[top] = v;</span> の順に書き換えると何が起きるか。",
      choices: ["何も変わらない", "stack[0] が永遠に使われず、最後に配列の外へ書き込む", "pop が必ず −1 を返す", "値が逆順に積まれる"], answer: 1,
      explain: "top が「次に入れる場所」なので、先に進めてから書くと 1 つずれる。stack[0] は空のまま、最後は stack[MAX] という範囲外に書いてしまう。top の意味を決めたら、push と pop の両方をその意味に合わせること。" },
    { q: "1,2,3,4 の順に push し、途中で 2 回 pop するとき、<b>取り出せない</b>順序はどれか。",
      choices: ["2, 1", "3, 2", "4, 3", "1, 2"], answer: 3,
      explain: "スタックは後入れ先出し。1 を先に出すには 2 以降が積まれる前でなければならず、その直後に 2 は積まれていない。1 の次に 2 が出る順序は作れない。" }
  ]
};

const L2_PAREN = {
  id: "stack-paren", chapter: "第3章 スタック", title: "応用: 括弧の対応を調べる",
  goal: "「直前に開いたものを最初に閉じる」という入れ子の性質が、そのままスタックになることを体験する。",
  points: [
    "<b>開き括弧は積む、閉じ括弧は下ろす</b>。この一文がアルゴリズムの全部。",
    "<b>失敗は 3 種類</b>。(1) 閉じたいのにスタックが空、(2) 種類が食い違う、(3) 最後に積み残しがある。",
    "<b>入れ子構造を扱うときはまずスタックを疑う</b>。HTML のタグ、関数呼び出し、式の優先順位、すべて同じ形。"
  ],
  inputs: [{ key: "s", label: "調べる文字列", def: "{[()]}()", kind: "text" }],
  code: function (inp) {
    return '#include <stdio.h>\n\n' +
      '#define MAX 32\n\n' +
      'char stack[MAX];\n' +
      'int top = 0;\n\n' +
      'int match(char open, char close) {\n' +
      "  return (open == '(' && close == ')')\n" +
      "      || (open == '[' && close == ']')\n" +
      "      || (open == '{' && close == '}');\n" +
      '}\n\n' +
      'int check(const char *s) {\n' +
      '  int i;\n\n' +
      '  top = 0;\n' +
      "  for (i = 0; s[i] != '\\0'; i++) {\n" +
      "    if (s[i] == '(' || s[i] == '[' || s[i] == '{') {\n" +
      '      stack[top] = s[i];\n' +
      '      top++;\n' +
      "    } else if (s[i] == ')' || s[i] == ']' || s[i] == '}') {\n" +
      '      if (top == 0) {\n' +
      '        return 0;\n' +
      '      }\n' +
      '      top--;\n' +
      '      if (!match(stack[top], s[i])) {\n' +
      '        return 0;\n' +
      '      }\n' +
      '    }\n' +
      '  }\n' +
      '  return top == 0;\n' +
      '}\n\n' +
      'int main(void) {\n' +
      '  char *s = "' + String(inp.s).replace(/"/g, "") + '";\n\n' +
      '  if (check(s)) {\n' +
      '    printf("OK\\n");\n' +
      '  } else {\n' +
      '    printf("NG\\n");\n' +
      '  }\n' +
      '  return 0;\n' +
      '}\n';
  },
  run: function (inp) {
    const s = String(inp.s).replace(/"/g, "").slice(0, 24) || "{[()]}";
    const L = lineFinder(this.code({ s: s }));
    const chars = s.split(""), MAX = 32, buf = new Array(10).fill(null);
    let top = 0, out = "", ok = null;
    const st = [], vars = { top: 0 };
    const OPEN = "([{", CLOSE = ")]}";
    function S(line, msg, i, marks) {
      const m = {}; if (i != null) m[i] = marks || "active";
      st.push({ line: line, msg: msg, vars: Object.assign({}, vars), out: out, panels: [
        { t: "array", title: "文字列 s", cells: chars.slice(), marks: m, ptrs: i != null ? { i: i } : {}, chars: true },
        { t: "stack", title: "stack[] と top", cells: buf.slice(), cap: 10, top: top, chars: true }
      ] });
    }
    S(L("top = 0;"), "top を 0 に戻して開始。");
    let i = 0;
    for (; i < chars.length; i++) {
      vars.i = i; const c = chars[i];
      S(L("for (i = 0;"), "i = " + i + "。s[" + i + "] = '" + c + "' を見る。", i);
      if (OPEN.indexOf(c) >= 0) {
        S(L("if (s[i] == '('"), "'" + c + "' は開き括弧。<b>積む。</b>", i, "cmp");
        buf[top] = c; top++; vars.top = top;
        S(L("      top++;"), "stack[" + (top - 1) + "] に '" + c + "' を入れ、top を " + top + " にした。", i);
      } else if (CLOSE.indexOf(c) >= 0) {
        S(L("} else if (s[i] == ')'"), "'" + c + "' は閉じ括弧。<b>直前に積んだものと合うか調べる。</b>", i, "cmp");
        if (top === 0) { S(L("if (top == 0)"), "しかし top = 0 でスタックが空。<b>対応する開き括弧が無い。</b>失敗。", i, "swap"); ok = false; S(L("        return 0;", 1), "0（NG）を返す。", i, "swap"); break; }
        S(L("if (top == 0)"), "top = " + top + " なので、積んであるものがある。", i);
        top--; vars.top = top;
        S(L("      top--;"), "top を 1 つ下げ、一番上の '" + buf[top] + "' を取り出す。", i);
        const pair = (buf[top] === "(" && c === ")") || (buf[top] === "[" && c === "]") || (buf[top] === "{" && c === "}");
        S(L("if (!match(stack[top], s[i]))"), "'" + buf[top] + "' と '" + c + "' は " + (pair ? "対応している。続ける。" : "<b>食い違っている。</b>失敗。"), i, pair ? "done" : "swap");
        if (!pair) { ok = false; S(L("        return 0;", 2), "0（NG）を返す。", i, "swap"); break; }
      } else {
        S(L("} else if (s[i] == ')'"), "'" + c + "' は括弧ではないので、何もせず次へ。", i, "dim");
      }
    }
    if (ok === null) {
      vars.i = chars.length;
      S(L("for (i = 0;"), "文字列の終わり（'\\0'）に着いた。", null);
      ok = top === 0;
      S(L("return top == 0;"), ok ? "top = 0 で積み残しなし。<b>対応している。</b>" : "top = " + top + " で <b>" + top + " 個が閉じられずに残っている。</b>失敗。");
    }
    out = ok ? "OK\n" : "NG\n";
    S(ok ? L('printf("OK') : L('printf("NG'), ok ? "OK を出力。" : "NG を出力。");
    return st;
  },
  quiz: [
    { q: "最後の <span class='kw'>return top == 0;</span> を <span class='kw'>return 1;</span> にすると、どの入力を誤って OK にするか。",
      choices: ["<span class='kw'>)(</span>", "<span class='kw'>([)]</span>", "<span class='kw'>(((</span>", "<span class='kw'>()()</span>"], answer: 2,
      explain: "((( は途中で失敗しないが、閉じられていない開き括弧が 3 つ残る。これを捕まえているのが最後の top == 0。3 つの失敗のうち「積み残し」だけはループを抜けた後でしか判定できない。" },
    { q: "この方法を「種類が 1 種類だけ（丸括弧のみ）」に限ると、スタックの代わりに何で済むか。",
      choices: ["整数のカウンタ 1 個", "配列 2 本", "連結リスト", "簡単にはできない"], answer: 0,
      explain: "種類が 1 つなら「いくつ開いているか」の個数だけ分かればよく、+1 / −1 するカウンタで足りる（負になったら失敗、最後に 0 なら成功）。種類が増えた瞬間に「何を開いたか」の履歴が要るので、スタックが必要になる。" }
  ]
};

const L2_RPN = {
  id: "stack-rpn", chapter: "第3章 スタック", title: "応用: 逆ポーランド記法を計算する",
  goal: "数は積み、演算子が来たら 2 つ下ろして計算し、結果をまた積む。電卓やコンパイラが式を処理する仕組みそのもの。",
  points: [
    "<b>括弧も優先順位も要らない</b>。後置記法は書かれた順に処理するだけで正しく計算できる。",
    "<b>pop の順序が命</b>。先に出てくるのが<b>右</b>の項。<span class='kw'>y = pop(); x = pop();</span> として <span class='kw'>x - y</span> とする。逆にすると引き算と割り算が壊れる。",
    "<b>最後にスタックに 1 個だけ残る</b>。残りが 0 個や 2 個なら式が壊れている、という検査にも使える。"
  ],
  inputs: [{ key: "e", label: "後置記法の式（空白区切り）", def: "3 4 + 2 * 7 -", kind: "text" }],
  code: function (inp) {
    const toks = String(inp.e).split(/\s+/).filter(function (x) { return x.length; });
    return '#include <stdio.h>\n' +
      '#include <stdlib.h>\n\n' +
      '#define MAX 32\n\n' +
      'int stack[MAX];\n' +
      'int top = 0;\n\n' +
      'void push(int v) { stack[top] = v; top++; }\n' +
      'int  pop(void)   { top--; return stack[top]; }\n\n' +
      'int eval(char *tok[], int n) {\n' +
      '  int i, x, y;\n\n' +
      '  top = 0;\n' +
      '  for (i = 0; i < n; i++) {\n' +
      "    if (tok[i][0] >= '0' && tok[i][0] <= '9') {\n" +
      '      push(atoi(tok[i]));\n' +
      '    } else {\n' +
      '      y = pop();\n' +
      '      x = pop();\n' +
      '      switch (tok[i][0]) {\n' +
      "        case '+': push(x + y); break;\n" +
      "        case '-': push(x - y); break;\n" +
      "        case '*': push(x * y); break;\n" +
      "        case '/': push(x / y); break;\n" +
      '      }\n' +
      '    }\n' +
      '  }\n' +
      '  return pop();\n' +
      '}\n\n' +
      'int main(void) {\n' +
      '  char *tok[] = {' + toks.map(function (t) { return '"' + t + '"'; }).join(", ") + '};\n' +
      '  int n = ' + toks.length + ';\n\n' +
      '  printf("%d\\n", eval(tok, n));\n' +
      '  return 0;\n' +
      '}\n';
  },
  run: function (inp) {
    let toks = String(inp.e).split(/\s+/).filter(function (x) { return x.length; }).slice(0, 16);
    if (!toks.length) toks = ["3", "4", "+"];
    const L = lineFinder(this.code({ e: toks.join(" ") }));
    const buf = new Array(8).fill(null);
    let top = 0, out = "";
    const st = [], vars = { top: 0 };
    function S(line, msg, i, mk) {
      const m = {}; if (i != null) m[i] = mk || "active";
      st.push({ line: line, msg: msg, vars: Object.assign({}, vars), out: out, panels: [
        { t: "array", title: "式（トークン列）", cells: toks.slice(), marks: m, ptrs: i != null ? { i: i } : {}, chars: true },
        { t: "stack", title: "stack[] と top", cells: buf.slice(), cap: 8, top: top }
      ] });
    }
    S(L("top = 0;"), "スタックを空にして開始。");
    for (let i = 0; i < toks.length; i++) {
      vars.i = i; const t = toks[i];
      S(L("for (i = 0;"), "i = " + i + "。トークン \"" + t + "\" を見る。", i);
      if (/^\d/.test(t)) {
        S(L("if (tok[i][0] >= '0'"), "\"" + t + "\" は数字で始まる。<b>そのまま積む。</b>", i, "cmp");
        buf[top] = Number(t); top++; vars.top = top;
        S(L("push(atoi(tok[i]))"), Number(t) + " を積んだ。top = " + top + "。", i);
      } else {
        S(L("    } else {"), "\"" + t + "\" は演算子。<b>2 つ下ろして計算する。</b>", i, "cmp");
        if (top < 2) { S(L("      y = pop();"), "しかしスタックに 2 つ無い。式が壊れている。", i, "swap"); return st; }
        top--; const y = buf[top]; vars.y = y; vars.top = top;
        S(L("      y = pop();"), "先に下ろした " + y + " が <b>右の項 y</b>。", i);
        top--; const x = buf[top]; vars.x = x; vars.top = top;
        S(L("      x = pop();"), "次に下ろした " + x + " が <b>左の項 x</b>。後から積んだほうが先に出てくることに注意。", i);
        let r = 0;
        if (t === "+") r = x + y; else if (t === "-") r = x - y; else if (t === "*") r = x * y;
        else if (t === "/") r = y === 0 ? 0 : (x / y < 0 ? Math.ceil(x / y) : Math.floor(x / y)); else r = y;
        const ln = t === "+" ? L("case '+'") : t === "-" ? L("case '-'") : t === "*" ? L("case '*'") : L("case '/'");
        buf[top] = r; top++; vars.top = top; delete vars.x; delete vars.y;
        S(ln, x + " " + t + " " + y + " = " + r + " を計算して積み直す。", i, "done");
      }
    }
    vars.i = toks.length;
    S(L("for (i = 0;"), "トークンを使い切った。", null);
    top--; const res = buf[top]; vars.top = top;
    S(L("return pop();"), "最後に残った 1 個 " + res + " が答え。<b>ここで空にならなければ式が間違っている。</b>");
    out = res + "\n";
    S(L('printf("%d'), res + " を出力。");
    return st;
  },
  quiz: [
    { q: "<span class='kw'>y = pop(); x = pop();</span> を入れ替えて <span class='kw'>x = pop(); y = pop();</span> にすると、どの式で答えが変わるか。",
      choices: ["<span class='kw'>3 4 +</span>", "<span class='kw'>3 4 *</span>", "<span class='kw'>7 2 -</span>", "どれも変わらない"], answer: 2,
      explain: "+ と * は交換法則が成り立つので気づかないが、7 2 − は 5 のはずが −5 になる。引き算・割り算でだけ露見するので、テストが + と * だけだと見逃す典型のバグ。" },
    { q: "中置記法 <span class='kw'>(1 + 2) * (3 - 4)</span> を後置記法に直すとどれか。",
      choices: ["<span class='kw'>1 2 + 3 4 - *</span>", "<span class='kw'>1 + 2 3 - 4 *</span>", "<span class='kw'>* + 1 2 - 3 4</span>", "<span class='kw'>1 2 3 4 + - *</span>"], answer: 0,
      explain: "各括弧の中を「左 右 演算子」に直し、最後に全体の * を置く。3 番目は前置記法（ポーランド記法）で、こちらはスタックを使って右から読むと計算できる。" }
  ]
};

/* =========================== 第4章 キュー =========================== */

function parseQueueOps(s) {
  const toks = String(s).split(/[\s,]+/).filter(function (x) { return x.length; });
  const ops = [];
  for (let i = 0; i < toks.length && ops.length < 14; i++) {
    const t = toks[i].toLowerCase();
    if ((t === "enq" || t === "enqueue") && /^-?\d+$/.test(toks[i + 1] || "")) { ops.push({ op: "enq", v: Number(toks[i + 1]) }); i++; }
    else if (t === "deq" || t === "dequeue") ops.push({ op: "deq" });
    else if (/^-?\d+$/.test(t)) ops.push({ op: "enq", v: Number(t) });
  }
  if (!ops.length) return [{ op: "enq", v: 1 }, { op: "enq", v: 2 }, { op: "enq", v: 3 }, { op: "deq" }, { op: "deq" },
    { op: "enq", v: 4 }, { op: "enq", v: 5 }, { op: "enq", v: 6 }, { op: "enq", v: 7 }, { op: "deq" }];
  return ops;
}

function queueSource(ops) {
  const head = [
    "#include <stdio.h>", "",
    "#define MAX 5", "",
    "int queue[MAX];",
    "int head = 0;       /* 取り出す場所 */",
    "int tail = 0;       /* 次に入れる場所 */",
    "int count = 0;      /* いま入っている個数 */", "",
    "void enqueue(int v) {",
    "  if (count == MAX) {",
    '    printf("full\\n");',
    "    return;",
    "  }",
    "  queue[tail] = v;",
    "  tail = (tail + 1) % MAX;",
    "  count++;",
    "}", "",
    "int dequeue(void) {",
    "  int v;", "",
    "  if (count == 0) {",
    '    printf("empty\\n");',
    "    return -1;",
    "  }",
    "  v = queue[head];",
    "  head = (head + 1) % MAX;",
    "  count--;",
    "  return v;",
    "}", "",
    "int main(void) {"
  ];
  const opLine = [];
  const body = ops.map(function (o, i) {
    opLine[i] = head.length + i + 1;
    return o.op === "enq" ? "  enqueue(" + o.v + ");" : '  printf("%d\\n", dequeue());';
  });
  return { text: head.concat(body, ["  return 0;", "}", ""]).join("\n"), opLine: opLine };
}

const L3_QUEUE = {
  id: "queue-basic", chapter: "第4章 キュー", title: "配列でキューを作る（リングバッファ）",
  goal: "先入れ先出し（FIFO）を、配列を輪っかとして使って実現する。% 演算子ひとつで端が端につながる。",
  points: [
    "<b>入口と出口が別</b>。だから tail と head の 2 本が要る。スタックとの決定的な違い。",
    "<b><span class='kw'>(tail + 1) % MAX</span> で輪になる</b>。末尾まで来たら 0 に戻るので、前に空いた場所を再利用できる。",
    "<b>head == tail は空と満杯の両方で起こる</b>。だから <span class='kw'>count</span> を別に持って区別する。",
    "<b>詰め直しが起きない</b>。配列での削除（前に詰める）と違い、取り出しは head を 1 つ進めるだけで O(1)。"
  ],
  inputs: [{ key: "ops", label: "操作列（enq 1 / deq を並べる）", def: "enq 1, enq 2, enq 3, deq, deq, enq 4, enq 5, enq 6, enq 7, deq", kind: "text" }],
  code: function (inp) { return queueSource(parseQueueOps(inp.ops)).text; },
  run: function (inp) {
    const ops = parseQueueOps(inp.ops), src = queueSource(ops), L = lineFinder(src.text);
    const MAX = 5, buf = new Array(MAX).fill(null);
    let head = 0, tail = 0, count = 0, out = "";
    const st = [], vars = { head: 0, tail: 0, count: 0 };
    function S(line, msg, marks) {
      st.push({ line: line, msg: msg, vars: Object.assign({}, vars), out: out,
        panels: [{ t: "ring", title: "queue[] を輪として見る", cells: buf.slice(), cap: MAX, head: head, tail: tail, count: count, marks: marks || {} }] });
    }
    S(L("int count = 0;"), "head も tail も 0、count も 0。キューは空。");
    for (let k = 0; k < ops.length; k++) {
      const o = ops[k];
      if (o.op === "enq") {
        S(src.opLine[k], "enqueue(" + o.v + ") を呼ぶ。");
        if (count === MAX) { S(L("if (count == MAX)"), "count = MAX = " + MAX + "。<b>満杯なので入らない。</b>"); out += "full\n"; S(L('printf("full'), "full と表示して戻る。"); continue; }
        S(L("if (count == MAX)"), "count = " + count + " < MAX = " + MAX + "。空きがある。");
        buf[tail] = o.v;
        S(L("queue[tail] = v"), "queue[" + tail + "] に " + o.v + " を書き込む。", { [tail]: "active" });
        const old = tail; tail = (tail + 1) % MAX; vars.tail = tail;
        S(L("tail = (tail + 1)"), "tail = (" + old + " + 1) % " + MAX + " = " + tail + "。" + (tail === 0 ? "<b>端まで来たので 0 に戻った。これが輪の正体。</b>" : ""), { [old]: "done" });
        count++; vars.count = count;
        S(L("  count++;"), "個数を " + count + " にする。");
      } else {
        S(src.opLine[k], "dequeue() を呼ぶ。");
        if (count === 0) { S(L("if (count == 0)"), "count = 0。<b>空なので取り出せない。</b>"); out += "empty\n"; S(L('printf("empty'), "empty と表示して −1 を返す。"); continue; }
        S(L("if (count == 0)"), "count = " + count + " > 0。取り出せる。");
        const v = buf[head]; vars.v = v;
        S(L("v = queue[head]"), "出口 head = " + head + " にある " + v + " を取り出す。<b>一番古く入れたもの</b>。", { [head]: "cmp" });
        const old = head; buf[head] = null; head = (head + 1) % MAX; vars.head = head;
        S(L("head = (head + 1)"), "head = (" + old + " + 1) % " + MAX + " = " + head + "。" + (head === 0 ? "<b>こちらも輪を一周した。</b>" : "詰め直しは一切していない。"));
        count--; vars.count = count; delete vars.v;
        out += v + "\n";
        S(L("  count--;"), "個数を " + count + " にして " + v + " を返す。");
      }
    }
    S(L("  return 0;"), "操作終わり。残り " + count + " 個。");
    return st;
  },
  quiz: [
    { q: "count を持たず <span class='kw'>head == tail</span> だけで空を判定すると、何と区別がつかなくなるか。",
      choices: ["要素が 1 個の状態", "満杯の状態", "head が 0 の状態", "区別できないことはない"], answer: 1,
      explain: "空のときも満杯のときも head == tail になる。count を持つ以外に、「1 マスだけ常に空けておく（満杯は (tail+1)%MAX == head）」という定石もある。" },
    { q: "リングにせず <span class='kw'>tail++</span> だけにすると何が起きるか。",
      choices: ["何も変わらない", "前が空いていても MAX 回の出し入れで使えなくなる", "head が負になる", "FIFO ではなく LIFO になる"], answer: 1,
      explain: "head が進んで前半が空いても tail は戻れず、合計 MAX 回入れた時点で頭打ちになる。毎回全体を前に詰め直せば使えるが、それだと 1 回の取り出しが O(n) になってしまう。" }
  ]
};

const L3_JOSE = {
  id: "queue-josephus", chapter: "第4章 キュー", title: "応用: 輪になって数える（ヨセフスの問題）",
  goal: "「列の先頭を取り出して最後尾に付け直す」という 1 手で、輪の上をぐるぐる回る処理が書ける。キューが単なる待ち行列以上の道具だと知る。",
  points: [
    "<b><span class='kw'>enqueue(dequeue())</span> は「1 人分ずらす」</b>。この 1 行で輪が回る。",
    "<b>m−1 回ずらして 1 回捨てる</b>。これを 1 人になるまで繰り返す。",
    "<b>配列でやると詰め直しが要る</b>。キューなら添字の計算も要らず、やりたいことがそのままコードになる。"
  ],
  inputs: [
    { key: "n", label: "人数 n", def: "7", kind: "int" },
    { key: "m", label: "何人ごとに抜けるか m", def: "3", kind: "int" }
  ],
  code: function (inp) {
    return '#include <stdio.h>\n\n' +
      '#define MAX 64\n\n' +
      'int queue[MAX];\n' +
      'int head = 0, tail = 0, count = 0;\n\n' +
      'void enqueue(int v) { queue[tail] = v; tail = (tail + 1) % MAX; count++; }\n' +
      'int  dequeue(void)  { int v = queue[head]; head = (head + 1) % MAX; count--; return v; }\n\n' +
      'int main(void) {\n' +
      '  int n = ' + inp.n + ', m = ' + inp.m + ';\n' +
      '  int i, j, x;\n\n' +
      '  for (i = 1; i <= n; i++) {\n' +
      '    enqueue(i);\n' +
      '  }\n' +
      '  while (count > 1) {\n' +
      '    for (j = 0; j < m - 1; j++) {\n' +
      '      enqueue(dequeue());\n' +
      '    }\n' +
      '    x = dequeue();\n' +
      '    printf("out: %d\\n", x);\n' +
      '  }\n' +
      '  printf("last: %d\\n", dequeue());\n' +
      '  return 0;\n' +
      '}\n';
  },
  run: function (inp) {
    const n = Math.max(2, Math.min(12, inp.n)), m = Math.max(1, Math.min(9, inp.m));
    const L = lineFinder(this.code({ n: n, m: m }));
    let q = [], out = "";
    const st = [], vars = { n: n, m: m, count: 0 };
    function S(line, msg, mk) {
      st.push({ line: line, msg: msg, vars: Object.assign({}, vars), out: out,
        panels: [{ t: "queue", title: "キューの中身（左が head）", cells: q.slice(), marks: mk || {} }] });
    }
    S(L("int n = "), n + " 人が輪になり、" + m + " 人ごとに抜けていく。");
    for (let i = 1; i <= n; i++) {
      vars.i = i; q.push(i); vars.count = q.length;
      S(L("enqueue(i);"), i + " 番の人を列の最後尾に入れる。", { [q.length - 1]: "done" });
    }
    delete vars.i;
    let guard = 0;
    while (q.length > 1 && guard++ < 400) {
      S(L("while (count > 1)"), "残り " + q.length + " 人。まだ 2 人以上いるので続ける。");
      for (let j = 0; j < m - 1; j++) {
        vars.j = j;
        const v = q.shift(); q.push(v);
        S(L("enqueue(dequeue())"), "j = " + j + "：先頭の " + v + " を取り出し、そのまま最後尾へ回す（" + (j + 1) + " / " + (m - 1) + " 人分ずらした）。", { [q.length - 1]: "active" });
      }
      delete vars.j;
      const x = q.shift(); vars.x = x; vars.count = q.length;
      out += "out: " + x + "\n";
      S(L("x = dequeue();"), "<b>" + m + " 人目の " + x + " が抜ける。</b>残り " + q.length + " 人。", { 0: "cmp" });
    }
    delete vars.x;
    S(L("while (count > 1)"), "残り 1 人になったのでループを抜ける。");
    out += "last: " + q[0] + "\n";
    vars.count = 0;
    S(L('printf("last'), "<b>最後まで残るのは " + q[0] + " 番。</b>", { 0: "done" });
    return st;
  },
  quiz: [
    { q: "<span class='kw'>enqueue(dequeue())</span> を配列で同じように書くと、1 回あたり何回の代入が要るか（先頭を取って末尾に付ける場合）。",
      choices: ["1 回", "2 回", "残り人数にほぼ等しい回数", "0 回"], answer: 2,
      explain: "配列では先頭を抜いた穴を埋めるために全体を 1 つずつ前へ詰める必要があり、残り人数ぶんの代入が要る。キューなら head と tail を 1 つ進めるだけ。「どの操作が速くあってほしいか」でデータ構造を選ぶ、という感覚がここで身につく。" },
    { q: "m = 1 のとき、抜ける順番はどうなるか。",
      choices: ["1, 2, 3, … の順", "n, n-1, … の順", "誰も抜けない", "無限ループになる"], answer: 0,
      explain: "m − 1 = 0 回しかずらさないので、毎回そのまま先頭が抜ける。つまり並んだ順に消えていく、ただの FIFO。境界値 m = 1 を自分で試して確かめる習慣をつけること。" }
  ]
};

/* =========================== 第5章 連結リスト =========================== */

function chainOf(store, start, marks) {
  const out = []; let id = start, g = 0;
  while (id != null && g++ < 40) {
    const nd = store[id]; if (!nd) break;
    out.push({ id: id, v: nd.v, dummy: !!nd.dummy, mark: (marks && marks[id]) || null });
    id = nd.next;
  }
  return out;
}

const L4_BUILD = {
  id: "list-build", chapter: "第5章 連結リスト", title: "節点をつないでリストを作る",
  goal: "malloc で箱を 1 つ作り、next で前の箱につなぐ。配列と違って「隣」は場所ではなくポインタで決まる。",
  points: [
    "<b>cons は 1 節点を作って先頭に付ける関数</b>。<span class='kw'>n->next = l; return n;</span> の 2 行が全部。",
    "<b>先頭への追加は一瞬</b>。配列のようにずらす必要がない。ただし後ろから作ることになる。",
    "<b>走査は <span class='kw'>for (p = l; p != NULL; p = p-&gt;next)</span></b>。この形は丸ごと覚えてよい。",
    "<b>malloc の戻り値は必ず調べる</b>。NULL のまま <span class='kw'>n-&gt;element</span> と書くと落ちる。"
  ],
  inputs: [{ key: "a", label: "リストに入れる値", def: "5 3 9", kind: "ints" }],
  code: function (inp) {
    return '#include <stdio.h>\n' +
      '#include <stdlib.h>\n\n' +
      'struct node {\n' +
      '  int element;\n' +
      '  struct node *next;\n' +
      '};\n' +
      'typedef struct node *list;\n\n' +
      'list cons(int e, list l) {\n' +
      '  list n;\n\n' +
      '  n = (list)malloc(sizeof(struct node));\n' +
      '  if (n == NULL) {\n' +
      '    exit(1);\n' +
      '  }\n' +
      '  n->element = e;\n' +
      '  n->next = l;\n' +
      '  return n;\n' +
      '}\n\n' +
      'int length(list l) {\n' +
      '  int c = 0;\n' +
      '  list p;\n\n' +
      '  for (p = l; p != NULL; p = p->next) {\n' +
      '    c++;\n' +
      '  }\n' +
      '  return c;\n' +
      '}\n\n' +
      'int main(void) {\n' +
      '  list l = NULL;\n' +
      '  int a[] = {' + inp.a.join(", ") + '};\n' +
      '  int i;\n\n' +
      '  for (i = ' + (inp.a.length - 1) + '; i >= 0; i--) {\n' +
      '    l = cons(a[i], l);\n' +
      '  }\n' +
      '  printf("%d\\n", length(l));\n' +
      '  return 0;\n' +
      '}\n';
  },
  run: function (inp) {
    const a = inp.a.slice(0, 8), L = lineFinder(this.code({ a: inp.a }));
    const store = {}; let head = null, nid = 0, out = "";
    const st = [], vars = { l: "NULL" };
    function S(line, msg, marks, ptrs, extraNodes) {
      const panels = [{ t: "list", title: "リスト l", nodes: chainOf(store, head, marks), ptrs: ptrs || { l: head }, store: store }];
      if (extraNodes) panels.unshift(extraNodes);
      st.push({ line: line, msg: msg, vars: Object.assign({}, vars), out: out, panels: panels });
    }
    S(L("list l = NULL;"), "l は NULL。まだ節点が 1 つも無い空のリスト。");
    for (let i = a.length - 1; i >= 0; i--) {
      vars.i = i;
      S(L("for (i = "), "i = " + i + "。a[" + i + "] = " + a[i] + " を<b>先頭に</b>付け足す。後ろの要素から作るのがコツ。");
      const id = ++nid; store[id] = { v: "?", next: null };
      vars.n = "新しい節点";
      S(L("n = (list)malloc"), "malloc で節点 1 個分の領域を確保した。中身はまだゴミ。",
        { [id]: "new" }, { n: id, l: head },
        { t: "list", title: "cons の中（新しい節点 n）", nodes: [{ id: id, v: store[id].v, mark: "new" }], ptrs: { n: id }, noNull: true });
      S(L("if (n == NULL)"), "malloc が失敗していないか必ず確認する。NULL のまま使うと異常終了する。",
        { [id]: "new" }, { n: id, l: head },
        { t: "list", title: "cons の中（新しい節点 n）", nodes: [{ id: id, v: store[id].v, mark: "new" }], ptrs: { n: id }, noNull: true });
      store[id].v = a[i];
      S(L("n->element = e"), "element に " + a[i] + " を入れた。",
        { [id]: "new" }, { n: id, l: head },
        { t: "list", title: "cons の中（新しい節点 n）", nodes: [{ id: id, v: a[i], mark: "new" }], ptrs: { n: id }, noNull: true });
      store[id].next = head;
      S(L("n->next = l"), "next を今までの先頭" + (head === null ? "（NULL）" : "") + "に向けた。<b>これでつながった。</b>",
        { [id]: "new" }, { n: id, l: head },
        { t: "list", title: "cons の中（新しい節点 n）", nodes: chainOf(store, id, { [id]: "new" }), ptrs: { n: id } });
      head = id; vars.l = "節点(" + a[i] + ")"; delete vars.n;
      S(L("  return n;"), "新しい節点を返し、l がそれを指すようになった。リストの長さは " + chainOf(store, head).length + "。", { [id]: "new" });
    }
    delete vars.i;
    vars.c = 0;
    S(L('printf("%d'), "できあがったリストの長さを length で数える。");
    let p = head, c = 0;
    while (true) {
      vars.p = p === null ? "NULL" : "節点(" + store[p].v + ")";
      S(L("for (p = l;"), p === null ? "p が NULL。<b>終端に着いたのでループを抜ける。</b>" : "p は値 " + store[p].v + " の節点を指している。NULL ではないので中へ。", p === null ? {} : { [p]: "active" }, { p: p, l: head });
      if (p === null) break;
      c++; vars.c = c;
      S(L("    c++;"), "数えて c = " + c + "。次は p = p->next。", { [p]: "active" }, { p: p, l: head });
      p = store[p].next;
    }
    out = c + "\n";
    S(L("  return c;"), "長さ " + c + " を返した。<b>配列と違い、長さは数えないと分からない。</b>");
    return st;
  },
  quiz: [
    { q: "<span class='kw'>n-&gt;next = l;</span> を書き忘れると何が起きるか。",
      choices: ["新しい節点だけのリストになり、今までの節点が迷子になる", "コンパイルエラーになる", "リストが逆順になる", "何も変わらない"], answer: 0,
      explain: "next がゴミのままなので、たどった先は不定。今まで作った節点への道も失われ、解放もできなくなる（メモリリーク）。つなぎ変えは「切る前に新しい行き先を決める」が鉄則。" },
    { q: "配列と連結リストで、<b>3 番目の要素を取り出す</b>手間はどう違うか。",
      choices: ["どちらも 1 手", "配列は 1 手、リストは 3 回たどる", "配列は 3 手、リストは 1 手", "どちらも 3 手"], answer: 1,
      explain: "配列は a[2] と書けば即座に届く（ランダムアクセス）。リストは先頭から next を 3 回たどる必要がある。その代わりリストは先頭挿入が 1 手。どちらが良いかは「何をよくやるか」で決まる。" }
  ]
};

const L4_INS = {
  id: "list-insert", chapter: "第5章 連結リスト", title: "頭（ダミー節点）と途中への挿入",
  goal: "先頭に空の節点を 1 つ置くだけで、「先頭に入れる場合」と「途中に入れる場合」の場合分けが消える。",
  points: [
    "<b>頭（ダミー）には値を入れない</b>。<span class='kw'>l-&gt;next</span> が本当の先頭。",
    "<b>挿入したい場所の 1 つ<u>手前</u>で止まる</b>。手前の節点の next を書き換えるから。",
    "<b>つなぐ順番が大事</b>。<span class='kw'>p-&gt;next = cons(e, p-&gt;next);</span> は、先に新節点の next を決めてから p の next を変えている。",
    "<b>頭が無いと先頭挿入だけ別扱いになる</b>。場合分けを消す道具だと覚えておく。"
  ],
  inputs: [
    { key: "a", label: "もとのリスト", def: "10 20 30", kind: "ints" },
    { key: "pos", label: "入れる位置 pos（0 が先頭）", def: "1", kind: "int" },
    { key: "v", label: "入れる値 e", def: "99", kind: "int" }
  ],
  code: function (inp) {
    return '#include <stdio.h>\n' +
      '#include <stdlib.h>\n\n' +
      'struct node { int element; struct node *next; };\n' +
      'typedef struct node *list;\n\n' +
      'list cons(int e, list l) {\n' +
      '  list n = (list)malloc(sizeof(struct node));\n' +
      '  n->element = e;\n' +
      '  n->next = l;\n' +
      '  return n;\n' +
      '}\n\n' +
      '/* l は頭(ダミー)。pos 番目の手前まで進んでつなぎ変える */\n' +
      'void insert(list l, int pos, int e) {\n' +
      '  list p = l;\n' +
      '  int i;\n\n' +
      '  for (i = 0; i < pos && p->next != NULL; i++) {\n' +
      '    p = p->next;\n' +
      '  }\n' +
      '  p->next = cons(e, p->next);\n' +
      '}\n\n' +
      'int main(void) {\n' +
      '  list l = cons(0, NULL);   /* 頭を作る */\n' +
      '  int i;\n' +
      '  int a[] = {' + inp.a.join(", ") + '};\n\n' +
      '  for (i = ' + (inp.a.length - 1) + '; i >= 0; i--) {\n' +
      '    l->next = cons(a[i], l->next);\n' +
      '  }\n' +
      '  insert(l, ' + inp.pos + ', ' + inp.v + ');\n' +
      '  return 0;\n' +
      '}\n';
  },
  run: function (inp) {
    const a = inp.a.slice(0, 8), pos = inp.pos, e = inp.v;
    const L = lineFinder(this.code(inp));
    const store = {}; let nid = 0;
    const headId = ++nid; store[headId] = { v: "頭", next: null, dummy: true };
    let prev = headId;
    for (let i = 0; i < a.length; i++) { const id = ++nid; store[id] = { v: a[i], next: null }; store[prev].next = id; prev = id; }
    const st = [], vars = {};
    function S(line, msg, marks, ptrs) {
      st.push({ line: line, msg: msg, vars: Object.assign({}, vars), out: "",
        panels: [{ t: "list", title: "リスト（先頭の薄い箱が「頭」）", nodes: chainOf(store, headId, marks), ptrs: ptrs || { l: headId } }] });
    }
    S(L("insert(l, "), "頭つきのリストができている。ここに " + pos + " 番目として " + e + " を入れる。", {});
    let p = headId; vars.pos = pos; vars.e = e;
    S(L("list p = l;"), "p を頭に置く。<b>頭から数えるので、p は常に「入れたい場所の手前」になる。</b>", { [p]: "active" }, { p: p, l: headId });
    let i = 0;
    for (; i < pos && store[p].next != null; i++) {
      vars.i = i;
      S(L("for (i = 0;"), "i = " + i + " は pos = " + pos + " より小さく、次の節点もある。もう 1 つ進む。", { [p]: "active" }, { p: p, l: headId });
      p = store[p].next;
      S(L("p = p->next"), "p を " + (store[p].dummy ? "頭" : "値 " + store[p].v + " の節点") + " に進めた。", { [p]: "active" }, { p: p, l: headId });
    }
    vars.i = i;
    S(L("for (i = 0;"), i >= pos ? "i = " + i + " が pos に達したのでループ終了。p は入れたい場所の手前にいる。"
      : "次が NULL（末尾）なのでここで止まる。pos が長さを超えていたので末尾に付く。", { [p]: "active" }, { p: p, l: headId });
    const nxt = store[p].next;
    const id = ++nid; store[id] = { v: e, next: nxt };
    S(L("p->next = cons(e, p->next)"), "<b>まず</b> cons が新しい節点を作り、その next を p->next（いまの続き）に向ける。この時点ではまだ p からは見えない。",
      { [id]: "new", [p]: "active" }, { p: p, l: headId });
    store[p].next = id;
    S(L("p->next = cons(e, p->next)"), "<b>次に</b> p->next をその新節点に向ける。これで割り込み完了。<b>順番を逆にすると続きへの道が消える。</b>",
      { [id]: "new", [p]: "active" }, { p: p, l: headId });
    S(L("  return 0;"), "挿入後のリスト。配列のようなずらし作業は 1 回も起きていない。", { [id]: "done" }, { l: headId });
    return st;
  },
  quiz: [
    { q: "<span class='kw'>p-&gt;next = cons(e, p-&gt;next);</span> を 2 行に分けるとき、正しいのはどれか。",
      choices: ["<span class='kw'>p-&gt;next = q; q-&gt;next = old;</span>", "<span class='kw'>q-&gt;next = p-&gt;next; p-&gt;next = q;</span>", "<span class='kw'>p-&gt;next = q; q-&gt;next = p;</span>", "順番はどちらでもよい"], answer: 1,
      explain: "先に p->next を書き換えると、続きの先頭アドレスが失われて q->next に正しい値を入れられなくなる。つなぎ変えは必ず「新しい節点の行き先を決めてから、元の節点の向きを変える」。" },
    { q: "頭（ダミー節点）を使わない場合、insert で追加の場合分けが必要になるのはどんなときか。",
      choices: ["pos が 0 のとき", "pos が末尾のとき", "リストが長いとき", "場合分けは不要"], answer: 0,
      explain: "先頭に入れるときだけは「手前の節点」が存在せず、呼び出し側の変数 l 自体を書き換える必要がある（list * を渡すなど）。頭を 1 つ置くと「手前」が必ず存在し、この例外が消える。" }
  ]
};

const L4_DEL = {
  id: "list-delete", chapter: "第5章 連結リスト", title: "削除と free",
  goal: "つなぎ変えて節点を外し、外した節点を free する。free を忘れるとどうなるか、free が早すぎるとどうなるかを知る。",
  points: [
    "<b>外すのは「手前の next を飛ばす」こと</b>。<span class='kw'>p-&gt;next = q-&gt;next;</span>",
    "<b>free の前に q-&gt;next を読んでおく</b>。解放した領域を読むのは未定義動作。",
    "<b>外しただけでは解放されない</b>。C は自動で片付けてくれない。外す → free、が必ずセット。",
    "<b>free した後のポインタは使わない</b>。使うなら NULL を入れておくと事故が減る。"
  ],
  inputs: [
    { key: "a", label: "もとのリスト", def: "10 20 30 40", kind: "ints" },
    { key: "pos", label: "消す位置 pos（0 が先頭）", def: "1", kind: "int" }
  ],
  code: function (inp) {
    return '#include <stdio.h>\n' +
      '#include <stdlib.h>\n\n' +
      'struct node { int element; struct node *next; };\n' +
      'typedef struct node *list;\n\n' +
      '/* l は頭(ダミー)。pos 番目の節点を外して解放する */\n' +
      'void delete(list l, int pos) {\n' +
      '  list p = l, q;\n' +
      '  int i;\n\n' +
      '  for (i = 0; i < pos && p->next != NULL; i++) {\n' +
      '    p = p->next;\n' +
      '  }\n' +
      '  if (p->next == NULL) {\n' +
      '    return;\n' +
      '  }\n' +
      '  q = p->next;\n' +
      '  p->next = q->next;\n' +
      '  free(q);\n' +
      '}\n\n' +
      'int main(void) {\n' +
      '  /* ... 頭つきのリスト {' + inp.a.join(", ") + '} を作る ... */\n' +
      '  delete(l, ' + inp.pos + ');\n' +
      '  return 0;\n' +
      '}\n';
  },
  run: function (inp) {
    const a = inp.a.slice(0, 8), pos = inp.pos, L = lineFinder(this.code(inp));
    const store = {}; let nid = 0;
    const headId = ++nid; store[headId] = { v: "頭", next: null, dummy: true };
    let prev = headId;
    for (let i = 0; i < a.length; i++) { const id = ++nid; store[id] = { v: a[i], next: null }; store[prev].next = id; prev = id; }
    const st = [], vars = { pos: pos };
    let ghost = null;
    function S(line, msg, marks, ptrs) {
      const nodes = chainOf(store, headId, marks);
      if (ghost) nodes.splice(ghost.at, 0, ghost.node);
      st.push({ line: line, msg: msg, vars: Object.assign({}, vars), out: "",
        panels: [{ t: "list", title: "リスト（先頭の薄い箱が「頭」）", nodes: nodes, ptrs: ptrs || { l: headId } }] });
    }
    S(L("delete(l, "), pos + " 番目の節点を消す。", {});
    let p = headId;
    S(L("list p = l, q;"), "p を頭に置く。消したい節点の<b>手前</b>を探す。", { [p]: "active" }, { p: p, l: headId });
    let i = 0;
    for (; i < pos && store[p].next != null; i++) {
      vars.i = i;
      S(L("for (i = 0;"), "i = " + i + " < pos = " + pos + "。まだ進む。", { [p]: "active" }, { p: p, l: headId });
      p = store[p].next;
      S(L("p = p->next"), "p を次へ進めた。", { [p]: "active" }, { p: p, l: headId });
    }
    vars.i = i;
    S(L("for (i = 0;"), "ループ終了。p は " + (store[p].dummy ? "頭" : "値 " + store[p].v + " の節点") + " を指している。", { [p]: "active" }, { p: p, l: headId });
    if (store[p].next == null) {
      S(L("if (p->next == NULL)"), "p->next が NULL。<b>消す相手がいない</b>ので何もせず戻る。", { [p]: "active" }, { p: p, l: headId });
      S(L("    return;"), "終了。"); return st;
    }
    S(L("if (p->next == NULL)"), "p->next はあるので、消す相手が存在する。", { [p]: "active" }, { p: p, l: headId });
    const q = store[p].next;
    S(L("q = p->next;"), "消す節点（値 " + store[q].v + "）を q で捕まえておく。<b>これをしないと、外した後で行方不明になる。</b>",
      { [p]: "active", [q]: "dead" }, { p: p, q: q, l: headId });
    const after = store[q].next;
    store[p].next = after;
    ghost = { at: chainOf(store, headId).findIndex(function (x) { return x.id === p; }) + 1, node: { id: q, v: store[q].v, mark: "dead" } };
    S(L("p->next = q->next;"), "p の next を q の<b>次</b>に付け替えた。これで q はリストから外れたが、<b>領域はまだ確保されたまま</b>。",
      { [p]: "active" }, { p: p, q: q, l: headId });
    ghost = null;
    S(L("  free(q);"), "free(q) で領域を返す。<b>ここを忘れるとメモリリーク。</b>また、free の後に q->next を読もうとするのは手遅れ（だから先に p->next を直した）。",
      {}, { p: p, l: headId });
    S(L("  return 0;"), "削除後のリスト。節点 " + a[Math.min(pos, a.length - 1)] + " は消えた。", {}, { l: headId });
    return st;
  },
  quiz: [
    { q: "<span class='kw'>free(q); p-&gt;next = q-&gt;next;</span> の順に書くと何が問題か。",
      choices: ["メモリリークになる", "解放済みの領域を読むので動作が保証されない", "q が二重に解放される", "問題ない"], answer: 1,
      explain: "free した瞬間その領域は自分のものではなくなる。たまたま動いて見えることもあるが、それが一番たちが悪い。free は「もうこの中身を読まない」と決めた後の最後の操作にする。" },
    { q: "リスト全体を解放するとき、<span class='kw'>for (p = l; p != NULL; p = p-&gt;next) free(p);</span> の何がまずいか。",
      choices: ["free が多すぎる", "free した p から p-&gt;next を読んでいる", "頭が解放されない", "まずくない"], answer: 1,
      explain: "p を free した後に p->next を読む。正しくは次を先に控える: <span class='kw'>while (p != NULL) { q = p->next; free(p); p = q; }</span>。削除・解放はいつも「次への道を先に確保する」。" }
  ]
};

const L4_REV = {
  id: "list-reverse", chapter: "第5章 連結リスト", title: "リストを逆順にする",
  goal: "ポインタ 3 本（prev / p / next）で矢印の向きを 1 本ずつ裏返す。連結リスト操作の総仕上げ。",
  points: [
    "<b>矢印を裏返す前に、行き先を控える</b>。<span class='kw'>next = p-&gt;next;</span> を最初にやる理由がこれ。",
    "<b>4 行の順序に意味がある</b>。next を控える → 向きを変える → prev を進める → p を進める。",
    "<b>新しい節点は 1 つも作らない</b>。malloc も free も登場しない。向きを変えているだけ。",
    "<b>終わったとき p は NULL、prev が新しい先頭</b>。返すのは prev。"
  ],
  inputs: [{ key: "a", label: "リスト", def: "10 20 30 40", kind: "ints" }],
  code: function (inp) {
    return '#include <stdio.h>\n' +
      '#include <stdlib.h>\n\n' +
      'struct node { int element; struct node *next; };\n' +
      'typedef struct node *list;\n\n' +
      'list reverse(list l) {\n' +
      '  list prev = NULL, p = l, next;\n\n' +
      '  while (p != NULL) {\n' +
      '    next = p->next;\n' +
      '    p->next = prev;\n' +
      '    prev = p;\n' +
      '    p = next;\n' +
      '  }\n' +
      '  return prev;\n' +
      '}\n\n' +
      'int main(void) {\n' +
      '  /* ... リスト {' + inp.a.join(", ") + '} を作る（頭なし） ... */\n' +
      '  l = reverse(l);\n' +
      '  return 0;\n' +
      '}\n';
  },
  run: function (inp) {
    const a = inp.a.slice(0, 7), L = lineFinder(this.code(inp));
    const store = {}; let nid = 0, first = null, prevId = null;
    for (let i = 0; i < a.length; i++) {
      const id = ++nid; store[id] = { v: a[i], next: null };
      if (prevId === null) first = id; else store[prevId].next = id;
      prevId = id;
    }
    const st = [], vars = {};
    let prev = null, p = first, nx = null;
    function S(line, msg) {
      const panels = [
        { t: "list", title: "裏返し済み（prev から見える列）", nodes: prev === null ? [] : chainOf(store, prev, { [prev]: "new" }), ptrs: { prev: prev }, emptyText: "prev = NULL（まだ空）" },
        { t: "list", title: "まだ残っている列（p から見える列）", nodes: p === null ? [] : chainOf(store, p, { [p]: "active" }), ptrs: nx !== null ? { p: p, next: nx } : { p: p }, emptyText: "p = NULL（空になった）" }
      ];
      st.push({ line: line, msg: msg, vars: Object.assign({}, vars), out: "", panels: panels });
    }
    vars.prev = "NULL"; vars.p = a.length ? "節点(" + a[0] + ")" : "NULL";
    S(L("list prev = NULL"), "prev は NULL（裏返し済みの列はまだ空）、p は元の先頭。");
    let g = 0;
    while (p !== null && g++ < 20) {
      S(L("while (p != NULL)"), "p は値 " + store[p].v + " の節点。NULL ではないので中へ。");
      nx = store[p].next; vars.next = nx === null ? "NULL" : "節点(" + store[nx].v + ")";
      S(L("next = p->next;"), "<b>先に行き先を控える。</b>次に p->next を書き換えてしまうので、ここで控えないと残りの列に二度と到達できない。");
      store[p].next = prev;
      S(L("p->next = prev;"), "矢印を裏返した。値 " + store[p].v + " の節点が " + (prev === null ? "NULL" : "値 " + store[prev].v + " の節点") + " を指すようになった。");
      prev = p; vars.prev = "節点(" + store[prev].v + ")";
      S(L("    prev = p;"), "prev を 1 つ進める。裏返し済みの列が 1 つ伸びた。");
      p = nx; vars.p = p === null ? "NULL" : "節点(" + store[p].v + ")";
      nx = null; delete vars.next;
      S(L("    p = next;"), "p を控えておいた次へ進める。");
    }
    S(L("while (p != NULL)"), "p が NULL になった。<b>元の列を使い切った。</b>");
    S(L("  return prev;"), "prev が新しい先頭。逆順のリストができあがり。節点は 1 つも作っていない。");
    return st;
  },
  quiz: [
    { q: "<span class='kw'>next = p-&gt;next;</span> を書かず、いきなり <span class='kw'>p-&gt;next = prev;</span> とすると何が起きるか。",
      choices: ["先頭だけが残り、残りの列に二度と到達できない", "逆順にならず元のまま", "無限ループになる", "最後の要素が消える"], answer: 0,
      explain: "p->next を上書きした瞬間、続きへの唯一の道が消える。「つなぎ変えの前に、消える情報を控える」はリスト操作の最重要ルール。" },
    { q: "<span class='kw'>prev = p;</span> と <span class='kw'>p = next;</span> を入れ替えると何が起きるか。",
      choices: ["何も変わらない", "prev が 1 つ先を指し、列が壊れる", "最後に NULL が返る", "リストが 2 本に分かれる"], answer: 1,
      explain: "先に p を進めてしまうと prev = p で「次の節点」を prev にしてしまい、1 つ飛ばしになる。4 行は順序そのものがアルゴリズムなので、丸ごと覚えてよい。" }
  ]
};

/* =========================== 第6章 ソート =========================== */

function sortPanel(a, marks, ptrs, title) {
  return { t: "array", title: title || "配列 a", cells: a.slice(), marks: marks || {}, ptrs: ptrs || {}, bars: true };
}

const L5_SEL = {
  id: "sort-selection", chapter: "第6章 ソート", title: "選択ソート",
  goal: "残りの中から最小値を見つけて先頭に置く、を繰り返す。第1章の「最小値の添字」がそのまま部品になる。",
  points: [
    "<b>部品の組み合わせ</b>。min_index（最小値の添字）を n−1 回呼ぶだけ。",
    "<b><span class='kw'>a + k</span> は「k 番目から始まる配列」</b>。残り <span class='kw'>n - k</span> 個を渡すと、戻ってくる添字も k からの相対値なので <span class='kw'>k +</span> を足す。",
    "<b>比較回数は入力によらず常に n(n−1)/2</b>。すでに並んでいても手を抜けない。",
    "<b>交換は最大 n−1 回だけ</b>。比較は多いが移動は少ない、という特徴がある。"
  ],
  inputs: [{ key: "a", label: "配列 a", def: "5 2 9 1 7 3", kind: "ints" }],
  code: function () {
    return '#include <stdio.h>\n\n' +
      'int min_index(int a[], int n) {\n' +
      '  int i, m = 0;\n\n' +
      '  for (i = 1; i < n; i++) {\n' +
      '    if (a[i] < a[m]) {\n' +
      '      m = i;\n' +
      '    }\n' +
      '  }\n' +
      '  return m;\n' +
      '}\n\n' +
      'void selection_sort(int a[], int n) {\n' +
      '  int k, i, t;\n\n' +
      '  for (k = 0; k < n - 1; k++) {\n' +
      '    i = k + min_index(a + k, n - k);\n' +
      '    t = a[i];\n' +
      '    a[i] = a[k];\n' +
      '    a[k] = t;\n' +
      '  }\n' +
      '}\n';
  },
  run: function (inp) {
    const a = inp.a.slice(0, 11), n = a.length, L = lineFinder(this.code());
    const st = [], vars = { n: n, 比較回数: 0 }; let cmp = 0;
    function marksDone(k) { const m = {}; for (let x = 0; x < k; x++) m[x] = "done"; return m; }
    function S(line, msg, marks, ptrs) { st.push({ line: line, msg: msg, vars: Object.assign({}, vars), out: "", panels: [sortPanel(a, marks, ptrs)] }); }
    for (let k = 0; k < n - 1; k++) {
      vars.k = k;
      S(L("for (k = 0;"), "k = " + k + "。<b>" + k + " 番目に入るべき値</b>を、残り " + (n - k) + " 個の中から探す。", marksDone(k), { k: k });
      let m = k;
      S(L("int i, m = 0;"), "候補 m をとりあえず a[" + k + "] = " + a[k] + " にする。", Object.assign(marksDone(k), { [m]: "active" }), { k: k, m: m });
      for (let i = k + 1; i < n; i++) {
        vars.i = i; cmp++; vars.比較回数 = cmp;
        const hit = a[i] < a[m];
        S(L("if (a[i] < a[m])"), "a[" + i + "] = " + a[i] + " と候補 a[" + m + "] = " + a[m] + " を比べる → " + (hit ? "<b>こちらが小さい。候補を更新。</b>" : "候補のまま。"),
          Object.assign(marksDone(k), { [m]: "active", [i]: "cmp" }), { k: k, i: i, m: m });
        if (hit) { m = i; vars.m = m; S(L("      m = i;"), "候補を " + i + " 番目（値 " + a[i] + "）に変えた。", Object.assign(marksDone(k), { [m]: "active" }), { k: k, i: i, m: m }); }
      }
      delete vars.i; vars.m = m;
      S(L("i = k + min_index"), "残りの中の最小値は a[" + m + "] = " + a[m] + " と決まった。", Object.assign(marksDone(k), { [m]: "active" }), { k: k, m: m });
      if (m !== k) {
        S(L("    t = a[i];"), "a[" + m + "] と a[" + k + "] を交換する。", Object.assign(marksDone(k), { [m]: "swap", [k]: "swap" }), { k: k, m: m });
        const t = a[m]; a[m] = a[k]; a[k] = t;
        S(L("    a[k] = t;"), "交換完了。a[" + k + "] = " + a[k] + " が確定した。", marksDone(k + 1), { k: k, m: m });
      } else {
        S(L("    a[k] = t;"), "最小値はもともと " + k + " 番目だった。交換しても何も変わらない（自分自身との交換）。", marksDone(k + 1), { k: k });
      }
    }
    delete vars.k; delete vars.m;
    S(L("for (k = 0;"), "k = " + (n - 1) + " で終了。<b>最後の 1 個は自動的に最大なので調べなくてよい。</b>比較は合計 " + cmp + " 回（n(n−1)/2 = " + (n * (n - 1) / 2) + "）。", marksDone(n));
    return st;
  },
  quiz: [
    { q: "すでに昇順に並んだ配列を選択ソートに渡すと、比較回数はどうなるか。",
      choices: ["0 回", "n−1 回", "変わらず n(n−1)/2 回", "n² 回"], answer: 2,
      explain: "「残りの中の最小値」を知るには、並んでいようがいまいが残り全部と比べるしかない。入力によって速くなる余地がないのが選択ソートの性質。挿入ソートはここが違う。" },
    { q: "<span class='kw'>if (a[i] &lt; a[m])</span> を <span class='kw'>&lt;=</span> に変えると何が変わるか。",
      choices: ["並び順が降順になる", "同じ値のうち後ろのものが選ばれる", "比較回数が減る", "何も変わらない"], answer: 1,
      explain: "等しいときも候補を更新するので、最小値が複数あると最後に出てきたものの添字が残る。値だけ見れば結果は同じだが、「同じ値の元の順序」が入れ替わる（＝安定でなくなる）原因になる。" }
  ]
};

const L5_INS = {
  id: "sort-insertion", chapter: "第6章 ソート", title: "挿入ソート",
  goal: "トランプを手札に差し込むように、左側の整列済み部分へ 1 枚ずつ入れていく。第1章の「挿入」がそのまま使われる。",
  points: [
    "<b>左 k 個はいつも整列済み</b>。この「不変条件」を意識すると流れが読める。",
    "<b>比較しながら同時にずらす</b>。第1章の insert と同じで、後ろから前へ動く。",
    "<b>入力によって速さが変わる</b>。ほぼ並んでいれば比較は n−1 回。最悪（逆順）で n(n−1)/2 回。",
    "<b>安定なソート</b>。<span class='kw'>a[j] &gt; t</span> と等号を入れないことで、同じ値の順序が保たれる。"
  ],
  inputs: [{ key: "a", label: "配列 a", def: "5 2 9 1 7 3", kind: "ints" }],
  code: function () {
    return '#include <stdio.h>\n\n' +
      'void insertion_sort(int a[], int n) {\n' +
      '  int k, j, t;\n\n' +
      '  for (k = 1; k < n; k++) {\n' +
      '    t = a[k];\n' +
      '    j = k - 1;\n' +
      '    while (j >= 0 && a[j] > t) {\n' +
      '      a[j+1] = a[j];\n' +
      '      j--;\n' +
      '    }\n' +
      '    a[j+1] = t;\n' +
      '  }\n' +
      '}\n';
  },
  run: function (inp) {
    const a = inp.a.slice(0, 11), n = a.length, L = lineFinder(this.code());
    const st = [], vars = { n: n, 比較回数: 0 }; let cmp = 0;
    function sorted(k) { const m = {}; for (let x = 0; x < k; x++) m[x] = "done"; return m; }
    function S(line, msg, marks, ptrs) { st.push({ line: line, msg: msg, vars: Object.assign({}, vars), out: "", panels: [sortPanel(a, marks, ptrs)] }); }
    S(L("for (k = 1;"), "左の 1 個（a[0]）だけなら、もう整列済みとみなせる。ここから始める。", sorted(1));
    for (let k = 1; k < n; k++) {
      vars.k = k;
      S(L("for (k = 1;"), "k = " + k + "。左の " + k + " 個は整列済み。a[" + k + "] = " + a[k] + " をその中へ差し込む。", sorted(k), { k: k });
      const t = a[k]; vars.t = t;
      S(L("    t = a[k];"), "差し込む値 " + t + " を t に退避する。<b>退避しないとずらすときに上書きで消える。</b>", Object.assign(sorted(k), { [k]: "active" }), { k: k });
      let j = k - 1; vars.j = j;
      S(L("    j = k - 1;"), "j を整列済み部分の右端 " + j + " に置く。", Object.assign(sorted(k), { [k]: "active" }), { k: k, j: j });
      while (true) {
        if (j >= 0) { cmp++; vars.比較回数 = cmp; }
        const go = j >= 0 && a[j] > t;
        S(L("while (j >= 0 && a[j] > t)"), j < 0 ? "j が −1。左端まで来たので終わり。"
          : "a[" + j + "] = " + a[j] + " と t = " + t + " を比べる → " + (go ? "t より大きいので 1 つ右へずらす。" : "<b>t 以下。ここで止まる。</b>"),
          Object.assign(sorted(k), j >= 0 ? { [j]: "cmp" } : {}), { k: k, j: j });
        if (!go) break;
        a[j + 1] = a[j];
        S(L("a[j+1] = a[j]"), "a[" + j + "] を a[" + (j + 1) + "] へずらした。", Object.assign(sorted(k), { [j + 1]: "swap", [j]: "cmp" }), { k: k, j: j });
        j--; vars.j = j;
        S(L("      j--;"), "j を " + j + " に戻して、さらに左を調べる。", sorted(k), { k: k, j: j });
      }
      a[j + 1] = t; delete vars.t;
      S(L("    a[j+1] = t;"), "空いた " + (j + 1) + " 番目に " + t + " を入れる。左の " + (k + 1) + " 個が整列済みになった。", sorted(k + 1), { k: k });
    }
    delete vars.k; delete vars.j;
    S(L("for (k = 1;"), "全体が整列済み。比較は合計 " + cmp + " 回。<b>同じ配列でも並び具合で回数が変わる</b>ので、いろいろな入力で試すとよい。", sorted(n));
    return st;
  },
  quiz: [
    { q: "すでに昇順に並んだ n 個の配列では、比較回数は何回になるか。",
      choices: ["n−1 回", "n/2 回", "n(n−1)/2 回", "n² 回"], answer: 0,
      explain: "各 k で 1 回比べただけで while を抜けるので n−1 回。「ほぼ整列済みのデータに強い」のが挿入ソートの持ち味で、小さい配列では高速ソートより速いことも多い。" },
    { q: "<span class='kw'>while (j &gt;= 0 &amp;&amp; a[j] &gt; t)</span> の 2 つの条件を入れ替えて <span class='kw'>a[j] &gt; t &amp;&amp; j &gt;= 0</span> にすると何が起きるか。",
      choices: ["何も変わらない", "j が −1 のとき a[-1] を読んでしまう", "比較回数が増える", "降順になる"], answer: 1,
      explain: "&& は左から評価し、左が偽なら右を見ない（短絡評価）。順序を逆にすると範囲検査の前に配列を読むことになる。この「ガードを左に置く」書き方は C では頻出。" }
  ]
};

const L5_BUB = {
  id: "sort-bubble", chapter: "第6章 ソート", title: "バブルソート",
  goal: "隣どうしを比べて交換するだけ。1 周するごとに最大値が右端に泡のように浮かび上がる。",
  points: [
    "<b>見るのは常に隣どうし</b>。<span class='kw'>a[j]</span> と <span class='kw'>a[j+1]</span> しか触らない。",
    "<b>1 周で右端が 1 つ確定する</b>。だから内側ループは <span class='kw'>n - 1 - k</span> まで。",
    "<b>比較回数は常に n(n−1)/2</b>。ただし交換回数は入力次第。",
    "<b>1 周して交換が 0 回なら終わってよい</b>。フラグを 1 つ足すだけで、整列済みの入力に強くなる。"
  ],
  inputs: [{ key: "a", label: "配列 a", def: "5 2 9 1 7 3", kind: "ints" }],
  code: function () {
    return '#include <stdio.h>\n\n' +
      'void bubble_sort(int a[], int n) {\n' +
      '  int k, j, t;\n\n' +
      '  for (k = 0; k < n - 1; k++) {\n' +
      '    for (j = 0; j < n - 1 - k; j++) {\n' +
      '      if (a[j] > a[j+1]) {\n' +
      '        t = a[j];\n' +
      '        a[j] = a[j+1];\n' +
      '        a[j+1] = t;\n' +
      '      }\n' +
      '    }\n' +
      '  }\n' +
      '}\n';
  },
  run: function (inp) {
    const a = inp.a.slice(0, 10), n = a.length, L = lineFinder(this.code());
    const st = [], vars = { n: n, 比較回数: 0, 交換回数: 0 }; let cmp = 0, sw = 0;
    function fixed(k) { const m = {}; for (let x = n - k; x < n; x++) m[x] = "done"; return m; }
    function S(line, msg, marks, ptrs) { st.push({ line: line, msg: msg, vars: Object.assign({}, vars), out: "", panels: [sortPanel(a, marks, ptrs)] }); }
    for (let k = 0; k < n - 1; k++) {
      vars.k = k;
      S(L("for (k = 0;"), "k = " + k + " 周目。右端の " + k + " 個はもう確定している。左から順に隣どうしを比べていく。", fixed(k), { k: k });
      for (let j = 0; j < n - 1 - k; j++) {
        vars.j = j; cmp++; vars.比較回数 = cmp;
        const hit = a[j] > a[j + 1];
        S(L("if (a[j] > a[j+1])"), "a[" + j + "] = " + a[j] + " と a[" + (j + 1) + "] = " + a[j + 1] + " → " + (hit ? "<b>左が大きいので交換する。</b>" : "順序は正しい。そのまま次へ。"),
          Object.assign(fixed(k), { [j]: "cmp", [j + 1]: "cmp" }), { j: j });
        if (hit) {
          const t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; sw++; vars.交換回数 = sw;
          S(L("        a[j+1] = t;"), "交換した。大きいほうが 1 つ右に移動した。", Object.assign(fixed(k), { [j]: "swap", [j + 1]: "swap" }), { j: j });
        }
      }
      delete vars.j;
      S(L("for (j = 0;"), "この周が終わり、<b>いちばん大きい値が右端 a[" + (n - 1 - k) + "] まで浮かび上がった。</b>", fixed(k + 1), { k: k });
    }
    delete vars.k;
    S(L("for (k = 0;"), "整列完了。比較 " + cmp + " 回、交換 " + sw + " 回。比較回数は選択ソートと同じ " + (n * (n - 1) / 2) + " 回。", fixed(n));
    return st;
  },
  quiz: [
    { q: "内側ループを <span class='kw'>j &lt; n - 1</span>（k を引かない）にすると何が起きるか。",
      choices: ["結果が間違う", "結果は正しいが無駄な比較が増える", "無限ループになる", "交換回数が増える"], answer: 1,
      explain: "右端の確定済み部分をもう一度調べるだけなので、答えは合うが遅くなる。「確定したところは二度と触らない」という考え方は、ほとんどのソートに共通する。" },
    { q: "「1 周で 1 回も交換しなかったら打ち切る」改良を入れると、昇順に並んだ配列での比較回数は。",
      choices: ["0 回", "n−1 回", "n(n−1)/2 回のまま", "n/2 回"], answer: 1,
      explain: "1 周 (n−1 回の比較) して交換が 0 なら、すでに整列済みと分かるのでそこで終われる。この改良で挿入ソートと同じ「整列済みに強い」性質が手に入る。自分で書き足してみるとよい。" }
  ]
};

const L5_QUICK = {
  id: "sort-quick", chapter: "第6章 ソート", title: "クイックソート（分割統治）",
  goal: "基準値より小さいものを左、大きいものを右に分け、それぞれを同じ方法で片付ける。再帰が自然に出てくる場面を体験する。",
  points: [
    "<b>分割できれば、あとは同じ問題が小さくなっただけ</b>。これが分割統治。",
    "<b>基準値（ピボット）の最終位置が 1 回の分割で確定する</b>。だから次は左右をそれぞれ別に片付けてよい。",
    "<b>ここでは分かりやすい Lomuto 法</b>。右端をピボットにし、i を「小さいものの右端」として進める。授業で扱うホーア法とは手順が違うが、結果は同じ。",
    "<b>平均 O(n log n)、最悪 O(n²)</b>。すでに並んだ配列で右端を選ぶと偏りが最悪になる。実務ではピボットをランダムに選ぶ。"
  ],
  inputs: [{ key: "a", label: "配列 a", def: "5 2 9 1 7 3 8", kind: "ints" }],
  code: function () {
    return '#include <stdio.h>\n\n' +
      'int partition(int a[], int lo, int hi) {\n' +
      '  int pivot = a[hi];\n' +
      '  int i = lo - 1, j, t;\n\n' +
      '  for (j = lo; j < hi; j++) {\n' +
      '    if (a[j] <= pivot) {\n' +
      '      i++;\n' +
      '      t = a[i]; a[i] = a[j]; a[j] = t;\n' +
      '    }\n' +
      '  }\n' +
      '  t = a[i+1]; a[i+1] = a[hi]; a[hi] = t;\n' +
      '  return i + 1;\n' +
      '}\n\n' +
      'void quick_sort(int a[], int lo, int hi) {\n' +
      '  int p;\n\n' +
      '  if (lo < hi) {\n' +
      '    p = partition(a, lo, hi);\n' +
      '    quick_sort(a, lo, p - 1);\n' +
      '    quick_sort(a, p + 1, hi);\n' +
      '  }\n' +
      '}\n';
  },
  run: function (inp) {
    const a = inp.a.slice(0, 9), n = a.length, L = lineFinder(this.code());
    const st = [], vars = { 比較回数: 0 }; let cmp = 0;
    const frames = [], done = {};
    function S(line, msg, marks, ptrs) {
      st.push({ line: line, msg: msg, vars: Object.assign({}, vars), out: "", panels: [
        sortPanel(a, Object.assign({}, done, marks || {}), ptrs),
        { t: "calls", title: "呼び出しの階層（下が今いるところ）", frames: frames.map(function (f, i) { return { label: f, top: i === frames.length - 1 }; }) }
      ] });
    }
    function outside(lo, hi) { const m = {}; for (let x = 0; x < n; x++) if (x < lo || x > hi) m[x] = "dim"; return m; }
    function qs(lo, hi, depth) {
      if (depth > 12) return;
      frames.push("quick_sort(a, " + lo + ", " + hi + ")");
      vars.lo = lo; vars.hi = hi;
      if (lo >= hi) {
        S(L("if (lo < hi)"), lo === hi ? "lo = hi = " + lo + "。<b>要素が 1 個なので、もう整列済み。</b>何もせず戻る。" : "lo > hi。<b>要素が 0 個。</b>何もせず戻る。", outside(lo, hi));
        if (lo === hi) done[lo] = "done";
        frames.pop(); return;
      }
      S(L("if (lo < hi)"), "範囲 a[" + lo + "..." + hi + "] を片付ける。2 個以上あるので分割する。", outside(lo, hi), { lo: lo, hi: hi });
      const pivot = a[hi]; vars.pivot = pivot;
      S(L("int pivot = a[hi];"), "<b>右端の a[" + hi + "] = " + pivot + " をピボット（基準値）にする。</b>", Object.assign(outside(lo, hi), { [hi]: "target" }), { lo: lo, hi: hi });
      let i = lo - 1; vars.i = i;
      S(L("int i = lo - 1"), "i は「ピボット以下と分かっているものの右端」。まだ 1 つも無いので lo−1 = " + i + " から始める。", Object.assign(outside(lo, hi), { [hi]: "target" }), { lo: lo, hi: hi, i: i });
      for (let j = lo; j < hi; j++) {
        vars.j = j; cmp++; vars.比較回数 = cmp;
        const hit = a[j] <= pivot;
        S(L("if (a[j] <= pivot)"), "a[" + j + "] = " + a[j] + " とピボット " + pivot + " を比べる → " + (hit ? "<b>以下。左の組に入れる。</b>" : "大きい。右に置いたままにする。"),
          Object.assign(outside(lo, hi), { [j]: "cmp", [hi]: "target" }), { lo: lo, hi: hi, i: i, j: j });
        if (hit) {
          i++; vars.i = i;
          const t = a[i]; a[i] = a[j]; a[j] = t;
          S(L("t = a[i]; a[i] = a[j]"), "i を " + i + " に進め、a[" + i + "] と a[" + j + "] を交換した。これで a[" + lo + ".." + i + "] がすべてピボット以下になる。",
            Object.assign(outside(lo, hi), { [i]: "swap", [j]: "swap", [hi]: "target" }), { lo: lo, hi: hi, i: i, j: j });
        }
      }
      delete vars.j;
      const p = i + 1;
      const t2 = a[p]; a[p] = a[hi]; a[hi] = t2;
      S(L("t = a[i+1]; a[i+1] = a[hi]"), "最後にピボットを境目 " + p + " 番目へ移す。<b>これで a[" + p + "] = " + pivot + " の位置が確定した。</b>左は全部以下、右は全部より大きい。",
        Object.assign(outside(lo, hi), { [p]: "done" }), { lo: lo, hi: hi, p: p });
      done[p] = "done"; vars.p = p;
      S(L("  return i + 1;"), "境目 " + p + " を返す。あとは左 a[" + lo + ".." + (p - 1) + "] と 右 a[" + (p + 1) + ".." + hi + "] を<b>同じやり方で</b>片付けるだけ。", outside(lo, hi), { lo: lo, hi: hi, p: p });
      S(L("quick_sort(a, lo, p - 1)"), "まず左半分 a[" + lo + ".." + (p - 1) + "] を再帰で呼ぶ。", outside(lo, p - 1));
      qs(lo, p - 1, depth + 1);
      vars.lo = lo; vars.hi = hi; vars.p = p;
      S(L("quick_sort(a, p + 1, hi)"), "左が終わった。次は右半分 a[" + (p + 1) + ".." + hi + "]。", outside(p + 1, hi));
      qs(p + 1, hi, depth + 1);
      frames.pop();
    }
    qs(0, n - 1, 0);
    delete vars.lo; delete vars.hi; delete vars.i; delete vars.p; delete vars.pivot;
    S(L("void quick_sort"), "すべての呼び出しが戻り、整列完了。比較は " + cmp + " 回（単純ソートなら " + (n * (n - 1) / 2) + " 回）。", {});
    return st;
  },
  quiz: [
    { q: "すでに昇順に並んだ配列に、右端ピボットのクイックソートを使うとどうなるか。",
      choices: ["最速で終わる", "分割が 1 対 n−1 に偏り、比較が約 n²/2 回になる", "答えが間違う", "無限ループになる"], answer: 1,
      explain: "右端は常に最大値なので、分割しても左に n−1 個が残る。これが「最悪 O(n²)」の正体。ピボットをランダムに選ぶ（乱択クイックソート）か中央値を使うと避けられる。" },
    { q: "1 回の partition が終わった時点で、確実に言えることは何か。",
      choices: ["左半分も右半分も整列済み", "ピボットだけが最終位置にいる", "配列全体が整列済み", "最小値が先頭にいる"], answer: 1,
      explain: "左右はまだバラバラだが、ピボットより小さい／大きいという所属だけは決まった。だからピボットの位置は二度と動かない。この「1 個ずつ確定していく」感覚が分割統治の要。" }
  ]
};

const L5_MERGE = {
  id: "sort-merge", chapter: "第6章 ソート", title: "マージソート（分割統治）",
  goal: "半分ずつに切って、整列済みの 2 列を併合する。入力がどんなに意地悪でも O(n log n) を保つ。",
  points: [
    "<b>切るのは簡単、くっつけるのが本体</b>。クイックソートとちょうど逆の構造。",
    "<b>併合は両方の先頭を比べて小さいほうを取る</b>。片方が尽きたら残りをそのまま流し込む。",
    "<b>作業用の別配列が要る</b>。同じ配列の上では併合できない。メモリを O(n) 余分に使う代償で、最悪でも O(n log n)。",
    "<b><span class='kw'>a[i] &lt;= a[j]</span> と等号を入れると安定</b>。同じ値なら前半を先に出す、という意味になる。"
  ],
  inputs: [{ key: "a", label: "配列 a", def: "5 2 9 1 7 3 8 4", kind: "ints" }],
  code: function () {
    return '#include <stdio.h>\n\n' +
      '#define MAX 64\n\n' +
      'void merge(int a[], int lo, int mid, int hi) {\n' +
      '  int b[MAX];\n' +
      '  int i = lo, j = mid + 1, k = 0, t;\n\n' +
      '  while (i <= mid && j <= hi) {\n' +
      '    if (a[i] <= a[j]) {\n' +
      '      b[k++] = a[i++];\n' +
      '    } else {\n' +
      '      b[k++] = a[j++];\n' +
      '    }\n' +
      '  }\n' +
      '  while (i <= mid) { b[k++] = a[i++]; }\n' +
      '  while (j <= hi)  { b[k++] = a[j++]; }\n' +
      '  for (t = 0; t < k; t++) {\n' +
      '    a[lo+t] = b[t];\n' +
      '  }\n' +
      '}\n\n' +
      'void merge_sort(int a[], int lo, int hi) {\n' +
      '  int mid;\n\n' +
      '  if (lo < hi) {\n' +
      '    mid = (lo + hi) / 2;\n' +
      '    merge_sort(a, lo, mid);\n' +
      '    merge_sort(a, mid + 1, hi);\n' +
      '    merge(a, lo, mid, hi);\n' +
      '  }\n' +
      '}\n';
  },
  run: function (inp) {
    const a = inp.a.slice(0, 9), n = a.length, L = lineFinder(this.code());
    const st = [], vars = { 比較回数: 0 }; let cmp = 0;
    const frames = [];
    function outside(lo, hi) { const m = {}; for (let x = 0; x < n; x++) if (x < lo || x > hi) m[x] = "dim"; return m; }
    function S(line, msg, marks, ptrs, work) {
      const panels = [sortPanel(a, marks, ptrs)];
      if (work) panels.push({ t: "array", title: "作業用の配列 b", cells: work.cells, marks: work.marks || {}, ptrs: work.ptrs || {} });
      panels.push({ t: "calls", title: "呼び出しの階層（下が今いるところ）", frames: frames.map(function (f, i) { return { label: f, top: i === frames.length - 1 }; }) });
      st.push({ line: line, msg: msg, vars: Object.assign({}, vars), out: "", panels: panels });
    }
    function ms(lo, hi, depth) {
      if (depth > 12) return;
      frames.push("merge_sort(a, " + lo + ", " + hi + ")");
      vars.lo = lo; vars.hi = hi;
      if (lo >= hi) {
        S(L("if (lo < hi)"), "a[" + lo + ".." + hi + "] は要素が 1 個以下。<b>切るまでもなく整列済み。</b>戻る。", outside(lo, hi));
        frames.pop(); return;
      }
      const mid = Math.floor((lo + hi) / 2); vars.mid = mid;
      S(L("if (lo < hi)"), "a[" + lo + ".." + hi + "] を片付ける。2 個以上あるので半分に切る。", outside(lo, hi), { lo: lo, hi: hi });
      S(L("mid = (lo + hi) / 2"), "まん中 mid = " + mid + "。前半 a[" + lo + ".." + mid + "]、後半 a[" + (mid + 1) + ".." + hi + "] に分ける。",
        Object.assign(outside(lo, hi), { [mid]: "active" }), { lo: lo, mid: mid, hi: hi });
      S(L("merge_sort(a, lo, mid)"), "まず前半を再帰で整列する。", outside(lo, mid));
      ms(lo, mid, depth + 1);
      vars.lo = lo; vars.hi = hi; vars.mid = mid;
      S(L("merge_sort(a, mid + 1, hi)"), "前半が整列できた。次は後半。", outside(mid + 1, hi));
      ms(mid + 1, hi, depth + 1);
      vars.lo = lo; vars.hi = hi; vars.mid = mid;
      /* --- merge --- */
      frames.push("merge(a, " + lo + ", " + mid + ", " + hi + ")");
      S(L("merge(a, lo, mid, hi)"), "<b>両方とも整列済みになった。いよいよ併合する。</b>", outside(lo, hi), { lo: lo, mid: mid, hi: hi });
      let i = lo, j = mid + 1, k = 0;
      const b = new Array(hi - lo + 1).fill(null);
      vars.i = i; vars.j = j; vars.k = k;
      S(L("int i = lo, j = mid + 1"), "i は前半の先頭、j は後半の先頭、k は作業配列 b に書く場所。",
        Object.assign(outside(lo, hi), { [i]: "active", [j]: "active" }), { i: i, j: j }, { cells: b.slice(), ptrs: { k: k } });
      while (i <= mid && j <= hi) {
        S(L("while (i <= mid && j <= hi)"), "前半にも後半にもまだ残っている。",
          Object.assign(outside(lo, hi), { [i]: "active", [j]: "active" }), { i: i, j: j }, { cells: b.slice(), ptrs: { k: k } });
        cmp++; vars.比較回数 = cmp;
        const takeLeft = a[i] <= a[j];
        S(L("if (a[i] <= a[j])"), "前半の " + a[i] + " と後半の " + a[j] + " を比べる → <b>" + (takeLeft ? "前半" : "後半") + "の " + (takeLeft ? a[i] : a[j]) + " を取る。</b>",
          Object.assign(outside(lo, hi), { [i]: "cmp", [j]: "cmp" }), { i: i, j: j }, { cells: b.slice(), ptrs: { k: k } });
        if (takeLeft) { b[k] = a[i]; i++; } else { b[k] = a[j]; j++; }
        k++; vars.i = i; vars.j = j; vars.k = k;
        S(takeLeft ? L("b[k++] = a[i++]") : L("b[k++] = a[j++]"), "b[" + (k - 1) + "] に入れた。取ったほうの添字だけを 1 つ進める。",
          outside(lo, hi), { i: i <= mid ? i : null, j: j <= hi ? j : null }, { cells: b.slice(), marks: { [k - 1]: "done" }, ptrs: { k: k } });
      }
      S(L("while (i <= mid && j <= hi)"), (i > mid ? "前半" : "後半") + "が尽きた。<b>残りはもう整列済みなので、そのまま流し込むだけ。</b>",
        outside(lo, hi), {}, { cells: b.slice(), ptrs: { k: k } });
      while (i <= mid) { b[k] = a[i]; i++; k++; vars.i = i; vars.k = k;
        S(L("while (i <= mid) {"), "前半の残り " + b[k - 1] + " を b へ。", outside(lo, hi), {}, { cells: b.slice(), marks: { [k - 1]: "done" }, ptrs: { k: k } }); }
      while (j <= hi) { b[k] = a[j]; j++; k++; vars.j = j; vars.k = k;
        S(L("while (j <= hi)"), "後半の残り " + b[k - 1] + " を b へ。", outside(lo, hi), {}, { cells: b.slice(), marks: { [k - 1]: "done" }, ptrs: { k: k } }); }
      for (let t = 0; t < k; t++) a[lo + t] = b[t];
      delete vars.i; delete vars.j; delete vars.k;
      S(L("a[lo+t] = b[t];"), "b の内容を a[" + lo + ".." + hi + "] へ書き戻した。<b>この範囲が整列済みになった。</b>",
        Object.assign(outside(lo, hi), (function () { const m = {}; for (let x = lo; x <= hi; x++) m[x] = "done"; return m; })()), {}, { cells: b.slice() });
      frames.pop(); frames.pop();
    }
    ms(0, n - 1, 0);
    delete vars.lo; delete vars.hi; delete vars.mid;
    S(L("void merge_sort"), "整列完了。比較は " + cmp + " 回。<b>どんな入力でもほぼこの回数</b>で、偏って遅くなることがない。", {});
    return st;
  },
  quiz: [
    { q: "<span class='kw'>if (a[i] &lt;= a[j])</span> を <span class='kw'>&lt;</span> に変えると何が変わるか。",
      choices: ["結果の数値が変わる", "同じ値のとき後半が先に出るので、安定でなくなる", "比較回数が倍になる", "何も変わらない"], answer: 1,
      explain: "値の並びは同じだが、同じ値どうしの元の順序が入れ替わる。構造体を「点数順」に並べたとき、同点なら提出順を保ちたい、といった場面で効いてくる。" },
    { q: "クイックソートとマージソートの最も大きな違いはどれか。",
      choices: ["マージソートは作業用の配列が要るが、入力によらず O(n log n)", "クイックソートは再帰を使わない", "マージソートは比較をしない", "クイックソートは安定ソートである"], answer: 0,
      explain: "クイックソートは追加メモリがほぼ不要で高速だが、偏ると O(n²)。マージソートは O(n) の作業領域が要る代わりに最悪でも O(n log n) で、かつ安定。どちらが良いかは制約次第。" }
  ]
};

/* =========================== 第8章 まとめ =========================== */

const L6_REF = {
  id: "recap", chapter: "第8章 まとめ", title: "使い分けと、次にやること", type: "reference",
  goal: "ここまでの道具を一枚にまとめる。応用力とは「どれを使うか選べること」なので、特徴を比べて覚える。",
  points: [
    "<b>データ構造は「どの操作を速くしたいか」で選ぶ</b>。万能なものは無い。",
    "<b>アルゴリズムは「入力の前提」で選ぶ</b>。並んでいるか、ほぼ並んでいるか、何も分からないか。",
    "<b>詰まったら手で small case を書く</b>。要素 3 個の図を紙に描けば、たいていのバグは見える。"
  ]
};


/* ===================== 第2章 構造体とデータ構造 ===================== */

function parsePairs(s, fallback) {
  const out = [];
  String(s).split(/[,、\n]+/).forEach(function (part) {
    const t = part.trim();
    if (!t) return;
    const m = /^(.+?)[\s:：]+(-?\d+)$/.exec(t);
    if (m) out.push({ name: m[1].trim().slice(0, 6), score: Math.max(-999, Math.min(999, parseInt(m[2], 10))) });
  });
  return out.length ? out.slice(0, 8) : fallback;
}

const S2_BASIC = {
  id: "struct-basic", chapter: "第2章 構造体とデータ構造", title: "構造体を作る（値のコピー）",
  goal: "ばらばらの変数を 1 つの型にまとめる。そして C でいちばん誤解されやすい「構造体の代入は丸ごとコピー」を目で見る。",
  points: [
    "<b>struct は「新しい型を作る」宣言</b>。<span class='kw'>struct point p;</span> と書いて初めて実体ができる。",
    "<b>代入 <span class='kw'>b = a;</span> は中身の複写</b>。配列と違い、構造体はまるごとコピーできる。コピーなので b を変えても a は変わらない。",
    "<b>関数の引数も戻り値もコピー</b>。だから関数の中で引数を書き換えても、呼んだ側には伝わらない（次の次のレッスンでポインタを使って解決する）。",
    "<b>メンバは <span class='kw'>.</span> で取り出す</b>。<span class='kw'>p.x</span> はただの int なので、int と同じように使える。"
  ],
  inputs: [{ key: "xy", label: "make に渡す値 x y", def: "3 4", kind: "ints" }],
  code: function () {
    return '#include <stdio.h>\n\n' +
      'struct point {\n' +
      '  int x;\n' +
      '  int y;\n' +
      '};\n\n' +
      'struct point make(int x, int y) {\n' +
      '  struct point p;\n\n' +
      '  p.x = x;\n' +
      '  p.y = y;\n' +
      '  return p;\n' +
      '}\n\n' +
      'int main(void) {\n' +
      '  struct point a, b;\n\n' +
      '  a = make(3, 4);\n' +
      '  b = a;\n' +
      '  b.x = 99;\n' +
      '  printf("a = (%d, %d)\\n", a.x, a.y);\n' +
      '  printf("b = (%d, %d)\\n", b.x, b.y);\n' +
      '  return 0;\n' +
      '}\n';
  },
  run: function (inp) {
    const X = inp.xy[0] != null ? inp.xy[0] : 3, Y = inp.xy[1] != null ? inp.xy[1] : 4;
    const L = lineFinder(this.code()), st = [], vars = {};
    let out = "";
    const rec = { a: null, b: null, p: null };
    function P(marks) {
      const items = [];
      ["a", "b", "p"].forEach(function (k) {
        if (rec[k] === undefined) return;
        items.push({ name: k === "p" ? "p（make の中）" : k, fields: rec[k] ? [["x", rec[k].x], ["y", rec[k].y]] : null, mark: marks && marks[k] });
      });
      return { t: "record", title: "struct point 型の変数", items: items };
    }
    function S(line, msg, marks) { st.push({ line: line, msg: msg, vars: Object.assign({}, vars), out: out, panels: [P(marks)] }); }

    S(L("struct point {"), "まず型の設計図を書く。<b>この時点ではまだ変数は 1 つもできていない。</b>「x と y を並べて置く型を point と呼ぶ」と決めただけ。");
    S(L("struct point a, b;"), "設計図から実体を 2 つ作った。中身はまだ不定（ごみ）。", { a: "dim", b: "dim" });
    rec.a = { x: "?", y: "?" }; rec.b = { x: "?", y: "?" };
    S(L("  a = make(3, 4);"), "make(" + X + ", " + Y + ") を呼ぶ。引数 x, y は<b>コピーされて</b>関数に渡る。");
    vars.x = X; vars.y = Y; rec.p = { x: "?", y: "?" };
    S(L("  struct point p;"), "make の中に、作業用の p ができた。", { p: "active" });
    rec.p.x = X; S(L("  p.x = x;"), "p.x に " + X + " を入れる。", { p: "active" });
    rec.p.y = Y; S(L("  p.y = y;"), "p.y に " + Y + " を入れる。", { p: "active" });
    S(L("  return p;"), "<b>p の中身をコピーして返す。</b>make が終わると p 自身は消えるが、コピーは残る。", { p: "active" });
    rec.a = { x: X, y: Y }; delete vars.x; delete vars.y; rec.p = undefined;
    S(L("  a = make(3, 4);"), "返ってきたコピーが a に入った。a = (" + X + ", " + Y + ")。", { a: "new" });
    rec.b = { x: X, y: Y };
    S(L("  b = a;"), "<b>構造体の代入は中身の丸ごとコピー。</b>b は a と同じ値を持つ、別の実体になった。", { b: "new", a: "dim" });
    rec.b = { x: 99, y: Y };
    S(L("  b.x = 99;"), "b.x だけを 99 に変える。<b>a はコピー元なので影響を受けない。</b>ここが配列（ポインタとして渡る）との決定的な違い。", { b: "active", a: "dim" });
    out += "a = (" + X + ", " + Y + ")\n";
    S(L('printf("a = '), "a を出力。コピーしたあとも元のまま。");
    out += "b = (99, " + Y + ")\n";
    S(L('printf("b = '), "b を出力。x だけが変わっている。");
    S(L("  return 0;"), "終了。<b>覚えること：構造体は代入でも引数でも戻り値でもコピーされる。</b>");
    return st;
  },
  quiz: [
    { q: "<span class='kw'>b = a;</span> のあとで <span class='kw'>b.x = 99;</span> としたとき、a.x はどうなるか。",
      choices: ["99 になる", "元のまま変わらない", "不定になる", "コンパイルエラー"], answer: 1,
      explain: "構造体の代入は中身の複写なので、a と b は別の実体。片方を変えてももう片方は変わらない。配列は代入そのものができず、関数に渡すと先頭アドレスが渡るので、まったく振る舞いが違う。" },
    { q: "<span class='kw'>void shift(struct point p) { p.x += 10; }</span> を main から呼ぶと、呼んだ側の点はどうなるか。",
      choices: ["x が 10 増える", "何も変わらない", "エラーになる", "y が増える"], answer: 1,
      explain: "引数もコピーなので、関数の中の p は別物。呼んだ側を変えたければ <span class='kw'>struct point *p</span> を受け取って <span class='kw'>p-&gt;x += 10;</span> とする。これを次の次のレッスンでやる。" }
  ]
};

const S2_ARRAY = {
  id: "struct-array", chapter: "第2章 構造体とデータ構造", title: "構造体の配列を比較関数で並べ替える",
  goal: "「名前と点数」のような複数項目のデータを、比較の規準を関数に切り出して並べ替える。実務でも試験でも最頻出の形。",
  points: [
    "<b>比較を関数に切り出す</b>。<span class='kw'>compare(s1, s2)</span> が負なら s1 が先。<b>並べ替えの本体は規準を知らなくてよい</b>ので、規準を差し替えるだけで降順にも名前順にもできる。",
    "<b>戻り値の約束は「負・0・正」</b>。真偽ではない。等しいとき 0 を返すことが、次の「安定」に効く。",
    "<b>安定（stable）とは、同じ値の元の順序が保たれること</b>。<span class='kw'>compare(t, a[j]) &lt; 0</span> と、等しいときに止めるのがその仕掛け。",
    "<b>構造体ごと動かす</b>。点数だけ動かすと名前と対応がずれる。配列の要素が struct なら、丸ごと代入すればよい。"
  ],
  inputs: [{ key: "s", label: "名前:点数（カンマ区切り）", def: "sato:82, suzuki:95, kato:82, ito:71, tanaka:95", kind: "text" }],
  code: function () {
    return '#include <stdio.h>\n\n' +
      'struct student {\n' +
      '  char name[8];\n' +
      '  int  score;\n' +
      '};\n\n' +
      'int compare(struct student s1, struct student s2) {\n' +
      '  if (s1.score != s2.score) {\n' +
      '    return (s1.score > s2.score) ? -1 : 1;\n' +
      '  }\n' +
      '  return 0;\n' +
      '}\n\n' +
      'void sort(struct student a[], int n) {\n' +
      '  struct student t;\n' +
      '  int k, j;\n\n' +
      '  for (k = 1; k < n; k++) {\n' +
      '    t = a[k];\n' +
      '    j = k - 1;\n' +
      '    while (j >= 0 && compare(t, a[j]) < 0) {\n' +
      '      a[j+1] = a[j];\n' +
      '      j--;\n' +
      '    }\n' +
      '    a[j+1] = t;\n' +
      '  }\n' +
      '}\n';
  },
  run: function (inp) {
    const a = parsePairs(inp.s, [{ name: "sato", score: 82 }, { name: "suzuki", score: 95 }, { name: "kato", score: 82 }]);
    const n = a.length, L = lineFinder(this.code()), st = [], vars = { n: n };
    function T(marks, ptrs, extra) {
      return { t: "table", title: "struct student a[]（上が先頭）", cols: ["name", "score"],
        rows: a.map(function (s) { return [s.name, s.score]; }), marks: marks || {}, ptrs: ptrs || {}, extra: extra || null };
    }
    function S(line, msg, marks, ptrs, extra) { st.push({ line: line, msg: msg, vars: Object.assign({}, vars), out: "", panels: [T(marks, ptrs, extra)] }); }
    function sortedMk(k) { const m = {}; for (let x = 0; x < k; x++) m[x] = "done"; return m; }

    S(L("void sort(struct student"), "点数の高い順に並べ替える。<b>a[0] の 1 人だけなら、もう整列済み。</b>", sortedMk(1));
    for (let k = 1; k < n; k++) {
      vars.k = k;
      S(L("for (k = 1;"), "k = " + k + "。上の " + k + " 人は整列済み。" + a[k].name + "（" + a[k].score + "）をその中へ差し込む。", sortedMk(k), { k: k });
      const t = { name: a[k].name, score: a[k].score };
      S(L("    t = a[k];"), "<b>構造体ごと</b> t に退避する。名前と点数が一組のまま動くのが大事。", Object.assign(sortedMk(k), { [k]: "active" }), { k: k },
        { label: "t", text: t.name + " / " + t.score });
      let j = k - 1; vars.j = j;
      while (true) {
        const c = j >= 0 ? (t.score !== a[j].score ? (t.score > a[j].score ? -1 : 1) : 0) : 0;
        const go = j >= 0 && c < 0;
        S(L("while (j >= 0 && compare"), j < 0 ? "j が −1。先頭まで来たので止まる。"
          : "compare(t, a[" + j + "]) = " + c + " → " + (c < 0 ? "<b>t のほうが先に来るべき。a[" + j + "] を 1 つ下へずらす。</b>"
            : c === 0 ? "<b>同点なので 0。ここで止まる＝先に来ていた " + a[j].name + " が上のまま（これが安定）。</b>"
              : "t のほうが低い。ここで止まる。"),
          Object.assign(sortedMk(k), j >= 0 ? { [j]: "cmp" } : {}), { k: k, j: j }, { label: "t", text: t.name + " / " + t.score });
        if (!go) break;
        a[j + 1] = a[j];
        S(L("a[j+1] = a[j]"), a[j].name + " を 1 つ下へ移した。", Object.assign(sortedMk(k), { [j + 1]: "swap" }), { k: k, j: j }, { label: "t", text: t.name + " / " + t.score });
        j--; vars.j = j;
      }
      a[j + 1] = t;
      S(L("    a[j+1] = t;"), "空いた " + (j + 1) + " 行目に " + t.name + " を入れた。上の " + (k + 1) + " 人が整列済み。", sortedMk(k + 1), { k: k });
    }
    delete vars.k; delete vars.j;
    S(L("void sort(struct student"), "完了。<b>同点の人は入力の順番のまま</b>になっているか確かめてみよう。", sortedMk(n));
    return st;
  },
  quiz: [
    { q: "点数の<b>低い順</b>に並べ替えたい。いちばん筋のよい直し方はどれか。",
      choices: ["sort の while を書き換える", "compare の中の > を < にする", "配列を逆から読む", "ソートしてから配列を逆順にする"], answer: 1,
      explain: "規準を compare に閉じ込めた意味がここにある。並べ替えの本体は一切触らずに、比較関数だけ差し替えれば順序が変わる。授業で出てくる「規準 X / Y / D をグローバル変数で切り替える」のもまったく同じ考え方。" },
    { q: "<span class='kw'>compare(t, a[j]) &lt; 0</span> を <span class='kw'>&lt;= 0</span> に変えると、同点の 2 人はどうなるか。",
      choices: ["順序が保たれる", "入力と逆の順序になる", "点数が壊れる", "無限ループになる"], answer: 1,
      explain: "等しいときも「さらに前へ」とずらし続けるので、後から来た人が前の人を追い越す。結果として同点グループは入力と逆順になり、安定でなくなる。等号の扱いひとつで性質が変わるので、ソートでは必ず意識すること。" }
  ]
};

const S2_PTR = {
  id: "struct-ptr", chapter: "第2章 構造体とデータ構造", title: "ポインタと自己参照構造体",
  goal: "構造体をポインタで渡して呼び出し元を書き換える。そして「自分と同じ型を指すメンバ」を持たせて、連結リストの一歩手前まで行く。",
  points: [
    "<b><span class='kw'>p-&gt;x</span> は <span class='kw'>(*p).x</span> の略</b>。p が指している構造体の x、という意味。",
    "<b>ポインタで渡せば呼び出し元が変わる</b>。コピーが渡るのではなく「場所」が渡るから。前のレッスンとの違いを比べること。",
    "<b>自己参照構造体</b>。<span class='kw'>struct node *next;</span> のように<b>同じ型へのポインタ</b>は持てる。<span class='kw'>struct node next;</span>（実体）は大きさが決まらず書けない。",
    "<b>malloc した分は free する</b>。そして free のあとのポインタは使ってはいけない（中身はもう保証されない）。"
  ],
  inputs: [{ key: "d", label: "addscore で足す値", def: "5", kind: "int" }],
  code: function () {
    return '#include <stdio.h>\n' +
      '#include <stdlib.h>\n\n' +
      'struct node {\n' +
      '  int element;\n' +
      '  struct node *next;\n' +
      '};\n\n' +
      'void addscore(struct node *p, int d) {\n' +
      '  p->element = p->element + d;\n' +
      '}\n\n' +
      'int main(void) {\n' +
      '  struct node *p, *q;\n\n' +
      '  p = (struct node *)malloc(sizeof(struct node));\n' +
      '  p->element = 10;\n' +
      '  p->next = NULL;\n\n' +
      '  q = (struct node *)malloc(sizeof(struct node));\n' +
      '  q->element = 20;\n' +
      '  q->next = NULL;\n\n' +
      '  p->next = q;\n' +
      '  addscore(p, 5);\n' +
      '  printf("%d %d\\n", p->element, p->next->element);\n\n' +
      '  free(q);\n' +
      '  free(p);\n' +
      '  return 0;\n' +
      '}\n';
  },
  run: function (inp) {
    const D = isFinite(inp.d) ? inp.d : 5;
    const L = lineFinder(this.code()), st = [], vars = {};
    let out = "";
    const store = {};
    function P(ptrs, marks) {
      const nodes = [];
      ["N1", "N2"].forEach(function (id) {
        if (!store[id]) return;
        nodes.push({ id: id, v: store[id].v, mark: marks && marks[id] });
      });
      const linked = store.N1 && store.N1.next === "N2";
      return { t: "list", title: "malloc で作った節点", nodes: linked ? nodes : nodes.slice(0, 1),
        ptrs: ptrs || {}, noNull: false, loose: linked ? null : (store.N2 ? { id: "N2", v: store.N2.v, mark: marks && marks.N2 } : null),
        emptyText: "（まだ節点がない）" };
    }
    function S(line, msg, ptrs, marks) { st.push({ line: line, msg: msg, vars: Object.assign({}, vars), out: out, panels: [P(ptrs, marks)] }); }

    S(L("struct node {"), "<b>自分と同じ型へのポインタ</b>を持つ型。これができるから、節点をいくつでも数珠つなぎにできる。");
    S(L("struct node *p, *q;"), "p と q はまだどこも指していない（不定）。<b>ポインタを宣言しただけでは実体はできない。</b>", { p: null, q: null });
    store.N1 = { v: "?", next: null };
    S(L("p = (struct node *)malloc"), "<b>malloc が実体を 1 つ用意し、その場所を p に入れた。</b>中身はまだ不定。", { p: "N1" }, { N1: "new" });
    store.N1.v = 10;
    S(L("p->element = 10;"), "p が指している構造体の element に 10 を入れる。<span class='kw'>p-&gt;element</span> は <span class='kw'>(*p).element</span> と同じ。", { p: "N1" }, { N1: "active" });
    S(L("p->next = NULL;"), "next は「この先は無い」の印として NULL にしておく。<b>初期化を忘れると、ごみの番地を辿って落ちる。</b>", { p: "N1" });
    store.N2 = { v: "?", next: null };
    S(L("q = (struct node *)malloc"), "もう 1 つ実体を用意して q に入れた。<b>まだ p とはつながっていない。</b>", { p: "N1", q: "N2" }, { N2: "new" });
    store.N2.v = 20;
    S(L("q->element = 20;"), "q の element に 20 を入れる。", { p: "N1", q: "N2" }, { N2: "active" });
    S(L("q->next = NULL;"), "q の next も NULL にする。", { p: "N1", q: "N2" });
    store.N1.next = "N2";
    S(L("p->next = q;"), "<b>p の next に q を入れた。これで 2 つがつながった。</b>これが連結リストの最小形。", { p: "N1", q: "N2" }, { N1: "active", N2: "active" });
    vars.d = D;
    S(L("addscore(p, 5);"), "p（場所）と " + D + " を渡す。<b>構造体のコピーではなく場所が渡る</b>ので、関数の中から本体を書き換えられる。", { p: "N1", q: "N2" });
    store.N1.v = store.N1.v + D;
    S(L("p->element = p->element + d;"), "関数の中で p->element を " + (store.N1.v - D) + " + " + D + " = " + store.N1.v + " にした。<b>呼び出し元の節点そのものが変わっている。</b>", { p: "N1", q: "N2" }, { N1: "active" });
    delete vars.d;
    out += store.N1.v + " " + store.N2.v + "\n";
    S(L('printf("%d %d'), "<span class='kw'>p-&gt;next-&gt;element</span> は「p の次の節点の element」。矢印をたどる書き方に慣れること。", { p: "N1", q: "N2" });
    S(L("  free(q);"), "q の実体を返す。<b>この時点で q と p->next は、もう使ってはいけない番地を指している。</b>", { p: "N1", q: "N2" }, { N2: "dead" });
    store.N2 = null; store.N1.next = null; delete store.N2;
    S(L("  free(p);"), "p の実体も返す。malloc した数と free した数が一致した。", { p: "N1" }, { N1: "dead" });
    S(L("  return 0;"), "終了。<b>この「節点を malloc してつなぐ」形が、第5章の連結リストそのもの。</b>", {});
    return st;
  },
  quiz: [
    { q: "<span class='kw'>struct node { int element; struct node next; };</span> と書くとどうなるか。",
      choices: ["問題なく動く", "型の大きさが決まらずコンパイルエラー", "next が NULL になる", "メモリを食うが動く"], answer: 1,
      explain: "自分の中に自分の実体を含むと、大きさが無限に必要になって決まらない。ポインタなら大きさは一定（番地 1 個分）なので書ける。「自己参照構造体はポインタで」と覚える。" },
    { q: "<span class='kw'>free(p);</span> のあとに <span class='kw'>p-&gt;element</span> を読むとどうなるか。",
      choices: ["必ず 0 になる", "必ずエラーで止まる", "何が起きるか分からない（未定義動作）", "元の値が残っている"], answer: 2,
      explain: "運よく元の値が見えることもあれば、別の用途に再利用されていることも、落ちることもある。「たまたま動いた」が最もたちが悪い。free のあとは <span class='kw'>p = NULL;</span> としておくと、誤用がすぐ落ちて見つけやすくなる。" }
  ]
};

/* ===================== 第7章 探索と木 ===================== */

function topOf(nd, id) {
  let p = id, g = 0;
  while (p != null && nd[p] && nd[p].up != null && g++ < 200) p = nd[p].up;
  return p;
}

function snapTree(nd) {
  const r = {};
  Object.keys(nd).forEach(function (k) {
    r[k] = { v: nd[k].v, l: nd[k].l, r: nd[k].r, up: nd[k].up, h: nd[k].h };
  });
  return r;
}


const S7_LOWER = {
  id: "search-lower", chapter: "第7章 探索と木", title: "二分探索をもう一歩（下限探索）",
  goal: "「key と等しいものを探す」から「key 以上で最小の位置を返す」へ。同じ値が複数あっても使え、挿入位置も個数も求まる、実戦向けの二分探索。",
  points: [
    "<b>区間は半開 [lo, hi)</b>。lo は含み、hi は含まない。hi は n から始める（n は配列の外側を指す「番兵」の位置）。",
    "<b>不変条件：答えは必ず [lo, hi] の中にある</b>。a[mid] &lt; key なら答えは mid より右なので <span class='kw'>lo = mid + 1</span>、そうでなければ mid 自身が答えかもしれないので <span class='kw'>hi = mid</span>（mid − 1 ではない）。",
    "<b>返り値は 0 以上 n 以下</b>。すべてが key 未満なら n が返る。<b>「見つからない」ではなく「ここに入れればよい」という位置</b>を返すのが強み。",
    "<b>個数が数えられる</b>。key と等しい要素の個数は（key より大きい最初の位置）−（key 以上の最初の位置）。同じ関数を 2 回呼ぶだけ。"
  ],
  inputs: [
    { key: "a", label: "整列済みの配列 a", def: "2 4 4 4 7 9 9 11", kind: "ints" },
    { key: "key", label: "探す値 key", def: "4", kind: "int" }
  ],
  code: function () {
    return '#include <stdio.h>\n\n' +
      'int lower_bound(int a[], int n, int key) {\n' +
      '  int lo = 0, hi = n, mid;\n\n' +
      '  while (lo < hi) {\n' +
      '    mid = (lo + hi) / 2;\n' +
      '    if (a[mid] < key) {\n' +
      '      lo = mid + 1;\n' +
      '    } else {\n' +
      '      hi = mid;\n' +
      '    }\n' +
      '  }\n' +
      '  return lo;\n' +
      '}\n\n' +
      'int main(void) {\n' +
      '  int a[] = {2, 4, 4, 4, 7, 9, 9, 11};\n' +
      '  int n = 8, key = 4;\n' +
      '  int i = lower_bound(a, n, key);\n\n' +
      '  printf("lower = %d\\n", i);\n' +
      '  printf("count = %d\\n", lower_bound(a, n, key + 1) - i);\n' +
      '  return 0;\n' +
      '}\n';
  },
  run: function (inp) {
    const a = inp.a.slice(0, 12).sort(function (x, y) { return x - y; });
    const n = a.length, key = isFinite(inp.key) ? inp.key : 4;
    const L = lineFinder(this.code()), st = [], vars = { n: n, key: key };
    let out = "";
    function P(lo, hi, mid) {
      const marks = {};
      for (let i = 0; i < n; i++) if (i < lo || i >= hi) marks[i] = "dim";
      if (mid != null) marks[mid] = "cmp";
      const ptrs = { lo: lo, hi: hi };
      if (mid != null) ptrs.mid = mid;
      return { t: "array", title: "整列済みの a（薄いところは候補から外れた）", cells: a.slice(), marks: marks, ptrs: ptrs };
    }
    function S(line, msg, lo, hi, mid) { st.push({ line: line, msg: msg, vars: Object.assign({}, vars), out: out, panels: [P(lo, hi, mid)] }); }

    let lo = 0, hi = n;
    vars.lo = lo; vars.hi = hi;
    S(L("int lo = 0, hi = n, mid;"), "候補の区間を [0, " + n + ") にする。<b>hi = n は配列の外側</b>。「どこにも無ければ末尾に入る」を表せるようにしておく。", lo, hi);
    let guard = 0;
    while (lo < hi && guard++ < 40) {
      S(L("while (lo < hi)"), "候補が " + (hi - lo) + " 個ある。まだ絞れる。", lo, hi);
      const mid = Math.floor((lo + hi) / 2); vars.mid = mid;
      S(L("mid = (lo + hi) / 2;"), "まん中 mid = " + mid + " を見る。<b>1 回の比較で候補が半分になる</b>のが二分探索。", lo, hi, mid);
      if (a[mid] < key) {
        S(L("if (a[mid] < key)"), "a[" + mid + "] = " + a[mid] + " は key = " + key + " より小さい → <b>mid は答えではない。答えは mid より右。</b>", lo, hi, mid);
        lo = mid + 1; vars.lo = lo;
        S(L("lo = mid + 1;"), "lo を " + lo + " に進める。mid 自身も候補から外せるので +1 してよい。", lo, hi);
      } else {
        S(L("if (a[mid] < key)"), "a[" + mid + "] = " + a[mid] + " は key = " + key + " 以上 → <b>mid 自身が答えの可能性がある。</b>だから捨てられない。", lo, hi, mid);
        hi = mid; vars.hi = hi;
        S(L("      hi = mid;"), "hi を " + hi + " にする。<b>mid − 1 にしてはいけない</b>（答えを飛ばしてしまう）。hi は含まない側なので、これで mid は候補に残る。", lo, hi);
      }
    }
    delete vars.mid;
    S(L("while (lo < hi)"), "lo と hi が重なった。<b>区間が 1 点に潰れた＝答えが確定。</b>", lo, hi);
    out += "lower = " + lo + "\n";
    const upper = (function () { let c = 0; for (let i = 0; i < n; i++) if (a[i] <= key) c = i + 1; return c; })();
    S(L("  return lo;"), lo >= n ? "すべてが key 未満だったので n = " + n + " が返る。「末尾に挿入すればよい」という意味。"
      : "a[" + lo + "] = " + a[lo] + " が「key 以上で最初」の位置。" + (a[lo] === key ? "key そのものが見つかった。" : "key は無いが、ここに挿入すれば整列が保たれる。"), lo, hi);
    out += "count = " + (upper - lo) + "\n";
    S(L('printf("count'), "key + 1 で同じ関数を呼ぶと " + upper + " が返るので、key = " + key + " の個数は " + upper + " − " + lo + " = <b>" + (upper - lo) + " 個</b>。", lo, hi);
    return st;
  },
  quiz: [
    { q: "<span class='kw'>hi = mid;</span> を <span class='kw'>hi = mid - 1;</span> に変えるとどうなるか。",
      choices: ["速くなる", "答えを 1 つ飛ばして間違うことがある", "無限ループになる", "何も変わらない"], answer: 1,
      explain: "a[mid] >= key のとき、mid 自身が「key 以上で最初」かもしれない。それを候補から外すと答えを見失う。半開区間では、捨ててよいと確信できるものだけを捨てる、と覚える。" },
    { q: "配列に key が 1 つも無いとき、lower_bound は何を返すか。",
      choices: ["−1", "key を挿入すべき位置", "0", "n（常に）"], answer: 1,
      explain: "整列を保ったまま key を入れられる位置が返る。だから <span class='kw'>a[i] == key</span> かどうかを自分で確かめれば「探索」に、そのまま使えば「挿入位置」になる。1 つの関数が 2 つの用途を兼ねるのが下限探索の便利なところ。" }
  ]
};

const S7_BST = {
  id: "tree-bst", chapter: "第7章 探索と木", title: "二分探索木を作る",
  goal: "「左は自分より小さい、右は自分より大きい」を守って節点をつなぐ。配列の二分探索と違い、挿入も削除も速いまま探索できる。",
  points: [
    "<b>不変条件：どの節点でも 左の全部 &lt; 自分 &lt; 右の全部</b>。これさえ守れば、探索は根から一方向に下りるだけで済む。",
    "<b>探索も挿入も「木の高さ」ぶんの比較</b>。形が整っていれば log₂n 回。1000 個でも 10 回ほど。",
    "<b>再帰が自然に書ける</b>。<span class='kw'>t-&gt;left = insert(t-&gt;left, x);</span> と<b>戻り値を代入し直す</b>のが定石。空（NULL）のときに新しい節点を返せるので、場合分けが 1 つで済む。",
    "<b>弱点：偏ると一直線になる</b>。昇順に入れると高さが n になり、探索が O(n) に落ちる。これを直すのが次のレッスンの平衡木。"
  ],
  inputs: [
    { key: "a", label: "挿入する値（順番どおり）", def: "50 30 70 20 40 60 80", kind: "ints" },
    { key: "key", label: "最後に探す値", def: "40", kind: "int" }
  ],
  code: function () {
    return '#include <stdio.h>\n' +
      '#include <stdlib.h>\n\n' +
      'struct tnode {\n' +
      '  int element;\n' +
      '  struct tnode *left, *right;\n' +
      '};\n\n' +
      'struct tnode *insert(struct tnode *t, int x) {\n' +
      '  if (t == NULL) {\n' +
      '    t = (struct tnode *)malloc(sizeof(struct tnode));\n' +
      '    t->element = x;\n' +
      '    t->left = NULL;\n' +
      '    t->right = NULL;\n' +
      '    return t;\n' +
      '  }\n' +
      '  if (x < t->element) {\n' +
      '    t->left = insert(t->left, x);\n' +
      '  } else if (x > t->element) {\n' +
      '    t->right = insert(t->right, x);\n' +
      '  }\n' +
      '  return t;\n' +
      '}\n\n' +
      'int search(struct tnode *t, int x) {\n' +
      '  while (t != NULL) {\n' +
      '    if (x == t->element) {\n' +
      '      return 1;\n' +
      '    }\n' +
      '    t = (x < t->element) ? t->left : t->right;\n' +
      '  }\n' +
      '  return 0;\n' +
      '}\n';
  },
  run: function (inp) {
    const vals = inp.a.slice(0, 10), key = isFinite(inp.key) ? inp.key : 40;
    const L = lineFinder(this.code()), st = [], vars = {};
    let out = "", root = null, seq = 0;
    const nd = {};
    function P(title, marks) {
      return { t: "tree", title: title, nodes: snapTree(nd), root: topOf(nd, root), marks: marks || {} };
    }
    function S(line, msg, marks, title) { st.push({ line: line, msg: msg, vars: Object.assign({}, vars), out: out, panels: [P(title || "二分探索木", marks)] }); }
    function depth(id) { let d = 0, p = id; while (nd[p] && nd[p].up) { p = nd[p].up; d++; } return d; }

    vals.forEach(function (x) {
      vars.x = x;
      if (root === null) {
        S(L("if (t == NULL)"), "木が空なので、" + x + " をそのまま<b>根</b>にする。", {});
        const id = "n" + (seq++);
        nd[id] = { v: x, l: null, r: null, up: null };
        root = id;
        S(L("t->element = x;"), "新しい節点を malloc して " + x + " を入れた。left と right は NULL。", { [id]: "new" });
        return;
      }
      let cur = root, path = [];
      S(L("struct tnode *insert"), "<b>" + x + " を挿入する。</b>根から下りていき、空いた場所を探す。", { [root]: "active" });
      while (true) {
        path.push(cur);
        const mk = {}; path.forEach(function (p) { mk[p] = "dim"; }); mk[cur] = "cmp";
        if (x < nd[cur].v) {
          S(L("if (x < t->element)"), x + " &lt; " + nd[cur].v + " → <b>左へ。</b>" + (nd[cur].l === null ? "左は空なので、ここが入る場所。" : ""), mk);
          if (nd[cur].l === null) {
            const id = "n" + (seq++);
            nd[id] = { v: x, l: null, r: null, up: cur };
            nd[cur].l = id;
            S(L("t->left = insert(t->left, x);"), "再帰が新しい節点を返し、<b>t->left にそれを代入し直した。</b>深さ " + depth(id) + " の位置に " + x + " が入った。", { [id]: "new", [cur]: "dim" });
            break;
          }
          cur = nd[cur].l;
        } else if (x > nd[cur].v) {
          S(L("if (x < t->element)"), x + " &gt; " + nd[cur].v + " → <b>右へ。</b>" + (nd[cur].r === null ? "右は空なので、ここが入る場所。" : ""), mk);
          if (nd[cur].r === null) {
            const id = "n" + (seq++);
            nd[id] = { v: x, l: null, r: null, up: cur };
            nd[cur].r = id;
            S(L("t->right = insert(t->right, x);"), "新しい節点を t->right に代入し直した。深さ " + depth(id) + " の位置に " + x + " が入った。", { [id]: "new", [cur]: "dim" });
            break;
          }
          cur = nd[cur].r;
        } else {
          S(L("  return t;"), x + " はすでにある。<b>どちらの条件にも当てはまらないので何もせず返す</b>（重複を入れない作り）。", mk);
          break;
        }
      }
    });
    delete vars.x;
    const ids = Object.keys(nd);
    const h = ids.reduce(function (m, id) { return Math.max(m, depth(id) + 1); }, 0);
    S(L("struct tnode *insert"), "全部入った。節点 " + ids.length + " 個、高さ " + h + "。<b>中間順（左→自分→右）に辿ると昇順に並ぶ</b>のを目で確かめてみよう。", {});

    vars.x = key;
    let t = root, found = 0, path2 = [];
    S(L("int search(struct tnode"), "<b>" + key + " を探す。</b>根から、大小を見て一方向に下りるだけ。", { [root]: "active" });
    let g = 0;
    while (t !== null && g++ < 30) {
      path2.push(t);
      const mk = {}; path2.forEach(function (p) { mk[p] = "dim"; }); mk[t] = "cmp";
      if (key === nd[t].v) {
        found = 1;
        S(L("if (x == t->element)"), "<b>見つかった。</b>" + path2.length + " 回の比較で届いた（節点は " + ids.length + " 個）。", Object.assign(mk, { [t]: "done" }));
        break;
      }
      S(L("if (x == t->element)"), key + " と " + nd[t].v + " は違う。" + (key < nd[t].v ? "<b>小さいので左の枝だけ</b>" : "<b>大きいので右の枝だけ</b>") + "を見ればよい。反対側は丸ごと捨てられる。", mk);
      t = key < nd[t].v ? nd[t].l : nd[t].r;
      if (t === null) {
        S(L("while (t != NULL)"), "その先が NULL。<b>この木に " + key + " は無い</b>と確定した。", mk);
      }
    }
    out += found + "\n";
    S(found ? L("      return 1;") : L("  return 0;"), found ? "1（あり）を返す。" : "0（なし）を返す。<b>探索の回数は木の高さ " + h + " で決まる</b>——形が偏ると遅くなる、というのが次のレッスンの話。", {});
    return st;
  },
  quiz: [
    { q: "1, 2, 3, 4, 5 の順に挿入すると、木はどんな形になるか。",
      choices: ["きれいな釣り合った木", "右に一直線（高さ 5）", "左に一直線", "根が 3 になる"], answer: 1,
      explain: "毎回「自分より大きい」ので右へ right へと伸び続け、連結リストと同じ形になる。探索は O(n) に落ちる。整列済みのデータをそのまま入れるのが最悪、というのは覚えておく価値がある（クイックソートの最悪と同じ理屈）。" },
    { q: "<span class='kw'>t-&gt;left = insert(t-&gt;left, x);</span> を <span class='kw'>insert(t-&gt;left, x);</span> と書く（戻り値を捨てる）とどうなるか。",
      choices: ["同じ動きになる", "左が空のとき、新しい節点がどこからもつながらない", "無限ループになる", "右に入ってしまう"], answer: 1,
      explain: "t->left が NULL のとき、insert は新しい節点を作って返すだけで、親の left は NULL のまま。malloc した節点は誰からも辿れず、ただのメモリリークになる。「戻り値を代入し直す」のは、親のポインタを更新するための定石。" }
  ]
};

const S7_AVL = {
  id: "tree-avl", chapter: "第7章 探索と木", title: "平衡木（回転で高さを保つ）",
  goal: "二分探索木が一直線に伸びるのを、回転という操作で直す。AVL 木は「左右の高さの差を 1 以内に保つ」だけで、高さを常に log n に抑える。",
  points: [
    "<b>回転は「不変条件を保ったまま親子を入れ替える」操作</b>。左 &lt; 親 &lt; 右 の関係は崩れない。だから回転しても探索結果は変わらない。",
    "<b>右回転の 3 行</b>：<span class='kw'>s = t-&gt;left;</span> <span class='kw'>t-&gt;left = s-&gt;right;</span> <span class='kw'>s-&gt;right = t;</span>。<b>s の右の子が、t の左に引っ越す</b>のがポイント（ここが抜けると木が壊れる）。",
    "<b>傾き d = 左の高さ − 右の高さ</b>。|d| ≤ 1 なら何もしない。d &gt; 1 なら左が重いので右回転、d &lt; −1 なら左回転。",
    "<b>内側に重いときは二段階</b>。左の子の「右」が重い（くの字）なら、先に子を左回転してから親を右回転する。これが LR 回転。",
    "<b>結果：高さが常に約 1.44 log₂n 以下</b>。昇順に入れても一直線にならない。挿入も探索も削除も O(log n) が保証される。"
  ],
  inputs: [{ key: "a", label: "挿入する値（順番どおり）", def: "1 2 3 4 5 6 7", kind: "ints" }],
  code: function () {
    return '#include <stdio.h>\n' +
      '#include <stdlib.h>\n\n' +
      'struct tnode {\n' +
      '  int element, height;\n' +
      '  struct tnode *left, *right;\n' +
      '};\n\n' +
      'int height(struct tnode *t) {\n' +
      '  return (t == NULL) ? 0 : t->height;\n' +
      '}\n\n' +
      'void update(struct tnode *t) {\n' +
      '  int hl = height(t->left), hr = height(t->right);\n\n' +
      '  t->height = ((hl > hr) ? hl : hr) + 1;\n' +
      '}\n\n' +
      'struct tnode *rotate_right(struct tnode *t) {\n' +
      '  struct tnode *s = t->left;\n\n' +
      '  t->left = s->right;\n' +
      '  s->right = t;\n' +
      '  update(t);\n' +
      '  update(s);\n' +
      '  return s;\n' +
      '}\n\n' +
      'struct tnode *rotate_left(struct tnode *t) {\n' +
      '  struct tnode *s = t->right;\n\n' +
      '  t->right = s->left;\n' +
      '  s->left = t;\n' +
      '  update(t);\n' +
      '  update(s);\n' +
      '  return s;\n' +
      '}\n\n' +
      'struct tnode *balance(struct tnode *t) {\n' +
      '  int d = height(t->left) - height(t->right);\n\n' +
      '  if (d > 1) {\n' +
      '    if (height(t->left->left) < height(t->left->right)) {\n' +
      '      t->left = rotate_left(t->left);\n' +
      '    }\n' +
      '    return rotate_right(t);\n' +
      '  }\n' +
      '  if (d < -1) {\n' +
      '    if (height(t->right->right) < height(t->right->left)) {\n' +
      '      t->right = rotate_right(t->right);\n' +
      '    }\n' +
      '    return rotate_left(t);\n' +
      '  }\n' +
      '  return t;\n' +
      '}\n\n' +
      'struct tnode *insert(struct tnode *t, int x) {\n' +
      '  if (t == NULL) {\n' +
      '    t = (struct tnode *)malloc(sizeof(struct tnode));\n' +
      '    t->element = x;\n' +
      '    t->height = 1;\n' +
      '    t->left = t->right = NULL;\n' +
      '    return t;\n' +
      '  }\n' +
      '  if (x < t->element) {\n' +
      '    t->left = insert(t->left, x);\n' +
      '  } else if (x > t->element) {\n' +
      '    t->right = insert(t->right, x);\n' +
      '  } else {\n' +
      '    return t;\n' +
      '  }\n' +
      '  update(t);\n' +
      '  return balance(t);\n' +
      '}\n';
  },
  run: function (inp) {
    const vals = inp.a.slice(0, 9);
    const L = lineFinder(this.code()), st = [], vars = {};
    const nd = {}; let root = null, seq = 0;
    function H(id) { return id === null ? 0 : nd[id].h; }
    function upd(id) { nd[id].h = Math.max(H(nd[id].l), H(nd[id].r)) + 1; }
    function P(title, marks) { return { t: "tree", title: title, nodes: snapTree(nd), root: topOf(nd, root), marks: marks || {}, showH: true }; }
    function S(line, msg, marks, title) { st.push({ line: line, msg: msg, vars: Object.assign({}, vars), out: "", panels: [P(title, marks)] }); }
    function rotR(t) {
      const s = nd[t].l;
      nd[t].l = nd[s].r; if (nd[s].r) nd[nd[s].r].up = t;
      nd[s].r = t; nd[s].up = nd[t].up; nd[t].up = s;
      upd(t); upd(s); return s;
    }
    function rotL(t) {
      const s = nd[t].r;
      nd[t].r = nd[s].l; if (nd[s].l) nd[nd[s].l].up = t;
      nd[s].l = t; nd[s].up = nd[t].up; nd[t].up = s;
      upd(t); upd(s); return s;
    }
    function attach(parent, side, child) {
      if (parent === null) { root = child; if (child) nd[child].up = null; }
      else { nd[parent][side] = child; if (child) nd[child].up = parent; }
    }
    function ins(t, x, parent, side) {
      if (t === null) {
        const id = "n" + (seq++);
        nd[id] = { v: x, l: null, r: null, up: parent, h: 1 };
        attach(parent, side, id);
        S(L("    t->height = 1;"), "空いた場所に " + x + " の節点を作った（高さ 1）。<b>ここから呼び出しを戻りながら、高さを直し、傾きを調べる。</b>", { [id]: "new" });
        return id;
      }
      const mk = { [t]: "cmp" };
      if (x < nd[t].v) {
        S(L("if (x < t->element)"), x + " &lt; " + nd[t].v + " → 左へ下りる。", mk);
        attach(t, "l", ins(nd[t].l, x, t, "l"));
      } else if (x > nd[t].v) {
        S(L("if (x < t->element)"), x + " &gt; " + nd[t].v + " → 右へ下りる。", mk);
        attach(t, "r", ins(nd[t].r, x, t, "r"));
      } else {
        S(L("    return t;"), x + " はすでにある。何もしない。", mk); return t;
      }
      const before = nd[t].h;
      upd(t);
      S(L("  update(t);"), "節点 " + nd[t].v + " の高さを直す：左 " + H(nd[t].l) + "、右 " + H(nd[t].r) + " → 高さ " + nd[t].h + (before !== nd[t].h ? "（" + before + " から変わった）" : "（変化なし）") + "。", { [t]: "active" });
      const d = H(nd[t].l) - H(nd[t].r); vars.d = d;
      if (d > 1) {
        S(L("  if (d > 1) {"), "<b>節点 " + nd[t].v + " の傾き d = " + d + "。左が重すぎる。</b>", { [t]: "cmp" });
        if (H(nd[nd[t].l].l) < H(nd[nd[t].l].r)) {
          S(L("t->left = rotate_left(t->left);"), "しかも<b>左の子の「右」のほうが重い＝くの字</b>。このまま右回転しても直らないので、<b>先に左の子を左回転</b>して一直線にする（LR 回転の 1 段目）。", { [nd[t].l]: "cmp" });
          attach(t, "l", rotL(nd[t].l));
          S(L("t->left = rotate_left(t->left);"), "1 段目が終わり、左が一直線になった。", { [nd[t].l]: "active" });
        }
        const s = nd[t].l;
        S(L("    return rotate_right(t);"), "<b>" + nd[t].v + " を右回転する。</b>" + nd[s].v + " が親に上がり、" + nd[t].v + " がその右の子に下りる。" + (nd[s].r !== null ? nd[nd[s].r].v + " の部分木は " + nd[t].v + " の左へ引っ越す。" : ""), { [t]: "cmp", [s]: "active" });
        const ns = rotR(t);
        attach(parent, side, ns);
        delete vars.d;
        S(L("  s->right = t;"), "<b>回転完了。高さが 1 つ減り、左右の釣り合いが戻った。</b>左 &lt; 親 &lt; 右 の関係は保たれている。", { [ns]: "done" });
        return ns;
      }
      if (d < -1) {
        S(L("  if (d < -1) {"), "<b>節点 " + nd[t].v + " の傾き d = " + d + "。右が重すぎる。</b>", { [t]: "cmp" });
        if (H(nd[nd[t].r].r) < H(nd[nd[t].r].l)) {
          S(L("t->right = rotate_right(t->right);"), "しかも<b>右の子の「左」のほうが重い＝くの字</b>。<b>先に右の子を右回転</b>して一直線にする（RL 回転の 1 段目）。", { [nd[t].r]: "cmp" });
          attach(t, "r", rotR(nd[t].r));
          S(L("t->right = rotate_right(t->right);"), "1 段目が終わり、右が一直線になった。", { [nd[t].r]: "active" });
        }
        const s = nd[t].r;
        S(L("    return rotate_left(t);"), "<b>" + nd[t].v + " を左回転する。</b>" + nd[s].v + " が親に上がり、" + nd[t].v + " がその左の子に下りる。", { [t]: "cmp", [s]: "active" });
        const ns = rotL(t);
        attach(parent, side, ns);
        delete vars.d;
        S(L("  s->left = t;"), "<b>回転完了。高さが 1 つ減った。</b>", { [ns]: "done" });
        return ns;
      }
      delete vars.d;
      S(L("  return t;"), "傾き d = " + d + " は −1〜1 の範囲。<b>釣り合っているので回転は不要。</b>そのまま返す。", { [t]: "dim" });
      return t;
    }

    vals.forEach(function (x) {
      vars.x = x;
      S(L("struct tnode *insert"), "<b>" + x + " を挿入する。</b>", root ? { [root]: "active" } : {});
      root = ins(root, x, null, null);
      if (nd[root]) nd[root].up = null;
    });
    delete vars.x;
    const cnt = Object.keys(nd).length;
    S(L("struct tnode *insert"), "完成。節点 " + cnt + " 個で高さ " + H(root) + "。<b>同じ値をふつうの二分探索木に入れたら高さは " + vals.length + " になっていた</b>（第7章前半の木と比べてみよう）。これが平衡木の効き目。", {});
    return st;
  },
  quiz: [
    { q: "右回転 <span class='kw'>s = t-&gt;left; s-&gt;right = t;</span> だけを書き、<span class='kw'>t-&gt;left = s-&gt;right;</span> を忘れるとどうなるか。",
      choices: ["高さが 1 増える", "s の元の右部分木が失われ、木が壊れる", "何も変わらない", "左右が入れ替わる"], answer: 1,
      explain: "s の右の子は、回転後は t の左に移らなければならない（値の大小から、その場所しかない）。先に s->right = t とすると行き場を失ってつながりが切れる。連結リストのつなぎ変えと同じで、<b>消える情報を先に控える</b>のが鉄則。" },
    { q: "AVL 木で「左が重い（d &gt; 1）のに、さらに左の子の右が重い」とき、右回転 1 回では直らないのはなぜか。",
      choices: ["高さの計算が間違っているから", "くの字の形なので、回転しても重さが反対側へ移るだけだから", "malloc が必要だから", "d が 2 を超えているから"], answer: 1,
      explain: "一直線（＼の形）なら 1 回の回転で真ん中が持ち上がって釣り合う。くの字（＜の形）だと、持ち上がるべき節点が子の子にあるので、先に子を回して一直線に直してから親を回す。これが LR / RL の二段階回転。" }
  ]
};

/* =========================== 演習問題 =========================== */
/* 各レッスンに 2 問。q=課題、hint=ヒント、answer=解答例、note=解説 */

const EXERCISES = {};

EXERCISES["arr-scan"] = [
  { q: "配列 a[] と要素数 n を受け取り、<b>最小値の添字</b>を返す関数 <span class='kw'>int min_index(int a[], int n)</span> を書け。同じ最小値が複数あるときは、<b>いちばん前の添字</b>を返すこと。",
    hint: "最大値を求めるコードの不等号を逆にするだけ。ただし「いちばん前」を返したいので、等しいときに更新してはいけない。<span class='kw'>&lt;</span> と <span class='kw'>&lt;=</span> のどちらを使うかを考える。",
    answer: 'int min_index(int a[], int n) {\n  int i, m = 0;\n\n  for (i = 1; i < n; i++) {\n    if (a[i] < a[m]) {\n      m = i;\n    }\n  }\n  return m;\n}',
    note: "m の初期値を 0 にして i を 1 から回すのが安全（a[0] を基準にするので、負の数だけの配列でも正しい）。<span class='kw'>&lt;</span> なら等しいとき更新しないので最初の添字が残り、<span class='kw'>&lt;=</span> にすると最後の添字が残る。この関数はそのまま選択ソートの部品になる。" },
  { q: "配列の要素のうち、<b>平均より大きいものの個数</b>を出力するプログラムを書け。平均は小数で考えること（整数の割り算で切り捨てないよう注意）。",
    hint: "配列を 2 回走査する。1 回目で合計、2 回目で数える。<span class='kw'>sum / n</span> は整数の割り算なので、<span class='kw'>a[i] * n &gt; sum</span> と<b>両辺を n 倍して比べる</b>と、小数を使わずに正しく判定できる。",
    answer: '#include <stdio.h>\n\nint main(void) {\n  int a[] = {5, 3, 9, 1, 7};\n  int n = 5, i, sum = 0, count = 0;\n\n  for (i = 0; i < n; i++) {\n    sum += a[i];\n  }\n  for (i = 0; i < n; i++) {\n    if (a[i] * n > sum) {\n      count++;\n    }\n  }\n  printf("%d\\n", count);\n  return 0;\n}',
    note: "「2 回走査する」のは全く恥ずかしくない。O(2n) は O(n) であり、1 回で済ませようと無理をして間違えるほうが損。整数の割り算を避けるために両辺を n 倍する技は、座標や比率の比較でも頻繁に使う（授業の規準 D で距離を <span class='kw'>x*x + y*y</span> のまま比べ、平方根を取らないのと同じ発想）。" }
];

EXERCISES["arr-insert"] = [
  { q: "<b>整列済み</b>の配列 a[]（昇順、要素数 n）に値 v を、整列を保ったまま挿入する関数 <span class='kw'>int insert_sorted(int a[], int n, int v)</span> を書け。戻り値は新しい要素数。",
    hint: "入れる場所を探してからずらす、の 2 段階でもよいが、<b>後ろから見て「v より大きいものを 1 つ後ろへ送る」を繰り返す</b>と 1 つのループで書ける。止まった次の位置が v の居場所。",
    answer: 'int insert_sorted(int a[], int n, int v) {\n  int j = n - 1;\n\n  while (j >= 0 && a[j] > v) {\n    a[j+1] = a[j];\n    j--;\n  }\n  a[j+1] = v;\n  return n + 1;\n}',
    note: "これは挿入ソートの内側ループそのもの。つまり挿入ソートとは「整列済みの配列へ 1 個ずつ insert_sorted する」こと。<span class='kw'>j &gt;= 0</span> を <span class='kw'>a[j] &gt; v</span> より<b>先に</b>書くのを忘れないこと（短絡評価で a[-1] を読まずに済む）。" },
  { q: "配列 a[] の位置 pos に v を挿入する関数で、<b>pos が 0 未満か n より大きいときは何もせず −1 を返す</b>ようにせよ。pos == n（末尾に追加）は正しい入力として受け付けること。",
    hint: "「正しい入力の範囲」を先に紙に書く。挿入では pos == n も許される（配列の後ろに足すだけ）のが、削除との違い。",
    answer: 'int insert_at(int a[], int n, int pos, int v) {\n  int i;\n\n  if (pos < 0 || pos > n) {\n    return -1;\n  }\n  for (i = n; i > pos; i--) {\n    a[i] = a[i-1];\n  }\n  a[pos] = v;\n  return n + 1;\n}',
    note: "挿入は <span class='kw'>0 &lt;= pos &lt;= n</span>、削除は <span class='kw'>0 &lt;= pos &lt;= n-1</span>。1 つずれるこの違いが、境界バグの定番の出どころ。関数の頭で引数を検査して早く返す書き方（early return）は、本体を読みやすくする効果もある。" }
];

EXERCISES["arr-delete"] = [
  { q: "配列 a[] から<b>値 v と等しい要素をすべて削除</b>する関数 <span class='kw'>int remove_all(int a[], int n, int v)</span> を書け。戻り値は残った要素数。ループは 1 回だけで書くこと。",
    hint: "「読む添字 i」と「書く添字 k」の 2 本を使う。v でないものだけを a[k] に書いて k を進める。これを<b>2 ポインタ法</b>という。削除のたびに詰め直すと O(n²) になるが、この方法なら O(n)。",
    answer: 'int remove_all(int a[], int n, int v) {\n  int i, k = 0;\n\n  for (i = 0; i < n; i++) {\n    if (a[i] != v) {\n      a[k] = a[i];\n      k++;\n    }\n  }\n  return k;\n}',
    note: "k は常に i 以下なので、書き込みが未読の要素を壊すことはない。この「読み手と書き手を分ける」型は、重複の除去、空白の圧縮、条件に合う要素の抽出など、応用が非常に広い。覚えておくと一気に手数が減る。" },
  { q: "整列済みの配列から<b>重複を取り除く</b>関数 <span class='kw'>int unique(int a[], int n)</span> を書け。戻り値は残った要素数。例：2 2 4 4 4 7 → 2 4 7（戻り値 3）。",
    hint: "整列済みなら、同じ値は必ず隣り合う。<b>直前に書いた値</b>と比べるだけでよい。n == 0 のときに a[0] を読まないよう気をつける。",
    answer: 'int unique(int a[], int n) {\n  int i, k = 1;\n\n  if (n == 0) {\n    return 0;\n  }\n  for (i = 1; i < n; i++) {\n    if (a[i] != a[k-1]) {\n      a[k] = a[i];\n      k++;\n    }\n  }\n  return k;\n}',
    note: "比べる相手が <span class='kw'>a[i-1]</span> ではなく <span class='kw'>a[k-1]</span>（最後に書いたもの）なのが要点。整列済みという前提をうまく使うと、本来 O(n²) の重複除去が O(n) になる。<b>「前提を使い切る」のがアルゴリズムの腕</b>。" }
];

EXERCISES["arr-search"] = [
  { q: "二分探索を<b>再帰</b>で書き直せ。<span class='kw'>int bsearch_rec(int a[], int lo, int hi, int key)</span>（範囲 a[lo..hi] を探し、見つからなければ −1）。",
    hint: "再帰の 2 要素を決める：<b>止まる条件</b>（lo &gt; hi なら無い）と<b>小さくして渡す</b>（左半分か右半分）。while ループの本体がそのまま再帰呼び出しになる。",
    answer: 'int bsearch_rec(int a[], int lo, int hi, int key) {\n  int mid;\n\n  if (lo > hi) {\n    return -1;\n  }\n  mid = (lo + hi) / 2;\n  if (a[mid] == key) {\n    return mid;\n  }\n  if (a[mid] > key) {\n    return bsearch_rec(a, lo, mid - 1, key);\n  }\n  return bsearch_rec(a, mid + 1, hi, key);\n}',
    note: "二分探索は末尾再帰なので、ループ版と再帰版が機械的に対応する。再帰のほうが「残りの区間を渡す」という構造が目に見えやすい。クイックソートやマージソートに進む前の、よい足慣らしになる。" },
    { q: "整列済み配列から key を探し、<b>見つからないときは「key より小さい最大の要素の添字」</b>（それも無ければ −1）を返す関数を書け。",
    hint: "二分探索のループをそのまま回し、<span class='kw'>a[mid] &lt; key</span> だったときの mid を<b>答えの候補として控えておく</b>。ループが終わったら最後の候補が答え。",
    answer: 'int floor_index(int a[], int n, int key) {\n  int lo = 0, hi = n - 1, mid, ans = -1;\n\n  while (lo <= hi) {\n    mid = (lo + hi) / 2;\n    if (a[mid] < key) {\n      ans = mid;\n      lo = mid + 1;\n    } else {\n      hi = mid - 1;\n    }\n  }\n  return ans;\n}',
    note: "「候補を控えながら絞る」のは二分探索の強力な型。これで『key 以下で最大』『key 以上で最小』『条件を満たす最初の位置』などが全部同じ骨格で書ける。第7章の下限探索は、同じことを半開区間で書き直したもの。" }
];

EXERCISES["struct-basic"] = [
  { q: "<span class='kw'>struct point</span> を 2 つ受け取り、<b>中点</b>（x, y それぞれの平均）を struct point として返す関数 <span class='kw'>struct point midpoint(struct point p, struct point q)</span> を書け。",
    hint: "構造体は戻り値にできる。作業用の <span class='kw'>struct point r;</span> を作り、メンバを埋めて return するだけ。整数の割り算になることには触れなくてよい（そのままでよい）。",
    answer: 'struct point midpoint(struct point p, struct point q) {\n  struct point r;\n\n  r.x = (p.x + q.x) / 2;\n  r.y = (p.y + q.y) / 2;\n  return r;\n}',
    note: "配列は値として返せないが、構造体は返せる。「複数の値をまとめて返したい」ときに構造体を作るのは、C では常套手段（商と余り、最小と最大、成功フラグと結果、など）。" },
  { q: "次のプログラムの出力を<b>実行する前に紙に書いてから</b>確かめよ。そのあと、2 行目の出力が (99, 4) になるようにするには関数をどう直せばよいか答えよ。<br><span class='kw'>void shift(struct point p) { p.x = 99; }</span><br><span class='kw'>a = make(3, 4); shift(a); printf(\"(%d, %d)\", a.x, a.y);</span>",
    hint: "引数はコピー。呼び出し元を変えたいなら、渡すものを「値」から「場所」に変える。",
    answer: 'void shift(struct point *p) {\n  p->x = 99;\n}\n\n/* 呼び出し側 */\nshift(&a);',
    note: "出力はそのままなら (3, 4)。ポインタ版に直すと (99, 4) になる。<span class='kw'>&amp;a</span> で場所を渡し、関数の中では <span class='kw'>p-&gt;x</span> で中身に触る。<b>C で「関数から呼び出し元を変えたい」ときの唯一の方法がこれ</b>（scanf に &amp; を付けるのも同じ理由）。" }
];

EXERCISES["struct-array"] = [
  { q: "compare を書き換えて、<b>点数の高い順。同点なら名前の辞書順（a→z）</b>で並ぶようにせよ。文字列の比較には <span class='kw'>strcmp</span>（<span class='kw'>&lt;string.h&gt;</span>）を使ってよい。",
    hint: "比較の規準が複数あるときは<b>優先順位の高いものから順に if で書き、決着がついたら即 return</b>する。決着がつかなければ次の規準へ進む。授業の規準 D（距離→x→y）と同じ形。",
    answer: '#include <string.h>\n\nint compare(struct student s1, struct student s2) {\n  if (s1.score != s2.score) {\n    return (s1.score > s2.score) ? -1 : 1;\n  }\n  return strcmp(s1.name, s2.name);\n}',
    note: "strcmp は辞書順で前なら負、後なら正、等しければ 0 を返す——compare の約束とそのまま一致するので、最後の規準にはそのまま返せばよい。<b>「規準を足す＝if を 1 つ上に積む」</b>という形を覚えると、何段の規準でも怖くない。" },
  { q: "<span class='kw'>struct student</span> の配列から<b>最高点の人の名前</b>を出力せよ。ただし<b>ソートしてはいけない</b>。同点が複数いるときは先に出てきた人を出すこと。",
    hint: "並べ替える必要はない。第1章の「最大値の添字」をそのまま使い、比べる対象を <span class='kw'>a[i].score</span> にするだけ。",
    answer: 'int top(struct student a[], int n) {\n  int i, m = 0;\n\n  for (i = 1; i < n; i++) {\n    if (a[i].score > a[m].score) {\n      m = i;\n    }\n  }\n  return m;\n}\n\n/* 使い方 */\nprintf("%s\\n", a[top(a, n)].name);',
    note: "「上位 1 人が欲しいだけなら O(n) で済む。ソートは O(n log n)」——目的に対して道具が大きすぎないか、を常に考えるとよい。上位 3 人なら部分選択ソートを 3 周、という具合に、必要なぶんだけ働かせる発想が効く。" }
];

EXERCISES["struct-ptr"] = [
  { q: "<span class='kw'>struct node</span> を 3 つ malloc して 10 → 20 → 30 とつなぎ、<b>先頭から辿って全部の element を出力し、最後に全部 free する</b>プログラムを書け。",
    hint: "辿るときは <span class='kw'>for (p = head; p != NULL; p = p-&gt;next)</span>。free するときは<b>先に次の番地を控える</b>こと（free したあとに p->next は読めない）。",
    answer: 'struct node *p, *head;\nstruct node *next;\n\n/* ... 3 つ malloc して head から 10->20->30 とつないだあと ... */\n\nfor (p = head; p != NULL; p = p->next) {\n  printf("%d\\n", p->element);\n}\n\np = head;\nwhile (p != NULL) {\n  next = p->next;\n  free(p);\n  p = next;\n}',
    note: "出力のループと free のループが<b>違う形になる</b>のが要点。<span class='kw'>for (p = head; p; p = p-&gt;next) free(p);</span> と書くと、free 済みの p から p->next を読むことになり未定義動作。これは実際によく出るバグなので、形で覚えておくとよい。" },
  { q: "<span class='kw'>void swap(int *a, int *b)</span> を書き、main から 2 つの int を入れ替えよ。さらに、<b>なぜ <span class='kw'>void swap(int a, int b)</span> では入れ替わらないのか</b>を一文で説明せよ。",
    hint: "中身を入れ替えたいので、<span class='kw'>*a</span> と <span class='kw'>*b</span>（指している先）を操作する。作業用の変数 t が 1 つ要る。",
    answer: 'void swap(int *a, int *b) {\n  int t;\n\n  t = *a;\n  *a = *b;\n  *b = t;\n}\n\n/* 呼び出し */\nswap(&x, &y);',
    note: "答え：引数は値のコピーなので、<span class='kw'>swap(int a, int b)</span> では関数の中のコピー同士が入れ替わるだけで、呼び出し元には何も起きないから。<b>C の関数呼び出しは常に値渡し</b>——ポインタを渡すときも「番地という値」を渡している。この一文が腹に落ちると、ポインタの話は半分終わる。" }
];

EXERCISES["stack-basic"] = [
  { q: "スタックに <span class='kw'>int peek(void)</span>（取り出さずに一番上を見る）を追加せよ。空のときは −1 を返し、<span class='kw'>printf(\"empty\\n\")</span> を出すこと。",
    hint: "pop とほとんど同じだが、<b>top を減らさない</b>のが違い。見るだけの操作。",
    answer: 'int peek(void) {\n  if (top == 0) {\n    printf("empty\\n");\n    return -1;\n  }\n  return stack[top-1];\n}',
    note: "<span class='kw'>stack[top-1]</span> が一番上。top は「次に入れる場所」なので、入っているものの一番上はその 1 つ下になる。この 1 つのずれを間違えないために、図の top の矢印がどこを指しているかを毎回確かめること。" },
  { q: "スタックを使って、入力された整数の列を<b>逆順に出力</b>するプログラムを書け。入力は EOF まで読むこと。",
    hint: "全部 push してから、空になるまで pop するだけ。<span class='kw'>while (scanf(\"%d\", &amp;v) != EOF)</span> で読む。",
    answer: '#include <stdio.h>\n\n#define MAX 100\nint stack[MAX];\nint top = 0;\n\nint main(void) {\n  int v;\n\n  while (scanf("%d", &v) != EOF) {\n    if (top < MAX) {\n      stack[top] = v;\n      top++;\n    }\n  }\n  while (top > 0) {\n    top--;\n    printf("%d\\n", stack[top]);\n  }\n  return 0;\n}',
    note: "「逆順にしたい」と思ったらスタック、は反射で出てきてよい。第5章のリストの逆順も、再帰の巻き戻しも、根っこは同じ「後入れ先出し」。なお再帰呼び出し自体がスタックで実装されているので、再帰で書けるものはスタックでも書ける。" }
];

EXERCISES["stack-paren"] = [
  { q: "括弧チェックを拡張し、<b>対応が合わない位置（何文字目か、1 から数える）</b>を出力せよ。最後まで来て閉じ残りがあるときは、<b>その開き括弧の位置</b>を出すこと。",
    hint: "スタックに文字だけでなく<b>位置も積む</b>。構造体の配列にしてもよいし、文字用と位置用の配列を 2 本持ってもよい。閉じ残りは、ループが終わったときスタックに残っているものの一番下（stack[0]）が最初の犯人。",
    answer: 'char cs[MAX];\nint  ps[MAX];\nint  top = 0;\n\n/* 開き括弧のとき */\ncs[top] = c; ps[top] = i + 1; top++;\n\n/* 閉じ括弧のとき */\nif (top == 0 || !match(cs[top-1], c)) {\n  printf("%d\\n", i + 1);   /* ここで食い違った */\n  return 0;\n}\ntop--;\n\n/* ループを抜けたあと */\nif (top > 0) {\n  printf("%d\\n", ps[0]);   /* 閉じ忘れた最初の開き括弧 */\n}',
    note: "「スタックに積むものを増やす」だけで報告が賢くなるのが面白いところ。実際のコンパイラのエラーメッセージも、だいたいこの仕組みで位置を覚えている。2 本の配列より <span class='kw'>struct { char c; int pos; } st[MAX];</span> のほうが対応がずれにくくて安全（第2章の教訓）。" },
  { q: "HTML のタグのように <span class='kw'>&lt;b&gt;&lt;i&gt;...&lt;/i&gt;&lt;/b&gt;</span> の対応を調べるには、括弧チェックの何をどう変えればよいか。方針を説明し、<span class='kw'>match</span> にあたる部分を書け。",
    hint: "括弧は 1 文字だったが、タグは文字列。積むものが文字から文字列になるだけで、<b>骨格はまったく同じ</b>。比較は strcmp。",
    answer: 'char st[MAX][16];\nint top = 0;\n\n/* 開きタグ <b> を読んだら */\nstrcpy(st[top], "b"); top++;\n\n/* 閉じタグ </b> を読んだら */\nif (top == 0 || strcmp(st[top-1], "b") != 0) {\n  printf("NG\\n");\n  return 0;\n}\ntop--;',
    note: "<b>データ構造が同じなら、中身の型が変わっても解き方は変わらない</b>——これが「応用が利く」ということ。括弧、タグ、プログラムのブロック、括弧つきの数式、どれも「入れ子＝スタック」で片付く。新しい問題に出会ったら、まず知っている形に似ていないかを探すとよい。" }
];

EXERCISES["stack-rpn"] = [
  { q: "逆ポーランド記法の計算に <span class='kw'>%</span>（剰余）と単項マイナス <span class='kw'>~</span>（スタックの一番上の符号を反転）を追加せよ。",
    hint: "二項演算は pop を 2 回、単項演算は pop を 1 回。<b>順序に注意</b>：先に pop したほうが右側の値。",
    answer: 'if (t[0] == \'%\') {\n  b = pop(); a = pop();\n  push(a % b);\n} else if (t[0] == \'~\') {\n  a = pop();\n  push(-a);\n} else { ... }',
    note: "<span class='kw'>a - b</span> や <span class='kw'>a / b</span> で pop の順を逆にすると答えが変わる（引き算と割り算は交換できない）のが定番の落とし穴。足し算と掛け算では気づけないので、<b>テストは必ず引き算で行う</b>こと。" },
  { q: "<b>中置記法</b> <span class='kw'>3 + 4 * 2</span> を逆ポーランド <span class='kw'>3 4 2 * +</span> に変換するには、演算子用のスタックをもう 1 本使う。優先順位の考え方を説明し、<span class='kw'>int prec(char op)</span> を書け。",
    hint: "数はそのまま出力。演算子は、<b>スタックの一番上が自分と同じか強い間 pop して出力</b>してから自分を push。最後に残りを全部 pop。これが操車場アルゴリズム。",
    answer: 'int prec(char op) {\n  if (op == \'*\' || op == \'/\' || op == \'%\') {\n    return 2;\n  }\n  if (op == \'+\' || op == \'-\') {\n    return 1;\n  }\n  return 0;\n}\n\n/* 演算子 c を読んだとき */\nwhile (top > 0 && prec(ops[top-1]) >= prec(c)) {\n  putchar(ops[--top]);\n}\nops[top] = c; top++;',
    note: "括弧 <span class='kw'>(</span> は優先順位 0 として push し、<span class='kw'>)</span> が来たら <span class='kw'>(</span> が出るまで pop すると括弧つきにも対応できる。電卓やコンパイラの式解析はこれが土台。スタック 2 本で言語処理の入口に立てる、というのは知っておくと面白い。" }
];

EXERCISES["queue-basic"] = [
  { q: "リングバッファのキューに <span class='kw'>int size(void)</span> と <span class='kw'>int is_full(void)</span> を追加し、さらに <b>count を使わずに</b>満杯と空を区別する方法を 1 つ答えよ。",
    hint: "count を使わない定番は<b>「1 枠を犠牲にする」</b>。満杯を <span class='kw'>(tail + 1) % MAX == head</span> と定義すれば、空（head == tail）と区別がつく。使える要素は MAX − 1 個になる。",
    answer: 'int size(void) {\n  return (tail - head + MAX) % MAX;\n}\n\nint is_full(void) {\n  return (tail + 1) % MAX == head;\n}\n\nint is_empty(void) {\n  return head == tail;\n}',
    note: "<span class='kw'>(tail - head + MAX) % MAX</span> の <b>+ MAX は負の数対策</b>。C の <span class='kw'>%</span> は被除数が負だと負を返すので、先に MAX を足して必ず正にしてから割る。負の数の剰余は環状の計算での定番の罠なので、この書き方を型として覚えておくとよい。" },
  { q: "<b>両端キュー（deque）</b>にするため、<span class='kw'>push_front(int v)</span>（先頭に入れる）を追加せよ。",
    hint: "head を 1 つ<b>戻して</b>そこに書く。戻すときも環状なので <span class='kw'>head = (head - 1 + MAX) % MAX;</span>。",
    answer: 'void push_front(int v) {\n  if (count == MAX) {\n    printf("full\\n");\n    return;\n  }\n  head = (head - 1 + MAX) % MAX;\n  queue[head] = v;\n  count++;\n}',
    note: "両端キューは「スタックとしてもキューとしても使える」構造。幅優先探索を 0-1 BFS に拡張するときなど、実戦でよく出る。リングバッファの 1 行を足すだけで作れるのが、この構造の筋のよさ。" }
];

EXERCISES["queue-josephus"] = [
  { q: "ヨセフスの問題を<b>配列だけ</b>（キューを使わず）で解け。生存フラグの配列を持ち、輪を回りながら生きている人だけを数える方針で書くこと。",
    hint: "<span class='kw'>alive[i]</span> を 1/0 で持ち、添字を <span class='kw'>i = (i + 1) % n</span> で回す。生きている人を数えて m 人目を 0 にする。残り 1 人になるまで繰り返す。",
    answer: 'int josephus(int n, int m) {\n  int alive[128], i, c, rest = n, cnt = 0;\n\n  for (i = 0; i < n; i++) {\n    alive[i] = 1;\n  }\n  i = -1;\n  while (rest > 1) {\n    c = 0;\n    while (c < m) {\n      i = (i + 1) % n;\n      if (alive[i]) {\n        c++;\n      }\n    }\n    alive[i] = 0;\n    rest--;\n  }\n  for (i = 0; i < n; i++) {\n    if (alive[i]) {\n      return i + 1;\n    }\n  }\n  return -1;\n}',
    note: "答えは同じでも、キュー版が O(nm) なのに対しこちらは<b>死んだ人を読み飛ばすぶん遅くなる</b>ことがある。同じ問題を違う構造で解いて計算量を比べるのは、非常によい練習。ちなみに <span class='kw'>f(1)=0, f(k)=(f(k-1)+m) %% k</span> という漸化式で O(n) で解ける解法もある。" },
  { q: "キュー版のヨセフスを改造し、<b>脱落した順番を全部出力</b>したうえで最後の 1 人を出力せよ。",
    hint: "すでに dequeue したものを出力しているなら、あとは「m 人目だけ出力して捨て、それ以外は enqueue し直す」の形を保てばよい。",
    answer: 'while (count > 1) {\n  int i;\n\n  for (i = 0; i < m - 1; i++) {\n    enqueue(dequeue());\n  }\n  printf("out: %d\\n", dequeue());\n}\nprintf("last: %d\\n", dequeue());',
    note: "<span class='kw'>enqueue(dequeue())</span> の 1 行が「輪を 1 つ回す」になっているのが、キュー版の美しいところ。配列版の二重ループと見比べると、<b>適切なデータ構造を選ぶとコードがどれだけ短くなるか</b>がよく分かる。" }
];

EXERCISES["list-build"] = [
  { q: "リストの長さを数える関数を、<b>ループ版</b> <span class='kw'>int length(list l)</span> と<b>再帰版</b> <span class='kw'>int length_rec(list l)</span> の両方で書け。",
    hint: "ループ版は p を next で進めながら数える。再帰版は「空なら 0、そうでなければ 1 + 残りの長さ」。",
    answer: 'int length(list l) {\n  int n = 0;\n  list p;\n\n  for (p = l; p != NULL; p = p->next) {\n    n++;\n  }\n  return n;\n}\n\nint length_rec(list l) {\n  if (l == NULL) {\n    return 0;\n  }\n  return 1 + length_rec(l->next);\n}',
    note: "再帰版は「空のときの答え」と「1 つ剥がして残りに任せる」の 2 行で書ける。リストは再帰と相性が抜群によく、<b>sum、max、print、逆順印字</b>など何でもこの型で書ける。木（第7章）に進むとき、この感覚がそのまま効いてくる。" },
  { q: "2 つのリストを<b>連結</b>する関数 <span class='kw'>list concat(list l1, list l2)</span> を書け。新しい節点を malloc してはいけない（つなぎ変えだけで行うこと）。l1 が空の場合も正しく動くようにせよ。",
    hint: "l1 の<b>末尾の節点</b>（next が NULL のもの）まで歩き、その next に l2 をつなぐ。l1 が NULL のときは、歩く相手がいないので l2 をそのまま返す。",
    answer: 'list concat(list l1, list l2) {\n  list p;\n\n  if (l1 == NULL) {\n    return l2;\n  }\n  p = l1;\n  while (p->next != NULL) {\n    p = p->next;\n  }\n  p->next = l2;\n  return l1;\n}',
    note: "<span class='kw'>while (p != NULL)</span> ではなく <span class='kw'>while (p-&gt;next != NULL)</span> なのが要点。「最後の節点で止まりたい」のか「NULL まで行きたい」のかを毎回区別すること。なお末尾を指すポインタを別に持っておけば、この O(n) の歩きが O(1) になる（キューをリストで作るときの定石）。" }
];

EXERCISES["list-insert"] = [
  { q: "頭つきリストに、<b>整列を保ったまま</b>値 v を挿入する関数 <span class='kw'>void insert_sorted(list l, int v)</span> を書け（l は頭節点）。",
    hint: "<span class='kw'>p-&gt;next</span> の値が v より大きくなる直前で止まる。<span class='kw'>while (p-&gt;next != NULL &amp;&amp; p-&gt;next-&gt;element &lt; v) p = p-&gt;next;</span>。そのあとは普通の挿入。",
    answer: 'void insert_sorted(list l, int v) {\n  list p, q;\n\n  p = l;\n  while (p->next != NULL && p->next->element < v) {\n    p = p->next;\n  }\n  q = (list)malloc(sizeof(struct node));\n  q->element = v;\n  q->next = p->next;\n  p->next = q;\n}',
    note: "<b>頭節点のありがたみ</b>が最もよく分かる例。頭が無いと「先頭に入る場合」だけ別扱いが必要になり、呼び出し元のポインタも書き換えねばならない。頭があれば先頭も途中も末尾もまったく同じコードで済む。<span class='kw'>q-&gt;next = p-&gt;next;</span> を先に書くのも忘れずに。" },
  { q: "リストの<b>末尾</b>に値を追加する関数を書け。そのうえで、<b>n 個追加すると全体で何回ポインタを辿ることになるか</b>を答え、改善案を 1 つ述べよ。",
    hint: "毎回末尾まで歩くので 1 回目は 0 歩、2 回目は 1 歩……と増えていく。合計は 0+1+2+…+(n−1)。",
    answer: 'void append(list l, int v) {\n  list p, q;\n\n  p = l;\n  while (p->next != NULL) {\n    p = p->next;\n  }\n  q = (list)malloc(sizeof(struct node));\n  q->element = v;\n  q->next = NULL;\n  p->next = q;\n}',
    note: "合計は n(n−1)/2 回、つまり <b>O(n²)</b>。改善案は「末尾を指すポインタ tail を別に持つ」で、各追加が O(1)、全体 O(n) になる。<b>構造をちょっと足すだけで計算量の桁が変わる</b>——キューをリストで作るときも、まさにこれをやる。" }
];

EXERCISES["list-delete"] = [
  { q: "頭つきリストから<b>値 v を持つ節点をすべて削除</b>し、free する関数 <span class='kw'>void remove_all(list l, int v)</span> を書け。",
    hint: "削除したときは <b>p を進めてはいけない</b>（新しく p->next になったものをまだ見ていないため）。削除しなかったときだけ進める。連続して v が並んでいる場合を必ず試すこと。",
    answer: 'void remove_all(list l, int v) {\n  list p, q;\n\n  p = l;\n  while (p->next != NULL) {\n    if (p->next->element == v) {\n      q = p->next;\n      p->next = q->next;\n      free(q);\n    } else {\n      p = p->next;\n    }\n  }\n}',
    note: "<b>「消したら進まない」</b>が合言葉。<span class='kw'>for (p = l; p-&gt;next; p = p-&gt;next)</span> と書くと、連続する v を飛ばしてしまう典型バグになる。配列の 2 ポインタ削除と、同じ罠が形を変えて出てくる。" },
  { q: "リスト全体を解放する関数 <span class='kw'>void free_list(list l)</span> を書け。頭節点も含めて全部 free すること。",
    hint: "<b>free する前に next を控える</b>。これを忘れると、解放済みの領域から next を読むことになる。",
    answer: 'void free_list(list l) {\n  list p, next;\n\n  p = l;\n  while (p != NULL) {\n    next = p->next;\n    free(p);\n    p = next;\n  }\n}',
    note: "再帰で <span class='kw'>free_list(l-&gt;next); free(l);</span> と書くこともできる（こちらは控える必要がない。free より先に再帰が終わるため）。どちらでもよいが、長いリストでは再帰版はスタックを使い切る危険がある。valgrind で <span class='kw'>definitely lost: 0 bytes</span> になることを確かめる習慣をつけるとよい。" }
];

EXERCISES["list-reverse"] = [
  { q: "リストの逆順を<b>再帰</b>で書け。<span class='kw'>list reverse_rec(list l)</span>（頭なし、先頭節点を受け取り新しい先頭を返す）。",
    hint: "「先頭 1 個を外し、残りを逆順にしてから、外した 1 個を末尾につなぐ」。残りを逆順にした結果の<b>末尾は、元の 2 番目の節点</b>＝ <span class='kw'>l-&gt;next</span> であることを使うと、末尾まで歩かずに済む。",
    answer: 'list reverse_rec(list l) {\n  list head;\n\n  if (l == NULL || l->next == NULL) {\n    return l;\n  }\n  head = reverse_rec(l->next);\n  l->next->next = l;\n  l->next = NULL;\n  return head;\n}',
    note: "<span class='kw'>l-&gt;next-&gt;next = l;</span> の 1 行が肝。再帰から戻った時点で l->next は逆順リストの<b>末尾</b>になっているので、その next に自分をつなげばよい。紙に 3 節点（1→2→3）で描いて追うと、必ず腑に落ちる。" },
  { q: "リストが<b>回文</b>（前から読んでも後ろから読んでも同じ）かどうかを判定する方法を 2 通り考え、それぞれの計算量と追加メモリを答えよ。",
    hint: "(1) 全部スタックや配列に積んでから前と後ろを比べる。(2) 速さの違う 2 本のポインタで中点を見つけ、後半だけ逆順にして前半と比べる。",
    answer: '/* 方法1: 配列に写して両端から比べる  O(n) 時間 / O(n) メモリ */\nint n = 0, i;\nint buf[1024];\nlist p;\n\nfor (p = l; p != NULL; p = p->next) {\n  buf[n++] = p->element;\n}\nfor (i = 0; i < n / 2; i++) {\n  if (buf[i] != buf[n-1-i]) {\n    return 0;\n  }\n}\nreturn 1;\n\n/* 方法2: 中点を slow/fast で見つけ、後半を reverse して比べる\n   O(n) 時間 / O(1) メモリ（ただし元のリストを壊す） */',
    note: "方法2 の「1 つ飛ばしと 2 つ飛ばしのポインタで中点を見つける」技は、授業の第8回・連結リストのマージソートの split とまったく同じ。<b>一度覚えた部品は、別の問題でそのまま使える</b>——これが応用力の正体。" }
];

EXERCISES["sort-selection"] = [
  { q: "選択ソートを<b>降順</b>に並べ替えるよう書き換えよ。ただし <span class='kw'>min_index</span> の名前と呼び出し方は変えず、<b>1 文字だけ</b>直して実現せよ。",
    hint: "min_index の中の比較の向きを変えれば「最大値の添字」になる。関数名は実態に合わなくなるので、本当は max_index に直すべき——という点も考えてみること。",
    answer: 'int min_index(int a[], int n) {\n  int i, m = 0;\n\n  for (i = 1; i < n; i++) {\n    if (a[i] > a[m]) {   /* < を > に変えただけ */\n      m = i;\n    }\n  }\n  return m;\n}',
    note: "<b>名前と中身が食い違うコードは、将来の自分を必ず裏切る。</b>実務なら比較を関数ポインタや規準フラグで外から渡し、<span class='kw'>select_index(a, n, rule)</span> のようにする。授業の「規準 X / Y / D をグローバル変数で切り替える」設計は、まさにこの問題への回答になっている。" },
  { q: "選択ソートの<b>交換回数</b>を数えて出力せよ。そのうえで、同じ配列をバブルソートにかけたときの交換回数と比べ、どちらが少ないか理由とともに述べよ。",
    hint: "交換は外側ループの中で 1 回だけ起きる（最大 n−1 回）。ただし「すでに正しい位置にあるときは交換しない」ようにすると、もっと減る。",
    answer: 'void selection_sort(int a[], int n) {\n  int k, i, t, swaps = 0;\n\n  for (k = 0; k < n - 1; k++) {\n    i = k + min_index(a + k, n - k);\n    if (i != k) {\n      t = a[i]; a[i] = a[k]; a[k] = t;\n      swaps++;\n    }\n  }\n  printf("swaps = %d\\n", swaps);\n}',
    note: "選択ソートの交換は高々 n−1 回、バブルソートは最悪 n(n−1)/2 回。<b>比較回数は同じなのに、交換回数は桁が違う</b>。1 要素が巨大な構造体で、代入の費用が高いときは選択ソートが有利になる——という判断ができると「使い分け」ができていることになる。" }
];

EXERCISES["sort-insertion"] = [
  { q: "挿入ソートの内側ループを<b>二分探索</b>に置き換えた「二分挿入ソート」を書け。比較回数はどう変わり、<b>全体の計算量はなぜ O(n²) のままなのか</b>を説明せよ。",
    hint: "挿入位置は第7章の下限探索で求まる。ただし位置が分かっても、<b>ずらす作業は依然として 1 つずつ</b>必要。",
    answer: 'void binary_insertion_sort(int a[], int n) {\n  int k, j, t, lo, hi, mid;\n\n  for (k = 1; k < n; k++) {\n    t = a[k];\n    lo = 0; hi = k;\n    while (lo < hi) {\n      mid = (lo + hi) / 2;\n      if (a[mid] <= t) {\n        lo = mid + 1;\n      } else {\n        hi = mid;\n      }\n    }\n    for (j = k - 1; j >= lo; j--) {\n      a[j+1] = a[j];\n    }\n    a[lo] = t;\n  }\n}',
    note: "比較は O(n log n) に減るが、<b>移動（代入）は O(n²) のまま</b>なので全体は O(n²)。「ボトルネックはどちらか」を見極めずに片方だけ速くしても意味がない、という教訓そのもの。なお <span class='kw'>a[mid] &lt;= t</span> と等号を入れることで、同じ値の後ろに入る＝安定が保たれる。" },
  { q: "挿入ソートを使って、<b>連結リスト</b>を昇順に整列せよ（頭つきリスト、配列に写してはいけない）。",
    hint: "元のリストから 1 個ずつ外し、新しいリストへ insert_sorted で入れていく。配列と違い<b>ずらす作業が要らない</b>のがリストの利点。",
    answer: 'void insertion_sort_list(list l) {\n  list rest, q, p;\n\n  rest = l->next;\n  l->next = NULL;\n  while (rest != NULL) {\n    q = rest;\n    rest = rest->next;\n    p = l;\n    while (p->next != NULL && p->next->element < q->element) {\n      p = p->next;\n    }\n    q->next = p->next;\n    p->next = q;\n  }\n}',
    note: "<b>malloc も free も一度も呼ばない</b>のがポイント。既にある節点をつなぎ変えるだけで整列できる。「元のリストを切り離してから 1 個ずつ移す」という型は、マージソートの split とも通じる。比較回数は配列版と同じ O(n²) だが、移動の費用がポインタ 1 本ぶんで済む。" }
];

EXERCISES["sort-bubble"] = [
  { q: "バブルソートに<b>打ち切り判定</b>を入れ、1 周して 1 回も交換しなければ終了するようにせよ。そのうえで、すでに昇順の配列での比較回数が何回になるか答えよ。",
    hint: "周の最初にフラグを 0 にし、交換したら 1 にする。周の終わりでフラグが 0 なら break。",
    answer: 'void bubble_sort(int a[], int n) {\n  int k, j, t, moved;\n\n  for (k = 0; k < n - 1; k++) {\n    moved = 0;\n    for (j = 0; j < n - 1 - k; j++) {\n      if (a[j] > a[j+1]) {\n        t = a[j]; a[j] = a[j+1]; a[j+1] = t;\n        moved = 1;\n      }\n    }\n    if (moved == 0) {\n      break;\n    }\n  }\n}',
    note: "答えは n−1 回。これで挿入ソートと同じ「ほぼ整列済みに強い」性質が手に入る。<b>たった 3 行で最良計算量が O(n²) から O(n) に変わる</b>のは、知っていると得をする改良の代表例。" },
  { q: "<b>シェーカーソート</b>（1 周ごとに左→右、右→左と向きを変えるバブルソート）を書け。ふつうのバブルソートより速くなるのはどんな入力か。",
    hint: "右向きの周で最大が右端へ、左向きの周で最小が左端へ確定する。範囲を両側から狭めていく。",
    answer: 'void shaker_sort(int a[], int n) {\n  int lo = 0, hi = n - 1, j, t;\n\n  while (lo < hi) {\n    for (j = lo; j < hi; j++) {\n      if (a[j] > a[j+1]) {\n        t = a[j]; a[j] = a[j+1]; a[j+1] = t;\n      }\n    }\n    hi--;\n    for (j = hi; j > lo; j--) {\n      if (a[j-1] > a[j]) {\n        t = a[j]; a[j] = a[j-1]; a[j-1] = t;\n      }\n    }\n    lo++;\n  }\n}',
    note: "<b>小さい値が右端にいる場合</b>に効く。ふつうのバブルソートでは、小さい値は 1 周に 1 歩しか左へ進めない（「亀」と呼ばれる）が、左向きの周なら一気に左端まで移動できる。最悪計算量は O(n²) のままだが、実際の入力では目に見えて速くなることが多い。" }
];

EXERCISES["sort-quick"] = [
  { q: "<b>乱択クイックソート</b>にせよ。partition の先頭でピボットをランダムに選び、右端と交換してから従来どおり進めること。",
    hint: "<span class='kw'>&lt;stdlib.h&gt;</span> の <span class='kw'>rand()</span> を使う。lo 以上 hi 以下の乱数は <span class='kw'>lo + rand() %% (hi - lo + 1)</span>。",
    answer: '#include <stdlib.h>\n\nint partition(int a[], int lo, int hi) {\n  int pivot, i = lo - 1, j, t, k;\n\n  k = lo + rand() % (hi - lo + 1);\n  t = a[k]; a[k] = a[hi]; a[hi] = t;\n\n  pivot = a[hi];\n  for (j = lo; j < hi; j++) {\n    if (a[j] <= pivot) {\n      i++;\n      t = a[i]; a[i] = a[j]; a[j] = t;\n    }\n  }\n  t = a[i+1]; a[i+1] = a[hi]; a[hi] = t;\n  return i + 1;\n}',
    note: "整列済み・逆順といった「意地悪な入力」を、入力の側からは狙えなくなる。授業の第8回でも同じ改良が出てくるが、そこでは <span class='kw'>a[m]</span> と交換してホーア法のピボットにする形だった。<b>どちらも「ピボットの選び方だけを変える」最小の変更</b>なのが美しい。" },
  { q: "クイックソートの<b>再帰の深さ</b>を最悪でも O(log n) に抑える方法を述べ、書き換えよ。",
    hint: "<b>短いほうの側を再帰で、長いほうをループで</b>処理する（末尾再帰の除去）。これで再帰の深さは必ず log₂n 以下になる。",
    answer: 'void quick_sort(int a[], int lo, int hi) {\n  int p;\n\n  while (lo < hi) {\n    p = partition(a, lo, hi);\n    if (p - lo < hi - p) {\n      quick_sort(a, lo, p - 1);\n      lo = p + 1;\n    } else {\n      quick_sort(a, p + 1, hi);\n      hi = p - 1;\n    }\n  }\n}',
    note: "最悪でも深さ log₂n なので、スタックあふれで落ちる心配が消える。<b>再帰 1 本をループに畳む</b>この書き換えは、二分探索木の探索をループで書いたのと同じ発想。計算量は変わらないが、現実の安全性は大きく上がる。" }
];

EXERCISES["sort-merge"] = [
  { q: "merge の中で確保している作業配列 <span class='kw'>int b[MAX];</span> を、<b>関数の外で 1 回だけ確保する</b>ように直せ。なぜそのほうがよいのか説明せよ。",
    hint: "グローバルに置くか、<span class='kw'>merge_sort</span> の呼び出し元で malloc して引数で渡す。merge は再帰のたびに呼ばれることを思い出すこと。",
    answer: 'int buf[MAX];   /* 外で 1 回だけ */\n\nvoid merge(int a[], int lo, int mid, int hi) {\n  int i = lo, j = mid + 1, k = lo, t;\n\n  while (i <= mid && j <= hi) {\n    if (a[i] <= a[j]) {\n      buf[k++] = a[i++];\n    } else {\n      buf[k++] = a[j++];\n    }\n  }\n  while (i <= mid) buf[k++] = a[i++];\n  while (j <= hi)  buf[k++] = a[j++];\n  for (t = lo; t <= hi; t++) {\n    a[t] = buf[t];\n  }\n}',
    note: "関数の中の大きな配列は呼び出しのたびにスタックを食い、深い再帰で落ちる原因になる。外で 1 本持てば使い回せる。<b>添字を lo 起点ではなく元の配列と同じにそろえた</b>ので、書き戻しも素直になった点にも注目。" },
  { q: "マージソートを<b>再帰なし</b>（ボトムアップ）で書け。幅 1 の組を併合し、次に幅 2、幅 4……と倍にしていく方針で。",
    hint: "外側のループで幅 w を 1, 2, 4, 8… と倍にする。内側で lo を 0 から 2w ずつ進め、<span class='kw'>mid = lo + w - 1</span>、<span class='kw'>hi = min(lo + 2w - 1, n - 1)</span> として merge する。<b>mid が範囲外なら何もしない</b>。",
    answer: 'void merge_sort_bu(int a[], int n) {\n  int w, lo, mid, hi;\n\n  for (w = 1; w < n; w = w * 2) {\n    for (lo = 0; lo < n - w; lo = lo + 2 * w) {\n      mid = lo + w - 1;\n      hi = lo + 2 * w - 1;\n      if (hi > n - 1) {\n        hi = n - 1;\n      }\n      merge(a, lo, mid, hi);\n    }\n  }\n}',
    note: "<span class='kw'>lo &lt; n - w</span> という条件が「後半が存在する組だけ併合する」を表している。再帰が無いのでスタックを使わず、n が巨大でも安全。<b>分割統治は必ずしも再帰で書かなくてよい</b>——これが分かると、再帰は手段であって目的ではないと納得できる。" }
];

EXERCISES["search-lower"] = [
  { q: "<span class='kw'>upper_bound</span>（key より大きい最初の位置）を書け。lower_bound との違いは<b>1 文字だけ</b>である。",
    hint: "lower_bound は「a[mid] &lt; key なら右へ」。upper_bound は「a[mid] ≤ key なら右へ」。",
    answer: 'int upper_bound(int a[], int n, int key) {\n  int lo = 0, hi = n, mid;\n\n  while (lo < hi) {\n    mid = (lo + hi) / 2;\n    if (a[mid] <= key) {   /* < ではなく <= */\n      lo = mid + 1;\n    } else {\n      hi = mid;\n    }\n  }\n  return lo;\n}',
    note: "この 2 つが揃うと、<b>key の個数 = upper_bound − lower_bound</b>、<b>key が存在する ⇔ lower_bound の位置が範囲内で a[i] == key</b>、<b>挿入位置 = lower_bound</b>、と何でも求まる。等号 1 つの差で意味が変わるので、どちらがどちらか必ず手元で確かめること。" },
  { q: "二分探索の考え方を使い、<b>整数の平方根の整数部分</b>（x 以下で x² ≤ n を満たす最大の x）を求める関数を書け。配列は使わない。",
    hint: "探す対象は配列でなくてよい。<b>答えの候補の範囲 [0, n] を二分していく</b>。判定は <span class='kw'>mid * mid &lt;= n</span>。オーバーフローを避けるため long long を使うか <span class='kw'>mid &lt;= n / mid</span> と書く。",
    answer: 'int isqrt(int n) {\n  int lo = 0, hi = n, mid, ans = 0;\n\n  while (lo <= hi) {\n    mid = lo + (hi - lo) / 2;\n    if (mid != 0 && mid > n / mid) {\n      hi = mid - 1;\n    } else {\n      ans = mid;\n      lo = mid + 1;\n    }\n  }\n  return ans;\n}',
    note: "<b>二分探索は「配列を探す技」ではなく「単調な条件の境目を見つける技」</b>——これに気づくと応用範囲が一気に広がる（答えで二分探索、と呼ばれる）。<span class='kw'>lo + (hi - lo) / 2</span> は <span class='kw'>(lo + hi) / 2</span> の桁あふれ対策。大きな値を扱うときの定石。" }
];

EXERCISES["tree-bst"] = [
  { q: "二分探索木を<b>中間順</b>（左 → 自分 → 右）に辿って出力する関数 <span class='kw'>void inorder(struct tnode *t)</span> を書け。出力が昇順になることを確かめよ。",
    hint: "3 行で書ける。空なら何もせず戻る、が止まる条件。",
    answer: 'void inorder(struct tnode *t) {\n  if (t == NULL) {\n    return;\n  }\n  inorder(t->left);\n  printf("%d ", t->element);\n  inorder(t->right);\n}',
    note: "「左の全部 &lt; 自分 &lt; 右の全部」という不変条件から、中間順が昇順になるのは必然。つまり<b>二分探索木に入れて中間順に出すだけでソートになる</b>（木ソート）。ただし偏れば O(n²) なので、平衡木と組み合わせて初めて O(n log n) になる。" },
  { q: "二分探索木の<b>高さ</b>を返す関数と、<b>最小値を持つ節点</b>を返す関数を書け。",
    hint: "高さは「左右の高いほう + 1」、空なら 0。最小値は<b>左へ行けるだけ行った先</b>（不変条件からそうなる）。",
    answer: 'int height(struct tnode *t) {\n  int hl, hr;\n\n  if (t == NULL) {\n    return 0;\n  }\n  hl = height(t->left);\n  hr = height(t->right);\n  return ((hl > hr) ? hl : hr) + 1;\n}\n\nstruct tnode *min_node(struct tnode *t) {\n  if (t == NULL) {\n    return NULL;\n  }\n  while (t->left != NULL) {\n    t = t->left;\n  }\n  return t;\n}',
    note: "最小値を O(高さ) で取れるのが木の強み（配列なら整列してあれば O(1)、していなければ O(n)）。min_node は<b>削除の実装に必須</b>：子が 2 つある節点を消すときは、右部分木の最小値を持ってきて自分と置き換える。余力があれば削除も書いてみること。" }
];

EXERCISES["tree-avl"] = [
  { q: "<span class='kw'>rotate_left</span> を自分で書け（rotate_right を見ずに）。そして回転の<b>前と後で、中間順に辿った結果が変わらない</b>ことを 3 節点の例で確かめよ。",
    hint: "右回転と完全に左右対称。<span class='kw'>s = t-&gt;right;</span> <span class='kw'>t-&gt;right = s-&gt;left;</span> <span class='kw'>s-&gt;left = t;</span>。高さの更新は<b>下の節点（t）から先に</b>行う。",
    answer: 'struct tnode *rotate_left(struct tnode *t) {\n  struct tnode *s = t->right;\n\n  t->right = s->left;\n  s->left = t;\n  update(t);\n  update(s);\n  return s;\n}',
    note: "<span class='kw'>update(t)</span> を <span class='kw'>update(s)</span> より先に呼ぶこと。s の高さは t の高さに依存するので、順序を逆にすると古い値で計算してしまう。中間順が変わらないのは、回転が<b>大小関係を保つ変形</b>だから——これが回転が許される理由そのもの。" },
  { q: "1 から 15 までを<b>昇順に</b>挿入したとき、(1) ふつうの二分探索木 (2) AVL 木 のそれぞれで木の高さはいくつになるか。実際に <span class='kw'>height()</span> を出力して確かめ、回転が何回起きたかも数えよ。",
    hint: "balance の中で回転したときにカウンタを増やす。予想を立ててから実行すること（予想と違ったら、そこに学びがある）。",
    answer: 'int rotations = 0;\n\nstruct tnode *balance(struct tnode *t) {\n  int d = height(t->left) - height(t->right);\n\n  if (d > 1) {\n    if (height(t->left->left) < height(t->left->right)) {\n      t->left = rotate_left(t->left);\n      rotations++;\n    }\n    rotations++;\n    return rotate_right(t);\n  }\n  if (d < -1) {\n    if (height(t->right->right) < height(t->right->left)) {\n      t->right = rotate_right(t->right);\n      rotations++;\n    }\n    rotations++;\n    return rotate_left(t);\n  }\n  return t;\n}',
    note: "答えは (1) 高さ 15（一直線）、(2) 高さ 4（15 個の完全な木）。回転は 11 回。<b>挿入 1 回あたりの回転は高々 2 回</b>（AVL の重要な性質）なので、釣り合いを保つ費用は定数。「高さを保つのに、ならして見ればほとんど費用がかからない」——これが平衡木が実用される理由。" }
];

/* 各レッスンに演習を取り付ける */
const LESSONS = [L1_SCAN, L1_INS, L1_DEL, L1_SEARCH,
  S2_BASIC, S2_ARRAY, S2_PTR,
  L2_STACK, L2_PAREN, L2_RPN,
  L3_QUEUE, L3_JOSE,
  L4_BUILD, L4_INS, L4_DEL, L4_REV,
  L5_SEL, L5_INS, L5_BUB, L5_QUICK, L5_MERGE,
  S7_LOWER, S7_BST, S7_AVL,
  L6_REF];

LESSONS.forEach(function (l) { if (EXERCISES[l.id]) l.exercises = EXERCISES[l.id]; });
