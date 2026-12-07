const TREE = "#";
const GROUND = ".";

const isTree = (c: string) => c === TREE;

const allCorners = (i: number, j: number, side: number): [number, number][] => {
  return [
    [i, j],
    [i + side, j],
    [i + side, j + side],
    [i, j + side],
  ];
};

const allRotatedSqaures = (
  i: number,
  j: number,
  side: number,
): [number, number][][] => {
  const sqs: [number, number][][] = [];
  for (let k = 0; k < side; k++) {
    sqs.push([
      [i, j],
      [i + (side - k), j + k],
      [i + side - 2 * k, j + side],
      [i - k, j + side - k],
    ]);
  }

  return sqs;
};

export function part1(inp: string[]): number {
  const M = inp[0].length,
    N = inp.length;
  let sqs = 0;

  const isValidIdx = (i: number, j: number) => {
    return i >= 0 && i < M && j >= 0 && j < N;
  };

  const makesSquare = (i: number, j: number, side: number) => {
    const corners = allCorners(i, j, side);
    for (const c of corners) {
      if (!isValidIdx(c[0], c[1]) || !isTree(inp[c[1]][c[0]])) return false;
    }

    return true;
  };

  for (let j = 0; j < N; j++) {
    for (let i = 0; i < M; i++) {
      if (!isTree(inp[j][i])) continue;
      for (let i2 = i + 1; i2 < M; i2++) {
        if (!isTree(inp[j][i])) continue;
        if (makesSquare(i, j, i2 - i)) {
          sqs++;
        }
      }
    }
  }

  return sqs;
}

export function part2(inp: string[]): number {
  const M = inp[0].length,
    N = inp.length;
  let sqs = 0;

  const isValidIdx = (i: number, j: number) => {
    return i >= 0 && i < M && j >= 0 && j < N;
  };

  const makesSquare = (corners: [number, number][]) => {
    for (const c of corners) {
      if (!isValidIdx(c[0], c[1]) || !isTree(inp[c[1]][c[0]])) return false;
    }

    return true;
  };

  for (let j = 0; j < N; j++) {
    for (let i = 0; i < M; i++) {
      if (!isTree(inp[j][i])) continue;
      for (let side = 1; side <= M + N - 1; side++) {
        for (const sq of allRotatedSqaures(i, j, side)) {
          if (makesSquare(sq)) sqs++;
        }
      }
    }
  }

  return sqs;
}
