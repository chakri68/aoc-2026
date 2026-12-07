const SAFE_LIMIT = 4;

const getOperator = (s: string): { op: (cur: number) => number } => {
  const cnt = s.replace(/[\[,\]]/g, "");
  if (cnt === "bksp")
    return {
      op: (cur) => Math.floor(cur / 10),
    };
  if (cnt === "oct")
    return {
      op: (cur) => parseInt(cur.toString(8)),
    };
  if (cnt.startsWith("*"))
    return {
      op: (cur) => cur * parseInt(cnt.slice(1)),
    };
  if (cnt.startsWith("/"))
    return {
      op: (cur) => Math.floor(cur / parseInt(cnt.slice(1))),
    };
  if (cnt.includes("->")) {
    const [a, b] = cnt.split("->") as [string, string];
    return {
      op: (cur) => parseInt(cur.toString().replaceAll(a, b)),
    };
  }

  return {
    op: (cur) => cur * 10 + parseInt(cnt),
  };
};

export function part1(inp: string[]) {
  const operators = inp[0].split(" ").map(getOperator);
  const reachableNums = new Set<number>();
  const getFormingNumber = (
    cur: number,
    depth: number,
    op?: (cur: number) => number,
  ) => {
    if (depth > 3) {
      reachableNums.add(cur);
      return;
    }

    let curNew = 0;
    if (op) {
      curNew = op(cur);
    } else {
      if (depth > 0) {
        reachableNums.add(cur);
        return;
      }
    }

    for (const { op } of operators) {
      getFormingNumber(curNew, depth + 1, op);
    }

    getFormingNumber(curNew, depth + 1);
  };

  getFormingNumber(0, 0);

  let s = 0;
  for (const el of reachableNums.keys()) {
    s += el;
  }

  return s;
}

export function part2(inp: string[]) {
  const operators = inp[0].split(" ").map(getOperator);

  const reachableNums = new Set<number>([0]);
  const stack: number[] = [0];

  while (stack.length > 0) {
    const cur = stack.pop()!;

    for (const { op } of operators) {
      const next = op(cur);

      if (next.toString().length > SAFE_LIMIT) continue;
      if (reachableNums.has(next)) continue;

      reachableNums.add(next);
      stack.push(next);
    }
  }

  let s = 0;
  for (const num of reachableNums) {
    s += num;
  }

  return s;
}
