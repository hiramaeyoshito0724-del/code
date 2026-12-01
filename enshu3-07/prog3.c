#include <stdio.h>
#include "/ced-home/staff/26jr3/include/jr3.h"

int count = 0; /* ←比較回数を数えるグローバル変数 */

struct point { int x, y; };

int compare_by(struct point p1, struct point p2, char c) {
  count++;     /* ←ここで比較回数を1回分カウント */
  /* ※ ここは問題2と同じ  */
  if (c == 'D') {
    long long d1, d2;

    /* 規準 D: 原点からの距離が遠い方が大きい。
       どちらが遠いかの比較ができればよいので平方根は不要で x^2+y^2 を比べる。
       int の 2 乗が溢れないように long long で計算する。
       距離が等しい場合は x 座標、x も等しい場合は y 座標で比較する。 */
    d1 = (long long)p1.x * p1.x + (long long)p1.y * p1.y;
    d2 = (long long)p2.x * p2.x + (long long)p2.y * p2.y;
    if (d1 != d2)
      return (d1 > d2) ? 1 : -1;
    if (p1.x != p2.x)
      return (p1.x > p2.x) ? 1 : -1;
    if (p1.y != p2.y)
      return (p1.y > p2.y) ? 1 : -1;
    return 0;
  }
  if (c == 'Y') {
    /* 規準 Y: y 座標が大きい方が大きい。y が等しい場合は x 座標で比較する。 */
    if (p1.y != p2.y)
      return (p1.y > p2.y) ? 1 : -1;
    if (p1.x != p2.x)
      return (p1.x > p2.x) ? 1 : -1;
    return 0;
  }
  /* 規準 X: x 座標が大きい方が大きい。x が等しい場合は y 座標で比較する。 */
  if (p1.x != p2.x)
    return (p1.x > p2.x) ? 1 : -1;
  if (p1.y != p2.y)
    return (p1.y > p2.y) ? 1 : -1;
  return 0;
}

int max_index_by(struct point a[], int n, char c) {
  /* ※ ここも問題2と同じ  */
  int i, m = 0;

  for (i = 1; i < n; i++)
    if (compare_by(a[i], a[m], c) >= 0)
      m = i;
  return m;
}

void selection_sort(struct point a[], int n, char c) {
  /* ※ ここはアルゴリズムに従って適切に埋める */
  int k, i;
  struct point t;

  /* k を n から 2 まで 1 ずつ減らしながら以下を繰り返す */
  for (k = n; k >= 2; k--) {
    /* 1. 先頭 k 個の最大値の添字を求める */
    i = max_index_by(a, k, c);
    /* 2. i 番目と k-1 番目を交換する (これで k-1 番目以降は整列済み) */
    t = a[i];
    a[i] = a[k - 1];
    a[k - 1] = t;
  }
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
  selection_sort(arr, n, c);
  printf("%d\n", count);
  for (i = 0; i < n; i++)
    printf("%d %d\n", arr[i].x, arr[i].y);
  return 0;
}
