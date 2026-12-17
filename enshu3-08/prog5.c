#include <stdio.h>
#include <stdlib.h>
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

int partition(struct point a[], int m, int n) {
  struct point pivot, t;
  int l, r, k;

  k = m + rand()%(n-m+1);
  t = a[m];
  a[m] = a[k];
  a[k] = t;
  pivot = a[m];
  l = m + 1;
  r = n;
  while (1) {
    while (l < n && compare(a[l], pivot) < 0)
      l++;
    while (r > m && compare(a[r], pivot) > 0)
      r--;
    if (l >= r)
      break;
    t = a[l];
    a[l] = a[r];
    a[r] = t;
    l++;
    r--;
  }
  a[m] = a[r];
  a[r] = pivot;
  return r;
}

void quicksort(struct point a[], int m, int n) {
  int p;

  if (m < n) {
    p = partition(a, m, n);
    quicksort(a, m, p-1);
    quicksort(a, p+1, n);
  }
}

int main(void) {
  char buf[128];
  struct point p, arr[128];
  int i = 0, n;

  if (scanf("%c ", &rule) == EOF) {       /* 大小比較の規準を表す文字を読み込む */
      fprintf(stderr, "No rule was specified.\n");
      return 1;
  }
  while (fgets(buf, sizeof(buf), stdin) != NULL && i < 128) {
    sscanf(buf, "%d %d", &p.x, &p.y);
    arr[i] = p;
    i++;
  }
  n = i;
  quicksort(arr, 0, n-1);
  for (i = 0; i < n; i++)
    printf("%d %d\n", arr[i].x, arr[i].y);
  return 0;
}
