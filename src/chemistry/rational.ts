/** Exact rational arithmetic so balancing never depends on floating point. */

export type Q = { n: bigint; d: bigint };

export function q(n: bigint | number, d: bigint | number = 1): Q {
  let N = BigInt(n);
  let D = BigInt(d);
  if (D === 0n) throw new Error("zero denominator");
  if (D < 0n) {
    N = -N;
    D = -D;
  }
  const g = gcd(abs(N), D);
  return { n: N / g, d: D / g };
}

export function qAdd(a: Q, b: Q): Q {
  return q(a.n * b.d + b.n * a.d, a.d * b.d);
}

export function qSub(a: Q, b: Q): Q {
  return q(a.n * b.d - b.n * a.d, a.d * b.d);
}

export function qMul(a: Q, b: Q): Q {
  return q(a.n * b.n, a.d * b.d);
}

export function qDiv(a: Q, b: Q): Q {
  return q(a.n * b.d, a.d * b.n);
}

export function qNeg(a: Q): Q {
  return { n: -a.n, d: a.d };
}

export function qAbsCompare(a: Q, b: Q): number {
  const left = abs(a.n) * b.d;
  const right = abs(b.n) * a.d;
  if (left > right) return 1;
  if (left < right) return -1;
  return 0;
}

export function abs(n: bigint): bigint {
  return n < 0n ? -n : n;
}

export function gcd(a: bigint, b: bigint): bigint {
  let x = abs(a);
  let y = abs(b);
  while (y !== 0n) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x === 0n ? 1n : x;
}

export function lcm(a: bigint, b: bigint): bigint {
  if (a === 0n || b === 0n) return 0n;
  return abs(a / gcd(a, b) * b);
}

/**
 * Nullspace of a rational matrix. Each returned vector is one basis column.
 * Rows may be shorter than columns; every row must share the column count.
 */
export function nullspace(matrix: Q[][]): Q[][] {
  if (matrix.length === 0) return [];
  const m = matrix.length;
  const n = matrix[0].length;
  const M = matrix.map((row) => row.map((cell) => q(cell.n, cell.d)));
  const pivotColOfRow: number[] = Array(m).fill(-1);
  const rowOfCol: number[] = Array(n).fill(-1);
  let row = 0;
  for (let col = 0; col < n && row < m; col += 1) {
    let sel = row;
    for (let i = row + 1; i < m; i += 1) {
      if (qAbsCompare(M[i][col], M[sel][col]) > 0) sel = i;
    }
    if (M[sel][col].n === 0n) continue;
    if (sel !== row) {
      const tmp = M[sel];
      M[sel] = M[row];
      M[row] = tmp;
    }
    const piv = M[row][col];
    for (let j = col; j < n; j += 1) M[row][j] = qDiv(M[row][j], piv);
    for (let i = 0; i < m; i += 1) {
      if (i === row || M[i][col].n === 0n) continue;
      const factor = M[i][col];
      for (let j = col; j < n; j += 1) {
        M[i][j] = qSub(M[i][j], qMul(factor, M[row][j]));
      }
    }
    pivotColOfRow[row] = col;
    rowOfCol[col] = row;
    row += 1;
  }
  const basis: Q[][] = [];
  for (let free = 0; free < n; free += 1) {
    if (rowOfCol[free] !== -1) continue;
    const vector = Array.from({ length: n }, () => q(0));
    vector[free] = q(1);
    for (let col = 0; col < n; col += 1) {
      const pr = rowOfCol[col];
      if (pr === -1) continue;
      vector[col] = qNeg(M[pr][free]);
    }
    basis.push(vector);
  }
  return basis;
}

/** Scale a rational vector to the smallest positive integers, if that is possible. */
export function toPositiveIntegers(vector: Q[]): bigint[] | null {
  if (vector.length === 0) return null;
  const dens = vector.reduce((acc, cell) => lcm(acc, cell.d), 1n);
  let ints = vector.map((cell) => cell.n * (dens / cell.d));
  const g = ints.reduce((acc, cell) => gcd(acc, cell), 0n);
  if (g === 0n) return null;
  ints = ints.map((cell) => cell / g);
  const first = ints.find((cell) => cell !== 0n);
  if (first === undefined) return null;
  if (first < 0n) ints = ints.map((cell) => -cell);
  if (ints.some((cell) => cell <= 0n)) return null;
  return ints;
}
