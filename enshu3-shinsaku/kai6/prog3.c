/* 新作問題集 第6回 問題3 : 連結リストによる引き算 (a >= b を仮定、桁数制限なし) */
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

/* リストを破壊的に反転する */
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

/* 1 行読み込み、各桁を要素とするリストを返す (1 の位が先頭) */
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

/* a - b のリストを返す (a >= b を仮定。a, b は変更しない) */
list sub(list a, list b)
{
  list head = NULL, tail = NULL, n;
  int borrow = 0, v;

  while (a != NULL) {
    v = a->element - borrow;
    if (b != NULL) {
      v -= b->element;
      b = b->next;
    }
    if (v < 0) {
      v += 10;
      borrow = 1;
    } else {
      borrow = 0;
    }
    n = cons(v, NULL);
    if (tail == NULL) { head = n; } else { tail->next = n; }
    tail = n;
    a = a->next;
  }
  if (head == NULL) {
    head = cons(0, NULL);
  }
  return head;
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

/* 1 の位が先頭のリスト l を 10 進数として出力し、l のメモリを解放する */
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
  list a, b, c;

  a = read_number();
  b = read_number();

  c = sub(a, b);

  free_list(a);
  free_list(b);

  trim_zeros(c);
  print_and_free(c);

  return 0;
}
