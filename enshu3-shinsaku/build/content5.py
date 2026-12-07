# -*- coding: utf-8 -*-
from render import code_block, plain_block, examples_table, read_src, esc

NODE_DECL = """struct node {
  elementtype element;
  struct node *next;
};

typedef struct node* list;"""

INTRO = """
<h2 class="kai">第5回　連結リスト<span class="sub">— 節点をポインタでつないでデータを並べる —</span></h2>

<h3 class="sec">この回のねらい</h3>
<p>配列には「実行中に長さを変えられない」「挿入や削除のたびに要素をずらさなければならない」という
2 つの欠点がある。これを解決するのが<strong>連結リスト</strong> (linked list) である。
要素を連続したメモリに置く代わりに、要素ごとに別々にメモリを確保し、
「次の要素のアドレス」を各要素に持たせることで並び順を表す。
要素と次のアドレスを組にしたものを<strong>節点</strong> (node) とよび、次のように宣言する。</p>
""" + code_block(NODE_DECL) + """
<p><span class="kw">elementtype</span> は要素の型で、格納したい要素に応じて
<span class="kw">typedef int elementtype;</span> などと適宜 typedef すればよい。
また <span class="kw">typedef struct node* list;</span> により、
「節点へのポインタ」を <span class="kw">list</span> 型として扱える。
<span class="kw">list</span> 型の変数 <span class="kw">x</span> に対し
<span class="kw">x-&gt;next</span> も <span class="kw">list</span> 型であり、
「次の要素以降のリスト」を表す。</p>
<p>最後の節点の <span class="kw">next</span> には定数 <span class="kw">NULL</span> を入れる。
<span class="kw">NULL</span> は絶対に使われないアドレスとして定義されているので、
<span class="kw">next</span> が <span class="kw">NULL</span> であることは
「次の要素がない」という意味になる。</p>

<h3 class="sec">注意事項</h3>
<ul>
<li>プログラムの形式が指定されている場合には、<span class="u">それに従うこと</span>。
従わなくても正しい出力が得られることはあるが、ここでは形式も採点対象とみなす。</li>
<li>問題文中の<span class="u">下線</span>は、注意点や制約などを示しているので気をつけて読むこと。</li>
<li><span class="u">問題4 と問題7 では、不要になった節点のメモリを <span class="kw">free()</span> で必ず解放すること</span>。
どこからもたどれないメモリが残ってしまうことをメモリリークという。</li>
<li>各問題には【誘導】がついている。まず自力で考え、行き詰まったら誘導を順に読むとよい。
最後に【完成コード】があるので、自分の答えと見比べること。</li>
</ul>
"""

# ---------------------------------------------------------------- 問題1
Q1_MAIN = """int main() {
  int i;
  char buf[128];
  list l = NULL;
  while (fgets(buf, sizeof(buf), stdin) != NULL) {
    sscanf(buf, "%d", &i);
    l = cons(i, l);
  }
  printf("sum=%d length=%d\\n", sum_list(l), length(l));
  print_list(l);
  return 0;
}"""

