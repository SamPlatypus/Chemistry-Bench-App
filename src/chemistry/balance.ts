import { FormulaError, parseSpeciesToken, splitEquation } from "./formula.ts";
import { assignOxidation } from "./oxidation.ts";
import { nullspace, q, qAdd, qMul, qNeg, toPositiveIntegers, type Q } from "./rational.ts";
import { prettifyEquation, prettifyFormula } from "./sigfig.ts";
import type { BalanceResult, BalanceTerm, ExplainContent, ParsedSpecies } from "./types.ts";

const MATRIX_EXPLAIN: ExplainContent = {
  equation: "A·ν = 0. Rows are elements, plus charge when any species is an ion. Columns are species. Product columns are negative, so a positive ν is a coefficient.",
  assumptions: [
    "Atoms of each element are conserved.",
    "Charge is conserved.",
    "The smallest positive integer coefficients are reported.",
    "Every species is already on the correct side of the arrow.",
    "If more than one independent solution exists, the equation is left unsolved rather than picking a favorite.",
  ],
  typical: "Combustion, acid–base, and the permanganate–chloride reaction have one solution. Incomplete combustion written with both CO and CO₂ does not.",
  why: "A yield, a limiting reagent, or a titration factor is only as honest as the coefficients it starts from.",
};

/**
 * Preferred balancer: conservation laws, exact rationals, one integer solution.
 * Oxidation numbers are the fallback when the nullspace has more than one dimension
 * and a single redox ratio can pin it down.
 */
export function balanceEquation(input: string): BalanceResult {
  let species: { parsed: ParsedSpecies; side: "reactant" | "product" }[];
  try {
    const split = splitEquation(input);
    species = [
      ...split.reactants.map((token) => ({ parsed: parseSpeciesToken(token), side: "reactant" as const })),
      ...split.products.map((token) => ({ parsed: parseSpeciesToken(token), side: "product" as const })),
    ];
  } catch (error) {
    const message = error instanceof FormulaError ? error.message : "Could not read that equation.";
    return { ok: false, error: message, explain: MATRIX_EXPLAIN };
  }

  const matrixResult = solveMatrix(species);
  if (matrixResult.ok) return matrixResult;

  const oxidationResult = solveOxidation(species);
  if (oxidationResult.ok) return oxidationResult;

  return matrixResult.error.includes("more than one") ? oxidationResult : matrixResult;
}

export function balanceByMatrix(input: string): BalanceResult {
  try {
    const split = splitEquation(input);
    const species = [
      ...split.reactants.map((token) => ({ parsed: parseSpeciesToken(token), side: "reactant" as const })),
      ...split.products.map((token) => ({ parsed: parseSpeciesToken(token), side: "product" as const })),
    ];
    return solveMatrix(species);
  } catch (error) {
    const message = error instanceof FormulaError ? error.message : "Could not read that equation.";
    return { ok: false, error: message, explain: MATRIX_EXPLAIN };
  }
}

function solveMatrix(species: SideSpecies[]): BalanceResult {
  const built = buildMatrix(species);
  const basis = nullspace(built.matrix);
  if (basis.length === 0) {
    return {
      ok: false,
      error: "No solution. An element or the charge does not appear on both sides in a way that can balance.",
      explain: MATRIX_EXPLAIN,
    };
  }
  if (basis.length > 1) {
    return {
      ok: false,
      error: "More than one independent solution. The matrix method will not invent an extra constraint.",
      explain: MATRIX_EXPLAIN,
    };
  }
  const ints = toPositiveIntegers(basis[0]);
  if (!ints) {
    return {
      ok: false,
      error: "The conservation laws want a species to change sides. Check the arrow.",
      explain: MATRIX_EXPLAIN,
    };
  }
  return success(species, ints, "matrix", redoxNote(species));
}

type SideSpecies = { parsed: ParsedSpecies; side: "reactant" | "product" };

