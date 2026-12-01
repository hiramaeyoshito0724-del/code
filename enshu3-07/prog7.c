/* 2026年度 情報領域演習第三 第7回 問題7 (安定な選択ソート)
 * 規準は小文字の 'x', 'y', 'd' で、等しい場合の比較方法がない。
 * 元の添字情報 loc を持たせた構造体 point_loc を使い、
 * 等しい場合は loc で比較することで安定な整列にする。
 * この問題では比較回数は出力しない。
 */
#include <stdio.h>
#include "/ced-home/staff/26jr3/include/jr3.h"

struct point { int x, y; };

struct point_loc { int loc; struct point p; };

/* 規準 c ('x','y','d') で p1 と p2 を比較する。
 * これらの規準は等しい場合の比較方法を持たないので、
 * 同順位のときは 0 を返す。 */
int compare_by(struct point p1, struct point p2, char c) {
  if (c == 'd') {
    long long d1, d2;

    /* 規準 d: 原点からの距離が遠い方が大きい。
       比較ができればよいので平方根は不要で x^2+y^2 を比べる。
       int の 2 乗が溢れないように long long で計算する。 */
    d1 = (long long)p1.x * p1.x + (long long)p1.y * p1.y;
    d2 = (long long)p2.x * p2.x + (long long)p2.y * p2.y;
    if (d1 != d2)
      return (d1 > d2) ? 1 : -1;
    return 0;
  }
  if (c == 'y') {
    /* 規準 y: y 座標が大きい方が大きい */
    if (p1.y != p2.y)
      return (p1.y > p2.y) ? 1 : -1;
    return 0;
  }
  /* 規準 x: x 座標が大きい方が大きい */
  if (p1.x != p2.x)
    return (p1.x > p2.x) ? 1 : -1;
  return 0;
}

/* 座標が同順位の場合は元の添字 loc が大きい方を「大きい」とする。
 * こうして昇順に整列すると、同順位の要素は元の添字が小さい順、
 * すなわち元の順序のまま並ぶ。 */
int compare_loc(struct point_loc q1, struct point_loc q2, char c) {
  int r = compare_by(q1.p, q2.p, c);

  if (r != 0)
    return r;
  if (q1.loc != q2.loc)
    return (q1.loc > q2.loc) ? 1 : -1;
  return 0;
}

/* 配列 arr の先頭 n 個のうち、規準 c で最大の要素の添字を返す */
int max_index_loc(struct point_loc arr[], int n, char c) {
  int i, m = 0;

  for (i = 1; i < n; i++)
    if (compare_loc(arr[i], arr[m], c) > 0)
      m = i;
  return m;
}

void stable_selection_sort(struct point a[], int n, char c) {
  struct point_loc arr[128];
  struct point_loc t;
  int i, k, m;

  /* 1., 2. 構造体 point_loc の配列 arr を用意し、
     元の配列 a の各要素に元の添字情報をつけて格納する */
  for (i = 0; i < n; i++) {
    arr[i].loc = i;
    arr[i].p = a[i];
  }

  /* 3. arr を選択ソートアルゴリズムにより整列する
     (大小比較で等しい場合は添字情報を使用する) */
  for (k = n; k >= 2; k--) {
    m = max_index_loc(arr, k, c);
    t = arr[m];
    arr[m] = arr[k - 1];
    arr[k - 1] = t;
  }

  /* 4. 整列結果を元の配列 a に戻す */
  for (i = 0; i < n; i++)
    a[i] = arr[i].p;
}

int main(void) {
  char c, buf[128];
  struct point p, arr[128];
  int i = 0, n;
  scanf("%c ", &c);
  while (fgets(buf, sizeof(buf), stdin) != NULL && i < 128) {
    sscanf(buf, "%d %d", &p.x, &p.y);
    arr[i] = p;
    i++;
  }
  n = i;
  stable_selection_sort(arr, n, c);
  for (i = 0; i < n; i++)
    printf("%d %d\n", arr[i].x, arr[i].y);
  return 0;
}