Q1 = {
 "head": '<h3 class="q">問題 1　頭のない連結リストと基本操作</h3>',
 "body": """
<p>節点を表す構造体 <span class="kw">node</span> を用意して、連結リストを操作する以下の 4 つの関数を定義せよ。
この問題では要素の型は <span class="kw">int</span> とするので、
<span class="kw">typedef</span> を用いて <span class="kw">elementtype</span> を適切に設定すること。</p>
<ul>
<li><span class="kw">list cons(elementtype e, list l);</span><br>
    リスト <span class="kw">l</span> の先頭に <span class="kw">e</span> を追加したリストを返す関数。
    <span class="u">この関数の定義では <span class="kw">malloc</span> を用いて構造体 <span class="kw">node</span> のメモリを確保するものとする。</span></li>
<li><span class="kw">int length(list l);</span><br>リスト <span class="kw">l</span> の長さ (要素の数) を返す関数。</li>
<li><span class="kw">int sum_list(list l);</span><br>リスト <span class="kw">l</span> に含まれる要素の総和を返す関数。</li>
<li><span class="kw">void print_list(list l);</span><br>
    リスト <span class="kw">l</span> に含まれる要素を先頭から順に <span class="kw">[</span> と <span class="kw">]</span> で挟んで標準出力に出力し、最後に改行する関数。</li>
</ul>
<p>標準入力として与えられるのは複数行に渡る文字列で、各行につき 1 つの整数値 (<span class="kw">int</span> 型で表される範囲) が含まれている。
作成すべきプログラムは、空のリストから始めて、入力された整数値を関数 <span class="kw">cons</span> を用いて順にリストの先頭に追加していき、
入力が終わったら、標準出力の 1 行目に <span class="kw">sum=</span>総和 <span class="kw">length=</span>長さ を表示し、
2 行目にリストの内容を <span class="kw">print_list</span> を用いて出力する。
<span class="u">提出するプログラムの main 関数部分は次に示すものとし、この部分は変更せずに構造体や関数などの定義を追加して作成せよ。</span></p>
""",
 "skeleton": Q1_MAIN,
 "examples": [("1\n2\n3\n", None), ("-11\n3\n1\n4\n2\n", "先頭に追加していくので、入力された順とは逆順にリストが並ぶことを確認しよう。")],
 "prog": "kai5/p1",
 "steps": [
  ("まず型を用意する。要素は <span class=\"kw\">int</span> なので <span class=\"kw\">typedef int elementtype;</span> と書き、"
   "続けて構造体 <span class=\"kw\">node</span> と <span class=\"kw\">list</span> 型を宣言する。"
   "<span class=\"kw\">malloc</span> を使うので <span class=\"kw\">&lt;stdlib.h&gt;</span> のインクルードも忘れないこと。",
   """#include <stdio.h>
#include <stdlib.h>

typedef int elementtype;

struct node {
  elementtype element;
  struct node *next;
};

typedef struct node* list;"""),
  ("<span class=\"kw\">cons</span> は「節点を 1 つ作って、その next を元のリストに向ける」だけでよい。"
   "<span class=\"kw\">malloc(sizeof(struct node))</span> で 1 節点分のメモリを確保し、"
   "<span class=\"kw\">element</span> に <span class=\"kw\">e</span> を、<span class=\"kw\">next</span> に <span class=\"kw\">l</span> を入れて、そのアドレスを返す。",
   """list cons(elementtype e, list l)
{
  list n;

  n = (list)malloc(sizeof(struct node));
  if (n == NULL) {
    exit(1);
  }
  n->element = e;
  n->next = l;
  return n;
}"""),
  ("<span class=\"kw\">length</span> は「<span class=\"kw\">NULL</span> になるまで <span class=\"kw\">next</span> をたどる」という"
   "リスト操作の基本形である。この形はこのあと何度も使うので覚えてしまうとよい。",
   """int length(list l)
{
  int n = 0;
  list p;

  for (p = l; p != NULL; p = p->next) {
    ++n;
  }
  return n;
}"""),
  ("<span class=\"kw\">sum_list</span> も同じ形で、数える代わりに <span class=\"kw\">element</span> を足していく。",
   """int sum_list(list l)
{
  int s = 0;
  list p;

  for (p = l; p != NULL; p = p->next) {
    s += p->element;
  }
  return s;
}"""),
  ("<span class=\"kw\">print_list</span> も同じ形。要素の型が <span class=\"kw\">int</span> なので "
   "<span class=\"kw\">%d</span> を使う。<span class=\"u\">最後に改行を出力するのを忘れないこと。</span>"
   "この関数は <span class=\"kw\">elementtype</span> に応じて書き換える必要がある点に注意せよ (問題3 以降で <span class=\"kw\">char</span> 版を作る)。",
   """void print_list(list l)
{
  list p;

  for (p = l; p != NULL; p = p->next) {
    printf("[%d]", p->element);
  }
  printf("\\n");
}"""),
  ("最後に、指定された <span class=\"kw\">main</span> 関数をそのまま書き写せば完成である。"
   "<span class=\"kw\">main</span> は読み込んだ値を次々と<strong>先頭に</strong>追加するので、"
   "出力されるリストは入力と逆順になる。これが <span class=\"kw\">cons</span> の性質であることを確認しよう。", None),
 ],
 "src": "kai5/prog1.c",
}

# ---------------------------------------------------------------- 問題2
Q2_MAIN = """int main() {
  int i;
  char buf[128];
  list l, last;
  /* ※ここで l を「頭」のある空リストとして適切に初期化する */
  last = l;
  while (fgets(buf, sizeof(buf), stdin) != NULL) {
    sscanf(buf, "%d", &i);
    last->next = cons(i, NULL);
    last = last->next;
  }
  printf("max=%d\\n", max_list(l));
  print_list(l);
  return 0;
}"""

Q2 = {
 "head": '<h3 class="q">問題 2　「頭」のある連結リスト</h3>',
 "body": """
<p>問題1 の <span class="kw">main</span> 関数では <span class="kw">cons</span> によって先頭に次々と追加するため、
入力とは逆順に要素が並んだリストができてしまった。入力と同じ順序で並んだリストを作るには、
常に最後の節点を覚えておいてその <span class="kw">next</span> として新たな要素を追加すればよい。
しかしリストが空の場合は節点が 1 つもないので「最後の節点」が存在せず、
ナルポインタ <span class="kw">NULL</span> に対して <span class="kw">next</span> を参照しようとしてエラーになってしまう。</p>
<p>そこで、ダミーの節点を先頭に追加した「<strong>頭</strong>」のあるリストを考える。空リストは頭となる節点だけからなるリストで、
その節点の <span class="kw">next</span> が <span class="kw">NULL</span> となっている。
<span class="u">頭の節点 (node) のメンバ element はリストの要素ではなく、通常は値を代入せずに使われるため、
間違って参照してしまうとセグメンテーション違反となることがあるので注意せよ。</span></p>
<p>「頭」のある連結リストを操作する次のプログラムを完成させよ。要素の型は <span class="kw">int</span> とする。
関数 <span class="kw">max_list</span> はリストに含まれる要素の最大値を返す関数で、
<span class="u">要素は必ず 1 個以上あるものと仮定してよい</span>。
関数 <span class="kw">print_list</span> は問題1 と同じ形式で出力するが、<span class="u">頭の節点は出力しないように定義し直すこと</span>。
<span class="u">作成すべきプログラムは、以下の main 関数 (5 行目を適切に埋める。1 行でなくてもよい) を含むプログラムとする。</span></p>
""",
 "skeleton": Q2_MAIN,
 "examples": [("1\n2\n3\n", None), ("-11\n3\n1\n4\n2\n", "問題1 と異なり、作成するリストの要素の順序が入力の順序と同じになる。")],
 "prog": "kai5/p2",
 "steps": [
  ("5 行目で作るべきものは「頭だけがあって要素が 0 個のリスト」である。"
   "つまり節点を 1 つ作り、その <span class=\"kw\">next</span> を <span class=\"kw\">NULL</span> にすればよい。"
   "これは <span class=\"kw\">cons</span> を使えば 1 行で書ける。"
   "<span class=\"kw\">element</span> には何を入れてもよい (使わない) ので、ここでは 0 を入れている。",
   """  l = cons(0, NULL);  /* 頭のみからなる空リストを作る (element は使わない) */"""),
  ("この初期化のあと <span class=\"kw\">last = l;</span> となるので、"
   "<span class=\"kw\">last-&gt;next = cons(i, NULL);</span> は「頭の次に最初の要素を付ける」ことになり、"
   "以降は <span class=\"kw\">last</span> が常に最後の節点を指す。空リストの特別扱いが不要になった点を確認しよう。", None),
  ("<span class=\"kw\">max_list</span> は<span class=\"u\">頭を飛ばして</span>たどる。"
   "最初の要素は <span class=\"kw\">l-&gt;next-&gt;element</span> なので、これを初期値にして "
   "<span class=\"kw\">l-&gt;next-&gt;next</span> から比較していけばよい。"
   "<span class=\"u\">頭の element は参照しないこと。</span>",
   """int max_list(list l)
{
  int m;
  list p;

  m = l->next->element;            /* 頭の次が最初の要素 */
  for (p = l->next->next; p != NULL; p = p->next) {
    if (p->element > m) {
      m = p->element;
    }
  }
  return m;
}"""),
  ("<span class=\"kw\">print_list</span> も同様に、開始を <span class=\"kw\">l</span> ではなく "
   "<span class=\"kw\">l-&gt;next</span> にするだけでよい。これが「頭に対応させる」ということである。",
   """void print_list(list l)
{
  list p;

  for (p = l->next; p != NULL; p = p->next) {
    printf("[%d]", p->element);
  }
  printf("\\n");
}"""),
  ("<span class=\"kw\">cons</span>、構造体、<span class=\"kw\">typedef</span> は問題1 とまったく同じものを使えばよい。", None),
 ],
 "src": "kai5/prog2.c",
}

