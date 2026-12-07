# -*- coding: utf-8 -*-
from render import code_block

INTRO = """
<h2 class="kai">第6回　連結リストの応用<span class="sub">— 桁数に制限のない整数の計算 —</span></h2>

<h3 class="sec">この回のねらい</h3>
<p>C 言語の整数型は表せる値の範囲が限られている。環境にも依存するが、最も大きな整数を表現できる
<span class="kw">unsigned long long int</span> 型でも 2<sup>64</sup> 未満に過ぎず、10 進で表せば最大でも 20 桁である。
そこで、整数を<strong>桁ごとに分けて配列や連結リストに格納し、筆算と同じ手順で計算する</strong>。
配列では長さを決め打ちしなければならないが、連結リストなら必要な桁数の分だけの長さのリストを用意すれば済む。</p>
<p>以下の問題では、整数の各桁を次のように格納する。
<span class="u">1 の位を配列の 0 番目に、10 の位を 1 番目に、…、10<sup>i</sup> の位を i 番目に格納する</span>
(リストの場合は 1 の位が先頭で、上位の桁ほど末尾側の節点になる)。
こうしておくと、桁を合わせて足したり引いたりするのが簡単になる。</p>

<h3 class="sec">注意事項</h3>
<ul>
<li><span class="u">必要以上にメモリを確保せず、不要となったメモリ領域は <span class="kw">free()</span> を使って解放すること。</span>
そこで、この回の問題では先頭で次のようにヘッダファイルをインクルードすることを求める。</li>
</ul>
""" + code_block('#include "/ced-home/staff/26jr3/include/jr3.h"') + """
<ul>
<li>課題の解答に必要と思われるサイズ以上のメモリを <span class="kw">malloc()</span> で確保しようとすると、
プログラムの実行を終了するようにしている。</li>
<li><span class="u">入力の桁数が事前にわからない問題では、<span class="kw">char buf[1000];</span> のように大きな配列を宣言して
<span class="kw">fgets</span> で読む方法は使えない</span>。1 文字ずつ <span class="kw">getchar()</span> で読み込むこと。</li>
<li>実行時間には上限がある。明らかな誤り (無限ループなど) や冗長なプログラミングによる非効率に注意すること。</li>
</ul>
"""

# -------------------------------------------------------------- 問題1
Q1_HINT = """#include <stdio.h>
#define DIGITS 126
char buf[DIGITS+2];                         /* 改行文字とナル文字の 2 文字分だけ多く buf を用意 */

int main(void) {
  int i, len;
  int arr[DIGITS] = {0};                    /* 要素が全て 0 の配列を作る */
  i = 0;
  fgets (buf, sizeof(buf), stdin);          /* 改行までの文字列を buf に格納 */
  while (buf[i] != '\\n') ++i;               /* buf の改行の位置を探す (入力の長さがわかる) */
  len = i;                                  /* 改行の位置を len に保存 */
  for (i = 0; i < len; ++i)
    arr[i] = (int)(buf[len-1-i]-'0');       /* buf[len-1-i] を数値にして arr[i] に格納 */

  printf("Your input is ");
  for (i = len-1; i >= 0; --i) printf("%d",arr[i]);   /* arr[i] の数値を上の位から表示 */
  printf(".\\n");
  return 0;
}"""

