#include <stdio.h>
#include "/ced-home/staff/26jr3/include/jr3.h"

int min_index(int a[], int n) {
  /* ※ここを適切なプログラムで埋める */
  int i, m = 0;

  /* a[i] < a[m] のときだけ m を更新することで、最小値となる要素が
     複数あった場合には最も先頭に近いものの添字が残る。 */
  for (i = 1; i < n; i++)
    if (a[i] < a[m])
      m = i;
  return m;
}

int main(void) {
  char buf[128];
  int arr[128], i = 0;
  while (fgets(buf, sizeof(buf), stdin) != NULL && i < 128)
    sscanf(buf, "%d", &arr[i++]);
  printf("%d\n", min_index(arr, i));
  return 0;
}