# ---------------------------------------------------------------- 問題3
Q3_HINT = """int main() {
  char c, buf[128];
  int i;
  list l;
  /* ※ここでリスト l を適切に初期化 */
  fgets(buf, sizeof(buf), stdin);               /* ← 1 行目を buf に読み込み */
  for (i = 0; (c = buf[i]) != '\\n'; ++i) {      /* ← 1 文字ずつ処理する for 文 */
    /* ※ここで c をリスト l の末尾に挿入 */
  }
  /* ※ここでリスト l の中身を出力 */
  while (fgets(buf, sizeof(buf), stdin) != NULL) { /* ← 2 行目以降を順に buf に読み込み */
    sscanf(buf, "%d %c", &i, &c);
    /* ※ここでリスト l の i 番目に c を挿入 */
    /* ※ここでリスト l の中身を出力 */
  }
  return 0;
}"""

Q3 = {
 "head": '<h3 class="q">問題 3　先頭への挿入関数 insert</h3>',
 "body": """
<p>頭のある連結リストに対し、先頭に節点を挿入する関数</p>
""" + code_block("void insert(list l, elementtype e);") + """
<p>を定義せよ。この関数は先頭に挿入する関数であるが、リスト <span class="kw">l</span> の先頭の次に挿入したい場合は
<span class="kw">insert(l-&gt;next, e)</span>、さらにその次に挿入したい場合は <span class="kw">insert(l-&gt;next-&gt;next, e)</span>
のようにすれば、先頭以外の位置にも挿入することができる。</p>
<p>この問題では要素の型は <span class="kw">char</span> 型とする。作成すべきプログラムは、標準入力の 1 行目に与えられる文字列から
<span class="kw">char</span> 型のリストを作成し、以降の入力の各行に与えられる「位置」と「アルファベット 1 文字」に対し、
その位置にその文字を挿入するプログラムを作成せよ。「位置」は整数値で与えられ、0 番目が先頭を表すものとする。
<span class="u">ただし、「位置」がその時点でのリストの長さより大きい場合には、何も挿入しないものとする</span>
(位置がちょうどリストの長さに等しい場合は末尾への挿入となる)。
また、標準出力には、標準入力から 1 行入力されるごとに、その時点でのリストの内容を先頭から順に文字列として並べたものと改行文字を出力する。
入力は 2 行以上あるものと仮定してよい。
<span class="u">なお、作成するプログラムの形式は問わないが、1 行目の入力は必ずリスト (先述の list 型、頭の有無は問わない) に格納すること。</span>
ヒントとして、main 関数の例を示したので参考にするとよい。</p>
""",
 "skeleton": None,
 "hint_label": "ヒント　指定された入力を処理する main 関数は以下のように定義できる。※印のあるコメントの部分を適切なプログラム片で置き換えればよい。",
 "hint_code": Q3_HINT,
 "examples": [("ink\n0 L\n42 d\n4 e\n", "3 行目の 42 はその時点でのリストの長さ 4 より大きいので何も挿入されない。"),
              ("Big\n2 n\n4 o\n6 X\n", "4 行目の 6 はリストの長さ 5 より大きいので何も挿入されない。")],
 "prog": "kai5/p3",
 "steps": [
  ("要素の型を <span class=\"kw\">char</span> にする。それ以外の構造体・<span class=\"kw\">list</span> 型の宣言は問題1 と同じである。"
   "頭のある空リストを作る関数も用意しておくと便利である。",
   """typedef char elementtype;

list make_list(void)        /* 頭のみからなる空リストを作る */
{
  list l;

  l = (list)malloc(sizeof(struct node));
  if (l == NULL) {
    exit(1);
  }
  l->next = NULL;
  return l;
}"""),
  ("<span class=\"kw\">insert(l, e)</span> は「<span class=\"kw\">l</span> の指す節点と、その次の節点の間に割り込む」操作である。"
   "新しい節点 <span class=\"kw\">n</span> を作り、<span class=\"u\">先に <span class=\"kw\">n-&gt;next = l-&gt;next;</span> として"
   "元の続きを保存してから</span> <span class=\"kw\">l-&gt;next = n;</span> とする。順序を逆にすると元の続きを見失うので注意。",
   """void insert(list l, elementtype e)
{
  list n;

  n = (list)malloc(sizeof(struct node));
  if (n == NULL) {
    exit(1);
  }
  n->element = e;
  n->next = l->next;   /* 先に元の続きを保存してから */
  l->next = n;         /* つなぎ替える */
}"""),
  ("次に「<span class=\"kw\">i</span> 番目に挿入する」関数を作る。"
   "<span class=\"kw\">insert(p, e)</span> は <span class=\"kw\">p</span> の<strong>次</strong>に挿入するので、"
   "頭から <span class=\"kw\">i</span> 回 <span class=\"kw\">next</span> をたどった節点を <span class=\"kw\">p</span> とすればよい。"
   "<span class=\"u\">位置がリストの長さより大きいときは何もしない</span>ので、先に長さを調べて判定する。"
   "長さを求める <span class=\"kw\">length</span> は頭を飛ばして数える版を使う。",
   """int length(list l)          /* 頭を除いた要素の数 */
{
  int n = 0;
  list p;

  for (p = l->next; p != NULL; p = p->next) {
    ++n;
  }
  return n;
}

void insert_at(list l, int i, elementtype e)
{
  list p = l;
  int k;

  if (i < 0 || i > length(l)) {
    return;                      /* 何もしない */
  }
  for (k = 0; k < i; ++k) {
    p = p->next;
  }
  insert(p, e);
}"""),
  ("出力用の関数は <span class=\"kw\">elementtype</span> が <span class=\"kw\">char</span> になったので、"
   "<span class=\"kw\">printf(\"[%d]\", ...)</span> ではなく <span class=\"kw\">putchar</span> で 1 文字ずつ出し、"
   "最後に改行する形に書き換える。",
   """void print_list(list l)
{
  list p;

  for (p = l->next; p != NULL; p = p->next) {
    putchar(p->element);
  }
  putchar('\\n');
}"""),
  ("1 行目をリストに格納する部分は、ヒントの <span class=\"kw\">for</span> 文の添字 <span class=\"kw\">i</span> が"
   "そのまま「今まで入れた文字数」= 末尾の位置になっていることを使うと、<span class=\"kw\">insert_at(l, i, c)</span> の 1 行で書ける。"
   "<span class=\"kw\">fgets</span> の戻り値を確かめておくと、入力が無いときでも安全である。",
   """  l = make_list();
  if (fgets(buf, sizeof(buf), stdin) == NULL) {
    buf[0] = '\\n';
    buf[1] = '\\0';
  }
  for (i = 0; (c = buf[i]) != '\\n' && c != '\\0'; ++i) {
    insert_at(l, i, c);          /* i はその時点の長さ = 末尾の位置 */
  }
  print_list(l);"""),
  ("2 行目以降は <span class=\"kw\">sscanf(buf, \"%d %c\", &amp;i, &amp;c);</span> で位置と文字を読み、"
   "<span class=\"kw\">insert_at(l, i, c);</span> してから <span class=\"kw\">print_list(l);</span> すればよい。"
   "<span class=\"u\">書式の <span class=\"kw\">%d</span> と <span class=\"kw\">%c</span> の間の空白は、"
   "数値の後ろの空白を読み飛ばすために必要である</span> (これがないと空白文字が <span class=\"kw\">c</span> に入ってしまう)。", None),
 ],
 "src": "kai5/prog3.c",
}