Q1 = {
 "head": '<h3 class="q">問題 1　配列による引き算</h3>',
 "body": """
<p>入力で与えられる 2 つの文字列が表す 0 以上の整数に対し、<strong>引き算</strong>を行う問題である。
標準入力は 2 行で与えられ、各行の文字列は最大 126 文字の数字 (つまり 126 桁以下の整数) であるものとする。
<span class="u">1 行目の整数 a は 2 行目の整数 b 以上であると仮定してよい</span> (つまり結果が負になることはない)。
入力される整数値は、1 の位を配列の 0 番目に、10 の位を 1 番目に、…というように
10<sup>i</sup> の位を i 番目に格納する。たとえば、入力が 8585 と 182 の引き算なら、
一の位から順に 5, 8, 5, 8 が格納された配列と、2, 8, 1 が格納された配列を用意して、
各桁の引き算を行い、その結果を標準出力に出力する
(<span class="u">借り (繰り下がり) に注意せよ</span>)。
作成すべきプログラムの形式は問わないが、入力は 0 から 9 までの 1 桁ごとに配列に格納するものとし、
必要であればサンプルプログラムを参考にするとよい。
標準入力から入力される文字は数値と改行文字だけであり、2 行とも 126 個以下の数字が並び改行文字で終わるものと仮定してよい。
<span class="u">なお、結果に余分な上位の 0 を付けて出力してはならない</span> (結果が 0 のときは <span class="kw">0</span> と 1 文字だけ出力する)。</p>
""",
 "skeleton": None,
 "hint_label": "以下のプログラムは 1 行で与えられた整数値を桁ごとに配列に格納し、それを表示するプログラムである。",
 "hint_code": Q1_HINT,
 "examples": [("8585\n182\n", None), ("1000\n1\n", "各桁で借りが連鎖する例。"),
              ("100\n100\n", "結果が 0 になる場合。余分な 0 を出力しないこと。"),
              ("9876543210987654321098765432109876543210\n1234567890123456789012345678901234567890\n", None)],
 "prog": "kai6/p1",
 "steps": [
  ("まずサンプルを関数にまとめておくと、2 行分の読み込みが 2 回書かずに済む。"
   "この <span class=\"kw\">read_number</span> は「1 行読んで桁ごとに配列へ入れ、桁数を返す」関数である。",
   """int read_number(int *arr)
{
  int i, len;

  if (fgets(buf, sizeof(buf), stdin) == NULL) {
    return 0;
  }
  i = 0;
  while (buf[i] != '\\n' && buf[i] != '\\0') {
    ++i;
  }
  len = i;
  for (i = 0; i < len; ++i) {
    arr[i] = (int)(buf[len - 1 - i] - '0');  /* 下の位から順に格納 */
  }
  return len;
}"""),
  ("配列は <span class=\"kw\">int a[DIGITS+1] = {0};</span> のように<span class=\"u\">必ず 0 で初期化する</span>。"
   "こうしておけば、b の桁数が a より短くても b の上位の桁は 0 として扱われ、場合分けが不要になる。", None),
  ("引き算も足し算と同じく「まず各桁を引いてしまい、借りはあとで処理する」と考えると楽である。"
   "引いた結果が負になってもかまわない。",
   """  lc = la;                 /* a >= b なので差の桁数は高々 a の桁数 */
  for (i = 0; i < lc; ++i) {
    c[i] = a[i] - b[i];    /* 負になってもよい */
  }"""),
  ("次に下の位から借りを処理する。<span class=\"kw\">c[i]</span> が負なら 10 を足して、上の位から 1 を借りる。"
   "<span class=\"u\">a &gt;= b と仮定してよいので、最上位まで処理し終えたときに借りが残ることはない。</span>",
   """  borrow = 0;
  for (i = 0; i < lc; ++i) {
    v = c[i] - borrow;
    if (v < 0) {
      v += 10;
      borrow = 1;
    } else {
      borrow = 0;
    }
    c[i] = v;
  }"""),
  ("最後に出力する。引き算では上位の桁が 0 になることがあるので、"
   "<span class=\"u\">余分な上位の 0 を取り除いてから</span>上の位から順に出力する。"
   "ただし結果が 0 のときに何も出力しないのは誤りなので、必ず 1 桁は残すこと。",
   """  while (lc > 1 && c[lc - 1] == 0) {
    --lc;
  }
  for (i = lc - 1; i >= 0; --i) {
    printf("%d", c[i]);
  }
  printf("\\n");"""),
 ],
 "src": "kai6/prog1.c",
}

