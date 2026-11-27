import { isElementSymbol } from "./symbols.ts";
import type { ParsedSpecies } from "./types.ts";

export class FormulaError extends Error {}

export function parseSpeciesToken(token: string): ParsedSpecies {
  const trimmed = token.trim();
  if (!trimmed) throw new FormulaError("Empty species.");
  const lead = trimmed.match(/^(\d+)\s*(.+)$/);
  let coefficient = 1;
  let body = trimmed;
  if (lead && /^[A-Z(]/.test(lead[2])) {
    coefficient = Number(lead[1]);
    body = lead[2].trim();
    if (!Number.isInteger(coefficient) || coefficient < 1) {
      throw new FormulaError(`Bad coefficient in “${trimmed}”.`);
    }
  }
  const compact = body.replace(/\s+/g, "");
  const { formula, charge } = splitCharge(compact);
  const counts = parseBody(formula);
  return { raw: trimmed, formula, coefficient, counts, charge };
}

function splitCharge(compact: string): { formula: string; charge: number } {
  const match = compact.match(/^(.*?)(?:\^(\d+)?([+-])|(\d+)([+-]))$/);
  if (!match || match[1].length === 0) {
    if (/[+-]$/.test(compact)) {
      throw new FormulaError(`Could not read the charge on “${compact}”.`);
    }
    return { formula: compact, charge: 0 };
  }
  const formula = match[1];
  const digits = match[2] ?? match[4] ?? "";
  const sign = match[3] ?? match[5];
  const magnitude = digits.length === 0 ? 1 : Number(digits);
  if (!Number.isInteger(magnitude) || magnitude < 1) {
    throw new FormulaError(`Bad charge on “${compact}”.`);
  }
  return { formula, charge: sign === "+" ? magnitude : -magnitude };
}

function parseBody(formula: string): Map<string, number> {
  const counts = new Map<string, number>();
  const end = readGroup(formula, 0, counts, false);
  if (end !== formula.length) {
    throw new FormulaError(`Could not read “${formula}” at “${formula.slice(end)}”.`);
  }
  if (counts.size === 0) throw new FormulaError(`“${formula}” has no atoms.`);
  return counts;
}

function readGroup(formula: string, start: number, into: Map<string, number>, nested: boolean): number {
  let i = start;
  if (i >= formula.length) throw new FormulaError(`Empty group in “${formula}”.`);
  while (i < formula.length) {
    const ch = formula[i];
    if (ch === ")") {
      if (!nested) throw new FormulaError(`Unmatched ) in “${formula}”.`);
      return i;
    }
    if (ch === "(") {
      const inner = new Map<string, number>();
      i = readGroup(formula, i + 1, inner, true);
      if (formula[i] !== ")") throw new FormulaError(`Unmatched ( in “${formula}”.`);
      i += 1;
      const mult = readCount(formula, i);
      addCounts(into, inner, mult.value);
      i = mult.next;
      continue;
    }
    if (!/[A-Z]/.test(ch)) {
      throw new FormulaError(`Unexpected “${ch}” in “${formula}”.`);
    }
    let symbol = ch;
    i += 1;
    if (i < formula.length && /[a-z]/.test(formula[i])) {
      symbol += formula[i];
      i += 1;
    }
    if (!isElementSymbol(symbol)) {
      throw new FormulaError(`“${symbol}” is not an element symbol.`);
    }
    const mult = readCount(formula, i);
    into.set(symbol, (into.get(symbol) ?? 0) + mult.value);
    i = mult.next;
  }
  if (nested) throw new FormulaError(`Unmatched ( in “${formula}”.`);
  return i;
}

function readCount(formula: string, start: number): { value: number; next: number } {
  let i = start;
  while (i < formula.length && /\d/.test(formula[i])) i += 1;
  if (i === start) return { value: 1, next: start };
  const value = Number(formula.slice(start, i));
  if (!Number.isInteger(value) || value < 1) {
    throw new FormulaError(`Bad atom count in “${formula}”.`);
  }
  return { value, next: i };
}

function addCounts(into: Map<string, number>, extra: Map<string, number>, times: number) {
  for (const [symbol, count] of extra) {
    into.set(symbol, (into.get(symbol) ?? 0) + count * times);
  }
}

export function splitEquation(input: string): { reactants: string[]; products: string[] } {
  const normalized = input.replace(/→/g, "->").replace(/=>/g, "->").trim();
  const parts = normalized.split(/\s*(?:->|=)\s*/);
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    throw new FormulaError("Write the equation as reactants -> products.");
  }
  const reactants = parts[0].split(/\s+\+\s+/).map((s) => s.trim()).filter(Boolean);
  const products = parts[1].split(/\s+\+\s+/).map((s) => s.trim()).filter(Boolean);
  if (reactants.length === 0 || products.length === 0) {
    throw new FormulaError("Both sides need at least one species. Put spaces around +.");
  }
  return { reactants, products };
}

export function countsKey(counts: Map<string, number>, charge: number): string {
  const atoms = [...counts.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([symbol, count]) => `${symbol}${count}`)
    .join("");
  return `${atoms}|${charge}`;
}
