import {
  APPROXIMATION_TOLERANCE,
  CONSTANT_NOTES,
  FARADAY,
  KW_25_CONVENTIONAL,
  WATER_CORRECTION_THRESHOLD,
  phDecimals,
} from "./constants.ts";
import { countSignificantFigures, formatSig } from "./sigfig.ts";
import type { EquilibriumResult, ExplainContent } from "./types.ts";

export type SaltStoichiometry = "AB" | "A2B" | "AB2" | "AB3" | "A2B3";

const ACID: ExplainContent = {
  equation: "Ka = x² / (C − x), so x² + Ka·x − Ka·C = 0. x = [H⁺] = (−Ka + √(Ka² + 4·Ka·C)) / 2. pH = −log₁₀[H⁺].",
  assumptions: [
    "One weak acid, ideal dilute solution, no other source of H⁺ except the acid and — if the result says so — water.",
    "The quadratic is solved exactly for that model. The x ≪ C shortcut is shown beside it and accepted only within 5% relative error.",
    "Activity coefficients are ignored. A 0.10 mol/L acetic acid solution is not an ideal 0.10 mol/L.",
    "pH decimals follow the figures in Ka: two figures give two decimal places, three or more give three.",
  ],
  typical: "0.10 mol/L acetic acid, Ka = 1.8×10⁻⁵, is near pH 2.88 by the quadratic and near 2.87 if x is dropped from the denominator.",
  why: "That pH is why a weak acid can be concentrated and still milder than a strong acid of the same molarity.",
};

const BASE: ExplainContent = {
  equation: "Kb = x² / (C − x). x = [OH⁻]. pOH = −log₁₀[OH⁻]. pH = pKw − pOH, with pKw = −log₁₀(Kw).",
  assumptions: [
    "One weak base. The quadratic is the ideal-solution result.",
    "Kw defaults to the conventional 1.0×10⁻¹⁴ at 25 °C. Change it if you are not at that temperature.",
    "Water’s own contribution is flagged when [OH⁻] is below 10⁻⁶ mol/L.",
    "Same significant-figure rule as the acid tool.",
  ],
  typical: "0.10 mol/L ammonia, Kb = 1.8×10⁻⁵, is near pH 11.13. Household ammonia is stronger than that and is not this ideal solution.",
  why: "The base does not contain H⁺, but it still sets the pH by how far it pushes water.",
};

const KSP: ExplainContent = {
  equation: "For a salt that dissolves as written: AB → Ksp = s²; AB₂ or A₂B → Ksp = 4s³; AB₃ → Ksp = 27s⁴; A₂B₃ → Ksp = 108s⁵. s is the molar solubility of the formula unit.",
  assumptions: [
    "No common ion, no complexation, ideal dilute solution, and the solid is present.",
    "The stoichiometry type is the one you select. The bench does not infer it from a name.",
    "Tabulated Ksp values move with ionic strength and temperature. A preset is a starting figure, not a universal constant.",
  ],
  typical: "A 1:1 salt with Ksp = 1.8×10⁻¹⁰ has s = √Ksp ≈ 1.3×10⁻⁵ mol/L. CaF₂ is AB₂, so that square-root guess is too high.",
  why: "Solubility, not the size of Ksp alone, is what decides whether a solid stays or disappears in a given volume of water.",
};

const REDOX: ExplainContent = {
  equation: "E°cell = E°(reduction you wrote first) − E°(the other couple, also written as a reduction). ΔG° = −n·F·E°cell.",
  assumptions: [
    "Both potentials are standard reduction potentials on the same scale (aqueous, 25 °C, 1 mol/L or 1 bar, as the table you took them from).",
    "A positive E°cell means that direction is spontaneous under standard conditions. It says nothing about speed.",
    "n is the electrons in the balanced change, which you supply. F is e·N_A.",
    "Figures follow the less precise of the two potentials you type. A typed zero does not throw away the other figure count; 0 V is the hydrogen reference.",
  ],
  typical: "The chlorine / chloride couple sits near +1.36 V and the proton / hydrogen couple at 0. By this arithmetic E°cell is +1.36 V for chlorine oxidizing hydrogen under standard acidic conditions.",
  why: "The sign tells you which way the cell wants to run before you build it. It does not tell you that it will run quickly.",
};

export function solveWeakAcid(concentration: string, ka: string): EquilibriumResult {
  return solveMonoprotic("acid", concentration, ka, KW_25_CONVENTIONAL.toString());
}

export function solveWeakBase(concentration: string, kb: string, kw: string): EquilibriumResult {
  return solveMonoprotic("base", concentration, kb, kw);
}