# -------------------------------------------------------------- 問題2
Q2 = {
 "head": '<h3 class="q">問題 2　配列による 1 桁の数での割り算</h3>',
 "body": """
<p>0 以上の整数を 1 桁の正の整数で割る問題である。標準入力の 1 行目には 126 桁以下の 0 以上の整数 a が、
2 行目には 1 以上 9 以下の整数 d が与えられる。a を d で割った<strong>商</strong>を 1 行目に、
<strong>余り</strong>を 2 行目に出力するプログラムを作成せよ。</p>
<p>筆算を思い出そう。割り算は足し算や掛け算と違い、<span class="u">上の位から順に処理する</span>。
たとえば 8585 ÷ 7 なら、8 ÷ 7 = 1 余り 1、(1×10+5) ÷ 7 = 2 余り 1、(1×10+8) ÷ 7 = 2 余り 4、
(4×10+5) ÷ 7 = 6 余り 3 となって、商 1226、余り 3 が得られる。
つまり「ここまでの余り r に次の桁を下ろして 10r + a[i] を作り、それを d で割る」を繰り返せばよい。
<span class="u">10r + a[i] は高々 9×10+9 = 99 なので <span class="kw">int</span> で十分である。</span></p>
<p>作成すべきプログラムの形式は問わないが、入力は 0 から 9 までの 1 桁ごとに配列に格納するものとする。
<span class="u">商に余分な上位の 0 を付けて出力してはならない。</span></p>
""",
 "skeleton": None,
 "examples": [("8585\n7\n", None), ("100\n3\n", None),
              ("5\n9\n", "商が 0 になる場合。0 と 1 文字だけ出力する。"),
              ("1234567890123456789012345678901234567890\n7\n", None)],
 "prog": "kai6/p2",
 "steps": [
  ("入力の読み込みは問題1 の <span class=\"kw\">read_number</span> をそのまま使える。"
   "2 行目の d は 1 桁なので、<span class=\"kw\">fgets</span> してから "
   "<span class=\"kw\">sscanf(buf, \"%d\", &amp;d);</span> で読めばよい。", None),
  ("割り算の本体は、<span class=\"u\">配列を上の位から (= 添字の大きい方から) たどる</span>のが要点である。"
   "r に「ここまでの余り」を入れておき、次の桁を下ろして割る、を繰り返す。"
   "<span class=\"kw\">q[i]</span> は a[i] と同じ位置 (10<sup>i</sup> の位) の商の桁になる。",
   """  r = 0;
  for (i = la - 1; i >= 0; --i) {   /* 上の位から順に */
    v = r * 10 + a[i];             /* ここまでの余りに次の桁を下ろす */
    q[i] = v / d;
    r = v % d;
  }"""),
  ("ループを抜けたとき、<span class=\"kw\">r</span> がそのまま最終的な余りになっている。"
   "商の桁数は a の桁数と同じ <span class=\"kw\">la</span> だが、"
   "<span class=\"u\">上位に 0 が並ぶことが多い</span>ので、問題1 と同様に余分な 0 を取り除いてから出力する。",
   """  lq = la;
  while (lq > 1 && q[lq - 1] == 0) {
    --lq;
  }
  for (i = lq - 1; i >= 0; --i) {
    printf("%d", q[i]);
  }
  printf("\\n");
  printf("%d\\n", r);"""),
  ("a = 5、d = 9 のように商が 0 になる場合でも、<span class=\"kw\">lq &gt; 1</span> という条件のおかげで"
   "1 桁は残り、<span class=\"kw\">0</span> と出力される。こうした境界の場合を必ず自分で試すこと。", None),
 ],
 "src": "kai6/prog2.c",
}

# -------------------------------------------------------------- 問題3
Q3_HINT = """#include <stdio.h>
#include "/ced-home/staff/26jr3/include/jr3.h"
int main(void) {
  int d;
  char c;
  while ((c = getchar()) != '\\n') {   /* 読み込んだ数値を c に格納、改行文字まで以下を繰り返す */
    d = (int) c - '0';                /* 読み込んだ数字を int 型として d に格納 */
    /* ※ ここで読み込んだ数字 d を処理 (リストに挿入する、など) */
  }
  return 0;
}"""

