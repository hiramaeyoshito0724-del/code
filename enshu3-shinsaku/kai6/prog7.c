/* 新作問題集 第6回 問題7 : 階乗 n! (0 <= n <= 1000)
 * 10 進 4 桁を 1 節点とする 10000 進の連結リストで掛け算を繰り返して求める。
 * 不要になったリストは free() で必ず解放する。 */
#include <stdio.h>
#include <stdlib.h>
#include "/ced-home/staff/26jr3/include/jr3.h"

#define BASE   10000
#define KETA       4

typedef int elementtype;

struct node {
  elementtype element;
  struct node *next;
};

typedef struct node* list;

list cons(elementtype e, list l)
{
  list n;

  n = (list)malloc(sizeof(struct node));
  if (n == NULL) {
    exit(1);
  }
  n->element = e;
  n->next = l;
  return n;
}

void free_list(list l)
{
  list p = l, q;

  while (p != NULL) {
    q = p->next;
    free(p);
    p = q;
  }
}

list reverse_list(list l)
{
  list prev = NULL, cur = l, next;

  while (cur != NULL) {
    next = cur->next;
    cur->next = prev;
    prev = cur;
    cur = next;
  }
  return prev;
}

/* 末尾側 (上位の桁) の余分な 0 の節点を取り除き、そのメモリを解放する */
void trim_zeros(list l)
{
  list p, keep = l, q;

  if (l == NULL) {
    return;
  }
  for (p = l; p != NULL; p = p->next) {
    if (p->element != 0) {
      keep = p;
    }
  }
  q = keep->next;
  keep->next = NULL;
  free_list(q);
}

/* リスト a を k 倍する (k は 1 以上 10000 以下)。
 * 新しい節点は繰り上がりが残ったときだけ作るので、無駄なメモリを使わない。
 * v の最大値は 9999*10000 + 9999 で int に収まる。 */
void multiply_by_int(list a, int k)
{
  list p, last = NULL;
  int carry = 0, v;

  for (p = a; p != NULL; p = p->next) {
    v = p->element * k + carry;
    p->element = v % BASE;
    carry = v / BASE;
    last = p;
  }
  while (carry != 0) {           /* 桁が増える分だけ節点を追加する */
    last->next = cons(carry % BASE, NULL);
    last = last->next;
    carry /= BASE;
  }
}

void print_and_free(list l)
{
  list r, p;

  r = reverse_list(l);
  printf("%d", r->element);
  for (p = r->next; p != NULL; p = p->next) {
    printf("%0*d", KETA, p->element);
  }
  printf("\n");
  free_list(r);
}

int main(void) {
  char buf[128];
  int n, k;
  list a;

  if (fgets(buf, sizeof(buf), stdin) == NULL) {
    return 0;
  }
  sscanf(buf, "%d", &n);

  a = cons(1, NULL);             /* 0! = 1 */
  for (k = 2; k <= n; ++k) {
    multiply_by_int(a, k);
  }

  trim_zeros(a);
  print_and_free(a);
  return 0;
}
