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

void bubble_sort(struct point a[], int n, char c) {
  /* ※ ここはアルゴリズムに従って適切に埋める */
  int k, l;
  struct point t;

  /* k を 1 から n-1 まで 1 ずつ増やしながら以下を繰り返す */
  for (k = 1; k <= n - 1; k++) {
    /* l を n-1 から k まで 1 ずつ減らしながら以下を繰り返す */
    for (l = n - 1; l >= k; l--) {
      /* a[l-1] と a[l] を比較して、a[l-1] が a[l] より大きければ交換する
         (等しいときは交換しないので安定な整列になる) */
      if (compare_by(a[l - 1], a[l], c) > 0) {
        t = a[l - 1];
        a[l - 1] = a[l];
        a[l] = t;
      }
    }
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
  bubble_sort(arr, n, c);
  printf("%d\n", count);
  for (i = 0; i < n; i++)
    printf("%d %d\n", arr[i].x, arr[i].y);
  return 0;
}
