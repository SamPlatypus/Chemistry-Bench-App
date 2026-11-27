import type { BondOrder, InternalSite, MoleculeRecord } from "./types.ts";

const NOTE =
  "Predominant tautomer, planar rings. Bond lengths are the usual nucleobase values, rounded to 0.01 Å. The ring angles are the ones that close those lengths. The exocyclic amino C–N bond is order 1.5.";

function bond(
  symbol: string,
  bondTo: number,
  r: number,
  order: BondOrder,
  angleTo?: number,
  angleDeg?: number,
  dihedralTo?: number,
  dihedralDeg?: number,
): InternalSite {
  return { symbol, bondTo, r, order, angleTo, angleDeg, dihedralTo, dihedralDeg };
}

/** Pyrimidine ring N1–C2–N3–C4–C5–C6, flat, closed C6–N1. */
function pyrimidine(lengths: readonly number[], orders: readonly BondOrder[], angle: number): InternalSite[] {
  return [
    { symbol: "N" },
    bond("C", 0, lengths[0], orders[0]),
    bond("N", 1, lengths[1], orders[1], 0, angle),
    bond("C", 2, lengths[2], orders[2], 1, angle, 0, 0),
    bond("C", 3, lengths[3], orders[3], 2, angle, 1, 0),
    bond("C", 4, lengths[4], orders[4], 3, angle, 2, 0),
  ];
}

function imidazole(sites: InternalSite[], n7: number, c8: number, n9: number): void {
  sites.push(bond("N", 4, n7, 1, 3, 110, 5, 180));
  sites.push(bond("C", 6, c8, 2, 4, 104, 3, 0));
  sites.push(bond("N", 7, n9, 1, 6, 114, 4, 0));
}

function cytosine(): { sites: InternalSite[]; closures: { a: number; b: number; order: BondOrder }[] } {
  const sites = pyrimidine([1.4, 1.36, 1.33, 1.43, 1.34], [1, 1, 2, 1, 2], 120);
  sites.push(bond("O", 1, 1.24, 2, 0, 120, 2, 180));
  sites.push(bond("N", 3, 1.34, 1.5, 2, 120, 4, 180));
  sites.push(bond("H", 0, 1.01, 1, 1, 120, 5, 180));
  sites.push(bond("H", 4, 1.08, 1, 3, 120, 5, 180));
  sites.push(bond("H", 5, 1.08, 1, 4, 120, 0, 180));
  sites.push(bond("H", 7, 1.01, 1, 3, 120, 2, 0));
  sites.push(bond("H", 7, 1.01, 1, 3, 120, 2, 180));
  return { sites, closures: [{ a: 5, b: 0, order: 1 }] };
}

function thymine(): { sites: InternalSite[]; closures: { a: number; b: number; order: BondOrder }[] } {
  const sites = pyrimidine([1.38, 1.37, 1.38, 1.45, 1.34], [1, 1, 1, 1, 2], 119.6);
  sites.push(bond("O", 1, 1.22, 2, 0, 120, 2, 180));
  sites.push(bond("O", 3, 1.23, 2, 2, 120, 4, 180));
  sites.push(bond("C", 4, 1.5, 1, 3, 120, 5, 180));
  sites.push(bond("H", 0, 1.01, 1, 1, 120, 5, 180));
  sites.push(bond("H", 2, 1.01, 1, 1, 120, 3, 180));
  sites.push(bond("H", 5, 1.08, 1, 4, 120, 0, 180));
  sites.push(bond("H", 8, 1.09, 1, 4, 109.5, 3, 180));
  sites.push(bond("H", 8, 1.09, 1, 4, 109.5, 3, 60));
  sites.push(bond("H", 8, 1.09, 1, 4, 109.5, 3, -60));
  return { sites, closures: [{ a: 5, b: 0, order: 1 }] };
}

