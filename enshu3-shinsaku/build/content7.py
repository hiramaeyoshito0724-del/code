# -*- coding: utf-8 -*-
from render import code_block

INTRO = """
<h2 class="kai">第7回　整列アルゴリズム<span class="sub">— 単純な 3 つのソートと安定性 —</span></h2>

<h3 class="sec">この回のねらい</h3>
<p>問題を解くための形式的な手順のことを<strong>アルゴリズム</strong>という。同じ問題であってもアルゴリズムは 1 つとは限らず、
実行時間・使用するメモリ・プログラムの簡潔さなど様々な規準によって適切に選択する必要がある。
この回では、配列を特定の順序でならべかえる<strong>整列</strong> (ソート) 問題に対して、
<strong>選択ソート</strong>・<strong>挿入ソート</strong>・<strong>バブルソート</strong>という 3 つの単純なアルゴリズムを実装する。
いずれも計算量は O(n<sup>2</sup>) である。このことを実感するために、作成するプログラムでは<strong>比較回数</strong>も数える。</p>
<p>なお、元の課題では「最大値を末尾から詰めていく」方式の選択ソートなどを扱ったが、
<span class="u">本書では向きを逆にした方式 (最小値を先頭から詰める、先頭の要素を後ろへ送る、後ろから前へ走査する)</span> を扱う。
同じアルゴリズムでも書き方が変わると添字の扱いがどう変わるかを意識してほしい。</p>

<h3 class="sec">注意事項</h3>
<ul>
<li>この回の問題でも、各プログラムの先頭で
<span class="kw">#include "/ced-home/staff/26jr3/include/jr3.h"</span> をインクルードすること。</li>
<li><span class="u">プログラムの形式が指定されている場合には、※印を含むコメント以外は書き換えてはならない。</span></li>
<li>「比較回数」とは要素同士の比較を行った回数のことで、関数 <span class="kw">compare_by</span> を呼び出した回数である。</li>
<li>実行時間には上限が設けられている。</li>
</ul>
"""

MAIN_PT = """int main(void) {
  char c, buf[128];
  struct point p, arr[128];
  int i = 0%s;
  scanf("%%c ", &c);
  while (fgets(buf, sizeof(buf), stdin) != NULL && i < 128) {
    sscanf(buf, "%%d %%d", &p.x, &p.y);
    arr[i] = p;
    i++;
  }
%s  return 0;
}"""

CRITERIA = """
<p><strong>規準 S</strong>　x 座標と y 座標の<strong>和</strong> x+y が大きい方を「大きい座標」とする。
x+y が等しい場合には、x 座標が大きい方を「大きい座標」とする。</p>
<p><strong>規準 T</strong>　x 座標と y 座標の<strong>差</strong> x−y が大きい方を「大きい座標」とする。
x−y が等しい場合には、y 座標が大きい方を「大きい座標」とする。</p>
<p><strong>規準 M</strong>　原点からの<strong>マンハッタン距離</strong> |x|+|y| が大きい方を「大きい座標」とする。
|x|+|y| が等しい場合には、x 座標が大きい方を「大きい座標」とする。x 座標も等しい場合には、y 座標が大きい方を「大きい座標」とする。</p>
"""

PTS = "0 -5\n-3 2\n3 1\n-4 2\n3 -4\n"

CMP_STEP = ("3 つの規準はいずれも「まず主の値で比べ、等しければ次の値で比べる」という形をしている。"
  "<span class=\"u\">x+y や x−y、|x|+|y| は <span class=\"kw\">int</span> どうしの計算で溢れる可能性がある</span>ので、"
  "<span class=\"kw\">long long</span> で計算しておくと安全である。"
  "返り値は p1 が大きければ 1、等しければ 0、p2 が大きければ −1 である。",
  """int compare_by(struct point p1, struct point p2, char c) {
  long long k1, k2;

  if (c == 'M') {
    k1 = (long long)(p1.x < 0 ? -p1.x : p1.x) + (p1.y < 0 ? -p1.y : p1.y);
    k2 = (long long)(p2.x < 0 ? -p2.x : p2.x) + (p2.y < 0 ? -p2.y : p2.y);
    if (k1 != k2) return (k1 > k2) ? 1 : -1;
    if (p1.x != p2.x) return (p1.x > p2.x) ? 1 : -1;
    if (p1.y != p2.y) return (p1.y > p2.y) ? 1 : -1;
    return 0;
  }
  if (c == 'T') {
    k1 = (long long)p1.x - p1.y;
    k2 = (long long)p2.x - p2.y;
    if (k1 != k2) return (k1 > k2) ? 1 : -1;
    if (p1.y != p2.y) return (p1.y > p2.y) ? 1 : -1;
    return 0;
  }
  /* 規準 S */
  k1 = (long long)p1.x + p1.y;
  k2 = (long long)p2.x + p2.y;
  if (k1 != k2) return (k1 > k2) ? 1 : -1;
  if (p1.x != p2.x) return (p1.x > p2.x) ? 1 : -1;
  return 0;
}""")

