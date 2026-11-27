import type { MoleculeRecord } from "./types.ts";

const GAS = "Gas-phase experimental geometry, rounded to 0.001 Å and 0.1°.";
const ION = "Typical condensed-phase geometry, resonance-averaged, rounded to 0.01 Å. Not a unique gas-phase structure.";

/**
 * Ions that the existing templates can draw: one center, equivalent ligands.
 * Unequal-ligand molecules are not in this file.
 */
export const MOLECULES_IONS: readonly MoleculeRecord[] = [
  {
    id: "hydronium",
    name: "Hydronium",
    formula: "H3O^+",
    charge: 1,
    kind: "ion",
    geometry: { type: "pyramidal3", center: "O", ligand: "H", r: 0.976, angle: 111.3, order: 1 },
    geometryNote: GAS,
    source: "Experimental gas-phase structure, rounded.",
    summary: "The ion that aqueous acid actually is. Pyramidal, and flatter than ammonia. These are ordinary O–H single bonds.",
  },
  {
    id: "sulfite",
    name: "Sulfite",
    formula: "SO3^2-",
    charge: -2,
    kind: "ion",
    geometry: { type: "pyramidal3", center: "S", ligand: "O", r: 1.51, angle: 106, order: 1.33 },
    geometryNote: "Typical condensed-phase sulfite, rounded to 0.01 Å and 1°. All three S–O bonds are equivalent.",
    source: "Typical sulfite, rounded.",
    summary: "A pyramid, not a plane. The lone pair on sulfur is why it is not trigonal planar like sulfate’s cousin sulfur trioxide. All three bonds are drawn at bond order 1⅓.",
  },
  {
    id: "chlorate",
    name: "Chlorate",
    formula: "ClO3^-",
    charge: -1,
    kind: "ion",
    geometry: { type: "pyramidal3", center: "Cl", ligand: "O", r: 1.49, angle: 106, order: 1.33 },
    geometryNote: "Typical condensed-phase chlorate, rounded to 0.01 Å and 1°. All three Cl–O bonds are equivalent.",
    source: "Typical chlorate, rounded.",
    summary: "Pyramidal, like sulfite. All three Cl–O bonds are equal, drawn at bond order 1⅓.",
  },
  {
    id: "perchlorate",
    name: "Perchlorate",
    formula: "ClO4^-",
    charge: -1,
    kind: "ion",
    geometry: { type: "tetrahedral", center: "Cl", ligand: "O", r: 1.44, order: 1.5 },
    geometryNote: ION,
    source: "Typical perchlorate, rounded to 0.01 Å.",
    summary: "Tetrahedral. All four Cl–O bonds are equal and shorter than in chlorate, drawn at bond order 1.5.",
  },
  {
    id: "azide",
    name: "Azide",
    formula: "N3^-",
    charge: -1,
    kind: "ion",
    geometry: { type: "linear3", left: "N", center: "N", right: "N", rLeft: 1.16, rRight: 1.16, orderLeft: 2, orderRight: 2 },
    geometryNote: ION,
    source: "Typical azide, rounded to 0.01 Å.",
    summary: "Linear and symmetric. Both N–N bonds are equal. The resonance average is a double bond on each side, not a triple and a single.",
  },
  {
    id: "chromate",
    name: "Chromate",
    formula: "CrO4^2-",
    charge: -2,
    kind: "ion",
    geometry: { type: "tetrahedral", center: "Cr", ligand: "O", r: 1.66, order: 1.5 },
    geometryNote: ION,
    source: "Typical chromate, rounded to 0.01 Å.",
    summary: "Tetrahedral, the same shape as sulfate. All four Cr–O bonds are equal, drawn at bond order 1.5. The yellow color is the ion in solution.",
  },
];
