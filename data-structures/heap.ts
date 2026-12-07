// Binary heap usable as a min-heap, max-heap, or any custom priority order,
// with optional boundedness (a capacity) for top-K style problems.
//
// Ordering: `compare(a, b) < 0` means `a` comes out before `b`.
//
// Boundedness: when a heap with `capacity` is full, pushing a new item keeps
// whichever items would come out *last*, evicting the one at the top. So:
//   - a bounded MIN-heap of capacity k keeps the k LARGEST items seen
//   - a bounded MAX-heap of capacity k keeps the k SMALLEST items seen
// This is the classic streaming top-K trick: peek() is then the k-th largest
// (or smallest) item.
//
// Usage:
//   const h = Heap.min<number>();                          // plain min-heap of numbers
//   const q = Heap.min<[number, string]>((x) => x[0]);     // min-heap keyed by x[0]
//   const top3 = Heap.min<number>(undefined, 3);           // keeps the 3 largest
//   const custom = new Heap<Node>((a, b) => a.cost - b.cost || a.id - b.id);

export type Comparator<T> = (a: T, b: T) => number;
export type KeyFn<T> = (item: T) => number | string | bigint;

function byKey<T>(key: KeyFn<T>, desc: boolean): Comparator<T> {
  return (a, b) => {
    const ka = key(a);
    const kb = key(b);
    const c = ka < kb ? -1 : ka > kb ? 1 : 0;
    return desc ? -c : c;
  };
}

const identity = <T>(x: T) => x as unknown as number;

export class Heap<T> {
  private readonly data: T[] = [];
  private readonly compare: Comparator<T>;
  readonly capacity: number;

  constructor(compare: Comparator<T>, capacity = Infinity) {
    if (!(capacity >= 1)) {
      throw new RangeError(`Heap capacity must be >= 1, got ${capacity}`);
    }
    this.compare = compare;
    this.capacity = capacity;
  }

  // Smallest key on top. Without a key fn, items are compared directly with < / >.
  static min<T = number>(key: KeyFn<T> = identity, capacity?: number): Heap<T> {
    return new Heap<T>(byKey(key, false), capacity);
  }

  // Largest key on top. Without a key fn, items are compared directly with < / >.
  static max<T = number>(key: KeyFn<T> = identity, capacity?: number): Heap<T> {
    return new Heap<T>(byKey(key, true), capacity);
  }

  // Builds a heap from existing items in O(n) (then trims to capacity if bounded).
  static from<T>(
    items: Iterable<T>,
    compare: Comparator<T>,
    capacity?: number,
  ): Heap<T> {
    const h = new Heap<T>(compare, capacity);
    const all = [...items];
    if (all.length <= h.capacity) {
      h.data.push(...all);
      for (let i = (h.data.length >> 1) - 1; i >= 0; i--) h.siftDown(i);
    } else {
      for (const x of all) h.push(x);
    }
    return h;
  }

  get size(): number {
    return this.data.length;
  }

  isEmpty(): boolean {
    return this.data.length === 0;
  }

  isFull(): boolean {
    return this.data.length >= this.capacity;
  }

  peek(): T | undefined {
    return this.data[0];
  }

  // Adds an item. Returns whatever got dropped because of the capacity bound:
  // the evicted top item, the new item itself if it didn't make the cut,
  // or undefined if nothing was dropped.
  push(item: T): T | undefined {
    if (this.data.length < this.capacity) {
      this.data.push(item);
      this.siftUp(this.data.length - 1);
      return undefined;
    }
    // Full: only admit the item if it ranks after the current top.
    if (this.compare(item, this.data[0]) <= 0) return item;
    const evicted = this.data[0];
    this.data[0] = item;
    this.siftDown(0);
    return evicted;
  }

  pop(): T | undefined {
    const n = this.data.length;
    if (n === 0) return undefined;
    const top = this.data[0];
    const last = this.data.pop()!;
    if (n > 1) {
      this.data[0] = last;
      this.siftDown(0);
    }
    return top;
  }

  // Push then pop, faster than doing both separately. Ignores capacity since size is unchanged.
  pushPop(item: T): T {
    if (this.data.length === 0 || this.compare(item, this.data[0]) <= 0)
      return item;
    const top = this.data[0];
    this.data[0] = item;
    this.siftDown(0);
    return top;
  }

  // Pop then push (always inserts the item). Returns the old top, or undefined if empty.
  replace(item: T): T | undefined {
    if (this.data.length === 0) {
      this.data.push(item);
      return undefined;
    }
    const top = this.data[0];
    this.data[0] = item;
    this.siftDown(0);
    return top;
  }

  clear(): void {
    this.data.length = 0;
  }

  // Items in internal (heap) order — not sorted.
  toArray(): T[] {
    return [...this.data];
  }

  // Items in pop order, without modifying the heap.
  toSorted(): T[] {
    return [...this.data].sort(this.compare);
  }

  // Pops everything, yielding items in priority order. Empties the heap.
  *drain(): Generator<T> {
    while (this.data.length > 0) yield this.pop()!;
  }

  // Iterates in internal (heap) order without modifying the heap.
  [Symbol.iterator](): Iterator<T> {
    return this.data[Symbol.iterator]();
  }

  private siftUp(i: number): void {
    const { data, compare } = this;
    const item = data[i];
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (compare(item, data[parent]) >= 0) break;
      data[i] = data[parent];
      i = parent;
    }
    data[i] = item;
  }

  private siftDown(i: number): void {
    const { data, compare } = this;
    const n = data.length;
    const item = data[i];
    while (true) {
      const left = 2 * i + 1;
      if (left >= n) break;
      const right = left + 1;
      const child =
        right < n && compare(data[right], data[left]) < 0 ? right : left;
      if (compare(data[child], item) >= 0) break;
      data[i] = data[child];
      i = child;
    }
    data[i] = item;
  }
}
