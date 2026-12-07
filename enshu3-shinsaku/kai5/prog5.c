/* 新作問題集 第5回 問題5 : [ と ] で挟まれた部分を逆順にする
 * リストに格納した後は、節点を新たに作らず element も書き換えず、
 * next の繋ぎ換えだけで並べ替える (括弧の節点はリストから外す)。 */
#include <stdio.h>
#include <stdlib.h>

typedef char elementtype;

struct node {
  elementtype element;
  struct node *next;
};

typedef struct node* list;

list make_list(void)
{
  list l;

  l = (list)malloc(sizeof(struct node));
  if (l == NULL) {
    exit(1);
  }
  l->next = NULL;
  return l;
}

void insert(list p, elementtype e)
{
  list n;

  n = (list)malloc(sizeof(struct node));
  if (n == NULL) {
    exit(1);
  }
  n->element = e;
  n->next = p->next;
  p->next = n;
}

void print_list(list l)
{
  list p;

  for (p = l->next; p != NULL; p = p->next) {
    putchar(p->element);
  }
  putchar('\n');
}

int main() {
  char c, buf[128];
  int i, in;
  list l, p, next, tail, rev;

  l = make_list();
  tail = l;

  /* 1 行目の入力を (改行を除いて) そのままリストに格納する */
  if (fgets(buf, sizeof(buf), stdin) == NULL) {
    buf[0] = '\n';
    buf[1] = '\0';
  }
  for (i = 0; (c = buf[i]) != '\n' && c != '\0'; ++i) {
    insert(tail, c);
    tail = tail->next;
  }

  /* ここから先は節点を新たに作らず、next の繋ぎ換えだけで並べ替える */
  p = l->next;
  l->next = NULL;
  tail = l;
  rev = NULL;
  in = 0;
  while (p != NULL) {
    next = p->next;
    c = p->element;
    if (c == '[') {
      in = 1;
      rev = NULL;
      free(p);                 /* 括弧の節点はリストから外す */
    } else if (c == ']') {
      in = 0;
      while (rev != NULL) {    /* rev は逆順に繋いであるのでそのまま連結する */
        tail->next = rev;
        tail = rev;
        rev = rev->next;
      }
      tail->next = NULL;
      free(p);
    } else if (in) {
      p->next = rev;           /* 先頭に繋ぐことで逆順になる */
      rev = p;
    } else {
      tail->next = p;          /* 括弧の外はそのままの順で繋ぐ */
      tail = p;
      p->next = NULL;
    }
    p = next;
  }
  tail->next = NULL;

  print_list(l);

  /* 後始末 */
  p = l;
  while (p != NULL) {
    next = p->next;
    free(p);
    p = next;
  }
  return 0;
}