function solveMonoprotic(
  kind: "acid" | "base",
  concentrationText: string,
  kText: string,
  kwText: string,
): EquilibriumResult {
  const explain = kind === "acid" ? ACID : BASE;
  let C: number;
  let K: number;
  let Kw: number;
  try {
    C = readPositive(concentrationText, "concentration");
    K = readPositive(kText, kind === "acid" ? "Ka" : "Kb");
    Kw = readPositive(kwText, "Kw");
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Bad input.", explain };
  }
  const x = quadraticPositive(K, C);
  const approx = Math.sqrt(K * C);
  const relative = Math.abs(approx - x) / x;
  const sigs = Math.min(countSignificantFigures(concentrationText), countSignificantFigures(kText));
  const decimals = phDecimals(sigs);
  const lines: { label: string; value: string }[] = [];
  let warning: string | null = null;
  if (kind === "acid") {
    const ph = -Math.log10(x);
    lines.push(
      { label: "[H⁺] from the quadratic", value: `${formatSig(x, sigs)} mol/L` },
      { label: "[H⁺] if x ≪ C", value: `${formatSig(approx, sigs)} mol/L` },
      { label: "pH", value: ph.toFixed(decimals) },
      { label: "Shortcut error", value: `${formatSig(relative * 100, 2)} %` },
    );
    if (x < WATER_CORRECTION_THRESHOLD) {
      warning = "This [H⁺] is low enough that water’s own ions matter. The quadratic, which ignores them, is no longer a safe pH.";
    }
  } else {
    const poh = -Math.log10(x);
    const pkw = -Math.log10(Kw);
    const ph = pkw - poh;
    lines.push(
      { label: "[OH⁻] from the quadratic", value: `${formatSig(x, sigs)} mol/L` },
      { label: "[OH⁻] if x ≪ C", value: `${formatSig(approx, sigs)} mol/L` },
      { label: "pOH", value: poh.toFixed(decimals) },
      { label: "pH", value: ph.toFixed(decimals) },
      { label: "Kw in use", value: `${formatSig(Kw, countSignificantFigures(kwText))} (${CONSTANT_NOTES.kw})` },
    );
    if (x < WATER_CORRECTION_THRESHOLD) {
      warning = "This [OH⁻] is low enough that water’s own ions matter. Treat the pH as a sketch, not a result.";
    }
  }
  if (relative > APPROXIMATION_TOLERANCE) {
    warning = [warning, "The x ≪ C shortcut misses by more than 5%. The quadratic is the number to keep."]
      .filter(Boolean)
      .join(" ");
  }
  return { ok: true, lines, warning, explain };
}

export function solveSolubility(kspText: string, salt: SaltStoichiometry): EquilibriumResult {
  let ksp: number;
  try {
    ksp = readPositive(kspText, "Ksp");
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Bad input.", explain: KSP };
  }
  const model = SALT[salt];
  const s = model.solubility(ksp);
  const sigs = countSignificantFigures(kspText);
  return {
    ok: true,
    warning: null,
    lines: [
      { label: "Stoichiometry", value: model.label },
      { label: "Relation", value: model.relation },
      { label: "Molar solubility s", value: `${formatSig(s, sigs)} mol/L` },
    ],
    explain: KSP,
  };
}

const SALT: Record<SaltStoichiometry, { label: string; relation: string; solubility: (k: number) => number }> = {
  AB: { label: "AB (1:1)", relation: "Ksp = s²", solubility: (k) => Math.sqrt(k) },
  AB2: { label: "AB₂", relation: "Ksp = 4s³", solubility: (k) => Math.cbrt(k / 4) },
  A2B: { label: "A₂B", relation: "Ksp = 4s³", solubility: (k) => Math.cbrt(k / 4) },
  AB3: { label: "AB₃", relation: "Ksp = 27s⁴", solubility: (k) => (k / 27) ** 0.25 },
  A2B3: { label: "A₂B₃", relation: "Ksp = 108s⁵", solubility: (k) => (k / 108) ** 0.2 },
};

export function solveRedox(reduction: string, other: string, electrons: string): EquilibriumResult {
  let eRed: number;
  let eOther: number;
  let n: number;
  try {
    eRed = readFinite(reduction, "first potential");
    eOther = readFinite(other, "second potential");
    n = readPositive(electrons, "electron count");
    if (!Number.isInteger(n)) throw new Error("Electron count has to be a whole number.");
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Bad input.", explain: REDOX };
  }
  const eCell = eRed - eOther;
  const deltaG = (-n * FARADAY * eCell) / 1000;
  const sigA = countSignificantFigures(reduction);
  const sigB = countSignificantFigures(other);
  // A typed 0 is a reference zero (the hydrogen electrode), not a one-figure measurement.
  const sigs = eRed === 0 ? sigB : eOther === 0 ? sigA : Math.min(sigA, sigB);
  const direction =
    eCell > 0
      ? "Spontaneous left-to-right under standard conditions, as you assigned the first couple."
      : eCell < 0
        ? "Not spontaneous in the direction you wrote. The opposite direction is the spontaneous one under standard conditions."
        : "E°cell is zero at the precision of this subtraction. Standard conditions sit at equilibrium.";
  return {
    ok: true,
    warning: null,
    lines: [
      { label: "E°cell", value: `${formatSig(eCell, sigs)} V` },
      { label: "ΔG°", value: `${formatSig(deltaG, sigs)} kJ/mol` },
      { label: "Direction", value: direction },
    ],
    explain: REDOX,
  };
}

function quadraticPositive(K: number, C: number): number {
  const disc = K * K + 4 * K * C;
  return (-K + Math.sqrt(disc)) / 2;
}

function readPositive(text: string, label: string): number {
  const value = readFinite(text, label);
  if (value <= 0) throw new Error(`${label} has to be greater than zero.`);
  return value;
}

function readFinite(text: string, label: string): number {
  const value = Number(text.trim().replace(/×10\^/, "e").replace("×", "e"));
  if (!Number.isFinite(value)) throw new Error(`Enter a number for ${label}.`);
  countSignificantFigures(text);
  return value;
}