function buildMatrix(species: SideSpecies[]): { matrix: Q[][]; elements: string[] } {
  const elements = [...new Set(species.flatMap((s) => [...s.parsed.counts.keys()]))].sort();
  const hasCharge = species.some((s) => s.parsed.charge !== 0);
  const rows: Q[][] = [];
  for (const element of elements) {
    rows.push(
      species.map((s) => {
        const count = s.parsed.counts.get(element) ?? 0;
        const signed = s.side === "product" ? -count : count;
        return q(signed);
      }),
    );
  }
  if (hasCharge) {
    rows.push(
      species.map((s) => q(s.side === "product" ? -s.parsed.charge : s.parsed.charge)),
    );
  }
  return { matrix: rows, elements };
}

/**
 * Oxidation-number fallback.
 * Anchors are the species whose oxidation state for the changed element is unique.
 * Their electron counts fix two coefficients; conservation fixes the rest.
 */
function solveOxidation(species: SideSpecies[]): BalanceResult {
  const assigned: ({ ox: Map<string, number> } | null)[] = [];
  for (const s of species) {
    const result = assignOxidation(s.parsed.counts, s.parsed.charge);
    if (!result.ok) {
      return { ok: false, error: result.error, explain: oxidationExplain("The assignment rules stopped.") };
    }
    if (result.value.averaged) {
      return {
        ok: false,
        error: "An element has a fractional average oxidation number. Sites are not invented.",
        explain: oxidationExplain("Fe₃O₄ is the usual example: the average is not a single iron."),
      };
    }
    assigned.push(result.value);
  }

  const elements = [...new Set(species.flatMap((s) => [...s.parsed.counts.keys()]))];
  const changes: { element: string; low: number; high: number }[] = [];
  for (const element of elements) {
    const states = new Set<number>();
    assigned.forEach((a, i) => {
      if (a && species[i].parsed.counts.has(element)) states.add(a.ox.get(element) ?? 0);
    });
    if (states.size > 2) {
      return {
        ok: false,
        error: `${element} has more than two oxidation states here. The oxidation method stops.`,
        explain: oxidationExplain("Two states per element is the method’s limit."),
      };
    }
    if (states.size === 2) {
      const [a, b] = [...states].sort((x, y) => x - y);
      changes.push({ element, low: a, high: b });
    }
  }
  if (changes.length === 0) {
    return {
      ok: false,
      error: "No oxidation number changes. Use the matrix method for this equation.",
      explain: oxidationExplain("Acid–base and precipitation reactions are not redox."),
    };
  }

  const anchors: { index: number; electrons: number }[] = [];
  for (const change of changes) {
    const unique = uniqueCarrier(species, assigned, change.element, change.low, change.high);
    if (!unique) {
      return {
        ok: false,
        error: `Could not find a unique species that carries the oxidation change of ${change.element}.`,
        explain: oxidationExplain("Spectator ions that share an oxidation state are fine only if one species is unique."),
      };
    }
    const delta = change.high - change.low;
    const atoms = species[unique.index].parsed.counts.get(change.element) ?? 0;
    anchors.push({ index: unique.index, electrons: delta * atoms });
  }

  const distinct = [...new Map(anchors.map((a) => [a.index, a])).values()];
  if (distinct.length < 2) {
    return {
      ok: false,
      error: "The redox changes sit on fewer than two species.",
      explain: oxidationExplain("The method needs one species being oxidized and one being reduced."),
    };
  }
  if (distinct.length > 2) {
    return {
      ok: false,
      error: "More than one redox pair. This fallback only treats a single pair.",
      explain: oxidationExplain("A second pair needs a second constraint this method will not invent."),
    };
  }

  const [first, second] = distinct;
  const electronScale = lcmSmall(first.electrons, second.electrons);
  const fixed = new Map<number, number>();
  fixed.set(first.index, electronScale / first.electrons);
  fixed.set(second.index, electronScale / second.electrons);

  const solved = solveWithFixed(species, fixed);
  if (!solved) {
    return {
      ok: false,
      error: "The redox ratio does not extend to a unique positive integer equation.",
      explain: oxidationExplain("Conservation disagreed with the electron count."),
    };
  }
  const note = `${changes
    .map((c) => `${c.element} changes between ${signed(c.low)} and ${signed(c.high)}`)
    .join("; ")}. Electron count matched at ${electronScale}.`;
  return success(species, solved, "oxidation", note);
}

