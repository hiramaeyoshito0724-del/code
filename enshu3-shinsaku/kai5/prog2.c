/* 新作問題集 第5回 問題2 : 「頭」のある連結リスト (入力順に並べる / max_list) */
#include <stdio.h>
#include <stdlib.h>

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

/* 頭のあるリスト l の要素の最大値を返す (要素は 1 個以上あると仮定してよい) */
int max_list(list l)
{
  int m;
  list p;

  m = l->next->element;            /* 頭の次が最初の要素 */
  for (p = l->next->next; p != NULL; p = p->next) {
    if (p->element > m) {
      m = p->element;
    }
  }
  return m;
}

/* 頭のあるリスト l の要素を先頭から順に [ と ] で挟んで出力する */
void print_list(list l)
{
  list p;

  for (p = l->next; p != NULL; p = p->next) {
    printf("[%d]", p->element);
  }
  printf("\n");
}

int main() {
  int i;
  char buf[128];
  list l, last;
  l = cons(0, NULL);  /* 頭のみからなる空リストを作る (element は使わない) */
  last = l;
  while (fgets(buf, sizeof(buf), stdin) != NULL) {
    sscanf(buf, "%d", &i);
    last->next = cons(i, NULL);
    last = last->next;
  }
  printf("max=%d\n", max_list(l));
  print_list(l);
  return 0;
}