# -------------------------------------------------------------- 問題1
Q1 = {
 "head": '<h3 class="q">問題 1　最小値の添字を求める min_index</h3>',
 "body": """
<p>配列で与えられた複数の数値のうち最小となるものの添字を求める関数 <span class="kw">min_index</span> を定義せよ。
引数と返り値の型は以下の通りである:</p>
""" + code_block("int min_index(int a[], int n);") + """
<p>この関数は、「<span class="kw">int</span> 型の値を要素にもつ配列 <span class="kw">a</span> に対し、
先頭から n 個 (つまり 0 番目から n-1 番目まで) のうちの最小値の<strong>添字</strong>を返す関数」である。
<span class="u">最小値ではなく最小値の添字を返すということに注意せよ。</span>たとえば、
{4, 6, 2, 8, 7} という配列であれば、最小値は 2 なのでその添字である 2 を返す (先頭が 0 番目であることに注意)。
<span class="u">最小値となる要素が複数あった場合には、そのうちで最も先頭に近いものの添字を返すものとする</span>
(元の課題の <span class="kw">max_index</span> とは向きが逆である点に注意)。
作成すべきプログラムの形式は以下に示す main 関数を含むものとし、関数 <span class="kw">min_index</span> の定義を
追加することでプログラムを完成させよ。標準入力は 1 行以上 128 行以下でどの行にも 1 つの <span class="kw">int</span> 型の
数値を表す文字列だけが含まれているものとする。</p>
""",
 "skeleton": """#include <stdio.h>
#include "/ced-home/staff/26jr3/include/jr3.h"

int min_index(int a[], int n) {
  /* ※ここを適切なプログラムで埋める */
}

int main(void) {
  char buf[128];
  int arr[128], i = 0;
  while (fgets(buf, sizeof(buf), stdin) != NULL && i < 128)
    sscanf(buf, "%d", &arr[i++]);
  printf("%d\\n", min_index(arr, i));
  return 0;
}""",
 "examples": [("4\n6\n2\n8\n7\n", None), ("-182\n123\n456\n-7890\n", None),
              ("2\n7\n0\n2\n0\n1\n7\n", "最小値 0 は 2 番目と 4 番目にあるが、先頭に近い 2 を返す。")],
 "prog": "kai7/p1",
 "steps": [
  ("「最小値そのもの」ではなく「最小値の<strong>添字</strong>」を覚えるのがこの関数の要点である。"
   "候補の添字を <span class=\"kw\">m</span> として、0 番目を初期値にする。比較するときは "
   "<span class=\"kw\">a[i]</span> と <span class=\"kw\">a[m]</span> を比べる。", None),
  ("<span class=\"u\">「最も先頭に近いもの」が欲しいので、等しいときは更新しない。</span>"
   "つまり <span class=\"kw\">&lt;=</span> ではなく <span class=\"kw\">&lt;</span> で比較する。"
   "逆に「最も末尾に近いもの」が欲しければ <span class=\"kw\">&lt;=</span> にすればよい。この 1 文字の違いが結果を変える。",
   """  int i, m = 0;

  for (i = 1; i < n; i++)
    if (a[i] < a[m])      /* <= ではなく < にすることで先頭側が残る */
      m = i;
  return m;"""),
  ("<span class=\"kw\">main</span> では入力行数が <span class=\"kw\">i</span> に入り、"
   "それが <span class=\"kw\">n</span> として渡される。n = 1 のときはループが回らず 0 が返る。正しい動作である。", None),
 ],
 "src": "kai7/prog1.c",
}

