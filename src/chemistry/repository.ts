import { ELEMENTS } from "./elements.ts";
import { ELEMENTS_21_50 } from "./elements-21-50.ts";
import { ELEMENTS_51_86 } from "./elements-51-86.ts";
import { ELEMENTS_87_118 } from "./elements-87-118.ts";
import { measureAngles, measureBonds, realizeGeometry, toRenderAtoms } from "./geometry.ts";
import { parseSpeciesToken } from "./formula.ts";
import { MOLECULES } from "./molecules.ts";
import { MOLECULES_AMINO } from "./molecules-amino.ts";
import { MOLECULES_BASES } from "./molecules-bases.ts";
import { MOLECULES_BIO } from "./molecules-bio.ts";
import { MOLECULES_COMMON } from "./molecules-common.ts";
import { MOLECULES_EXTRA } from "./molecules-extra.ts";
import { MOLECULES_HETERO } from "./molecules-hetero.ts";
import { MOLECULES_IONS } from "./molecules-ions.ts";
import { MOLECULES_MORE } from "./molecules-more.ts";
import { MOLECULES_NEXT } from "./molecules-next.ts";
import { MOLECULES_ORGANIC } from "./molecules-organic.ts";
import { MOLECULES_OXO } from "./molecules-oxo.ts";
import { MOLECULES_RINGS } from "./molecules-rings.ts";
import type { ElementRecord, MoleculeModelSource, MoleculeRecord, RenderableMolecule } from "./types.ts";

/**
 * Element records live only here. UI code asks the repository; it does not import the array.
 * Extending the starter set is an edit to the data file, not to a screen.
 */
export class ElementRepository {
  private readonly records: readonly ElementRecord[];

  constructor(records: readonly ElementRecord[]) {
    this.records = records;
  }

  list(): readonly ElementRecord[] {
    return this.records;
  }

  getByZ(z: number): ElementRecord | undefined {
    return this.records.find((record) => record.z === z);
  }

  getBySymbol(symbol: string): ElementRecord | undefined {
    const key = symbol.trim();
    return this.records.find(
      (record) => record.symbol.toLowerCase() === key.toLowerCase() || record.aliases.some((a) => a.toLowerCase() === key.toLowerCase()),
    );
  }

  search(query: string): ElementRecord[] {
    const q = query.trim().toLowerCase();
    if (!q) return [...this.records];
    return this.records.filter((record) => {
      const hay = [record.symbol, record.name, ...record.aliases, record.category, String(record.z)].join(" ").toLowerCase();
      return hay.includes(q);
    });
  }

  /**
   * Molar mass in g/mol from conventional atomic weights.
   * Returns null if any element has no embedded weight — the mass is not invented.
   */
  molarMass(formula: string): { gramsPerMole: number; parts: { symbol: string; count: number; contribution: number }[] } | null {
    const parsed = parseSpeciesToken(formula);
    const parts: { symbol: string; count: number; contribution: number }[] = [];
    let total = 0;
    for (const [symbol, count] of parsed.counts) {
      const element = this.getBySymbol(symbol);
      if (!element) return null;
      if (element.atomicWeight.conventionalValue == null) return null;
      const contribution = element.atomicWeight.conventionalValue * count;
      parts.push({ symbol, count, contribution });
      total += contribution;
    }
    return { gramsPerMole: total, parts };
  }
}

export class MoleculeRepository implements MoleculeModelSource {
  private readonly records: readonly MoleculeRecord[];

  constructor(records: readonly MoleculeRecord[]) {
    this.records = records;
  }

  list(): readonly { id: string; formula: string; name: string; kind: "neutral" | "ion" }[] {
    return this.records.map((record) => ({
      id: record.id,
      formula: record.formula,
      name: record.name,
      kind: record.kind,
    }));
  }

  record(id: string): MoleculeRecord | undefined {
    return this.records.find((record) => record.id === id);
  }

  /** Geometry adapter. A glTF loader would implement MoleculeModelSource the same way. */
  get(id: string): RenderableMolecule | undefined {
    const record = this.record(id);
    if (!record) return undefined;
    const built = realizeGeometry(record.geometry);
    const atoms = toRenderAtoms(built.atoms);
    return {
      id: record.id,
      name: record.name,
      formula: record.formula,
      charge: record.charge,
      atoms,
      bonds: measureBonds(atoms, built.bonds),
      angles: measureAngles(atoms, built.bonds),
      geometryNote: record.geometryNote,
      source: record.source,
      summary: record.summary,
    };
  }
}

export const elementRepository = new ElementRepository([...ELEMENTS, ...ELEMENTS_21_50, ...ELEMENTS_51_86, ...ELEMENTS_87_118]);
export const moleculeRepository = new MoleculeRepository([
  ...MOLECULES,
  ...MOLECULES_MORE,
  ...MOLECULES_IONS,
  ...MOLECULES_OXO,
  ...MOLECULES_ORGANIC,
  ...MOLECULES_COMMON,
  ...MOLECULES_EXTRA,
  ...MOLECULES_HETERO,
  ...MOLECULES_BIO,
  ...MOLECULES_AMINO,
  ...MOLECULES_BASES,
  ...MOLECULES_RINGS,
  ...MOLECULES_NEXT,
]);
