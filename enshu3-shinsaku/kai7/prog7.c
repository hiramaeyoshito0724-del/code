/* 新作問題集 第7回 問題7 : 安定な降順の選択ソート
 * 規準は小文字の 's', 't', 'm' で、等しい場合の比較方法がない。
 * 元の添字情報 loc を持たせた構造体 point_loc を使い、
 * 同順位のときは loc で比較することで安定な整列にする。
 * 降順に並べるので、同順位では loc が「小さい」方を「大きい座標」とする。 */
#include <stdio.h>
#include "/ced-home/staff/26jr3/include/jr3.h"

struct point { int x, y; };

struct point_loc { int loc; struct point p; };

/* 規準 c ('s','t','m') で p1 と p2 を比較する。
 * これらの規準は等しい場合の比較方法を持たないので、同順位のときは 0 を返す。 */
int compare_by(struct point p1, struct point p2, char c) {
  long long k1, k2;

  if (c == 'm') {
    /* 規準 m: |x|+|y| が大きい方が大きい */
    k1 = (long long)(p1.x < 0 ? -p1.x : p1.x) + (p1.y < 0 ? -p1.y : p1.y);
    k2 = (long long)(p2.x < 0 ? -p2.x : p2.x) + (p2.y < 0 ? -p2.y : p2.y);
    if (k1 != k2)
      return (k1 > k2) ? 1 : -1;
    return 0;
  }
  if (c == 't') {
    /* 規準 t: x-y が大きい方が大きい */
    k1 = (long long)p1.x - p1.y;
    k2 = (long long)p2.x - p2.y;
    if (k1 != k2)
      return (k1 > k2) ? 1 : -1;
    return 0;
  }
  /* 規準 s: x+y が大きい方が大きい */
  k1 = (long long)p1.x + p1.y;
  k2 = (long long)p2.x + p2.y;
  if (k1 != k2)
    return (k1 > k2) ? 1 : -1;
  return 0;
}

/* 座標が同順位の場合は元の添字 loc が小さい方を「大きい」とする。
 * 降順 (大きい順) に整列すると、同順位の要素は元の添字が小さい順、
 * すなわち元の順序のまま並ぶ。 */
int compare_loc(struct point_loc q1, struct point_loc q2, char c) {
  int r = compare_by(q1.p, q2.p, c);

  if (r != 0)
    return r;
  if (q1.loc != q2.loc)
    return (q1.loc < q2.loc) ? 1 : -1;
  return 0;
}

/* arr の k 番目から n-1 番目までのうち、規準 c で最大の要素の添字を返す */
int max_index_loc(struct point_loc arr[], int k, int n, char c) {
  int i, m = k;

  for (i = k + 1; i < n; i++)
    if (compare_loc(arr[i], arr[m], c) > 0)
      m = i;
  return m;
}

void stable_selection_sort_desc(struct point a[], int n, char c) {
  struct point_loc arr[128];
  struct point_loc t;
  int i, k, m;

  /* 1., 2. 構造体 point_loc の配列 arr を用意し、
     元の配列 a の各要素に元の添字情報をつけて格納する */
  for (i = 0; i < n; i++) {
    arr[i].loc = i;
    arr[i].p = a[i];
  }

  /* 3. arr を選択ソートアルゴリズムにより降順に整列する
        (大小比較で同順位の場合は添字情報を使用する) */
  for (k = 0; k <= n - 2; k++) {
    m = max_index_loc(arr, k, n, c);
    t = arr[m];
    arr[m] = arr[k];
    arr[k] = t;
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
  stable_selection_sort_desc(arr, n, c);
  for (i = 0; i < n; i++)
    printf("%d %d\n", arr[i].x, arr[i].y);
  return 0;
}