# -------------------------------------------------------------- 問題2
Q2 = {
 "head": '<h3 class="q">問題 2　規準つきの比較 compare_by と min_index_by</h3>',
 "body": """
<p>次のような xy 平面上の格子点の座標を表す構造体 <span class="kw">point</span> を考えよう。</p>
""" + code_block("struct point { int x, y; };") + """
<p>メンバ <span class="kw">x</span> が x 座標を表し、メンバ <span class="kw">y</span> が y 座標を表す。
問題1 と同様に、配列で与えられた複数の格子点の座標のうち最小となるものを見つける関数を定義したいが、
「座標が最小」というのはどう判断したらいいだろうか。そこで、座標を比較するための規準として次の 3 つの規準を考える:</p>
""" + CRITERIA + """
<p>この問題では、まず、それぞれの規準で座標を比較するための関数 <span class="kw">compare_by</span> を定義しよう。
関数 <span class="kw">compare_by</span> の引数と返り値の型は以下の通りである:</p>
""" + code_block("int compare_by(struct point p1, struct point p2, char c);") + """
<p>この関数は、「<span class="kw">struct point</span> 型で与えられる 2 つの座標 p1 と p2 に対し、
文字 c で指定された規準で比較した結果を 1, 0, -1 として返す関数」である。文字 c は
<span class="kw">'S'</span>, <span class="kw">'T'</span>, <span class="kw">'M'</span> のいずれかであり、
それぞれ規準 S、規準 T、規準 M に対応する。また、返り値は、1 であれば p1 が p2 より大きい、0 であれば p1 と p2 が等しい、
-1 であれば p2 が p1 より大きい、と解釈する。</p>
<p>この問題では、まず関数 <span class="kw">compare_by</span> を定義し、それを利用して、配列で与えられた複数の格子点の座標のうち、
指定された規準で<strong>最小</strong>となるものの添字を求める関数 <span class="kw">min_index_by</span> を定義することが目標である。</p>
""" + code_block("int min_index_by(struct point a[], int n, char c);") + """
<p>問題1 と同じく、<span class="u">最小となる座標が複数あった場合には、そのうちで最も先頭に近いものの添字を返すものとする</span>。
作成すべきプログラムの形式は後に示す main 関数を含むものとし、関数 <span class="kw">compare_by</span> と関数
<span class="kw">min_index_by</span> の定義を追加することでプログラムを完成させよ。標準入力は 2 行以上 129 行以下で、
最初の行は規準を表す <span class="kw">'S'</span>, <span class="kw">'T'</span>, <span class="kw">'M'</span> のいずれか 1 文字、
2 行目以降の各行には 2 つの <span class="kw">int</span> 型の整数値を空白で挟んだ文字列が含まれているものとする。</p>
""",
 "skeleton": """#include <stdio.h>
#include "/ced-home/staff/26jr3/include/jr3.h"

struct point { int x, y; };

int compare_by(struct point p1, struct point p2, char c) {
  /* ※ここを適切なプログラムで埋める */
}

int min_index_by(struct point a[], int n, char c) {
  /* ※compare_by を利用して適切に埋める */
}
""" + MAIN_PT % ("", '  printf("%d\\n", min_index_by(arr, i, c));\n'),
 "examples": [("S\n" + PTS, "x+y は順に -5, -1, 4, -2, -1 なので最小は 0 番目。"),
              ("T\n" + PTS, "x-y は順に 5, -5, 2, -6, 7 なので最小は 3 番目。"),
              ("M\n" + PTS, "|x|+|y| は順に 5, 5, 4, 6, 7 なので最小は 2 番目。")],
 "prog": "kai7/p2",
 "steps": [
  ("<span class=\"kw\">main</span> の <span class=\"kw\">scanf(\"%c \", &amp;c);</span> に注目しよう。"
   "<span class=\"u\"><span class=\"kw\">\"%c \"</span> と末尾に空白を置くことで、"
   "<span class=\"kw\">char</span> 型の値を 1 つ読み込んだうえ、改行まで読み飛ばす</span>。"
   "この空白がないと、先頭の 1 文字を読むだけで行末までの入力が残るため、"
   "この後で <span class=\"kw\">fgets()</span> を呼び出すと、次の行ではなく現在の行の残りが読み込まれてしまう。", None),
  CMP_STEP,
  ("<span class=\"kw\">min_index_by</span> は問題1 の <span class=\"kw\">min_index</span> の比較部分を "
   "<span class=\"kw\">compare_by</span> に置き換えるだけでよい。"
   "<span class=\"kw\">a[i] &lt; a[m]</span> が <span class=\"kw\">compare_by(a[i], a[m], c) &lt; 0</span> になる。"
   "<span class=\"u\">ここでも等号を含めない (&lt;= にしない) ことで、先頭に近い添字が残る。</span>",
   """int min_index_by(struct point a[], int n, char c) {
  int i, m = 0;

  for (i = 1; i < n; i++)
    if (compare_by(a[i], a[m], c) < 0)
      m = i;
  return m;
}"""),
  ("マンハッタン距離 |x|+|y| の絶対値は、条件演算子を使って "
   "<span class=\"kw\">(p1.x &lt; 0 ? -p1.x : p1.x)</span> と書ける。"
   "<span class=\"kw\">&lt;stdlib.h&gt;</span> の <span class=\"kw\">abs</span> を使ってもよいが、"
   "<span class=\"u\">規準 M では平方根のような計算は一切不要である</span>ことを確認しておこう。", None),
 ],
 "src": "kai7/prog2.c",
}

# -------------------------------------------------------------- 問題3
Q3 = {
 "head": '<h3 class="q">問題 3　選択ソート</h3>',
 "body": """
<p>最も理解しやすく単純な整列アルゴリズムが<strong>選択ソート</strong> (selection sort) である。この問題の主な目的は、
構造体 <span class="kw">point</span> を要素とする配列 <span class="kw">a</span> に対して選択ソートを行う関数
<span class="kw">selection_sort</span> を定義することである。引数と返り値の型は以下の通りである:</p>
""" + code_block("void selection_sort(struct point a[], int n, char c);") + """
<p>この関数は「配列 <span class="kw">a</span> のうち、先頭 n 個 (0 番目から n-1 番目まで) について、
文字 c で指定された規準で<span class="u">昇順</span>に整列する関数」である。
この関数は、以下のアルゴリズムの通りに、<span class="kw">min_index_by</span> を繰り返し用いれば簡単に実現できる。</p>
<div class="algo">
k を 0 から n-2 まで 1 ずつ増やしながら以下を繰り返す:
<ol>
<li><span class="kw">min_index_by</span> により配列 a の <strong>k 番目から n-1 番目まで</strong>の最小値の添字を計算し、それを i とする。</li>
<li>i 番目と k 番目を交換 (この時点で k 番目以前の要素は整列されている)</li>
</ol>
</div>
<p>作成すべきプログラムは、標準入力から問題2 と同様の入力を受け取り、規準を表す文字に基づいて整列を行い、
比較回数と整列した結果を標準出力に出力するプログラムである。ここで、「比較回数」とは要素同士の比較を行った回数のことで、
関数 <span class="kw">compare_by</span> を呼び出した回数である。</p>
""",
 "skeleton": """#include <stdio.h>
#include "/ced-home/staff/26jr3/include/jr3.h"

int count = 0; /* ←比較回数を数えるグローバル変数 */

struct point { int x, y; };

int compare_by(struct point p1, struct point p2, char c) {
  count++;     /* ←ここで比較回数を1回分カウント */
  /* ※ ここは問題2と同じ */
}

int min_index_by(struct point a[], int n, char c) {
  /* ※ ここも問題2と同じ */
}

void selection_sort(struct point a[], int n, char c) {
  /* ※ ここはアルゴリズムに従って適切に埋める */
}
""" + MAIN_PT % (", n", """  n = i;
  selection_sort(arr, n, c);
  printf("%d\\n", count);
  for (i = 0; i < n; i++)
    printf("%d %d\\n", arr[i].x, arr[i].y);
"""),
 "examples": [("S\n" + PTS, "1 行目の 10 が比較回数。"), ("T\n" + PTS, None), ("M\n" + PTS, None)],
 "prog": "kai7/p3",
 "steps": [
  ("アルゴリズムの 1 行目にある「配列 a の <strong>k 番目から</strong> n-1 番目までの最小値の添字」をどう求めるかが鍵である。"
   "<span class=\"kw\">min_index_by</span> は「先頭から n 個」しか見ないので、そのままでは使えないように思える。", None),
  ("ここで C 言語の配列とポインタの関係を思い出そう。"
   "<span class=\"u\"><span class=\"kw\">a + k</span> は「a の k 番目を先頭とみなした配列」として使える。</span>"
   "そこに残りの個数 <span class=\"kw\">n - k</span> を渡せばよい。"
   "ただし返ってくるのは <span class=\"kw\">a + k</span> から数えた添字なので、"
   "<span class=\"u\">元の配列での添字にするには k を足す</span>必要がある。",
   """    i = k + min_index_by(a + k, n - k, c);"""),
  ("あとは i 番目と k 番目を交換するだけである。交換には一時変数を使う。"
   "<span class=\"kw\">struct point</span> どうしの代入は、メンバがまとめてコピーされるので 3 行で書ける。",
   """void selection_sort(struct point a[], int n, char c) {
  int k, i;
  struct point t;

  for (k = 0; k <= n - 2; k++) {
    i = k + min_index_by(a + k, n - k, c);
    t = a[i];
    a[i] = a[k];
    a[k] = t;
  }
}"""),
  ("比較回数を数えてみよう。k 回目のループでは <span class=\"kw\">n - k</span> 個の中から最小値を探すので "
   "<span class=\"kw\">n - k - 1</span> 回の比較を行う。k = 0 から n-2 まで足すと<br>"
   "(n−1) + (n−2) + ⋯ + 2 + 1 = n(n−1)/2<br>"
   "となる。<span class=\"u\">つまり入力の長さが同じならば比較回数は必ず同じになる</span>。"
   "n = 5 なら 5×4/2 = 10 で、出力例と一致することを確認しよう。計算量は O(n<sup>2</sup>) である。", None),
  ("<span class=\"u\">選択ソートは安定ではない</span>。離れた位置の要素を交換するため、"
   "同じ順位の要素の前後関係が入れ替わることがあるからである。これについては問題7 で扱う。", None),
 ],
 "src": "kai7/prog3.c",
}

