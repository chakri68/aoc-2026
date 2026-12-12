// function getChar(seed: string, n: number): string {
//   const x = seed.length;

//   if (n <= x) return seed[n - 1];

//   const N = Math.ceil((-1 + Math.sqrt(1 + 8 * (n - x))) / 2);

//   const end = x + (N * (N + 1)) / 2;

//   return getChar(seed, N + end - n);
// }

// export function part1(inp: string[]): string {
//   const seed = inp[0].split(" ").at(-1)!,
//     start = parseInt(inp[1].split(" ").at(-1)!),
//     length = parseInt(inp[2].split(" ").at(-1)!);
//   return Array.from({ length }, (_, i) => getChar(seed, start + i)).join("");
// }

function getPattern(n: number, x: number): number {
  if (n <= x) return 0;

  return Math.ceil((-1 + Math.sqrt(1 + 8 * (n - x))) / 2);
}

function getPatternEnd(N: number, x: number): number {
  return x + (N * (N + 1)) / 2;
}

function getRange(seed: string, start: number, end: number): string {
  const x = seed.length;
  const result: string[] = [];

  function resolve(a: number, b: number, reversed = false): void {
    while (a <= b) {
      const N = getPattern(reversed ? b : a, x);

      const patternStart = N === 0 ? 1 : getPatternEnd(N - 1, x) + 1;

      const patternEnd = getPatternEnd(N, x);

      const lo = Math.max(a, patternStart);
      const hi = Math.min(b, patternEnd);

      if (N === 0) {
        const str = seed.slice(lo - 1, hi);

        result.push(reversed ? str.split("").reverse().join("") : str);
      } else {
        resolve(N + patternEnd - hi, N + patternEnd - lo, !reversed);
      }

      if (reversed) {
        b = lo - 1;
      } else {
        a = hi + 1;
      }
    }
  }

  resolve(start, end);
  return result.join("");
}

export function part1(inp: string[]): string {
  const seed = inp[0].split(" ").at(-1)!,
    start = parseInt(inp[1].split(" ").at(-1)!),
    length = parseInt(inp[2].split(" ").at(-1)!);

  return getRange(seed, start, start + length - 1);
}

export function part2(inp: string[]): string {
  const seed = inp[0].split(" ").at(-1)!,
    start = parseInt(inp[1].split(" ").at(-1)!) + 100000000000000,
    length = parseInt(inp[2].split(" ").at(-1)!);

  return getRange(seed, start, start + length - 1);
}
