/* 新作問題集 第6回 問題1 : 配列による多倍長の引き算 (a >= b を仮定) */
#include <stdio.h>

#define DIGITS 126

char buf[DIGITS + 2];   /* 改行文字とナル文字の 2 文字分だけ多く用意 */

/* 1 行読み込み、各桁を arr に (1 の位が 0 番目になるように) 格納して桁数を返す */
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
  int b[DIGITS + 1] = {0};
  int c[DIGITS + 1] = {0};
  int la, lb, lc, i, borrow, v;

  la = read_number(a);
  lb = read_number(b);
  (void)lb;

  lc = la;                 /* a >= b なので差の桁数は高々 a の桁数 */

  /* 各桁の引き算 (借りは後で処理するので、ここでは負の値になってもよい) */
  for (i = 0; i < lc; ++i) {
    c[i] = a[i] - b[i];
  }

  /* 下の位から順に借りを処理する */
  borrow = 0;
  for (i = 0; i < lc; ++i) {
    v = c[i] - borrow;
    if (v < 0) {
      v += 10;
      borrow = 1;
    } else {
      borrow = 0;
    }
    c[i] = v;
  }

  /* 余分な上位の 0 を取り除く (結果が 0 のときは 1 桁残す) */
  while (lc > 1 && c[lc - 1] == 0) {
    --lc;
  }
  if (lc == 0) {
    lc = 1;
  }

  for (i = lc - 1; i >= 0; --i) {
    printf("%d", c[i]);
  }
  printf("\n");

  return 0;
}