# -------------------------------------------------------------- 問題4
Q4 = {
 "head": '<h3 class="q">問題 4　挿入の補助関数 insert_by</h3>',
 "body": """
<p>次の整列アルゴリズムの<strong>挿入ソート</strong> (insertion sort) も選択ソートと同じ計算量 O(n<sup>2</sup>) を持つ整列アルゴリズムであるが、
入力によっては比較回数が節約できることを確認してみよう。まず、挿入ソートに必要な補助関数
<span class="kw">insert_by</span> を定義しよう。引数と返り値の型は以下の通りである:</p>
""" + code_block("void insert_by(struct point a[], int n, char c);") + """
<p>この関数は、「<span class="u">配列 a の 1 番目から n-1 番目まで</span>が文字 c の規準で昇順に整列されているとき、
<span class="u">a[0]</span> を適切な位置に移動して、配列 a の先頭 n 個が昇順に整列された状態にする関数」である。</p>
<p>まず、問題をわかりやすくするために、各要素が構造体 <span class="kw">point</span> ではなく整数である場合を考えよう。
たとえば、{7, 2, 3, 5, 11} という配列の先頭 5 個 (つまり全部) に対して、この関数を適用すると、
{2, 3, 5, 7, 11} という配列になる。つまり、「<strong>先頭以外が整列されている状態のときに、先頭を適切な位置に移動して、
先頭も含めて整列されている状態にする</strong>」という関数である。
<span class="u">先頭の数が小さければ移動しなくてもよいので、先頭から順に比較して小さければ前に移動させるという方法が効率がよい。</span></p>
<p>この問題では、引き続き構造体 <span class="kw">point</span> を要素とする配列を対象とするため、
問題2 で定義した <span class="kw">compare_by</span> を利用して大小比較を行う。作成すべきプログラムは、
標準入力から問題2 と同様の入力を受け取り、規準を表す文字に基づいて<span class="u">先頭</span>の要素を挿入するプログラムである。
<span class="u">先頭 (2 行目) を除く全ての要素は、入力する段階でその規準で整列されているものと仮定してよい。</span></p>
""",
 "skeleton": """#include <stdio.h>
#include "/ced-home/staff/26jr3/include/jr3.h"

struct point { int x, y; };

int compare_by(struct point p1, struct point p2, char c) {
  /* ※ ここは問題2と同じ */
}

void insert_by(struct point a[], int n, char c) {
  /* ※ここを適切なプログラムで埋める */
}
""" + MAIN_PT % (", n", """  n = i;
  insert_by(arr, n, c);
  for (i = 0; i < n; i++)
    printf("%d %d\\n", arr[i].x, arr[i].y);
"""),
 "examples": [("S\n3 1\n0 -5\n-4 2\n-3 2\n3 -4\n", "2 行目の (3,1) が挿入すべき要素。3 行目以降は規準 S で整列済み。"),
              ("T\n0 -5\n-4 2\n-3 2\n3 1\n3 -4\n", None),
              ("M\n-4 2\n3 1\n-3 2\n0 -5\n3 -4\n", None)],
 "prog": "kai7/p4",
 "steps": [
  ("まず移動させたい要素 <span class=\"kw\">a[0]</span> を一時変数 <span class=\"kw\">t</span> に退避する。"
   "<span class=\"u\">退避せずに動かすと上書きして失われてしまう。</span>", None),
  ("次に、1 番目から順に <span class=\"kw\">t</span> と比較する。"
   "<span class=\"kw\">a[j]</span> が <span class=\"kw\">t</span> より小さければ、"
   "<span class=\"kw\">a[j]</span> を 1 つ前 (<span class=\"kw\">a[j-1]</span>) へずらす。"
   "<span class=\"kw\">t</span> 以上の要素に出会ったらそこで止まる。"
   "<span class=\"u\">止まった時点の j-1 が t の入るべき場所である。</span>",
   """  t = a[0];
  for (j = 1; j < n && compare_by(a[j], t, c) < 0; j++)
    a[j - 1] = a[j];
  a[j - 1] = t;"""),
  ("<span class=\"u\">比較の条件を <span class=\"kw\">&lt; 0</span> (等号を含めない) にするのが重要である。</span>"
   "等しい要素に出会ったときに止まることで、<span class=\"kw\">t</span> はその<strong>前</strong>に入る。"
   "元の配列で <span class=\"kw\">t</span> は先頭にあったので、同じ順位なら元の順序が保たれることになり、"
   "<span class=\"u\">挿入ソートが安定になる</span>。", None),
  ("n &lt; 2 のときは移動すべき要素がないので、何もせずに <span class=\"kw\">return</span> しておく。"
   "この場合は比較が 0 回であることも確認しておこう。",
   """  if (n < 2)
    return;                       /* 移動すべき要素がない */"""),
  ("比較回数に注目しよう。<span class=\"kw\">a[0]</span> がすでに一番小さければ 1 回の比較で止まる。"
   "逆に一番大きければ n-1 回すべて比較することになる。"
   "<span class=\"u\">つまり、この関数の比較回数は入力によって変わる</span>。これが挿入ソートの特徴につながる。", None),
 ],
 "src": "kai7/prog4.c",
}

