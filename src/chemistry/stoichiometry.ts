import { AVOGADRO } from "./constants.ts";
import { balanceEquation } from "./balance.ts";
import { elementRepository } from "./repository.ts";
import { countSignificantFigures, formatSig } from "./sigfig.ts";
import type { ExplainContent, StoichAmount, StoichResult } from "./types.ts";

const EXPLAIN: ExplainContent = {
  equation:
    "n = m / M. Particles = n · N_A. Divide each reactant’s moles by its coefficient; the smallest quotient is the limiting extent. Theoretical moles of a product = extent · ν. Percent yield = 100 · actual mass / theoretical mass.",
  assumptions: [
    "The equation is balanced first if you did not balance it.",
    "Molar masses use the conventional atomic weights stored here. A CIAAW interval, where one exists, stays on the element record.",
    "The theoretical yield assumes the reaction finishes and nothing else consumes the limiting reagent.",
    "Figures follow the masses you type. Trailing zeros count. N_A is exact and does not add uncertainty.",
  ],
  typical:
    "A textbook pair is 4.00 g of H₂ with 32.00 g of O₂ making water. Hydrogen runs out first. A real preparation lands below the theoretical mass.",
  why: "The reagent that runs out — not the one you weighed more of — sets the ceiling on the product.",
};

export function solveStoichiometry(input: {
  equation: string;
  amounts: StoichAmount[];
  productFormula: string;
  actualMassG?: string;
}): StoichResult {
  const balanced = balanceEquation(input.equation);
  if (!balanced.ok) return { ok: false, error: balanced.error, explain: EXPLAIN };

  const wanted = input.productFormula.replace(/\s+/g, "");
  const product = balanced.terms.find((t) => t.side === "product" && bareFormula(t.formula) === wanted);
  if (!product) {
    return { ok: false, error: `“${input.productFormula}” is not a product of that equation.`, explain: EXPLAIN };
  }

  const typed = new Map(input.amounts.map((a) => [a.formula.replace(/\s+/g, ""), a.massG.trim()]));
  const limiting = { formula: "", extent: Number.POSITIVE_INFINITY };
  const figures: number[] = [];

  const prepared = balanced.terms.map((term) => {
    const bare = bareFormula(term.formula);
    const molar = elementRepository.molarMass(bare);
    if (!molar) {
      return { term, bare, error: `No embedded atomic weight covers every element in ${bare}. A mass is not invented.` };
    }
    if (term.side === "product") {
      return { term, bare, molar: molar.gramsPerMole, error: null as string | null };
    }
    const text = typed.get(bare);
    if (!text) return { term, bare, error: `Enter a mass for ${bare}.` };
    const mass = Number(text);
    if (!Number.isFinite(mass) || mass < 0) return { term, bare, error: `“${text}” is not a mass in grams.` };
    const sigs = countSignificantFigures(text);
    figures.push(sigs);
    const moles = mass / molar.gramsPerMole;
    const extent = moles / term.coefficient;
    if (extent < limiting.extent) {
      limiting.formula = bare;
      limiting.extent = extent;
    }
    return { term, bare, molar: molar.gramsPerMole, mass, moles, sigs, error: null as string | null };
  });

  const problem = prepared.find((row) => row.error);
  if (problem?.error) return { ok: false, error: problem.error, explain: EXPLAIN };
  if (!Number.isFinite(limiting.extent)) return { ok: false, error: "No reactants to compare.", explain: EXPLAIN };

  let actual: number | null = null;
  let actualFigs: number | null = null;
  if (input.actualMassG && input.actualMassG.trim() !== "") {
    actual = Number(input.actualMassG);
    if (!Number.isFinite(actual) || actual < 0) {
      return { ok: false, error: "Actual yield must be a mass in grams.", explain: EXPLAIN };
    }
    actualFigs = countSignificantFigures(input.actualMassG);
  }

  const sigs = Math.min(...figures);
  const productMolar = prepared.find((row) => row.term === product);
  const molarMass = "molar" in (productMolar ?? {}) ? (productMolar as { molar: number }).molar : 0;
  const theoreticalMoles = limiting.extent * product.coefficient;
  const theoreticalMass = theoreticalMoles * molarMass;
  const percent = actual === null ? null : (actual / theoreticalMass) * 100;
  const yieldFigs = actualFigs === null ? sigs : Math.min(sigs, actualFigs);

  return {
    ok: true,
    limitingFormula: limiting.formula,
    theoreticalMassG: theoreticalMass,
    theoreticalDisplay: `${formatSig(theoreticalMass, sigs)} g`,
    percentYield: percent,
    percentYieldDisplay: percent === null ? null : `${formatSig(percent, yieldFigs)} %`,
    rows: prepared.map((row) => {
      const molar = (row as { molar?: number }).molar ?? 0;
      if (row.term.side === "reactant") {
        const moles = (row as { moles: number }).moles;
        const mass = (row as { mass: number }).mass;
        return {
          formula: row.bare,
          side: row.term.side,
          coefficient: row.term.coefficient,
          massG: mass,
          moles,
          particles: moles * AVOGADRO,
          massDisplay: `${formatSig(mass, sigs)} g`,
          molesDisplay: `${formatSig(moles, sigs)} mol`,
          particlesDisplay: formatSig(moles * AVOGADRO, sigs),
          role: row.bare === limiting.formula ? "limiting" : "excess",
        };
      }
      const moles = limiting.extent * row.term.coefficient;
      const mass = moles * molar;
      return {
        formula: row.bare,
        side: row.term.side,
        coefficient: row.term.coefficient,
        massG: mass,
        moles,
        particles: moles * AVOGADRO,
        massDisplay: `${formatSig(mass, sigs)} g`,
        molesDisplay: `${formatSig(moles, sigs)} mol`,
        particlesDisplay: formatSig(moles * AVOGADRO, sigs),
        role: row.term === product ? "chosen product" : "other product",
      };
    }),
    explain: EXPLAIN,
  };
}

function bareFormula(formula: string): string {
  return formula.replace(/\^\d*[+-]$/, "");
}
