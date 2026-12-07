#include <stdio.h>
#include "/ced-home/staff/26jr3/include/jr3.h"

struct point { int x, y; };

int compare_by(struct point p1, struct point p2, char c) {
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

void insert_by(struct point a[], int n, char c) {
  /* ※ここを適切なプログラムで埋める */
  int j;
  struct point t;

  if (n < 2)
    return;                       /* 移動すべき要素がない */

  t = a[0];                       /* 挿入すべき先頭の要素 */
  /* 先頭から順に比較し、t より小さい要素だけを 1 つ前へずらす。
     t 以上の要素に出会った時点で終了するので、先頭の要素が小さければ
     比較は 1 回で済む。 */
  for (j = 1; j < n && compare_by(a[j], t, c) < 0; j++)
    a[j - 1] = a[j];
  a[j - 1] = t;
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
  insert_by(arr, n, c);
  for (i = 0; i < n; i++)
    printf("%d %d\n", arr[i].x, arr[i].y);
  return 0;
}
