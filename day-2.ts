const PATH = "roygbv";

const PATH_MAP = PATH.split("").reduce(
  (acc, el, idx) => acc.set(el, idx),
  new Map<string, number>(),
);

export function part1(rows: string[]): number {
  const input = rows[0].split("");

  let shifts = 0;
  let i = 0,
    j = 1;
  while (j < input.length) {
    if (PATH_MAP.get(input[j])! <= PATH_MAP.get(input[i])!) {
      shifts++;
    }
    i++;
    j++;
  }
  return shifts * PATH.length + PATH_MAP.get(input[i])!;
}

export function part2(rows: string[]): number {
  const input = rows[0].split("");

  const getVal = (ch: string): number => {
    if (ch === PATH[0]) {
      return 6;
    } else {
      return PATH_MAP.get(ch)!;
    }
  };

  const newInstructions = [...input]
    .sort((a, b) => getVal(b) - getVal(a))
    .join("");
  console.log({ newInstructions });
  return part1([newInstructions]) + PATH.length;
}
