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

/* =========================== 第2章 スタック =========================== */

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
  id: "stack-basic", chapter: "第2章 スタック", title: "配列でスタックを作る",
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
  id: "stack-paren", chapter: "第2章 スタック", title: "応用: 括弧の対応を調べる",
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
  id: "stack-rpn", chapter: "第2章 スタック", title: "応用: 逆ポーランド記法を計算する",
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

/* =========================== 第3章 キュー =========================== */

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
  id: "queue-basic", chapter: "第3章 キュー", title: "配列でキューを作る（リングバッファ）",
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
  id: "queue-josephus", chapter: "第3章 キュー", title: "応用: 輪になって数える（ヨセフスの問題）",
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

/* =========================== 第4章 連結リスト =========================== */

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
  id: "list-build", chapter: "第4章 連結リスト", title: "節点をつないでリストを作る",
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
  id: "list-insert", chapter: "第4章 連結リスト", title: "頭（ダミー節点）と途中への挿入",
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
  id: "list-delete", chapter: "第4章 連結リスト", title: "削除と free",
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
  id: "list-reverse", chapter: "第4章 連結リスト", title: "リストを逆順にする",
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

/* =========================== 第5章 ソート =========================== */

function sortPanel(a, marks, ptrs, title) {
  return { t: "array", title: title || "配列 a", cells: a.slice(), marks: marks || {}, ptrs: ptrs || {}, bars: true };
}

const L5_SEL = {
  id: "sort-selection", chapter: "第5章 ソート", title: "選択ソート",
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
  id: "sort-insertion", chapter: "第5章 ソート", title: "挿入ソート",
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
  id: "sort-bubble", chapter: "第5章 ソート", title: "バブルソート",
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
  id: "sort-quick", chapter: "第5章 ソート", title: "クイックソート（分割統治）",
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
  id: "sort-merge", chapter: "第5章 ソート", title: "マージソート（分割統治）",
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

/* =========================== 第6章 まとめ =========================== */

const L6_REF = {
  id: "recap", chapter: "第6章 まとめ", title: "使い分けと、次にやること", type: "reference",
  goal: "ここまでの道具を一枚にまとめる。応用力とは「どれを使うか選べること」なので、特徴を比べて覚える。",
  points: [
    "<b>データ構造は「どの操作を速くしたいか」で選ぶ</b>。万能なものは無い。",
    "<b>アルゴリズムは「入力の前提」で選ぶ</b>。並んでいるか、ほぼ並んでいるか、何も分からないか。",
    "<b>詰まったら手で small case を書く</b>。要素 3 個の図を紙に描けば、たいていのバグは見える。"
  ]
};

const LESSONS = [L1_SCAN, L1_INS, L1_DEL, L1_SEARCH, L2_STACK, L2_PAREN, L2_RPN,
  L3_QUEUE, L3_JOSE, L4_BUILD, L4_INS, L4_DEL, L4_REV,
  L5_SEL, L5_INS, L5_BUB, L5_QUICK, L5_MERGE, L6_REF];
