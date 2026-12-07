// FIFO queue backed by a growable ring buffer, so push and pop are both O(1).
// (Array.prototype.shift() is O(n), which hurts in big BFS runs.)
//
// Usage:
//   const q = new Queue<[number, number]>();
//   q.push([0, 0]);
//   while (!q.isEmpty()) {
//     const [r, c] = q.pop()!;
//     ...
//   }
//   const q2 = Queue.from([1, 2, 3]);

export class Queue<T> {
  private buf: (T | undefined)[];
  private head = 0; // index of the front item
  private count = 0;

  constructor(initialCapacity = 16) {
    // Round up to a power of two so wrap-around is a cheap bitmask.
    let cap = 1;
    while (cap < initialCapacity) cap <<= 1;
    this.buf = new Array(cap);
  }

  static from<T>(items: Iterable<T>): Queue<T> {
    const all = [...items];
    const q = new Queue<T>(all.length);
    for (const x of all) q.push(x);
    return q;
  }

  get size(): number {
    return this.count;
  }

  isEmpty(): boolean {
    return this.count === 0;
  }

  // Adds an item to the back.
  push(item: T): void {
    if (this.count === this.buf.length) this.grow();
    this.buf[(this.head + this.count) & (this.buf.length - 1)] = item;
    this.count++;
  }

  // Removes and returns the front item, or undefined if empty.
  pop(): T | undefined {
    if (this.count === 0) return undefined;
    const item = this.buf[this.head];
    this.buf[this.head] = undefined; // let it be garbage-collected
    this.head = (this.head + 1) & (this.buf.length - 1);
    this.count--;
    return item;
  }

  // Front item without removing it.
  peek(): T | undefined {
    return this.count === 0 ? undefined : this.buf[this.head];
  }

  // Back item (most recently pushed) without removing it.
  peekBack(): T | undefined {
    if (this.count === 0) return undefined;
    return this.buf[(this.head + this.count - 1) & (this.buf.length - 1)];
  }

  clear(): void {
    this.buf.fill(undefined);
    this.head = 0;
    this.count = 0;
  }

  // Items front to back.
  toArray(): T[] {
    return [...this];
  }

  // Pops everything, yielding items front to back. Empties the queue.
  *drain(): Generator<T> {
    while (this.count > 0) yield this.pop()!;
  }

  // Iterates front to back without modifying the queue.
  *[Symbol.iterator](): Iterator<T> {
    const mask = this.buf.length - 1;
    for (let i = 0; i < this.count; i++) {
      yield this.buf[(this.head + i) & mask]!;
    }
  }

  // Doubles the buffer, unrolling the items so the front is at index 0.
  private grow(): void {
    const old = this.buf;
    const next: (T | undefined)[] = new Array(old.length * 2);
    for (let i = 0; i < this.count; i++) {
      next[i] = old[(this.head + i) & (old.length - 1)];
    }
    this.buf = next;
    this.head = 0;
  }
}