function uniqueCarrier(
  species: SideSpecies[],
  assigned: ({ ox: Map<string, number> } | null)[],
  element: string,
  low: number,
  high: number,
): { index: number } | null {
  for (const target of [high, low]) {
    const hits: number[] = [];
    species.forEach((s, index) => {
      const ox = assigned[index]?.ox.get(element);
      if (s.parsed.counts.has(element) && ox === target) hits.push(index);
    });
    if (hits.length === 1) return { index: hits[0] };
  }
  return null;
}

function solveWithFixed(species: SideSpecies[], fixed: Map<number, number>): bigint[] | null {
  const freeIndex = species.map((_, i) => i).filter((i) => !fixed.has(i));
  const built = buildMatrix(species);
  const rhs = built.matrix.map((row) => {
    let total = q(0);
    for (const [index, coeff] of fixed) {
      total = qAdd(total, qMul(row[index], q(coeff)));
    }
    return qNeg(total);
  });
  const columns = freeIndex.map((index) => built.matrix.map((row) => row[index]));
  const solution = solveLinear(columns, rhs);
  if (!solution) return null;
  const coeffs = species.map(() => 0);
  for (const [index, coeff] of fixed) coeffs[index] = coeff;
  solution.forEach((value, k) => {
    if (value.d !== 1n) return;
    coeffs[freeIndex[k]] = Number(value.n);
  });
  if (solution.some((value) => value.d !== 1n || value.n <= 0n)) {
    const asQ = species.map((_, i) => {
      if (fixed.has(i)) return q(fixed.get(i) ?? 0);
      const k = freeIndex.indexOf(i);
      return solution[k];
    });
    const ints = toPositiveIntegers(asQ);
    return ints;
  }
  if (coeffs.some((c) => !Number.isInteger(c) || c <= 0)) return null;
  const asBig = coeffs.map((c) => BigInt(c));
  const g = asBig.reduce((a, b) => gcdSmall(a, b), asBig[0]);
  return asBig.map((c) => c / g);
}

function solveLinear(columns: Q[][], rhs: Q[]): Q[] | null {
  if (columns.length === 0) {
    return rhs.every((cell) => cell.n === 0n) ? [] : null;
  }
  const m = rhs.length;
  const n = columns.length;
  const M: Q[][] = Array.from({ length: m }, (_, row) => [
    ...columns.map((col) => col[row]),
    rhs[row],
  ]);
  const rowOfCol: number[] = Array(n).fill(-1);
  let row = 0;
  for (let col = 0; col < n && row < m; col += 1) {
    let sel = row;
    for (let i = row + 1; i < m; i += 1) {
      if (absN(M[i][col]) > absN(M[sel][col])) sel = i;
    }
    if (M[sel][col].n === 0n) continue;
    if (sel !== row) {
      const tmp = M[sel];
      M[sel] = M[row];
      M[row] = tmp;
    }
    const piv = M[row][col];
    for (let j = col; j <= n; j += 1) M[row][j] = divQ(M[row][j], piv);
    for (let i = 0; i < m; i += 1) {
      if (i === row || M[i][col].n === 0n) continue;
      const factor = M[i][col];
      for (let j = col; j <= n; j += 1) M[i][j] = subQ(M[i][j], mulQ(factor, M[row][j]));
    }
    rowOfCol[col] = row;
    row += 1;
  }
  for (let i = 0; i < m; i += 1) {
    const allZero = M[i].slice(0, n).every((cell) => cell.n === 0n);
    if (allZero && M[i][n].n !== 0n) return null;
  }
  if (rowOfCol.some((r) => r === -1)) return null;
  return rowOfCol.map((r) => M[r][n]);
}