# ---------------------------------------------------------------- 問題4
Q4 = {
 "head": '<h3 class="q">問題 4　先頭の削除関数 delete</h3>',
 "body": """
<p>頭のある連結リストに対し、先頭の節点を削除する関数</p>
""" + code_block("void delete(list l);") + """
<p>を定義せよ。この関数は、<span class="u">空リストに対しては何も削除しないものとする</span>。この関数は先頭を削除する関数であるが、
リスト <span class="kw">l</span> の先頭の次を削除したい場合は <span class="kw">delete(l-&gt;next)</span> とすればよい。
<span class="u">なお、削除の際にどこからもたどることができないメモリが残ってしまうこと (メモリリーク) が起こらないように、
不要になった節点のメモリは free 関数によって必ず解放する必要がある。</span></p>
<p>この問題では要素の型は <span class="kw">char</span> 型とする。作成すべきプログラムは、標準入力の 1 行目に与えられる文字列から
<span class="kw">char</span> 型のリストを作成し、以降の入力の各行に与えられる 1 文字に対し、
<span class="u">その文字がリストの中で最初に現れる位置の節点を削除する</span>プログラムを作成せよ。
<span class="u">その文字がリストの中に 1 つも無い場合には、何も削除しないものとする。</span>
また、標準出力には、標準入力から 1 行入力されるごとに、その時点でのリストの内容を先頭から順に文字列として並べたものと改行文字を出力する。
なお、作成するプログラムの形式は問わないが、<span class="u">1 行目の入力は必ずリスト (先述の list 型) に格納すること</span>。
問題3 のヒントの main 関数を参考にするとよい。</p>
""",
 "skeleton": None,
 "examples": [("banana\na\nn\nb\na\n", "毎回「最初に現れた」ものだけが削除される点に注意。"),
              ("Bingo\nn\no\nB\nz\n", "最後の z はリストに無いので何も削除されない。")],
 "prog": "kai5/p4",
 "steps": [
  ("まず 1 行目を<strong>入力と同じ順で</strong>リストに格納したい。問題2 と同じく、"
   "最後の節点を指すポインタ <span class=\"kw\">p</span> を用意して、"
   "<span class=\"kw\">insert(p, c);</span> のあと <span class=\"kw\">p = p-&gt;next;</span> とすれば末尾に追加していける。",
   """  l = make_list();
  p = l;                       /* p は常に最後の節点を指す */
  for (i = 0; (c = buf[i]) != '\\n' && c != '\\0'; ++i) {
    insert(p, c);
    p = p->next;
  }"""),
  ("<span class=\"kw\">delete(l)</span> は「<span class=\"kw\">l</span> の次の節点を外す」操作である。"
   "外す節点を <span class=\"kw\">p</span> として覚えてから <span class=\"kw\">l-&gt;next = p-&gt;next;</span> でつなぎ替え、"
   "<span class=\"u\">最後に <span class=\"kw\">free(p)</span> で必ず解放する</span>。"
   "<span class=\"kw\">free</span> してから <span class=\"kw\">p-&gt;next</span> を読むと解放済みメモリの参照になるので、順序に注意。",
   """void delete(list l)
{
  list p = l->next;

  if (p == NULL) {
    return;                    /* 空リストなので何も削除しない */
  }
  l->next = p->next;           /* 先につなぎ替えてから */
  free(p);                     /* 解放する */
}"""),
  ("次に「文字 <span class=\"kw\">e</span> が最初に現れる節点を削除する」関数を作る。"
   "<span class=\"kw\">delete(p)</span> は <span class=\"kw\">p</span> の<strong>次</strong>を消すので、"
   "探すべきは「<span class=\"kw\">p-&gt;next-&gt;element</span> が <span class=\"kw\">e</span> であるような <span class=\"kw\">p</span>」である。"
   "見つかったら削除して <span class=\"kw\">return</span> する。最後まで見つからなければ何もしない。",
   """void delete_first(list l, elementtype e)
{
  list p;

  for (p = l; p->next != NULL; p = p->next) {
    if (p->next->element == e) {
      delete(p);
      return;                  /* 最初の 1 つだけ削除する */
    }
  }
}"""),
  ("2 行目以降の読み込みは <span class=\"kw\">sscanf(buf, \"%c\", &amp;c);</span> でよい。"
   "<span class=\"u\">ここでは書式の先頭に空白を置かないこと。</span>空白を置くと空白文字そのものを読み飛ばしてしまう。",
   """  while (fgets(buf, sizeof(buf), stdin) != NULL) {
    sscanf(buf, "%c", &c);
    delete_first(l, c);
    print_list(l);
  }"""),
  ("最後にリスト全体を解放する関数も用意しておくとよい。"
   "<span class=\"u\">次の節点を先に覚えてから free すること</span>を忘れないように。",
   """void free_list(list l)
{
  list p = l, q;

  while (p != NULL) {
    q = p->next;               /* 先に次を覚えてから */
    free(p);
    p = q;
  }
}"""),
 ],
 "src": "kai5/prog4.c",
}

