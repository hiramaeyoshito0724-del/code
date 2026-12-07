/* 新作問題集 第5回 問題6 : 循環リスト
 * 最小値を要素とする節点のうち最も先に現れた節点から、
 * 同じ節点に戻るまで < > で挟んで出力する。 */
#include <stdio.h>
#include <stdlib.h>

typedef int elementtype;

struct node {
  elementtype element;
  struct node *next;
};

typedef struct node* list;

int main() {
  char buf[128];
  int i;
  list head = NULL, tail = NULL, minp = NULL, n, p;

  while (fgets(buf, sizeof(buf), stdin) != NULL) {
    if (sscanf(buf, "%d", &i) != 1) {
      continue;
    }
    n = (list)malloc(sizeof(struct node));
    if (n == NULL) {
      exit(1);
    }
    n->element = i;
    if (head == NULL) {
      head = n;
      tail = n;
      n->next = n;           /* 要素が 1 つだけの循環リスト */
    } else {
      n->next = head;        /* 末尾の next は先頭を指す */
      tail->next = n;
      tail = n;
    }
    /* 等しい場合は更新しないので「最も先に現れた」節点が残る */
    if (minp == NULL || i < minp->element) {
      minp = n;
    }
  }

  if (minp == NULL) {
    return 0;
  }

  p = minp;
  do {
    printf("<%d>", p->element);
    p = p->next;
  } while (p != minp);        /* 同じ節点に戻ったかで終了を判定する */
  printf("\n");

  return 0;
}
