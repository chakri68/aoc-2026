import { Queue } from "./data-structures/queue.ts";

function getDefault<K, V>(m: Map<K, V>, k: K, d: V) {
  if (!m.has(k)) m.set(k, d);
  return m.get(k)!;
}

export function part1(inp: string[]) {
  const nodeMap = new Map<string, Set<string>>();
  for (const row of inp) {
    const [n, adjStr] = row.split("-");
    const adjNodes = adjStr.split(",");
    const nSet = getDefault(nodeMap, n, new Set());
    for (const adj of adjNodes) {
      nSet.add(adj);
      getDefault(nodeMap, adj, new Set()).add(n);
    }
  }

  let cornerNode: string | null = null;
  for (const [n, s] of nodeMap.entries()) {
    if (s.size === 2) {
      cornerNode = n;
      break;
    }
  }

  if (cornerNode === null) throw new Error("Wau");
  const N = Math.sqrt(nodeMap.size);

  const visitedNodes = new Set<string>();
  const q = new Queue<string>(2);
  q.push(cornerNode);
  for (let i = 1; i < N; i++) {
    if (q.size === 1) {
      const n = q.pop()!;
      visitedNodes.add(n);
      const adjNodes = nodeMap.get(n)!;
      for (const el of adjNodes.keys()) {
        if (!visitedNodes.has(el)) q.push(el);
      }
    } else {
      const a = q.pop()!;
      const b = q.pop()!;
      const allAdjNodes = nodeMap
        .get(a)!
        .intersection(nodeMap.get(b)!)
        .difference(visitedNodes);
      visitedNodes.add(a);
      visitedNodes.add(b);
      if (allAdjNodes.size === 0) throw new Error("WTF");
      q.push([...allAdjNodes.keys()][0]);
    }
  }

  return q.pop();
}

type Point = [number, number];
type Graph = Map<string, Set<string>>;

const sub = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1]];

const cross = (a: Point, b: Point): number => a[0] * b[1] - a[1] * b[0];

function bfs(nodeMap: Graph, start: string): Map<string, number> {
  const distances = new Map<string, number>([[start, 0]]);
  const queue: string[] = [start];

  for (let i = 0; i < queue.length; i++) {
    const cur = queue[i];
    const dist = distances.get(cur)!;

    for (const next of nodeMap.get(cur)!) {
      if (distances.has(next)) continue;

      distances.set(next, dist + 1);
      queue.push(next);
    }
  }

  return distances;
}

function getTransformation(
  r1: Point,
  r2: Point,
  r3: Point,
  a1: Point,
  a2: Point,
  a3: Point,
): (p: Point) => Point {
  // Relative basis vectors
  const ur = sub(r2, r1);
  const vr = sub(r3, r1);

  // Absolute basis vectors
  const ua = sub(a2, a1);
  const va = sub(a3, a1);

  const det = cross(ur, vr);

  if (det === 0) {
    throw new Error("Collinear reference points");
  }

  return (p: Point): Point => {
    const w = sub(p, r1);

    // Cramer's rule (division deferred)
    const alpha = cross(w, vr);
    const beta = cross(ur, w);

    return [
      a1[0] + (alpha * ua[0] + beta * va[0]) / det,
      a1[1] + (alpha * ua[1] + beta * va[1]) / det,
    ];
  };
}

export function part2(inp: string[]) {
  // 1. Construct the adjacency map
  const nodeMap: Graph = new Map();

  for (const row of inp) {
    const [n, adjStr] = row.split("-");
    const adjNodes = adjStr.split(",");
    const nSet = getDefault(nodeMap, n, new Set<string>());

    for (const adj of adjNodes) {
      nSet.add(adj);
      getDefault(nodeMap, adj, new Set<string>()).add(n);
    }
  }

  const N = Math.sqrt(nodeMap.size);

  // 2. Find any corner
  let cornerNode: string | null = null;

  for (const [n, s] of nodeMap.entries()) {
    if (s.size === 2) {
      cornerNode = n;
      break;
    }
  }

  if (cornerNode === null) {
    throw new Error("No corner found");
  }

  // 3. Walk along the boundary to an adjacent corner
  let a = cornerNode;
  let b = nodeMap.get(a)!.values().next().value!;

  for (let i = 1; i < N - 1; i++) {
    const next = [...nodeMap.get(b)!].find(
      (n) => n !== a && nodeMap.get(n)!.size < 4,
    );

    if (next === undefined) {
      throw new Error("Invalid grid boundary");
    }

    a = b;
    b = next;
  }

  const nextCornerNode = b;

  // 4. Calculate Manhattan distances from both corners
  const distA = bfs(nodeMap, cornerNode);
  const distB = bfs(nodeMap, nextCornerNode);

  // 5. Derive relative Cartesian coordinates
  const getRelative = (n: string): Point => {
    const da = distA.get(n)!;
    const db = distB.get(n)!;

    return [(da - db + N - 1) / 2, (da + db - N + 1) / 2];
  };

  // 6. Derive the relative-to-absolute transformation
  const getAbsolute = getTransformation(
    getRelative("1"),
    getRelative("2"),
    getRelative("3"),
    [47, 30],
    [29, 59],
    [56, 35],
  );

  // 7. Transform the target node
  const [x, y] = getAbsolute(getRelative("2026"));

  return `${x},${y}`;
}