# -------------------------------------------------------------- 問題5
Q5 = {
 "head": '<h3 class="q">問題 5　挿入ソート</h3>',
 "body": """
<p>単純でありながら比較回数を節約できる整列アルゴリズムが<strong>挿入ソート</strong> (insertion sort) である。
この問題の主な目的は、構造体 <span class="kw">point</span> を要素とする配列 <span class="kw">a</span> に対して
挿入ソートを行う関数 <span class="kw">insertion_sort</span> を定義することである。引数と返り値の型は以下の通りである:</p>
""" + code_block("void insertion_sort(struct point a[], int n, char c);") + """
<p>この関数は「配列 a のうち、先頭 n 個について、文字 c で指定された規準で昇順に整列する関数」である。
この関数は、以下のアルゴリズムの通りに、<span class="kw">insert_by</span> を繰り返し用いれば簡単に実現できる。</p>
<div class="algo">
k を n-1 から 0 まで 1 ずつ減らしながら以下を繰り返す:
<div style="margin-left:6mm">(配列 a の k+1 番目から n-1 番目までが整列された状態になっているので)<br>
<span class="kw">insert_by</span> により配列 a の <strong>k 番目から n-1 番目まで</strong>を整列された状態にする。</div>
</div>
<p>最初は何も整列されていないが、末尾 1 つの要素だけ見れば (長さ 1 の) 整列された状態である。
その<strong>前</strong>に 1 つ要素を追加して長さを 2 として関数 <span class="kw">insert_by</span> を使えば、
末尾 2 つの要素が整列された状態になる。さらにその前に 1 つ要素を追加して長さを 3 として
<span class="kw">insert_by</span> を使えば、末尾 3 つの要素が整列された状態になる、…、と長さ n まで繰り返すわけである。</p>
<p>作成すべきプログラムは、標準入力から問題2 と同様の入力を受け取り、規準を表す文字に基づいて整列を行い、
比較回数と整列した結果を標準出力に出力するプログラムである。</p>
""",
 "skeleton": """#include <stdio.h>
#include "/ced-home/staff/26jr3/include/jr3.h"

int count = 0;

struct point { int x, y; };

int compare_by(struct point p1, struct point p2, char c) {
  count++;
  /* ※ ここは問題2と同じ */
}

void insert_by(struct point a[], int n, char c) {
  /* ※ ここは問題4と同じ */
}

void insertion_sort(struct point a[], int n, char c) {
  /* ※ ここを適切なプログラムで埋める */
}
""" + MAIN_PT % (", n", """  n = i;
  insertion_sort(arr, n, c);
  printf("%d\\n", count);
  for (i = 0; i < n; i++)
    printf("%d %d\\n", arr[i].x, arr[i].y);
"""),
 "examples": [("S\n" + PTS, "比較回数は 6 で、選択ソートの 10 より少ない。"),
              ("T\n" + PTS, "同じ入力でも規準が違えば比較回数は変わる。"),
              ("M\n" + PTS, None)],
 "prog": "kai7/p5",
 "steps": [
  ("問題3 と同じく、「k 番目から n-1 番目まで」は <span class=\"kw\">a + k</span> と "
   "<span class=\"kw\">n - k</span> で表せる。"
   "<span class=\"kw\">insert_by</span> は返り値がないので、今回は k を足す必要もない。したがって本体は 2 行で書ける。",
   """void insertion_sort(struct point a[], int n, char c) {
  int k;

  for (k = n - 1; k >= 0; k--)
    insert_by(a + k, n - k, c);
}"""),
  ("k = n-1 のときは <span class=\"kw\">insert_by(a + n-1, 1, c)</span> となり、"
   "n &lt; 2 なので何もしない。<span class=\"u\">このループは k = n-2 から始めても同じ</span>だが、"
   "アルゴリズムの記述どおり n-1 から始めても正しく動く。", None),
  ("比較回数を考えよう。長さ i に対する <span class=\"kw\">insert_by</span> の比較回数は最大 i−1 であるが、"
   "途中で止まることが多いので i−1 より小さいことが多い。したがって総比較回数は<br>"
   "(2−1) + (3−1) + ⋯ + (n−1) = n(n−1)/2<br>"
   "<span class=\"u\">よりも小さくなることが多い</span>。"
   "実際、入力がすでに整列されている場合には各回の <span class=\"kw\">insert_by</span> において 1 回しか比較されないため、"
   "総比較回数は n−1 回となる。一方、入力が整列したい順序とは逆順に列んでいる場合には、"
   "毎回最後まで比較することになるため、比較回数が n(n−1)/2 となり最大となる。", None),
  ("出力例を見ると、同じ 5 個の入力でも規準によって比較回数が 6, 9, 7 と変わっている。"
   "<span class=\"u\">これが選択ソート (常に 10) との大きな違いである。</span>"
   "自分でいろいろな入力を作って確かめてみよう。", None),
 ],
 "src": "kai7/prog5.c",
}

