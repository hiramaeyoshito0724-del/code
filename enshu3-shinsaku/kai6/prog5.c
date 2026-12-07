/* 新作問題集 第6回 問題5 : 10000 進の連結リストで、入力された全ての整数の積を求める */
#include <stdio.h>
#include <stdlib.h>
#include "/ced-home/staff/26jr3/include/jr3.h"

#define BASE   10000   /* 10 進 4 桁を 1 単位とする */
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

int length(list l)
{
  int n = 0;
  list p;

  for (p = l; p != NULL; p = p->next) {
    ++n;
  }
  return n;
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

/* 1 行読み込み、10000 進のリストを返す (1 の位側が先頭)。
 * 入力がもう無い場合は NULL を返す。 */
list read_number(void)
{
  int c, k, v, any = 0;
  list d = NULL, p, q;
  list head = NULL, tail = NULL, n;

  while ((c = getchar()) != '\n' && c != EOF) {
    any = 1;
    if (c >= '0' && c <= '9') {
      d = cons(c - '0', d);
    }
  }
  if (!any && d == NULL) {
    return NULL;              /* 入力終了 */
  }
  p = d;
  while (p != NULL) {
    v = 0;
    for (k = 1; k < BASE && p != NULL; k *= 10) {
      v += p->element * k;
      q = p->next;
      free(p);
      p = q;
    }
    n = cons(v, NULL);
    if (tail == NULL) { head = n; } else { tail->next = n; }
    tail = n;
  }
  if (head == NULL) {
    head = cons(0, NULL);
  }
  return head;
}

list make_zeros(int n)
{
  list l = NULL;
  int i;

  for (i = 0; i < n; ++i) {
    l = cons(0, l);
  }
  return l;
}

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

/* a と b の積のリストを返す。
 * 10000 進では足し込んでから最後に繰り上がりを処理すると int が溢れるので、
 * 内側のループの中で繰り上がりを処理する。 */
list multiply(list a, list b)
{
  list c, cstart, pa, pb, pc;
  int carry, v;

  c = make_zeros(length(a) + length(b));

  cstart = c;
  for (pa = a; pa != NULL; pa = pa->next) {
    carry = 0;
    pc = cstart;
    for (pb = b; pb != NULL; pb = pb->next) {
      v = pc->element + pa->element * pb->element + carry;
      pc->element = v % BASE;
      carry = v / BASE;
      pc = pc->next;
    }
    while (carry != 0) {
      v = pc->element + carry;
      pc->element = v % BASE;
      carry = v / BASE;
      pc = pc->next;
    }
    cstart = cstart->next;
  }

  trim_zeros(c);
  return c;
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
  list acc, x, t;

  acc = cons(1, NULL);          /* 積の初期値は 1 */
  while ((x = read_number()) != NULL) {
    t = multiply(acc, x);
    free_list(acc);             /* 不要になったリストはすぐ解放する */
    free_list(x);
    acc = t;
  }
  print_and_free(acc);
  return 0;
}
