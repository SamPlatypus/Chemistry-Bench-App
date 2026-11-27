import { balanceEquation } from "./balance.ts";
import { solveSolubility, solveRedox, solveWeakAcid, solveWeakBase, type SaltStoichiometry } from "./equilibrium.ts";
import { elementRepository, moleculeRepository } from "./repository.ts";
import { solveStoichiometry } from "./stoichiometry.ts";
import type { EquilibriumResult, StoichAmount, StoichResult, BalanceResult } from "./types.ts";

export class ReactionSolver {
  balance(equation: string): BalanceResult {
    return balanceEquation(equation);
  }

  stoichiometry(input: {
    equation: string;
    amounts: StoichAmount[];
    productFormula: string;
    actualMassG?: string;
  }): StoichResult {
    return solveStoichiometry(input);
  }

  weakAcid(concentration: string, ka: string): EquilibriumResult {
    return solveWeakAcid(concentration, ka);
  }

  weakBase(concentration: string, kb: string, kw = "1.0e-14"): EquilibriumResult {
    return solveWeakBase(concentration, kb, kw);
  }

  solubility(ksp: string, salt: SaltStoichiometry): EquilibriumResult {
    return solveSolubility(ksp, salt);
  }

  redox(reductionPotential: string, otherReductionPotential: string, electrons: string): EquilibriumResult {
    return solveRedox(reductionPotential, otherReductionPotential, electrons);
  }
}

export const reactionSolver = new ReactionSolver();

export { elementRepository, moleculeRepository };
export type { SaltStoichiometry };
