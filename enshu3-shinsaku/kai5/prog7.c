/* 新作問題集 第5回 問題7 : 双方向リスト
 * insert / delete / print_dllist / split_dllist
 * d->next->prev == d と d->prev->next == d が常に成り立つようにする。 */
#include <stdio.h>
#include <stdlib.h>

typedef int elementtype;

struct dlnode {
  elementtype element;
  struct dlnode *prev, *next;
};

/* ダミーの節点のみからなる空の双方向リストを作る */
struct dlnode *make_dllist(void)
{
  struct dlnode *d;

  d = (struct dlnode *)malloc(sizeof(struct dlnode));
  if (d == NULL) {
    exit(1);
  }
  d->prev = d;
  d->next = d;
  return d;
}

/* p の指している節点の prev に、element として e を含む節点を挿入する
 * (ダミーを p に渡すと末尾への追加になる) */
void insert(struct dlnode *p, elementtype e)
{
  struct dlnode *n;

  n = (struct dlnode *)malloc(sizeof(struct dlnode));
  if (n == NULL) {
    exit(1);
  }
  n->element = e;
  n->prev = p->prev;
  n->next = p;
  p->prev->next = n;
  p->prev = n;
}

/* p の指している節点のみを削除する (前後を繋ぎ変えて free する) */
void delete(struct dlnode *p)
{
  p->prev->next = p->next;
  p->next->prev = p->prev;
  free(p);
}

/* d から next を順にたどって自分自身に戻るまで element を < > で挟んで出力し、
 * 続いて prev を順にたどって自分自身に戻るまで element を ( ) で挟んで出力する
 * (最後に改行)。ダミーの element は参照しない。 */
void print_dllist(struct dlnode *d)
{
  struct dlnode *p;

  for (p = d->next; p != d; p = p->next) {
    printf("<%d>", p->element);
  }
  for (p = d->prev; p != d; p = p->prev) {
    printf("(%d)", p->element);
  }
  printf("\n");
}

/* d1 の要素のうち負のものを、現れる順に d2 の末尾へ移す。
 * 節点を新たに作ったり free したりせず、ポインタの繋ぎ変えだけで行う。 */
void split_dllist(struct dlnode *d1, struct dlnode *d2)
{
  struct dlnode *p, *q;

  for (p = d1->next; p != d1; p = q) {
    q = p->next;                 /* 先に次の節点を覚えておく */
    if (p->element < 0) {
      p->prev->next = p->next;   /* d1 から外す */
      p->next->prev = p->prev;
      p->prev = d2->prev;        /* d2 の末尾 (ダミーの prev) に繋ぐ */
      p->next = d2;
      d2->prev->next = p;
      d2->prev = p;
    }
  }
}

int main() {
  char buf[128];
  int i;
  struct dlnode *d1, *d2;
  d1 = make_dllist();  /* d1 と d2 が空の双方向リストのダミーを指すように初期化 */
  d2 = make_dllist();
  while (fgets(buf, sizeof(buf), stdin) != NULL) {
    sscanf(buf, "%d", &i);
    insert(d1, i); /* ← d1 の末尾に i を要素として挿入 */
  }
  print_dllist(d1);      /* ← d1 の内容を出力 */

  split_dllist(d1, d2);  /* ← d1 の負の要素を d2 へ移す */
  print_dllist(d1);      /* ← d1 の内容を出力 */
  print_dllist(d2);      /* ← d2 の内容を出力 */

  {
    struct dlnode *p, *q;
    /* delete 関数を繰り返し用いて d2 の全ての節点を削除する */
    for (p = d2->next; p != d2; p = q) {
      q = p->next;
      delete(p);
    }
  }
  print_dllist(d2);      /* ← d2 の内容を出力 */
  return 0;
}
