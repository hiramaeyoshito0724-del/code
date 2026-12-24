#include <stdio.h>
#include "/ced-home/staff/26jr3/include/jr3.h"

int count = 0;
char rule;
struct point { int x, y; };

int compare(struct point p1, struct point p2) {
  count++;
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

void pushdown(struct point a[], int m, int n) {
  struct point t;
  int i;

  if (2*m+2 <= n) {
    i = (compare(a[2*m+1], a[2*m+2]) > 0) ? 2*m+1 : 2*m+2;
    if (compare(a[i], a[m]) > 0) {
      t = a[i];
      a[i] = a[m];
      a[m] = t;
      pushdown(a, i, n);
    }
  } else if (2*m+1 == n) {
    if (compare(a[2*m+1], a[m]) > 0) {
      t = a[2*m+1];
      a[2*m+1] = a[m];
      a[m] = t;
    }
  }
}

void heap_sort(struct point a[], int n) {
  struct point t;
  int k;

  for (k = n/2-1; k >= 0; k--)
    pushdown(a, k, n-1);
  for (k = n-1; k >= 1; k--) {
    t = a[0];
    a[0] = a[k];
    a[k] = t;
    pushdown(a, 0, k-1);
  }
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
  heap_sort(arr, n);
  printf("%d\n", count);
  for (i = 0; i < n; i++) printf("%d %d\n", arr[i].x, arr[i].y);
  return 0;
}