# ---------------------------------------------------------------- 問題5
Q5 = {
 "head": '<h3 class="q">問題 5　角括弧で挟まれた部分を逆順にする</h3>',
 "body": """
<p>標準入力から与えられる文字列を連結リストに格納し、<span class="kw">[</span> と <span class="kw">]</span> で挟まれた部分を
<strong>逆順</strong>に並べ替えるプログラムを作成せよ。角括弧そのものはリストから取り除く。
たとえば <span class="kw">ab[cde]f</span> であれば、
<span class="kw">'a','b','[','c','d','e',']','f'</span> の 8 つを要素とする連結リストが生成され、
このプログラムにより <span class="kw">'a','b','e','d','c','f'</span> の 6 つを要素とする連結リストに変形される。</p>
<p>問題文から明らかかもしれないが、この問題でも要素の型は <span class="kw">char</span> 型である。作成すべきプログラムは、
標準入力から改行までの文字列を読み込み、各文字を <span class="kw">char</span> 型のリストに格納し、上で示した節点の移動を行い、
そのリストの要素を順に標準出力に出力する。
<span class="u">入力される文字列の開き括弧と閉じ括弧は正しく対応しており、括弧は入れ子になっていないものと仮定してよい。
また、括弧が現れない場合もあるので注意せよ。</span></p>
<p>作成するプログラムの形式は問わないが、<span class="u">1 行目の入力は必ずリスト (先述の list 型、頭の有無は問わない) に格納すること。
また、節点の移動は next の繋ぎ換えで実現するものとし、入力の文字列をリストに格納した後で、
節点を新たに導入したり節点の element を書き換えたりしてはならない。</span>
入力として与えられる文字列は最後に改行文字を含む文字列で、改行文字を除き 126 文字以下とする。</p>
""",
 "skeleton": None,
 "examples": [("ab[cde]f\n", None), ("x[ab]y[cd]z\n", "括弧が複数あってもそれぞれが独立に逆順になる。"),
              ("[Hello] World!\n", None)],
 "prog": "kai5/p5",
 "steps": [
  ("<span class=\"u\">新しい節点を作ってはいけない</span>ので、「出力用のリストを作ってコピーする」方法は使えない。"
   "代わりに、元のリストの節点を 1 つずつ外しながら、結果のリストの<strong>末尾</strong>に繋いでいく。"
   "そのために、結果の末尾を指す <span class=\"kw\">tail</span> を用意する。最初は頭 <span class=\"kw\">l</span> を指しておく。", None),
  ("「逆順にする」のは実は簡単である。節点を末尾に繋ぐと元の順序のままだが、"
   "<strong>先頭に繋ぐ</strong>と逆順になる。そこで括弧の内側では、作業用のリスト <span class=\"kw\">rev</span> の先頭に繋いでいく。"
   "これは <span class=\"kw\">cons</span> と同じ操作を、新しい節点を作らずに行っていることになる。",
   """      p->next = rev;           /* 先頭に繋ぐことで逆順になる */
      rev = p;"""),
  ("全体の流れは次の 4 通りの場合分けになる。<span class=\"kw\">in</span> は「今は括弧の内側か」を表す変数である。",
   """  /* c は p->element、in は括弧の内側かどうか */
  if (c == '[')       in = 1, rev = NULL, free(p);   /* 括弧は外す */
  else if (c == ']')  in = 0, rev を tail に繋ぐ, free(p);
  else if (in)        p を rev の先頭に繋ぐ;         /* 逆順に貯める */
  else                p を tail の後ろに繋ぐ;        /* そのままの順 */"""),
  ("<span class=\"u\">繰り返しの中で <span class=\"kw\">p-&gt;next</span> を書き換えてしまうので、"
   "ループの先頭で必ず次の節点を <span class=\"kw\">next</span> に覚えておくこと。</span>"
   "これを忘れると次に進めなくなる (あるいは無限ループになる)。",
   """  while (p != NULL) {
    next = p->next;            /* 必ず先に次を覚える */
    c = p->element;
    ...
    p = next;
  }"""),
  ("<span class=\"kw\">]</span> に出会ったら、貯めておいた <span class=\"kw\">rev</span> を先頭から順に "
   "<span class=\"kw\">tail</span> の後ろへ繋いでいく。<span class=\"kw\">rev</span> はすでに逆順に並んでいるので、"
   "そのまま前から繋げばよい。ここでも<span class=\"u\">次を先に覚えてから</span>繋ぎ換える。",
   """      while (rev != NULL) {
        tail->next = rev;
        tail = rev;
        rev = rev->next;       /* rev->next はまだ壊していないので先に進める */
      }
      tail->next = NULL;"""),
  ("最後に <span class=\"kw\">tail-&gt;next = NULL;</span> として結果のリストを閉じる。"
   "これを忘れると、最後に繋いだ節点の <span class=\"kw\">next</span> が元のままになっていて、"
   "リストが輪になったり、すでに <span class=\"kw\">free</span> した節点を指したりしてしまう。", None),
 ],
 "src": "kai5/prog5.c",
}

