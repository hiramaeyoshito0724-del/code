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

void merge(struct point a[], int m, int n, int h) {
  struct point b[128];
  int i, j, k;

  i = m;
  j = h + 1;
  k = 0;
  while (i <= h && j <= n) {
    if (compare(a[i], a[j]) <= 0)
      b[k++] = a[i++];
    else
      b[k++] = a[j++];
  }
  while (i <= h)
    b[k++] = a[i++];
  while (j <= n)
    b[k++] = a[j++];
  for (k = 0; k < n - m + 1; k++)
    a[m+k] = b[k];
}

void merge_sort(struct point a[], int m, int n) {
  int h;

  if (m < n) {
    h = (m+n)/2;
    merge_sort(a, m, h);
    merge_sort(a, h+1, n);
    merge(a, m, n, h);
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
  merge_sort(arr, 0, n-1);
  printf("%d\n", count);
  for (i = 0; i < n; i++)
    printf("%d %d\n", arr[i].x, arr[i].y);
  return 0;
}