Q3 = {
 "head": '<h3 class="q">問題 3　連結リストによる引き算</h3>',
 "body": """
<p>問題1 と同様に、入力で与えられる 2 つの文字列が表す 0 以上の整数に対し引き算を行う問題である。
ただし、<span class="u">入力の長さは限定されていないため、節点の要素として各桁の数を含む連結リストを用いて表すことにする</span>。
入出力例は問題1 と同じであるが、実行テストでは桁数の大きな数値も入力となっている。
<span class="u">1 行目の整数 a は 2 行目の整数 b 以上であると仮定してよい。</span></p>
<p>リストは前回と同じ構造体 <span class="kw">node</span> を用い、
<span class="u">1 の位を先頭の節点に、上位の桁ほど末尾側の節点に</span>持たせる。
たとえば 4321 であれば、先頭から順に 1, 2, 3, 4 を要素とする長さ 4 のリストになる。
こうすると、入力を上の位から 1 文字ずつ読みながら <span class="kw">cons</span> していくだけで、
自然にこの並びのリストができあがる。</p>
<p><span class="u">入力の桁数が事前にわからないため、問題1 で示した <span class="kw">fgets</span> と
<span class="kw">buf</span> を用いた方法はそのままでは使えない</span>ことに注意せよ。入力の処理には以下のプログラムを参考にするとよい。</p>
""",
 "skeleton": None,
 "hint_label": "入力の処理 (1 文字ずつ読み込む)。",
 "hint_code": Q3_HINT,
 "examples": [("8585\n182\n", None), ("1000\n1\n", None), ("100\n100\n", None),
              ("9876543210987654321098765432109876543210\n1234567890123456789012345678901234567890\n", None)],
 "prog": "kai6/p3",
 "steps": [
  ("読み込みは「1 文字読んで <span class=\"kw\">cons</span> する」だけでよい。"
   "4321 を読むと、<span class=\"kw\">4</span> → <span class=\"kw\">[4]</span>、"
   "<span class=\"kw\">3</span> → <span class=\"kw\">[3,4]</span>、… と進み、最終的に "
   "<span class=\"kw\">[1,2,3,4]</span>、つまり<span class=\"u\">先頭が 1 の位</span>になる。"
   "空行は 0 として扱っておくと安全である。",
   """list read_number(void)
{
  int c, d;
  list l = NULL;

  while ((c = getchar()) != '\\n' && c != EOF) {
    if (c >= '0' && c <= '9') {
      d = c - '0';
      l = cons(d, l);        /* 先頭に足すので 1 の位が先頭になる */
    }
  }
  if (l == NULL) {
    l = cons(0, NULL);       /* 空行は 0 とみなす */
  }
  return l;
}"""),
  ("引き算は a のリストを先頭 (1 の位) からたどりながら、同じ位置の b の桁を引く。"
   "b のほうが短い場合は、b 側が <span class=\"kw\">NULL</span> になった時点で 0 を引いたことにすればよい。"
   "<span class=\"u\">結果は末尾に繋いでいく</span>必要があるので、末尾を指す <span class=\"kw\">tail</span> を使う"
   "(<span class=\"kw\">cons</span> で先頭に足すと順序が逆になってしまう)。",
   """list sub(list a, list b)
{
  list head = NULL, tail = NULL, n;
  int borrow = 0, v;

  while (a != NULL) {
    v = a->element - borrow;
    if (b != NULL) {
      v -= b->element;
      b = b->next;
    }
    if (v < 0) { v += 10; borrow = 1; } else { borrow = 0; }
    n = cons(v, NULL);
    if (tail == NULL) { head = n; } else { tail->next = n; }
    tail = n;
    a = a->next;
  }
  return head;
}"""),
  ("出力するには上の位から並べる必要があるが、リストは 1 の位が先頭である。"
   "そこで<span class=\"u\">リストを破壊的に反転してから</span>出力する。"
   "反転は新しい節点を作らずに <span class=\"kw\">next</span> を付け替えるだけでできる、よく使う定石である。",
   """list reverse_list(list l)
{
  list prev = NULL, cur = l, next;

  while (cur != NULL) {
    next = cur->next;
    cur->next = prev;
    prev = cur;
    cur = next;
  }
  return prev;
}"""),
  ("引き算では上位の桁が 0 になるので、<span class=\"u\">末尾側 (上位) の余分な 0 の節点を取り除き、"
   "その節点は <span class=\"kw\">free</span> する</span>。"
   "「最も末尾側にある 0 でない節点」を探し、そこから先を切り離して解放すればよい。"
   "結果が 0 のときは 1 節点が残る。",
   """void trim_zeros(list l)
{
  list p, keep = l, q;

  for (p = l; p != NULL; p = p->next) {
    if (p->element != 0) {
      keep = p;              /* 最も末尾側にある 0 でない節点 */
    }
  }
  q = keep->next;
  keep->next = NULL;
  free_list(q);              /* 不要になった分を解放する */
}"""),
  ("<span class=\"u\">不要になったリストはすぐ <span class=\"kw\">free</span> すること。</span>"
   "<span class=\"kw\">main</span> では、差を求めたら入力のリスト a, b はもう使わないので解放する。",
   """  c = sub(a, b);
  free_list(a);
  free_list(b);
  trim_zeros(c);
  print_and_free(c);"""),
 ],
 "src": "kai6/prog3.c",
}

