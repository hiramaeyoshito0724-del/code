/* 新作問題集 第6回 問題4 : 連結リストによる多倍長 ÷ 1 桁 (商と余り、桁数制限なし) */
#include <stdio.h>
#include <stdlib.h>
#include "/ced-home/staff/26jr3/include/jr3.h"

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

list read_number(void)
{
  int c, d;
  list l = NULL;

  while ((c = getchar()) != '\n' && c != EOF) {
    if (c >= '0' && c <= '9') {
      d = c - '0';
      l = cons(d, l);
    }
  }
  if (l == NULL) {
    l = cons(0, NULL);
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

void print_and_free(list l)
{
  list r, p;

  r = reverse_list(l);
  for (p = r; p != NULL; p = p->next) {
    printf("%d", p->element);
  }
  printf("\n");
  free_list(r);
}

int main(void) {
  char buf[128];
  int d, r, v;
  list a, ra, p, q = NULL;

  a = read_number();
  if (fgets(buf, sizeof(buf), stdin) == NULL) {
    return 0;
  }
  sscanf(buf, "%d", &d);

  /* 割り算は上の位から順に処理するので、まずリストを反転して上位を先頭にする */
  ra = reverse_list(a);

  r = 0;
  for (p = ra; p != NULL; p = p->next) {
    v = r * 10 + p->element;
    q = cons(v / d, q);   /* 上の位から順に cons するので 1 の位が先頭になる */
    r = v % d;
  }

  free_list(ra);

  trim_zeros(q);
  print_and_free(q);
  printf("%d\n", r);

  return 0;
}