function adenine(): { sites: InternalSite[]; closures: { a: number; b: number; order: BondOrder }[] } {
  const sites = pyrimidine([1.34, 1.33, 1.34, 1.38, 1.41], [1, 2, 1, 2, 1], 120.2);
  imidazole(sites, 1.39, 1.31, 1.37);
  sites.push(bond("N", 5, 1.34, 1.5, 4, 120, 0, 180));
  sites.push(bond("H", 1, 1.08, 1, 0, 120, 2, 180));
  sites.push(bond("H", 7, 1.08, 1, 6, 120, 8, 180));
  sites.push(bond("H", 8, 1.01, 1, 7, 120, 3, 180));
  sites.push(bond("H", 9, 1.01, 1, 5, 120, 4, 0));
  sites.push(bond("H", 9, 1.01, 1, 5, 120, 4, 180));
  return { sites, closures: [{ a: 5, b: 0, order: 2 }, { a: 8, b: 3, order: 1 }] };
}

function guanine(): { sites: InternalSite[]; closures: { a: number; b: number; order: BondOrder }[] } {
  const sites = pyrimidine([1.38, 1.33, 1.36, 1.38, 1.42], [1, 2, 1, 2, 1], 120.6);
  imidazole(sites, 1.39, 1.3, 1.37);
  sites.push(bond("O", 5, 1.24, 2, 4, 120, 0, 180));
  sites.push(bond("N", 1, 1.34, 1.5, 0, 120, 2, 180));
  sites.push(bond("H", 0, 1.01, 1, 5, 120, 1, 180));
  sites.push(bond("H", 7, 1.08, 1, 6, 120, 8, 180));
  sites.push(bond("H", 8, 1.01, 1, 7, 120, 3, 180));
  sites.push(bond("H", 10, 1.01, 1, 1, 120, 0, 0));
  sites.push(bond("H", 10, 1.01, 1, 1, 120, 0, 180));
  return { sites, closures: [{ a: 5, b: 0, order: 1 }, { a: 8, b: 3, order: 1 }] };
}

const built = {
  adenine: adenine(),
  guanine: guanine(),
  cytosine: cytosine(),
  thymine: thymine(),
};

export const MOLECULES_BASES: readonly MoleculeRecord[] = [
  {
    id: "adenine",
    name: "Adenine",
    formula: "C5H5N5",
    charge: 0,
    kind: "neutral",
    geometry: { type: "internal", sites: built.adenine.sites, closures: built.adenine.closures },
    geometryNote: NOTE + " 9H-amino tautomer.",
    source: "Standard adenine bond lengths, rounded. Planar 9H tautomer.",
    summary: "The 9H amino form, the one in DNA. Two fused rings. The amino C–N bond is drawn at order 1.5.",
  },
  {
    id: "guanine",
    name: "Guanine",
    formula: "C5H5N5O",
    charge: 0,
    kind: "neutral",
    geometry: { type: "internal", sites: built.guanine.sites, closures: built.guanine.closures },
    geometryNote: NOTE + " 1H,9H keto-amino tautomer.",
    source: "Standard guanine bond lengths, rounded. Planar keto-amino tautomer.",
    summary: "The keto-amino form, with hydrogen on N1 and N9. The ring oxygen is a carbonyl. The amino C–N bond is order 1.5.",
  },
  {
    id: "cytosine",
    name: "Cytosine",
    formula: "C4H5N3O",
    charge: 0,
    kind: "neutral",
    geometry: { type: "internal", sites: built.cytosine.sites, closures: built.cytosine.closures },
    geometryNote: NOTE + " 1H amino-keto tautomer.",
    source: "Standard cytosine bond lengths, rounded. Planar amino-keto tautomer.",
    summary: "A single six-membered ring. Carbonyl at C2, amino group at C4, hydrogen on N1.",
  },
  {
    id: "thymine",
    name: "Thymine",
    formula: "C5H6N2O2",
    charge: 0,
    kind: "neutral",
    geometry: { type: "internal", sites: built.thymine.sites, closures: built.thymine.closures },
    geometryNote: NOTE + " Diketo tautomer. The methyl hydrogens are staggered out of the ring plane.",
    source: "Standard thymine bond lengths, rounded. Planar diketo tautomer.",
    summary: "The diketo form, with hydrogens on N1 and N3 and a methyl group on the ring. Both oxygens are carbonyls.",
  },
];
