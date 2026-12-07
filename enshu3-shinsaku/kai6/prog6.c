/* 新作問題集 第6回 問題6 : フィボナッチ数 F(n) (0 <= n <= 10000)
 * F(0)=0, F(1)=1, F(k)=F(k-2)+F(k-1)
 * 10 進 1 桁を 1 節点とする連結リストで加算を繰り返して求める。
 * 不要になったリストは free() で必ず解放する。 */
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

/* a と b の和のリストを返す (a, b は変更しない)。1 の位が先頭。 */
list add(list a, list b)
{
  list head = NULL, tail = NULL, n;
  int carry = 0, s;

  while (a != NULL || b != NULL || carry != 0) {
    s = carry;
    if (a != NULL) { s += a->element; a = a->next; }
    if (b != NULL) { s += b->element; b = b->next; }
    carry = s / 10;
    n = cons(s % 10, NULL);
    if (tail == NULL) { head = n; } else { tail->next = n; }
    tail = n;
  }
  if (head == NULL) {
    head = cons(0, NULL);
  }
  return head;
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
  int n, k;
  list a, b, t;

  if (fgets(buf, sizeof(buf), stdin) == NULL) {
    return 0;
  }
  sscanf(buf, "%d", &n);

  a = cons(0, NULL);            /* a = F(0) = 0 */
  b = cons(1, NULL);            /* b = F(1) = 1 */

  if (n == 0) {
    free_list(b);
    print_and_free(a);
    return 0;
  }

  /* k = 2, 3, ..., n について F(k) = F(k-2) + F(k-1) を繰り返す。
     ループ終了時には a = F(n-1), b = F(n) となっている。 */
  for (k = 2; k <= n; ++k) {
    t = add(a, b);
    free_list(a);               /* もう使わない F(k-2) を解放する */
    a = b;
    b = t;
  }

  free_list(a);
  print_and_free(b);
  return 0;
}