# -------------------------------------------------------------- 問題4
Q4 = {
 "head": '<h3 class="q">問題 4　連結リストによる 1 桁の数での割り算</h3>',
 "body": """
<p>問題2 と同様に、0 以上の整数 a を 1 以上 9 以下の整数 d で割り、商を 1 行目に、余りを 2 行目に出力する問題である。
ただし<span class="u">入力 a の桁数は限定されていない</span>ので、問題3 と同じく連結リストで表すこととする。
入出力例は問題2 と同じであるが、実行テストでは桁数の大きな数値も入力となっている。</p>
<p>ここで困るのは、<span class="u">割り算は上の位から処理したいのに、リストは 1 の位が先頭になっている</span>という点である。
どう解決するか考えてみよう。</p>
""",
 "skeleton": None,
 "examples": [("8585\n7\n", None), ("100\n3\n", None), ("9\n9\n", None),
              ("1234567890123456789012345678901234567890\n7\n", None)],
 "prog": "kai6/p4",
 "steps": [
  ("解決策は単純で、<span class=\"u\">先にリストを反転して上位の桁を先頭にしてしまえばよい</span>。"
   "問題3 で作った <span class=\"kw\">reverse_list</span> がそのまま使える。"
   "新しい節点を作らないので、メモリも増えない。",
   """  a = read_number();        /* 1 の位が先頭 */
  ra = reverse_list(a);     /* 反転して上位の桁を先頭にする */"""),
  ("あとは問題2 とまったく同じ手順である。<span class=\"kw\">ra</span> を先頭から順にたどり、"
   "<span class=\"kw\">v = r * 10 + p-&gt;element</span> を <span class=\"kw\">d</span> で割る。", None),
  ("ここで商の桁をどう貯めるかが工夫のしどころである。"
   "商の桁は<strong>上の位から順に</strong>求まるので、それを <span class=\"kw\">cons</span> で先頭に足していくと、"
   "<span class=\"u\">最後に足した 1 の位が先頭に来る</span>。つまり何も考えずに "
   "<span class=\"kw\">q = cons(v / d, q);</span> と書けば、求めたい並びのリストが得られる。",
   """  r = 0;
  for (p = ra; p != NULL; p = p->next) {
    v = r * 10 + p->element;
    q = cons(v / d, q);     /* 上の位から cons するので 1 の位が先頭になる */
    r = v % d;
  }"""),
  ("入力のリストはもう不要なので <span class=\"kw\">free_list(ra);</span> で解放する。"
   "<span class=\"u\">反転後は <span class=\"kw\">a</span> はリストの末尾の節点を指しているだけなので、"
   "<span class=\"kw\">free_list(a)</span> としてはいけない</span>(二重解放になる)。反転後に返ってきた "
   "<span class=\"kw\">ra</span> を解放すること。", None),
  ("最後に商の余分な上位 0 を <span class=\"kw\">trim_zeros</span> で取り除き、"
   "<span class=\"kw\">print_and_free</span> で出力してから、余り <span class=\"kw\">r</span> を "
   "<span class=\"kw\">printf(\"%d\\\\n\", r);</span> で出力する。", None),
 ],
 "src": "kai6/prog4.c",
}

