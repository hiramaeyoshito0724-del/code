#include <stdio.h>
#include "/ced-home/staff/26jr3/include/jr3.h"

struct point { int x, y; };

void radix_sort(struct point a[], int n, int r, int dmax) {
  struct point b[128];
  int c[1024];
  int w, d, i, k;

  w = 1 << r;
  for (d = 0; d < dmax; d++) {
    for (i = 0; i < w; i++)
      c[i] = 0;
    for (i = 0; i < n; i++) {
      c[(a[i].x >> (d*r)) & (w-1)]++;
      b[i] = a[i];
    }
    for (i = 1; i < w; i++)
      c[i] = c[i] + c[i-1];
    for (i = n-1; i >= 0; i--) {
      k = (b[i].x >> (d*r)) & (w-1);
      c[k]--;
      a[c[k]] = b[i];
    }
    for (i = 0; i < n; i++)
      printf("%d %d\n", a[i].x, a[i].y);
    printf("--\n");
  }
}

int main(void){
  char buf[128];
  struct point p, arr[128];
  int i = 0, n, r, dmax;
  if (scanf("%d %d ", &r, &dmax) == EOF) {
      fprintf(stderr, "Essential parameter was not specified.\n");
      return 1;
  }

  while (fgets(buf, sizeof(buf), stdin) != NULL && i < 128) {
    sscanf(buf, "%d %d", &p.x, &p.y);
    arr[i] = p;
    i++;
  }
  n = i;
  radix_sort(arr, n, r, dmax);
  return 0;
}
