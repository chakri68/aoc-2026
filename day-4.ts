const Q_CHAR = "?";

function getDivisors(n: number): Set<number> {
  const divisors = new Set<number>();

  for (let i = 1; i * i <= n; i++) {
    if (n % i === 0) {
      divisors.add(i);
      divisors.add(n / i);
    }
  }

  return divisors;
}

function getMinNumInstructions(inp: string): number {
  const ignoredSet = new Set<number>();
  let best = inp.length;

  outerLoop: for (let k = inp.length - 1; k >= 1; k--) {
    if (ignoredSet.has(k)) continue;

    const charMap = new Map<number, string>();

    for (let i = 0; i < inp.length; i++) {
      if (inp[i] === Q_CHAR) continue;

      const rem = i % k;

      if (charMap.has(rem) && charMap.get(rem) !== inp[i]) {
        for (const d of getDivisors(k)) {
          ignoredSet.add(d);
        }

        continue outerLoop;
      }

      charMap.set(rem, inp[i]);
    }

    best = k;
  }

  return best;
}

export function part1(inp: string[]) {
  let res = 0;
  for (const i of inp) {
    res += getMinNumInstructions(i);
  }

  return res;
}

export function part2(inp: string[]) {
  const s = inp.join("");
  return getMinNumInstructions(s);
}