# -------------------------------------------------------------- 問題5
Q5 = {
 "head": '<h3 class="q">問題 5　10000 進リストによる複数個の整数の積</h3>',
 "body": """
<p>標準入力には複数行に渡る (1 行以上の) 文字列が与えられ、各行につき 1 つの 0 以上の整数が含まれている。
<span class="u">これら全ての整数の積</span>を求めて標準出力に出力するプログラムを作成せよ。各行の桁数に制限はない。</p>
<p>前問までの実装を用いれば (メモリが許す限り) どんな大きな整数の計算も可能であるが、リストの各要素の型
(<span class="kw">elementtype</span>) が <span class="kw">int</span> 型であるにもかかわらず、
0 から 9 までしか使っていない (10 進 1 桁) 点で無駄がある。そこでもう少しメモリの利用効率を高めるために
<span class="u">10 進 4 桁を単位 (10000 進数) として計算を行う</span>こととする。
たとえば入力の数 123456789 は 1 と 2345 と 6789 に分けて格納するため <span class="kw">node</span> の個数は 3 つで済む。
対象の node 数が減少することで計算時間も短縮できる。</p>
<div class="note"><strong>注意</strong>　10000 進数では、
<span class="u">「各桁を計算してから繰り上がりを後で処理する」という方法は使えない</span>。
9999×9999 ≒ 10<sup>8</sup> を何度も足し込むと <span class="kw">int</span> が溢れてしまうからである。
掛け算の内側のループの中で、その都度繰り上がりを処理すること。</div>
""",
 "skeleton": None,
 "examples": [("11111\n11111\n", None), ("2\n3\n4\n", None), ("123\n456\n789\n", None),
              ("12345678901234567890\n98765432109876543210\n11111111111111111111\n", None)],
 "prog": "kai6/p5",
 "steps": [
  ("まず読み込みである。10000 進のリストを直接作るのは面倒なので、"
   "<span class=\"u\">いったん 10 進 1 桁ずつのリストを作ってから、下位 4 桁ずつまとめ直す</span>とよい。"
   "<span class=\"kw\">cons</span> で作ったリストは 1 の位が先頭なので、先頭から 4 つずつ取れば下位 4 桁ずつになる。"
   "<span class=\"u\">まとめ終えた節点はその場で <span class=\"kw\">free</span> する</span>ので、余分なメモリは残らない。",
   """  p = d;                       /* d は 10 進 1 桁ずつのリスト (1 の位が先頭) */
  while (p != NULL) {
    v = 0;
    for (k = 1; k < BASE && p != NULL; k *= 10) {   /* k = 1, 10, 100, 1000 */
      v += p->element * k;
      q = p->next;
      free(p);                 /* 使い終わった節点は解放する */
      p = q;
    }
    n = cons(v, NULL);         /* v は 0 以上 9999 以下 */
    if (tail == NULL) { head = n; } else { tail->next = n; }
    tail = n;
  }"""),
  ("掛け算は筆算と同じ要領で <span class=\"kw\">c[i+j] += a[i]*b[j]</span> を行えばよいが、"
   "リストには添字がない。そこで<span class=\"u\">外側のループを 1 回まわるごとに 1 節点だけ進む "
   "<span class=\"kw\">cstart</span> を用意する</span>。"
   "内側ではその <span class=\"kw\">cstart</span> から順に進めば、添字計算なしで c[i+j] をたどれる。",
   """  c = make_zeros(length(a) + length(b));   /* 積は高々 la+lb 桁 */
  cstart = c;
  for (pa = a; pa != NULL; pa = pa->next) {
    pc = cstart;
    for (pb = b; pb != NULL; pb = pb->next) {
      ... pc と pb を同時に進める ...
    }
    cstart = cstart->next;     /* 外側が 1 つ進むごとに開始位置も 1 つ進む */
  }"""),
  ("内側のループの中で繰り上がりを処理する。"
   "<span class=\"kw\">v</span> の最大値は 9999 + 9999×9999 + 10000 ≒ 10<sup>8</sup> で "
   "<span class=\"kw\">int</span> (約 2.1×10<sup>9</sup>) に収まることを確認しよう。"
   "内側のループを抜けた後に繰り上がりが残っていることがあるので、それも処理する。",
   """    carry = 0;
    pc = cstart;
    for (pb = b; pb != NULL; pb = pb->next) {
      v = pc->element + pa->element * pb->element + carry;
      pc->element = v % BASE;
      carry = v / BASE;
      pc = pc->next;
    }
    while (carry != 0) {       /* c は十分な長さがあるので pc は NULL にならない */
      v = pc->element + carry;
      pc->element = v % BASE;
      carry = v / BASE;
      pc = pc->next;
    }"""),
  ("出力は「反転して上位の桁を先頭にしてから並べる」が、"
   "<span class=\"u\">最上位の節点以外は 4 桁に 0 詰めして出力する</span>のを忘れないこと。"
   "たとえば 1 と 0023 と 4567 なら <span class=\"kw\">100234567</span> である。"
   "<span class=\"kw\">%04d</span> を使わずに <span class=\"kw\">%d</span> で出すと "
   "<span class=\"kw\">1234567</span> となり誤りになる。",
   """  r = reverse_list(l);
  printf("%d", r->element);               /* 最上位はそのまま */
  for (p = r->next; p != NULL; p = p->next) {
    printf("%0*d", KETA, p->element);     /* それ以降は 4 桁に 0 詰め */
  }
  printf("\\n");"""),
  ("<span class=\"kw\">main</span> では積を 1 で初期化し、1 行読むごとに掛けていく。"
   "<span class=\"u\">掛けたあとの古いリストと読み込んだリストは、どちらもすぐ <span class=\"kw\">free</span> すること。</span>"
   "読み込み関数は、入力が尽きたら <span class=\"kw\">NULL</span> を返すようにしておくと終了判定が書きやすい。",
   """  acc = cons(1, NULL);          /* 積の初期値は 1 */
  while ((x = read_number()) != NULL) {
    t = multiply(acc, x);
    free_list(acc);             /* 不要になったリストはすぐ解放する */
    free_list(x);
    acc = t;
  }
  print_and_free(acc);"""),
 ],
 "src": "kai6/prog5.c",
}

