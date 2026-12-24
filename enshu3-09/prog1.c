#include <stdio.h>
#include "/ced-home/staff/26jr3/include/jr3.h"

char rule;
struct point { int x, y; };

int compare(struct point p1, struct point p2) {
  if (rule == 'D') {
    long long d1, d2;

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
  if (rule == 'Y') {
    if (p1.y != p2.y)
      return (p1.y > p2.y) ? 1 : -1;
    if (p1.x != p2.x)
      return (p1.x > p2.x) ? 1 : -1;
    return 0;
  }
  if (p1.x != p2.x)
    return (p1.x > p2.x) ? 1 : -1;
  if (p1.y != p2.y)
    return (p1.y > p2.y) ? 1 : -1;
  return 0;
}

int is_heap(struct point a[], int n) {
  int i;

  for (i = 1; i < n; i++) {
    if (compare(a[i], a[(i-1)/2]) > 0)
      return 0;
  }
  return 1;
}

int main(void) {
  char buf[128];
  struct point p, arr[128];
  int i = 0, n;
  if (scanf("%c ", &rule) == EOF) {
      fprintf(stderr, "No rule was specified.\n");
      return 1;
  }
  while (fgets(buf, sizeof(buf), stdin) != NULL && i < 128) {
    sscanf(buf, "%d %d", &p.x, &p.y);
    arr[i] = p;
    i++;
  }
  n = i;
  if (is_heap(arr, n)) printf("Yes.\n"); /* 関数 is_heap が 1 を返せば Yes.を出力 */
  else printf("No.\n");                  /* 0 を返せば No.を出力 */
  return 0;
}
