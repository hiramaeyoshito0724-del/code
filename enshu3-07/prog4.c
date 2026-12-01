#include <stdio.h>
#include "/ced-home/staff/26jr3/include/jr3.h"

struct point { int x, y; };

int compare_by(struct point p1, struct point p2, char c) {
  /* ※ ここは問題2と同じ */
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

void insert_by(struct point a[], int n, char c) {
  /* ※ここを適切なプログラムで埋める */
  int j;
  struct point t;

  if (n < 2)
    return;                       /* 移動すべき要素がない */

  t = a[n - 1];                   /* 挿入すべき末尾の要素 */
  /* 末尾から順に比較し、t より大きい要素だけを 1 つ後ろへずらす。
     t 以下の要素に出会った時点で終了するので、末尾の要素が大きければ
     比較は 1 回で済む。 */
  for (j = n - 2; j >= 0 && compare_by(a[j], t, c) > 0; j--)
    a[j + 1] = a[j];
  a[j + 1] = t;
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
