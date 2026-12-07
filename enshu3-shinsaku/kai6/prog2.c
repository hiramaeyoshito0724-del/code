/* 新作問題集 第6回 問題2 : 配列による多倍長 ÷ 1 桁 (商と余り) */
#include <stdio.h>

#define DIGITS 126

char buf[DIGITS + 2];

int read_number(int *arr)
{
  int i, len;

  if (fgets(buf, sizeof(buf), stdin) == NULL) {
    return 0;
  }
  i = 0;
  while (buf[i] != '\n' && buf[i] != '\0') {
    ++i;
  }
  len = i;
  for (i = 0; i < len; ++i) {
    arr[i] = (int)(buf[len - 1 - i] - '0');
  }
  return len;
}

int main(void) {
  int a[DIGITS + 1] = {0};
  int q[DIGITS + 1] = {0};
  int la, lq, i, d, r, v;

  la = read_number(a);
  if (fgets(buf, sizeof(buf), stdin) == NULL) {
    return 0;
  }
  sscanf(buf, "%d", &d);

  /* 割り算は上の位から順に処理する。
     r には「ここまでの余り」を入れておき、次の桁を下ろして 10*r + a[i] を割る。 */
  r = 0;
  for (i = la - 1; i >= 0; --i) {
    v = r * 10 + a[i];
    q[i] = v / d;
    r = v % d;
  }

  lq = la;
  while (lq > 1 && q[lq - 1] == 0) {
    --lq;
  }
  if (lq == 0) {
    lq = 1;
  }

  for (i = lq - 1; i >= 0; --i) {
    printf("%d", q[i]);
  }
  printf("\n");
  printf("%d\n", r);

  return 0;
}
