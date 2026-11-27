import type { MoleculeRecord } from "./types.ts";

const ION = "Typical condensed-phase geometry, rounded to 0.01 Å. Not one particular crystal.";

export const MOLECULES_OXO: readonly MoleculeRecord[] = [
  {
    id: "dichromate",
    name: "Dichromate",
    formula: "Cr2O7^2-",
    charge: -2,
    kind: "ion",
    geometry: {
      type: "internal",
      sites: [
        { symbol: "O" },
        { symbol: "Cr", bondTo: 0, r: 1.79, order: 1 },
        { symbol: "Cr", bondTo: 0, r: 1.79, angleTo: 1, angleDeg: 126, order: 1 },
        { symbol: "O", bondTo: 1, r: 1.62, angleTo: 0, angleDeg: 109.5, dihedralTo: 2, dihedralDeg: 0, order: 1.5 },
        { symbol: "O", bondTo: 1, r: 1.62, angleTo: 0, angleDeg: 109.5, dihedralTo: 2, dihedralDeg: 120, order: 1.5 },
        { symbol: "O", bondTo: 1, r: 1.62, angleTo: 0, angleDeg: 109.5, dihedralTo: 2, dihedralDeg: -120, order: 1.5 },
        { symbol: "O", bondTo: 2, r: 1.62, angleTo: 0, angleDeg: 109.5, dihedralTo: 1, dihedralDeg: 60, order: 1.5 },
        { symbol: "O", bondTo: 2, r: 1.62, angleTo: 0, angleDeg: 109.5, dihedralTo: 1, dihedralDeg: 180, order: 1.5 },
        { symbol: "O", bondTo: 2, r: 1.62, angleTo: 0, angleDeg: 109.5, dihedralTo: 1, dihedralDeg: -60, order: 1.5 },
      ],
    },
    geometryNote: ION + " Bridging Cr–O 1.79 Å, terminal Cr–O 1.62 Å, Cr–O–Cr 126°. The two ends are staggered.",
    source: "Typical dichromate, rounded.",
    summary: "Two tetrahedra sharing an oxygen. The six terminal Cr–O bonds are the short equivalent set, drawn at bond order 1.5. The bridge is a longer single bond. Orange in solution, unlike yellow chromate.",
  },
  {
    id: "thiosulfate",
    name: "Thiosulfate",
    formula: "S2O3^2-",
    charge: -2,
    kind: "ion",
    geometry: {
      type: "internal",
      sites: [
        { symbol: "S" },
        { symbol: "O", bondTo: 0, r: 1.47, order: 1.5 },
        { symbol: "O", bondTo: 0, r: 1.47, angleTo: 1, angleDeg: 110, order: 1.5 },
        { symbol: "O", bondTo: 0, r: 1.47, angleTo: 1, angleDeg: 110, dihedralTo: 2, dihedralDeg: 120, order: 1.5 },
        { symbol: "S", bondTo: 0, r: 2.01, angleTo: 1, angleDeg: 109, dihedralTo: 2, dihedralDeg: -120, order: 1 },
      ],
    },
    geometryNote: ION + " S–O 1.47 Å, S–S 2.01 Å. The three S–O bonds are equivalent.",
    source: "Typical thiosulfate, rounded.",
    summary: "Tetrahedral, like sulfate with one oxygen replaced by sulfur. The three S–O bonds are equal and drawn at bond order 1.5. The S–S link is a single bond.",
  },
  {
    id: "chlorite",
    name: "Chlorite",
    formula: "ClO2^-",
    charge: -1,
    kind: "ion",
    geometry: { type: "bent", center: "Cl", ligand: "O", r: 1.57, angle: 111, order: 1.5 },
    geometryNote: "Typical condensed-phase chlorite, rounded to 0.01 Å and 1°. Both Cl–O bonds are equivalent.",
    source: "Typical chlorite, rounded.",
    summary: "Bent, like nitrite. Both Cl–O bonds are equal, longer than in chlorate, drawn at bond order 1.5.",
  },
  {
    id: "hypochlorite",
    name: "Hypochlorite",
    formula: "ClO^-",
    charge: -1,
    kind: "ion",
    geometry: { type: "diatomic", a: "Cl", b: "O", r: 1.69, order: 1 },
    geometryNote: "Typical condensed-phase hypochlorite, rounded to 0.01 Å. One Cl–O bond.",
    source: "Typical hypochlorite, rounded.",
    summary: "One bond, about 1.69 Å, drawn as a single bond. There is no second oxygen to share the charge with, which is why it is longer than the bonds in chlorite.",
  },
];