function absN(value: Q): bigint {
  const n = value.n < 0n ? -value.n : value.n;
  return n;
}

function mulQ(a: Q, b: Q): Q {
  return q(a.n * b.n, a.d * b.d);
}
function divQ(a: Q, b: Q): Q {
  return q(a.n * b.d, a.d * b.n);
}
function subQ(a: Q, b: Q): Q {
  return q(a.n * b.d - b.n * a.d, a.d * b.d);
}

function gcdSmall(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x === 0n ? 1n : x;
}

function lcmSmall(a: number, b: number): number {
  const x = Math.abs(a);
  const y = Math.abs(b);
  return (x / gcdNumber(x, y)) * y;
}

function gcdNumber(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function success(
  species: SideSpecies[],
  coeffs: bigint[],
  method: "matrix" | "oxidation",
  redox: string | null,
): BalanceResult {
  const terms: BalanceTerm[] = species.map((s, i) => ({
    formula: s.parsed.formula + chargeSuffix(s.parsed.charge),
    coefficient: Number(coeffs[i]),
    side: s.side,
    charge: s.parsed.charge,
  }));
  const render = (side: "reactant" | "product") =>
    terms
      .filter((t) => t.side === side)
      .map((t) => `${t.coefficient === 1 ? "" : `${t.coefficient} `}${t.formula}`)
      .join(" + ");
  const equation = `${render("reactant")} -> ${render("product")}`;
  const explain = method === "matrix" ? MATRIX_EXPLAIN : oxidationExplain(redox ?? "One redox pair fixed the ratio.");
  return { ok: true, method, terms, equation, redox, explain };
}

function chargeSuffix(charge: number): string {
  if (charge === 0) return "";
  const sign = charge > 0 ? "+" : "-";
  const mag = Math.abs(charge);
  return mag === 1 ? `^${sign}` : `^${mag}${sign}`;
}

function redoxNote(species: SideSpecies[]): string | null {
  const notes: string[] = [];
  const elements = [...new Set(species.flatMap((s) => [...s.parsed.counts.keys()]))];
  const assigned = species.map((s) => assignOxidation(s.parsed.counts, s.parsed.charge));
  if (assigned.some((a) => !a.ok || a.value.averaged)) return null;
  for (const element of elements) {
    const states = new Set<number>();
    assigned.forEach((a, i) => {
      if (a.ok && species[i].parsed.counts.has(element)) states.add(a.value.ox.get(element) ?? 0);
    });
    if (states.size === 2) {
      const [low, high] = [...states].sort((x, y) => x - y);
      notes.push(`${element} ${signed(low)} ↔ ${signed(high)}`);
    }
  }
  return notes.length > 0 ? notes.join("; ") : null;
}

function signed(value: number): string {
  if (value > 0) return `+${value}`;
  return String(value);
}

function oxidationExplain(typical: string): ExplainContent {
  return {
    equation:
      "Electrons lost = electrons gained. The species that uniquely holds each extreme oxidation state sets the ratio; every other coefficient then comes from atom and charge conservation.",
    assumptions: [
      "Fluorine is −1. Group 1 is +1. Group 2 is +2.",
      "Hydrogen is +1, except in a metal hydride, where it is −1.",
      "Oxygen is −2, except in H₂O₂ and the alkali peroxides, where it is −1, and except when it is the remainder (as in OF₂).",
      "Chlorine, bromine, and iodine are −1 when oxygen and fluorine are not still unassigned.",
      "One element is left to make the oxidation numbers add to the charge.",
      "A fractional average is reported as a refusal, not split into sites.",
    ],
    typical,
    why: "The electron count is the reason the coefficients are what they are, not just a row reduction that happened to work.",
  };
}

export function formatBalanceEquation(equation: string): string {
  return prettifyEquation(equation.replace(/->/g, "→"));
}

export function formatFormula(formula: string): string {
  return prettifyFormula(formula);
}
