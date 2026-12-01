#include <stdio.h>
#include "/ced-home/staff/26jr3/include/jr3.h"

int count = 0;

struct point { int x, y; };

int compare_by(struct point p1, struct point p2, char c) {
  count++;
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
  /* ※ ここは問題4と同じ */
  int j;
  struct point t;

  if (n < 2)
    return;

  t = a[n - 1];
  for (j = n - 2; j >= 0 && compare_by(a[j], t, c) > 0; j--)
    a[j + 1] = a[j];
  a[j + 1] = t;
}

void insertion_sort(struct point a[], int n, char c) {
  /* ※ ここを適切なプログラムで埋める */
  int k;

  /* k を 2 から n まで 1 ずつ増やしながら、
     先頭 k-1 個が整列済みの状態で insert_by を呼び、
     先頭 k 個が整列された状態にする。 */
  for (k = 2; k <= n; k++)
    insert_by(a, k, c);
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
  insertion_sort(arr, n, c);
  printf("%d\n", count);
  for (i = 0; i < n; i++)
    printf("%d %d\n", arr[i].x, arr[i].y);
  return 0;
}