# ---------------------------------------------------------------- 問題6
Q6 = {
 "head": '<h3 class="q">問題 6　循環リスト</h3>',
 "body": """
<p>連結リストにおいて、末尾の節点の <span class="kw">next</span> として <span class="kw">NULL</span> を置く代わりに
先頭の節点のアドレスを入れたものを<strong>循環リスト</strong>という。たとえば、"春" の次が "夏"、"夏" の次が "秋"、
"秋" の次が "冬"、"冬" の次が "春" に戻るようなリスト構造を作ることができる。
循環リストは、どの節点からも (同じリストに含まれる) 他の全ての節点にたどり着くことができるため、
OS のプロセスの管理などにも用いられている。通常の連結リストと循環リストの違いは、
末尾の節点の <span class="kw">next</span> が <span class="kw">NULL</span> であるか先頭の節点を指すかの違いだけであるため、
これまでと同じ構造体 <span class="kw">node</span> を用いて循環リストを実現することが可能である。
<span class="u">ただし、この問題では頭のないリストを考え、要素は必ず 1 個以上あるものと仮定してよい。</span></p>
<p>この問題では<span class="u">要素の型は <span class="kw">int</span> 型</span>とする。標準入力から与えられるのは複数行に渡る
(1 行以上の) 文字列で、各行につき 1 つの整数値が含まれている。作成すべきプログラムは、入力の文字列を順に格納した循環リストを作成し、
<span class="u">格納した整数の最小値を要素とする節点のうち最も先に現れた節点から順に</span>、再び同じ節点に戻るまで、
整数値を <span class="kw">&lt;</span> と <span class="kw">&gt;</span> で挟んで標準出力に出力するプログラムである。
プログラムの形式は問わないが、構造体 <span class="kw">node</span> を用いて循環リストを作成するものとし、
<span class="u">循環リストの内容を順に出力する際には、回数を数えて終了を判定するのではなく同じ節点に戻ったかどうかで判定すること。</span></p>
""",
 "skeleton": None,
 "examples": [("1\n3\n5\n2\n4\n", None), ("182\n-8585\n182\n-17\n182\n-9999\n", None),
              ("7\n3\n7\n3\n", "最小値 3 は 2 回現れるが、最も先に現れた方 (2 番目の節点) から出力する。")],
 "prog": "kai5/p6",
 "steps": [
  ("循環リストを作るには、先頭 <span class=\"kw\">head</span> と末尾 <span class=\"kw\">tail</span> の 2 つを覚えておく。"
   "<span class=\"u\">最初の 1 個だけは特別扱い</span>で、自分自身を指す輪にする。",
   """    if (head == NULL) {
      head = n;
      tail = n;
      n->next = n;           /* 要素が 1 つだけの循環リスト */
    } else {
      n->next = head;        /* 末尾の next は先頭を指す */
      tail->next = n;
      tail = n;
    }"""),
  ("最小値の節点は、リストを作りながら同時に探せばよい。"
   "<span class=\"u\">「最も先に現れた」ものが欲しいので、等しいときは更新しない</span>。"
   "つまり <span class=\"kw\">&lt;=</span> ではなく <span class=\"kw\">&lt;</span> で比較する。"
   "(逆に「最も後に現れた」ものが欲しいときは <span class=\"kw\">&lt;=</span> にする。)",
   """    if (minp == NULL || i < minp->element) {
      minp = n;              /* 等しいときは更新しないのがポイント */
    }"""),
  ("出力は「<span class=\"kw\">minp</span> から始めて、<span class=\"kw\">minp</span> に戻るまで」である。"
   "<span class=\"u\">最初から条件を調べると 1 周もせずに終わってしまう</span>ので、"
   "<span class=\"kw\">while</span> ではなく <span class=\"kw\">do ... while</span> を使うこと。"
   "これが「回数ではなく同じ節点に戻ったかで判定する」という指示の意味である。",
   """  p = minp;
  do {
    printf("<%d>", p->element);
    p = p->next;
  } while (p != minp);        /* 同じ節点に戻ったかで終了を判定する */
  printf("\\n");"""),
  ("要素が 1 個のときも正しく動くことを確かめよう。"
   "<span class=\"kw\">p = minp</span> で 1 回出力し、<span class=\"kw\">p = p-&gt;next</span> で自分自身に戻るので、"
   "ちょうど 1 個だけ出力されて終了する。", None),
 ],
 "src": "kai5/prog6.c",
}