# -------------------------------------------------------------- 問題6
Q6 = {
 "head": '<h3 class="q">問題 6　バブルソート</h3>',
 "body": """
<p>選択ソート、挿入ソートと並んで単純な整列アルゴリズムが<strong>バブルソート</strong>である。バブルソートでは、
隣同士の交換だけを繰り返して、水の中の泡がぶくぶく上がっていくように整列される。ここでは
<span class="u">末尾から先頭に向かって走査して、小さな値を先頭に運ぶ</span>方式で実装する。
この問題の主な目的は、構造体 <span class="kw">point</span> を要素とする配列 <span class="kw">a</span> に対して
バブルソートを行う関数 <span class="kw">bubble_sort</span> を定義することである。引数と返り値の型は以下の通りである:</p>
""" + code_block("void bubble_sort(struct point a[], int n, char c);") + """
<p>この関数は「配列 a のうち、先頭 n 個について、文字 c で指定された規準で<span class="u">昇順</span>に整列する関数」である。
この関数は、以下のアルゴリズムの通りに実装すること。</p>
<div class="algo">
k を 1 から n-1 まで 1 ずつ増やしながら以下を繰り返す:
<div style="margin-left:6mm">l を n-1 から k まで 1 ずつ減らしながら以下を繰り返す:
<div style="margin-left:6mm">a[l-1] と a[l] を比較して、a[l-1] が a[l] より大きければ交換する</div></div>
</div>
<p>2 重の繰り返しが少しわかりにくく感じる場合は、次のように考えればよい。</p>
<ol>
<li>a[n-2] と a[n-1] を比較して必要なら交換、a[n-3] と a[n-2] を比較して必要なら交換、…、
a[0] と a[1] を比較して必要なら交換、を行う (この結果、最小値が a[0] に来る)。</li>
<li>a[n-2] と a[n-1] から始めて、…、a[1] と a[2] を比較して必要なら交換、を行う (この結果、2 番目に小さい値が a[1] に来る)。</li>
<li>以下同様に、繰り返すたびに先頭から 1 つずつ確定していく。</li>
</ol>
<p>作成すべきプログラムは、標準入力から問題2 と同様の入力を受け取り、規準を表す文字に基づいて整列を行い、
比較回数と整列した結果を標準出力に出力するプログラムである。</p>
""",
 "skeleton": """#include <stdio.h>
#include "/ced-home/staff/26jr3/include/jr3.h"

int count = 0; /* ←比較回数を数えるグローバル変数 */

struct point { int x, y; };

int compare_by(struct point p1, struct point p2, char c) {
  count++;     /* ←ここで比較回数を1回分カウント */
  /* ※ ここは問題2と同じ */
}

void bubble_sort(struct point a[], int n, char c) {
  /* ※ ここはアルゴリズムに従って適切に埋める */
}
""" + MAIN_PT % (", n", """  n = i;
  bubble_sort(arr, n, c);
  printf("%d\\n", count);
  for (i = 0; i < n; i++)
    printf("%d %d\\n", arr[i].x, arr[i].y);
"""),
 "examples": [("S\n" + PTS, "整列結果は問題3 (選択ソート) と同じだが、途中の動きは異なる。"),
              ("T\n" + PTS, None), ("M\n" + PTS, None)],
 "prog": "kai7/p6",
 "steps": [
  ("アルゴリズムをそのまま 2 重ループに書き下せばよい。"
   "<span class=\"u\">内側のループは l が減る向きであること、比較するのは a[l-1] と a[l] であること</span>に注意する。"
   "<span class=\"kw\">l</span> の下限が <span class=\"kw\">k</span> なので、"
   "<span class=\"kw\">a[k-1]</span> まで動かすことになる。",
   """void bubble_sort(struct point a[], int n, char c) {
  int k, l;
  struct point t;

  for (k = 1; k <= n - 1; k++) {
    for (l = n - 1; l >= k; l--) {
      if (compare_by(a[l - 1], a[l], c) > 0) {
        t = a[l - 1];
        a[l - 1] = a[l];
        a[l] = t;
      }
    }
  }
}"""),
  ("<span class=\"u\">交換の条件は <span class=\"kw\">&gt; 0</span> (等号を含めない) にすること。</span>"
   "等しいときに交換してしまうと同順位の要素の前後が入れ替わり、安定でなくなってしまう。"
   "隣同士を比較したときに同順位であれば交換しなければよいので、<span class=\"u\">バブルソートは安定ソートになる</span>。", None),
  ("比較回数を数えよう。k 回目の内側のループは l = n-1 から k まで動くので "
   "<span class=\"kw\">n - k</span> 回の比較を行う。k = 1 から n-1 まで足すと<br>"
   "(n−1) + (n−2) + ⋯ + 2 + 1 = n(n−1)/2<br>"
   "となる。<span class=\"u\">選択ソートと同じく、比較回数は入力の長さだけで決まる</span>"
   "(交換の回数は入力によって変わるが、比較の回数は変わらない)。", None),
  ("<strong>3 つのアルゴリズムのまとめ</strong>"
   "<table class=\"ex\" style=\"margin-top:1.5mm\"><tr><th style=\"width:26%\">ソートの種類</th>"
   "<th style=\"width:34%\">比較回数</th><th style=\"width:20%\">時間計算量</th><th style=\"width:20%\">安定性</th></tr>"
   "<tr><td>選択ソート</td><td>常に n(n−1)/2</td><td>O(n<sup>2</sup>)</td><td>安定でない</td></tr>"
   "<tr><td>挿入ソート</td><td>n−1 以上 n(n−1)/2 以下</td><td>O(n<sup>2</sup>)</td><td>安定</td></tr>"
   "<tr><td>バブルソート</td><td>常に n(n−1)/2</td><td>O(n<sup>2</sup>)</td><td>安定</td></tr></table>"
   "この表だけ見ると挿入ソートが最も優れているようにも見えるが、コードの簡潔さからいえばバブルソートが最も簡潔であり、"
   "理解しやすさからすれば選択ソートが (個人差はあるが) 最も理解しやすい。", None),
 ],
 "src": "kai7/prog6.c",
}

