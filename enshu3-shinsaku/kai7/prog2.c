#include <stdio.h>
#include "/ced-home/staff/26jr3/include/jr3.h"

struct point { int x, y; };

int compare_by(struct point p1, struct point p2, char c) {
  /* ※ここを適切なプログラムで埋める */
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
  /* ※compare_by を利用して適切に埋める */
  int i, m = 0;

  /* compare_by(a[i], a[m], c) < 0 のときだけ m を更新することで、
     最小となる座標が複数あった場合には最も先頭に近いものの添字が残る。 */
  for (i = 1; i < n; i++)
    if (compare_by(a[i], a[m], c) < 0)
      m = i;
  return m;
}

int main(void) {
  char c, buf[128];
  struct point p, arr[128];
  int i = 0;
  scanf("%c ", &c);
  while (fgets(buf, sizeof(buf), stdin) != NULL && i < 128) {
    sscanf(buf, "%d %d", &p.x, &p.y);
    arr[i] = p;
    i++;
  }
  printf("%d\n", min_index_by(arr, i, c));
  return 0;
}
