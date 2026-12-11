function getCoords(s: string) {
  return s.split(",").map((n) => parseInt(n)) as [number, number];
}

type RelType =
  | {
      type: "BETWEEN" | "LEFT_SIDE" | "RIGHT_SIDE";
      a: string;
      b: string;
    }
  | {
      type: "FROM";
      diff: [number, number];
      a: string;
    };

function getDefault<K, V>(m: Map<K, V>, k: K, d: V): V {
  if (!m.has(k)) {
    m.set(k, d);
  }

  return m.get(k)!;
}

export function part1(inp: string[]) {
  const adjGraph = new Map<string, Set<RelType>>();
  const knownCoords = new Map<string, [number, number]>();
  for (const row of inp) {
    if (row.includes("is at")) {
      const split = row.split(" ");
      knownCoords.set(split[0], getCoords(split[split.length - 1]));
    } else if (row.includes("is between")) {
      const split = row.split(" ");
      const s = getDefault(adjGraph, split[0], new Set());
      s.add({
        type: "BETWEEN",
        a: split[split.length - 1],
        b: split[split.length - 3],
      });
    } else if (row.includes("is")) {
      const split = row.split(" ");
      const s = getDefault(adjGraph, split[0], new Set());
      s.add({
        type: "FROM",
        diff: getCoords(split[2]),
        a: split[split.length - 1],
      });
    }
  }

  const resolveLocation = (node: string): [number, number] | null => {
    if (knownCoords.has(node)) {
      return knownCoords.get(node)!;
    }
    const sources = adjGraph.get(node);
    if (!sources) throw new Error("Invalid");
    const srcs = [...sources.values()];
    for (const s of srcs) {
      if (s.type === "FROM") {
        const l = resolveLocation(s.a);
        if (l !== null) {
          knownCoords.set(node, l);
          return [l[0] + s.diff[0], l[1] + s.diff[1]];
        }
      } else if (s.type === "BETWEEN") {
        const l = resolveLocation(s.a);
        const r = resolveLocation(s.b);
        if (l !== null && r !== null) {
          return [(l[0] + r[0]) / 2, (l[1] + r[1]) / 2];
        }
      }
    }

    return null;
  };

  return resolveLocation("SHOVEL");
}

function gaussianElimination(matrix: number[][], n: number): number[] {
  const EPS = 1e-9;
  const m = matrix.length;
  const pivotRows = Array<number>(n).fill(-1);

  let row = 0;

  for (let col = 0; col < n && row < m; col++) {
    // Find the best pivot for numerical stability
    let pivot = row;

    for (let i = row + 1; i < m; i++) {
      if (Math.abs(matrix[i][col]) > Math.abs(matrix[pivot][col])) {
        pivot = i;
      }
    }

    // This variable has no available pivot
    if (Math.abs(matrix[pivot][col]) < EPS) continue;

    // Swap rows
    [matrix[row], matrix[pivot]] = [matrix[pivot], matrix[row]];

    // Normalize the pivot to 1
    const divisor = matrix[row][col];

    for (let j = col; j < n + 2; j++) {
      matrix[row][j] /= divisor;
    }

    // Eliminate this variable from every other row
    for (let i = 0; i < m; i++) {
      if (i === row) continue;

      const factor = matrix[i][col];

      if (Math.abs(factor) < EPS) continue;

      for (let j = col; j < n + 2; j++) {
        matrix[i][j] -= factor * matrix[row][j];
      }
    }

    pivotRows[col] = row;
    row++;
  }

  return pivotRows;
}

export function part2(inp: string[]): [number, number] | null {
  const EPS = 1e-9;
  const nodes = new Map<string, number>();

  const equations: {
    terms: [string, number][];
    result: [number, number];
  }[] = [];

  const addEquation = (terms: [string, number][], result: [number, number]) => {
    for (const [node] of terms) {
      if (!nodes.has(node)) {
        nodes.set(node, nodes.size);
      }
    }

    equations.push({ terms, result });
  };

  // Parse relationships into linear equations
  for (const row of inp) {
    const split = row.split(" ");
    const node = split[0];

    if (row.includes("is at")) {
      // A = P
      addEquation([[node, 1]], getCoords(split[split.length - 1]));
    } else if (row.includes("is between")) {
      // 2M - A - B = 0
      const a = split[split.length - 1];
      const b = split[split.length - 3];

      addEquation(
        [
          [node, 2],
          [a, -1],
          [b, -1],
        ],
        [0, 0],
      );
    } else if (row.includes("is")) {
      // A - B = D
      const a = split[split.length - 1];

      addEquation(
        [
          [node, 1],
          [a, -1],
        ],
        getCoords(split[2]),
      );
    }
  }

  const n = nodes.size;

  // Construct the augmented matrix
  const matrix = equations.map(({ terms, result }) => {
    const row = Array<number>(n + 2).fill(0);

    for (const [node, coefficient] of terms) {
      row[nodes.get(node)!] += coefficient;
    }

    row[n] = result[0];
    row[n + 1] = result[1];

    return row;
  });

  // Solve both coordinate dimensions simultaneously
  const pivotRows = gaussianElimination(matrix, n);

  // Check for contradictory equations
  for (const row of matrix) {
    const allZero = row.slice(0, n).every((v) => Math.abs(v) < EPS);

    if (allZero && (Math.abs(row[n]) > EPS || Math.abs(row[n + 1]) > EPS)) {
      throw new Error("Inconsistent constraints");
    }
  }

  const xIndex = nodes.get("X");

  if (xIndex === undefined) return null;

  const pivot = pivotRows[xIndex];

  if (pivot === -1) return null;

  const row = matrix[pivot];

  // Ensure X doesn't depend on any unresolved variables
  for (let j = 0; j < n; j++) {
    if (j !== xIndex && Math.abs(row[j]) > EPS) {
      return null;
    }
  }

  return [row[n], row[n + 1]];
}