# -------------------------------------------------------------- 問題6
Q6 = {
 "head": '<h3 class="q">問題 6　フィボナッチ数</h3>',
 "body": """
<p>フィボナッチ数は F(0) = 0、F(1) = 1、F(k) = F(k−2) + F(k−1) で定義される数列である。
標準入力から与えられる整数 n に対し F(n) を求め、標準出力に出力するプログラムを作成せよ。
<span class="u">ただし 0 ≤ n ≤ 10000 とする。</span>この問題も C 言語の基本型で表せる値の範囲を超えるので
(F(10000) は 2090 桁ある)、これまでの問題のようにリストを使って数を表現する。
ここでは 10 進 1 桁を 1 節点とするリストを用いてよい。</p>
<p>プログラムの形式は問わないが、<span class="u">加算を繰り返して求めること</span>
(F(k) を定義どおり再帰で計算すると、呼び出し回数が F(k) 自身とほぼ同じになり、現実的な時間では終わらない)。
また、<span class="u">計算の途中で不要になったリストは必ず <span class="kw">free</span> すること。</span>
n = 10000 でも 10000 回の加算しか行わないので、十分高速に求められる。</p>
""",
 "skeleton": None,
 "examples": [("0\n", None), ("1\n", None), ("10\n", None), ("100\n", None),
              ("200\n", "n が大きくなっても加算の繰り返しなので一瞬で求まる。")],
 "prog": "kai6/p6",
 "steps": [
  ("リストによる加算は、問題3 の引き算とほぼ同じ形で書ける。"
   "<span class=\"u\">a と b の長さが違ってもよいように、どちらかが残っている限りループを続ける</span>。"
   "最後に繰り上がりが残っていればもう 1 桁増やす、という条件もループの継続条件に入れてしまうと簡潔である。",
   """list add(list a, list b)
{
  list head = NULL, tail = NULL, n;
  int carry = 0, s;

  while (a != NULL || b != NULL || carry != 0) {
    s = carry;
    if (a != NULL) { s += a->element; a = a->next; }
    if (b != NULL) { s += b->element; b = b->next; }
    carry = s / 10;
    n = cons(s % 10, NULL);
    if (tail == NULL) { head = n; } else { tail->next = n; }
    tail = n;
  }
  if (head == NULL) {
    head = cons(0, NULL);      /* 0 + 0 のとき */
  }
  return head;
}"""),
  ("フィボナッチ数は「直前の 2 つ」さえ覚えていればよい。"
   "<span class=\"kw\">a = F(k-2)</span>、<span class=\"kw\">b = F(k-1)</span> として、"
   "<span class=\"kw\">t = a + b</span> を作り、<span class=\"kw\">a</span> を捨てて "
   "<span class=\"kw\">a = b; b = t;</span> とずらす。"
   "<span class=\"u\">捨てる a は必ず <span class=\"kw\">free_list</span> すること</span>"
   "(これを忘れると n = 10000 では数百万個の節点が残り、メモリを使い果たす)。",
   """  a = cons(0, NULL);            /* a = F(0) = 0 */
  b = cons(1, NULL);            /* b = F(1) = 1 */

  for (k = 2; k <= n; ++k) {
    t = add(a, b);
    free_list(a);               /* もう使わない F(k-2) を解放する */
    a = b;
    b = t;
  }"""),
  ("ループを抜けたとき <span class=\"kw\">b</span> が F(n) である。"
   "<span class=\"kw\">a</span> (= F(n−1)) は不要なので解放してから、"
   "<span class=\"kw\">b</span> を反転して出力する。", None),
  ("<span class=\"u\">n = 0 と n = 1 は特別扱いが必要かどうか確かめよう。</span>"
   "n = 1 ならループは 1 回も回らず <span class=\"kw\">b</span> = F(1) = 1 で正しい。"
   "n = 0 のときは <span class=\"kw\">a</span> = F(0) = 0 が答えなので、"
   "<span class=\"kw\">b</span> を解放して <span class=\"kw\">a</span> を出力する分岐を入れておく。",
   """  if (n == 0) {
    free_list(b);
    print_and_free(a);
    return 0;
  }"""),
 ],
 "src": "kai6/prog6.c",
}

