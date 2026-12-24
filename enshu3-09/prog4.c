#include <stdio.h>
#include "/ced-home/staff/26jr3/include/jr3.h"

struct point { int x, y; };

void bucket_sort(struct point a[], int n) {
  struct point b[128];
  int c[100];
  int i;

  for (i = 0; i < 100; i++)
    c[i] = 0;
  for (i = 0; i < n; i++) {
    c[a[i].x]++;
    b[i] = a[i];
  }
  for (i = 1; i < 100; i++)
    c[i] = c[i] + c[i-1];
  for (i = n-1; i >= 0; i--) {
    c[b[i].x]--;
    a[c[b[i].x]] = b[i];
  }
}

int main(void){
  char buf[128];
  struct point p, arr[128];
  int i = 0, n;
  while (fgets(buf, sizeof(buf), stdin) != NULL && i < 128) {
    sscanf(buf, "%d %d", &p.x, &p.y);
    arr[i] = p;
    i++;
  }
  n = i;
  bucket_sort(arr, n);
  for (i = 0; i < n; i++) printf("%d %d\n", arr[i].x, arr[i].y);
  return 0;
}
