#include <stdio.h>
#include "/ced-home/staff/26jr3/include/jr3.h"

int count = 0; /* ←比較回数を数えるグローバル変数 */

struct point { int x, y; };

int compare_by(struct point p1, struct point p2, char c) {
  count++;     /* ←ここで比較回数を1回分カウント */
  /* ※ ここは問題2と同じ */
  long long k1, k2;

  if (c == 'M') {
    /* 規準 M: |x|+|y| が大きい方が大きい。等しい場合は x 座標、さらに y 座標で比較する。
       int どうしの和で溢れないように long long で計算する。 */
    k1 = (long long)(p1.x < 0 ? -p1.x : p1.x) + (p1.y < 0 ? -p1.y : p1.y);
    k2 = (long long)(p2.x < 0 ? -p2.x : p2.x) + (p2.y < 0 ? -p2.y : p2.y);
    if (k1 != k2)
      return (k1 > k2) ? 1 : -1;
    if (p1.x != p2.x)
      return (p1.x > p2.x) ? 1 : -1;
    if (p1.y != p2.y)
      return (p1.y > p2.y) ? 1 : -1;
    return 0;
  }
  if (c == 'T') {
    /* 規準 T: x-y が大きい方が大きい。等しい場合は y 座標で比較する。 */
    k1 = (long long)p1.x - p1.y;
    k2 = (long long)p2.x - p2.y;
    if (k1 != k2)
      return (k1 > k2) ? 1 : -1;
    if (p1.y != p2.y)
      return (p1.y > p2.y) ? 1 : -1;
    return 0;
  }
  /* 規準 S: x+y が大きい方が大きい。等しい場合は x 座標で比較する。 */
  k1 = (long long)p1.x + p1.y;
  k2 = (long long)p2.x + p2.y;
  if (k1 != k2)
    return (k1 > k2) ? 1 : -1;
  if (p1.x != p2.x)
    return (p1.x > p2.x) ? 1 : -1;
  return 0;
}

int min_index_by(struct point a[], int n, char c) {
  /* ※ ここも問題2と同じ */
  int i, m = 0;

  for (i = 1; i < n; i++)
    if (compare_by(a[i], a[m], c) < 0)
      m = i;
  return m;
}

void selection_sort(struct point a[], int n, char c) {
  /* ※ ここはアルゴリズムに従って適切に埋める */
  int k, i;
  struct point t;

  /* k を 0 から n-2 まで 1 ずつ増やしながら以下を繰り返す */
  for (k = 0; k <= n - 2; k++) {
    /* 1. k 番目から n-1 番目までの最小値の添字を求める。
          a + k を先頭とみなせば min_index_by がそのまま使える。 */
    i = k + min_index_by(a + k, n - k, c);
    /* 2. i 番目と k 番目を交換する (これで k 番目以前は整列済み) */
    t = a[i];
    a[i] = a[k];
    a[k] = t;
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
