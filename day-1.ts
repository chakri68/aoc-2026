import { Heap } from "./data-structures/heap.ts";

export function part1(data: string[]): number {
  const m = new Map<string, number>();
  for (const num of data) {
    m.set(num, (m.get(num) ?? 0) + 1);
  }

  const minHeap = Heap.min<[string, number]>(([_, freq]) => freq, 3);
  for (const d of m.entries()) {
    minHeap.push(d);
  }

  const els = [minHeap.pop()?.[0], minHeap.pop()?.[0], minHeap.pop()?.[0]];

  return els.reduce((acc, el) => acc * parseInt(el ?? "1"), 1);
}

export function part2(data: string[]): number {
  const m = new Map<string, number>();
  for (const num of data) {
    m.set(num, (m.get(num) ?? 0) + 1);
  }

  const minHeap = Heap.max<[string, number]>(([_, freq]) => freq, 3);
  for (const d of m.entries()) {
    minHeap.push(d);
  }

  const els = [minHeap.pop()?.[0], minHeap.pop()?.[0], minHeap.pop()?.[0]];

  return els.reduce((acc, el) => acc * parseInt(el ?? "1"), 1);
}
