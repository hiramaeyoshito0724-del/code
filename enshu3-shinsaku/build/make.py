# -*- coding: utf-8 -*-
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from render import code_block, plain_block, examples_table, read_src, build, esc

def render_problem(q):
    h = [q["head"], q["body"]]
    if q.get("skeleton"):
        h.append(code_block(q["skeleton"]))
    h.append(examples_table(q["prog"], q["examples"]))
    if q.get("hint_label"):
        h.append('<div class="note"><strong>ヒント</strong>　' + q["hint_label"] + "</div>")
        h.append(code_block(q["hint_code"]))
    h.append('<h4>【誘導】— 順に読んで、自分のプログラムを完成させよう</h4>')
    for i, (txt, code) in enumerate(q["steps"], 1):
        h.append('<div class="step"><span class="lbl">STEP %d</span>%s</div>' % (i, txt))
        if code:
            h.append(plain_block(code))
    h.append('<h4 class="ans-h">【完成コード】</h4>')
    h.append('<div class="ans">' + code_block(read_src(q["src"]), long=True) + "</div>")
    return "\n".join(h)

def main():
    import content5, content6, content7
    cover = """
<h1 class="book">情報領域演習第三　新作問題集</h1>
<div class="sub">連結リスト・多倍長演算・整列アルゴリズム　— 誘導つき全 21 問 —</div>
<h3 class="sec">この問題集について</h3>
<p>本書は、情報領域演習第三の第5回〜第7回で扱った題材をもとに、<strong>新しく作成した練習問題</strong>を
各回 7 問ずつ、合計 21 問収録したものである。元の課題と同じ考え方を使うが、
問題の条件や求めるものは少しずつ変えてあるので、「答えを覚える」のではなく
「なぜその書き方になるのか」を考えながら解いてほしい。</p>
<p>各問題は次の構成になっている。</p>
<ul>
<li><strong>問題文</strong>　元の課題と同じ書き方で、定義すべき関数・入出力の形式・制約を示す。
<span class="u">下線</span>は注意点や制約なので特に気をつけて読むこと。</li>
<li><strong>入力例／出力例</strong>　掲載の出力例はすべて、巻末の完成コードを実際に実行して得たものである。</li>
<li><strong>【誘導】</strong>　完成までの手順を STEP に分けて示す。
まず誘導を見ずに自力で考え、詰まったところだけ読むのがよい。各 STEP にはそのまま使えるプログラム片がついている。</li>
<li><strong>【完成コード】</strong>　模範解答。自分のプログラムと見比べること。</li>
</ul>
<div class="note"><strong>共通の注意</strong>
<ul style="margin-bottom:0">
<li>プログラムの形式が指定されている場合は、<span class="u">※印を含むコメント以外は書き換えないこと</span>。</li>
<li>第6回・第7回の問題では、各プログラムの先頭で
<span class="kw">#include "/ced-home/staff/26jr3/include/jr3.h"</span> をインクルードすること
(本書の完成コードもこの形式に従っている)。手元で試すときは、このヘッダが無ければその行を外してコンパイルしてよい。</li>
<li><span class="kw">malloc</span> で確保したメモリのうち不要になったものは、<span class="kw">free</span> で解放すること。</li>
<li>採点では例とは異なる入力でも試されると考え、<span class="u">境界の場合 (要素が 1 個、結果が 0、該当なし など) も必ず自分で確かめること。</span></li>
</ul></div>
<h3 class="sec">収録問題一覧</h3>
<table class="toc">
<tr><td class="n">第5回</td><td>連結リスト ―
1 頭のない連結リストと基本操作 ／ 2 「頭」のある連結リスト ／ 3 先頭への挿入関数 insert ／
4 先頭の削除関数 delete ／ 5 角括弧で挟まれた部分を逆順にする ／ 6 循環リスト ／ 7 双方向リスト</td></tr>
<tr><td class="n">第6回</td><td>連結リストの応用 (多倍長演算) ―
1 配列による引き算 ／ 2 配列による 1 桁の数での割り算 ／ 3 連結リストによる引き算 ／
4 連結リストによる 1 桁の数での割り算 ／ 5 10000 進リストで複数個の積 ／
6 フィボナッチ数 ／ 7 階乗</td></tr>
<tr><td class="n">第7回</td><td>整列アルゴリズム ―
1 最小値の添字 min_index ／ 2 規準つきの比較 compare_by と min_index_by ／
3 選択ソート ／ 4 挿入の補助関数 insert_by ／ 5 挿入ソート ／ 6 バブルソート ／
7 安定な降順の選択ソート</td></tr>
</table>
"""
    parts = [cover, content5.INTRO]
    for q in content5.PROBLEMS5:
        parts.append(render_problem(q))
    parts.append(content6.INTRO)
    for q in content6.PROBLEMS6:
        parts.append(render_problem(q))
    parts.append(content7.INTRO)
    for q in content7.PROBLEMS7:
        parts.append(render_problem(q))
    here = os.path.dirname(os.path.abspath(__file__))
    build(parts, os.path.join(here, "shinsaku.html"),
          os.path.join(os.path.dirname(here), "joho3-shinsaku-mondaishu.pdf"))

if __name__ == "__main__":
    main()
