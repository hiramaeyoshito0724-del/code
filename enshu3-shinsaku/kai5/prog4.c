/* 新作問題集 第5回 問題4 : 頭のある連結リストからの delete
 * 2 行目以降で与えられる文字が最初に現れる節点を削除する (なければ何もしない)。
 * 削除した節点のメモリは free で必ず解放する。 */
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

/* l を頭とみなしたときの先頭の節点を削除する。
 * 空リストに対しては何も削除しない。削除した節点は free で解放する。 */
void delete(list l)
{
  list p = l->next;

  if (p == NULL) {
    return;
  }
  l->next = p->next;
  free(p);
}

/* 要素 e を持つ節点が最初に現れる位置の節点を削除する。なければ何もしない。 */
void delete_first(list l, elementtype e)
{
  list p;

  for (p = l; p->next != NULL; p = p->next) {
    if (p->next->element == e) {
      delete(p);
      return;
    }
  }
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
  list l, p;
  l = make_list();
  p = l;
  if (fgets(buf, sizeof(buf), stdin) == NULL) {
    buf[0] = '\n';
    buf[1] = '\0';
  }
  for (i = 0; (c = buf[i]) != '\n' && c != '\0'; ++i) {
    insert(p, c);
    p = p->next;
  }
  print_list(l);
  while (fgets(buf, sizeof(buf), stdin) != NULL) {
    sscanf(buf, "%c", &c);
    delete_first(l, c);
    print_list(l);
  }
  free_list(l);
  return 0;
}