# -------------------------------------------------------------- 問題7
Q7 = {
 "head": '<h3 class="q">問題 7　階乗</h3>',
 "body": """
<p>標準入力から与えられる整数 n に対し、階乗 n! = 1 × 2 × ⋯ × n を求めて標準出力に出力するプログラムを作成せよ。
<span class="u">ただし 0 ≤ n ≤ 1000 とし、0! = 1 とする。</span>1000! は 2568 桁あるので、問題5 と同じく
<span class="u">10 進 4 桁を 1 節点とする 10000 進のリスト</span>で数を表すこと。</p>
<p>問題5 の掛け算をそのまま使ってもよいが、<span class="u">ここで掛ける相手は n ≤ 1000 の小さな整数である</span>。
リストどうしの掛け算は長さの積に比例する時間がかかるのに対し、
「リスト全体を <span class="kw">int</span> 型の値 k 倍する」専用の関数を作れば、
リストの長さに比例する時間で済む。1000 回の掛け算を行うので、この差は大きい。</p>
""",
 "skeleton": None,
 "examples": [("0\n", None), ("1\n", None), ("5\n", None), ("20\n", "20! は 64 ビット整数でちょうど表せる限界に近い値である。"),
              ("50\n", None)],
 "prog": "kai6/p7",
 "steps": [
  ("「リストを k 倍する」関数を考える。各節点について "
   "<span class=\"kw\">v = element × k + carry</span> を計算し、"
   "<span class=\"kw\">element = v % BASE</span>、<span class=\"kw\">carry = v / BASE</span> とすればよい。"
   "<span class=\"u\">v の最大値は 9999×10000 + 9999 ≒ 10<sup>8</sup> で <span class=\"kw\">int</span> に収まる</span>"
   "(k ≤ 10000 ならば安全である)。", None),
  ("この関数は<span class=\"u\">リストをその場で書き換える</span>ので、新しいリストを作らない。"
   "必要なのは「桁が増えたときだけ節点を足す」ことだけなので、メモリの無駄がない。"
   "最後の節点を覚えておき、繰り上がりが残っていればそこに繋ぐ。",
   """void multiply_by_int(list a, int k)
{
  list p, last = NULL;
  int carry = 0, v;

  for (p = a; p != NULL; p = p->next) {
    v = p->element * k + carry;
    p->element = v % BASE;
    carry = v / BASE;
    last = p;                    /* 最後の節点を覚えておく */
  }
  while (carry != 0) {           /* 桁が増える分だけ節点を追加する */
    last->next = cons(carry % BASE, NULL);
    last = last->next;
    carry /= BASE;
  }
}"""),
  ("あとは <span class=\"kw\">main</span> で 1 から順に掛けていくだけである。"
   "初期値は <span class=\"kw\">cons(1, NULL)</span>、つまり 1 である。"
   "k = 1 を掛けても何も変わらないので、ループは k = 2 から始めてよい。",
   """  a = cons(1, NULL);             /* 0! = 1 */
  for (k = 2; k <= n; ++k) {
    multiply_by_int(a, k);
  }"""),
  ("n = 0 と n = 1 のときはループが 1 回も回らず、答えは 1 である。"
   "特別扱いが要らないことを確認しよう。", None),
  ("出力は問題5 と同じで、反転してから<span class=\"u\">最上位だけ <span class=\"kw\">%d</span>、"
   "以降は <span class=\"kw\">%04d</span></span> で出力する。"
   "この問題では上位に 0 の節点ができることはないが、念のため "
   "<span class=\"kw\">trim_zeros</span> を呼んでおいても害はない。", None),
 ],
 "src": "kai6/prog7.c",
}

PROBLEMS6 = [Q1, Q2, Q3, Q4, Q5, Q6, Q7]