# -------------------------------------------------------------- 問題7
Q7 = {
 "head": '<h3 class="q">問題 7　安定な降順の選択ソート</h3>',
 "body": """
<h4 style="margin-top:0">整列ソートの安定性</h4>
<p>同じ順位の要素が複数ある場合、整列の結果はどのようにあるべきだろう。たとえば、あるレポートを提出順に採点したところ、
高橋 93 点、鈴木 74 点、田中 85 点、佐藤 85 点、だったとしよう。これを降順に並べ替えることを考える。
田中くんと佐藤くんが同じ得点だったとしても、先に提出した田中くんの方が先に来ることが望ましいかもしれない。
<span class="u">同じ順位となるものについて元の順序を必ず保つことができる整列アルゴリズムを、<strong>安定ソート</strong>という。</span></p>
<p>選択ソートは、交換するときに同じ順位の要素の順序が変わることがあるため、安定ソートではない。
ただし、安定ソートではないアルゴリズムであっても安定ソートとして利用する方法がある。
<span class="u">入力となる配列の各要素に元の添字の情報を追加し、同じ順位であれば添字も見て大小を比較する</span>という方法である。</p>

<h4>問題</h4>
<p>安定かどうかを区別させるために構造体 <span class="kw">point</span> に対する大小比較の規準として以下のものを考える:</p>
<p><strong>規準 s</strong>　x+y が大きい方を「大きい座標」とする。<br>
<strong>規準 t</strong>　x−y が大きい方を「大きい座標」とする。<br>
<strong>規準 m</strong>　|x|+|y| が大きい方を「大きい座標」とする。</p>
<p>先述の規準と区別するために規準を表す文字が小文字になっているが、大きな違いは<span class="u">等しい場合の比較方法がない</span>点である。
つまり、等しい場合は順位が等しいものとみなし、(安定性を気にせずに) 整列する場合はどちらを先にしてもよい、ということである。</p>
<p>この問題では、問題3 と同様に選択ソートのアルゴリズムの実装を行うが、
<span class="u">安定性を持つように変更し、かつ降順 (大きい順) に整列する</span>関数
<span class="kw">stable_selection_sort_desc</span> を定義することが目標である。この関数による整列では、
指定された規準によって<strong>降順</strong>に並べる整列を行い、同じ順位のものは元の順位が保たれる。
関数の引数と返り値の型は以下の通りである:</p>
""" + code_block("void stable_selection_sort_desc(struct point a[], int n, char c);") + """
<p>この関数は、「<span class="kw">struct point</span> 型の座標を要素にもつ配列 a に対し、先頭から n 個のうち、
文字 c で指定された規準で安定な降順の整列を行う関数」である。c は <span class="kw">'s'</span>,
<span class="kw">'t'</span>, <span class="kw">'m'</span> のいずれかで、標準入力から与えられる。
この関数の定義の中で使用する、元の添字情報を含む配列の要素は以下の構造体で表すものとする:</p>
""" + code_block("struct point_loc { int loc; struct point p; };") + """
<p>メンバ <span class="kw">loc</span> が元の添字を表し、メンバ <span class="kw">p</span> で大小を比較して等しい場合には
<span class="kw">loc</span> によって比較する。関数 <span class="kw">stable_selection_sort_desc</span> では、</p>
<ol>
<li>構造体 <span class="kw">point_loc</span> を要素とする配列 <span class="kw">arr</span> を用意する。</li>
<li>元の配列 <span class="kw">a</span> の各要素に適切な添字情報をつけたものを <span class="kw">arr</span> に格納する。</li>
<li><span class="kw">arr</span> を選択ソートアルゴリズムにより<span class="u">降順</span>に整列する (大小比較で等しい場合は添字情報を使用)。</li>
<li>整列結果を元の配列 <span class="kw">a</span> に戻す。</li>
</ol>
<p>という処理を行う必要がある。標準入力から与えられるのは 2 行以上 129 行以下で、最初の行は規準を表す
<span class="kw">'s'</span>, <span class="kw">'t'</span>, <span class="kw">'m'</span> のいずれか 1 文字
(<span class="u">この問題では小文字であることに注意</span>)、2 行目以降の各行には 2 つの <span class="kw">int</span> 型の
整数値を空白で挟んだ文字列が含まれているものとする。標準出力には整列結果が出力される
(<span class="u">この問題では比較回数は不要</span>)。作成するプログラムの形式は問わないが、関数
<span class="kw">stable_selection_sort_desc</span> を上述の指示に従って適切に実装する必要がある。</p>
""",
 "skeleton": None,
 "examples": [("s\n" + PTS, "x+y が −1 で同順位の (−3,2) と (3,−4) は、元の順序のまま並ぶ。"),
              ("t\n" + PTS, "同順位がないので安定性は結果に現れない。"),
              ("m\n" + PTS, "|x|+|y| が 5 で同順位の (0,−5) と (−3,2) は、元の順序のまま並ぶ。")],
 "prog": "kai7/p7",
 "steps": [
  ("まず、小文字の規準に対する <span class=\"kw\">compare_by</span> を書く。"
   "<span class=\"u\">等しい場合の比較方法がないので、主の値が等しければ 0 を返して終わり</span>である。"
   "問題2 の関数より短くなる。",
   """int compare_by(struct point p1, struct point p2, char c) {
  long long k1, k2;

  if (c == 'm') {
    k1 = (long long)(p1.x < 0 ? -p1.x : p1.x) + (p1.y < 0 ? -p1.y : p1.y);
    k2 = (long long)(p2.x < 0 ? -p2.x : p2.x) + (p2.y < 0 ? -p2.y : p2.y);
    if (k1 != k2) return (k1 > k2) ? 1 : -1;
    return 0;                 /* 同順位 */
  }
  ... 規準 t, s も同様 ...
}"""),
  ("次に <span class=\"kw\">point_loc</span> どうしの比較関数を作る。"
   "座標で比べて 0 でなければそれを返し、0 のときだけ <span class=\"kw\">loc</span> を見る。"
   "<span class=\"u\">ここで向きをどうするかが、この問題の最大のポイントである。</span>", None),
  ("よく考えよう。今回は<strong>降順</strong>に並べる。つまり「大きい」と判定された要素ほど前に来る。"
   "同順位のときは元の添字が小さい要素を前に出したい。"
   "したがって、<span class=\"u\">同順位のときは loc が<strong>小さい</strong>方を「大きい」と判定すればよい</span>。"
   "(昇順に並べる場合は逆に、loc が大きい方を「大きい」とする。向きを取り違えると順序が反転してしまう。)",
   """int compare_loc(struct point_loc q1, struct point_loc q2, char c) {
  int r = compare_by(q1.p, q2.p, c);

  if (r != 0)
    return r;
  if (q1.loc != q2.loc)
    return (q1.loc < q2.loc) ? 1 : -1;   /* 降順なので loc が小さい方を「大きい」とする */
  return 0;
}"""),
  ("降順に並べる選択ソートは、「最<strong>大</strong>値を先頭から詰める」形になる。"
   "問題3 の <span class=\"kw\">min_index_by</span> を「最大値を返す」ように書き換えたものを使えばよい。"
   "ここでは <span class=\"kw\">point_loc</span> 用に、範囲を k から n-1 と明示する形で書いている。",
   """int max_index_loc(struct point_loc arr[], int k, int n, char c) {
  int i, m = k;

  for (i = k + 1; i < n; i++)
    if (compare_loc(arr[i], arr[m], c) > 0)
      m = i;
  return m;
}"""),
  ("あとは指示された 4 つの手順をそのまま書くだけである。"
   "<span class=\"kw\">arr</span> は局所変数の配列でよい (入力は 128 個以下)。"
   "<span class=\"kw\">loc</span> には元の添字 <span class=\"kw\">i</span> をそのまま入れる。",
   """void stable_selection_sort_desc(struct point a[], int n, char c) {
  struct point_loc arr[128];
  struct point_loc t;
  int i, k, m;

  for (i = 0; i < n; i++) {        /* 1., 2. 添字情報をつけて格納 */
    arr[i].loc = i;
    arr[i].p = a[i];
  }
  for (k = 0; k <= n - 2; k++) {   /* 3. 降順に選択ソート */
    m = max_index_loc(arr, k, n, c);
    t = arr[m]; arr[m] = arr[k]; arr[k] = t;
  }
  for (i = 0; i < n; i++)          /* 4. 元の配列に戻す */
    a[i] = arr[i].p;
}"""),
  ("<span class=\"kw\">loc</span> を見て比較しているので、"
   "<span class=\"u\">2 つの要素が「等しい」と判定されることは決してない</span>。"
   "だから安定でない選択ソートを使っても、同順位の順序が一意に決まり、元の順序が保たれるのである。"
   "出力例の 1 つめで、x+y = −1 で同順位の (−3,2) と (3,−4) が入力と同じ順序で並んでいることを確認しよう。", None),
  ("<span class=\"kw\">main</span> は問題3 までのものから <span class=\"kw\">printf(\"%d\\\\n\", count);</span> を"
   "取り除き、呼び出す関数を変えればよい。<span class=\"u\">この問題では比較回数は出力しない。</span>", None),
 ],
 "src": "kai7/prog7.c",
}

PROBLEMS7 = [Q1, Q2, Q3, Q4, Q5, Q6, Q7]
