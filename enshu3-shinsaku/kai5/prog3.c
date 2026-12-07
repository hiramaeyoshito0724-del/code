/* 新作問題集 第5回 問題3 : 頭のある連結リストへの insert
 * 位置がその時点でのリストの長さより大きい場合は何もしない。 */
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

/* l の指す節点の次 (= l を頭とみなしたときの先頭) に e を含む節点を挿入する */
void insert(list l, elementtype e)
{
  list n;

  n = (list)malloc(sizeof(struct node));
  if (n == NULL) {
    exit(1);
  }
  n->element = e;
  n->next = l->next;
  l->next = n;
}

/* 頭のあるリスト l の長さ (頭を除いた要素の数) */
int length(list l)
{
  int n = 0;
  list p;

  for (p = l->next; p != NULL; p = p->next) {
    ++n;
  }
  return n;
}

/* 頭のあるリスト l の i 番目 (0 番目が先頭) に e を挿入する。
 * i がその時点でのリストの長さより大きい場合は何もしない。 */
void insert_at(list l, int i, elementtype e)
{
  list p = l;
  int k;

  if (i < 0 || i > length(l)) {
    return;                      /* 何もしない */
  }
  for (k = 0; k < i; ++k) {
    p = p->next;
  }
  insert(p, e);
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
  int i;
  list l;
  l = make_list();
  if (fgets(buf, sizeof(buf), stdin) == NULL) {
    buf[0] = '\n';
    buf[1] = '\0';
  }
  for (i = 0; (c = buf[i]) != '\n' && c != '\0'; ++i) {
    insert_at(l, i, c);
  }
  print_list(l);
  while (fgets(buf, sizeof(buf), stdin) != NULL) {
    sscanf(buf, "%d %c", &i, &c);
    insert_at(l, i, c);
    print_list(l);
  }
  return 0;
}