# ---------------------------------------------------------------- 問題7
Q7_MAIN = """int main() {
  char buf[128];
  int i;
  struct dlnode *d1, *d2;
  /* ※ここで d1 と d2 が空の双方向リストのダミーの節点を指すように初期化 (d1 と d2 は異なる) */
  while (fgets(buf, sizeof(buf), stdin) != NULL) {
    sscanf(buf, "%d", &i);
    insert(d1, i); /* ← d1 の末尾に i を要素として挿入 */
  }
  print_dllist(d1);      /* ← d1 の内容を出力 */

  split_dllist(d1, d2);  /* ← d1 の負の要素を d2 へ移す */
  print_dllist(d1);      /* ← d1 の内容を出力 */
  print_dllist(d2);      /* ← d2 の内容を出力 */

  /* ※ここで delete 関数を繰り返し用いて、d2 の全ての節点を削除 */
  print_dllist(d2);      /* ← d2 の内容を出力 */
  return 0;
}"""

Q7 = {
 "head": '<h3 class="q">問題 7　双方向リスト</h3>',
 "body": """
<p>これまでの連結リストでは、各節点に次の節点のアドレスの情報をもたせていたが、前の節点のアドレスを知ることはできない。
たとえば、ある特定の節点 <span class="kw">n</span> を削除したい場合には、<span class="kw">n</span> の前の節点の
<span class="kw">next</span> を、<span class="kw">n</span> の次の節点のアドレスで置き換える、という操作が必要となるが、
前の節点を知らないとこの操作を行うことができない。そこで、全ての節点について次の節点も前の節点もわかるように考案されたのが
<strong>双方向リスト</strong> (doubly-linked list) である。双方向リストにおける節点は、以下のような構造体
<span class="kw">dlnode</span> で表現できる。</p>
""" + code_block("""struct dlnode {
  elementtype element;
  struct dlnode *prev, *next;
};""") + """
<p>この問題では、各双方向リストには連結リストの「頭」に相当するダミーの節点があり、ダミーの節点の
<span class="kw">next</span> が先頭の節点で、先頭の節点の <span class="kw">prev</span> がダミーの節点、そして、
ダミーの節点の <span class="kw">prev</span> が末尾の節点で、末尾の節点の <span class="kw">next</span> がダミーの節点となっているものとする。
空リストであれば、ダミーの節点の <span class="kw">next</span> も <span class="kw">prev</span> もダミーの節点自身のアドレスになっている。
構造体 <span class="kw">dlnode</span> のポインタ変数 <span class="kw">d</span> について、
<span class="kw">d-&gt;next-&gt;prev</span> と <span class="kw">d-&gt;prev-&gt;next</span> は常に <span class="kw">d</span> と同じアドレスでなければならない。
<span class="u">この性質は挿入や削除があっても常に成り立つようにする必要がある。</span></p>
<p>この問題では、<span class="u">要素の型を <span class="kw">int</span> 型</span>とし、まず構造体 <span class="kw">dlnode</span> を定義した上で、以下の関数を実装せよ:</p>
<ul>
<li><span class="kw">void insert(struct dlnode *p, elementtype e);</span><br>
    <span class="kw">p</span> の指している節点の <span class="kw">prev</span> に、element として <span class="kw">e</span> を含む節点を挿入する関数。</li>
<li><span class="kw">void delete(struct dlnode *p);</span><br>
    <span class="kw">p</span> の指している節点のみを削除する関数 (<span class="kw">p</span> の前後のポインタを繋ぎ変えて、
    <span class="u">free 関数により削除した節点のメモリを解放する</span>)。</li>
<li><span class="kw">void print_dllist(struct dlnode *d);</span><br>
    <span class="kw">d</span> の指しているダミーの節点から、<span class="kw">next</span> を順にたどって自分自身に戻るまで
    element を <span class="kw">&lt;</span> と <span class="kw">&gt;</span> で挟んで出力し続けたのち、
    <span class="kw">prev</span> を順にたどって自分自身に戻るまで element を <span class="kw">(</span> と <span class="kw">)</span> で挟んで
    出力し続ける関数 (最後に改行)。</li>
<li><span class="kw">void split_dllist(struct dlnode *d1, struct dlnode *d2);</span><br>
    <span class="kw">d1</span> の要素のうち<span class="u">負のもの</span>を、現れる順に <span class="kw">d2</span> の末尾へ移す関数。
    <span class="u">節点を新たに作ったり free したりせず、ポインタの繋ぎ変えだけで行うこと。</span></li>
</ul>
<p>作成すべきプログラムは、構造体 <span class="kw">dlnode</span> のこれらの関数定義を含むものとし、
<span class="kw">main</span> 関数は以下で与える (※印を含むコメント部分は各自で定義すること)。</p>
""",
 "skeleton": Q7_MAIN,
 "examples": [("1\n-2\n3\n-4\n", "4 行目は d2 を空にしたあとの出力なので、改行だけの空行になる。"),
              ("5\n6\n7\n", "負の要素が 1 つもないので d2 は空のままである。"),
              ("-1\n-2\n", "全ての要素が d2 へ移るので d1 が空になる。")],
 "prog": "kai5/p7",
 "steps": [
  ("空の双方向リストは「ダミーが自分自身を指す」状態である。これを作る関数を用意する。"
   "<span class=\"kw\">d-&gt;next-&gt;prev == d</span> と <span class=\"kw\">d-&gt;prev-&gt;next == d</span> が"
   "この状態でも成り立っていることを確認しよう。",
   """struct dlnode *make_dllist(void)
{
  struct dlnode *d;

  d = (struct dlnode *)malloc(sizeof(struct dlnode));
  if (d == NULL) {
    exit(1);
  }
  d->prev = d;
  d->next = d;
  return d;
}"""),
  ("<span class=\"kw\">insert(p, e)</span> は「<span class=\"kw\">p-&gt;prev</span> と <span class=\"kw\">p</span> の間に割り込む」操作である。"
   "<span class=\"u\">4 本のポインタを書き換える必要があり、順序を間違えると元の前の節点を見失う。</span>"
   "新しい節点 <span class=\"kw\">n</span> の 2 本を先に設定してから、周りの 2 本を書き換えるとよい。"
   "ダミーを <span class=\"kw\">p</span> に渡すと、ダミーの前 = 末尾への追加になる点も重要である。",
   """void insert(struct dlnode *p, elementtype e)
{
  struct dlnode *n;

  n = (struct dlnode *)malloc(sizeof(struct dlnode));
  if (n == NULL) {
    exit(1);
  }
  n->element = e;
  n->prev = p->prev;    /* 先に n の 2 本を張る */
  n->next = p;
  p->prev->next = n;    /* それから周りの 2 本を書き換える */
  p->prev = n;
}"""),
  ("<span class=\"kw\">delete(p)</span> は前後を直接つないでから <span class=\"kw\">free</span> する。"
   "双方向リストなら前の節点が <span class=\"kw\">p-&gt;prev</span> ですぐわかるので、2 行で書けてしまう。これが双方向リストの利点である。",
   """void delete(struct dlnode *p)
{
  p->prev->next = p->next;
  p->next->prev = p->prev;
  free(p);
}"""),
  ("<span class=\"kw\">print_dllist</span> は<span class=\"u\">ダミーから始めてダミーに戻るまで</span>たどる。"
   "開始は <span class=\"kw\">d-&gt;next</span>、終了条件は <span class=\"kw\">p != d</span> である。"
   "<span class=\"u\">ダミーの element は値が入っていないので、絶対に出力してはいけない。</span>",
   """void print_dllist(struct dlnode *d)
{
  struct dlnode *p;

  for (p = d->next; p != d; p = p->next) {
    printf("<%d>", p->element);
  }
  for (p = d->prev; p != d; p = p->prev) {
    printf("(%d)", p->element);
  }
  printf("\\n");
}"""),
  ("<span class=\"kw\">split_dllist</span> では、<span class=\"kw\">d1</span> をたどりながら負の節点を外して "
   "<span class=\"kw\">d2</span> の末尾に繋ぐ。<span class=\"u\">外した節点の next は書き換わってしまうので、"
   "必ず先に次の節点を覚えてからループを進めること。</span>"
   "「d2 の末尾に繋ぐ」は <span class=\"kw\">insert</span> と同じ 4 本の付け替えで、"
   "<span class=\"kw\">p</span> を <span class=\"kw\">d2-&gt;prev</span> と <span class=\"kw\">d2</span> の間に入れればよい。",
   """void split_dllist(struct dlnode *d1, struct dlnode *d2)
{
  struct dlnode *p, *q;

  for (p = d1->next; p != d1; p = q) {
    q = p->next;                 /* 先に次の節点を覚えておく */
    if (p->element < 0) {
      p->prev->next = p->next;   /* d1 から外す */
      p->next->prev = p->prev;
      p->prev = d2->prev;        /* d2 の末尾 (ダミーの prev) に繋ぐ */
      p->next = d2;
      d2->prev->next = p;
      d2->prev = p;
    }
  }
}"""),
  ("最後の「<span class=\"kw\">d2</span> の全ての節点を削除」も同じ注意が必要である。"
   "<span class=\"kw\">delete(p)</span> は <span class=\"kw\">p</span> を <span class=\"kw\">free</span> してしまうので、"
   "<span class=\"u\">解放した節点の next を読んではいけない</span>。先に <span class=\"kw\">q = p-&gt;next;</span> としてから削除する。"
   "<span class=\"kw\">main</span> の中にそのまま書く場合は、ブロック <span class=\"kw\">{ }</span> を作って"
   "その先頭で変数を宣言すれば、与えられた宣言部分を書き換えずに済む。",
   """  {
    struct dlnode *p, *q;
    for (p = d2->next; p != d2; p = q) {
      q = p->next;               /* delete する前に次を覚える */
      delete(p);
    }
  }"""),
 ],
 "src": "kai5/prog7.c",
}

PROBLEMS5 = [Q1, Q2, Q3, Q4, Q5, Q6, Q7]
