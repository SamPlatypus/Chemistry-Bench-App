/** Shared types for the chemistry module. UI and solvers depend on these, not on a fixed element count. */

export type Category =
  | "hydrogen"
  | "alkali-metal"
  | "alkaline-earth"
  | "transition-metal"
  | "post-transition-metal"
  | "metalloid"
  | "nonmetal"
  | "halogen"
  | "noble-gas"
  | "lanthanide"
  | "actinide";

export type Quantity = {
  /** Published representation. Display this, do not re-round `value`. */
  display: string;
  /** Numeric value when a single number is honest. Null when the published result is an interval or a refusal. */
  value: number | null;
  unit: string;
  conditions?: string;
  source: string;
};

export type AtomicWeight = {
  /** Abridged value used for molar-mass arithmetic. */
  conventionalDisplay: string;
  /** Numeric value for molar-mass arithmetic. Null when CIAAW assigns no standard atomic weight. */
  conventionalValue: number | null;
  /** CIAAW interval, when the standard atomic weight is an interval. */
  interval: [number, number] | null;
  /** Parenthetical uncertainty on a single standard atomic weight, digits of the last place. */
  uncertaintyNote: string | null;
  source: string;
};

export type OxidationState = { value: number; common: boolean };

export type IonizationEnergy = { order: number; display: string; eV: number };

export type Radius = {
  kind: "covalent" | "van-der-waals" | "ionic";
  display: string;
  pm: number;
  note: string;
  source: string;
};

export type Isotope = {
  massNumber: number;
  abundanceDisplay: string;
  halfLife: string;
  note?: string;
};

export type SpectralLine = {
  wavelengthNm: number;
  display: string;
  region: "visible" | "uv" | "near-ir";
  assignment: string;
};

export type FlameTest = {
  /** Qualitative name. Null means this bench does not assign a flame color. */
  name: string | null;
  /** Display swatch only. Not a measured chromaticity. */
  swatch: string | null;
  note: string;
};

export type ElementRecord = {
  z: number;
  symbol: string;
  name: string;
  aliases: string[];
  period: number;
  group: number;
  block: "s" | "p" | "d" | "f";
  category: Category;
  /**
   * Periodic-table cell when it is not (period, group).
   * The f-block footnote uses this. Chemical period and group stay on the record.
   */
  tableRow?: number;
  tableColumn?: number;
  stateAtStp: "gas" | "liquid" | "solid";
  standardForm: string;
  atomicWeight: AtomicWeight;
  electronConfiguration: string;
  oxidationStates: OxidationState[];
  electronegativityPauling: Quantity | null;
  ionizationEnergies: IonizationEnergy[];
  radii: Radius[];
  density: Quantity | null;
  melting: Quantity | null;
  boiling: Quantity | null;
  thermalNote?: string;
  discovery: string;
  summary: string;
  isotopes: Isotope[];
  lines: SpectralLine[];
  spectrumNote: string;
  flame: FlameTest;
};

/** 1 single, 1.25–1.5 partial double, 2 double, 2.5 partial triple, 3 triple. */
export type BondOrder = 1 | 1.25 | 1.33 | 1.5 | 2 | 2.5 | 3;

export type GeometrySpec =
  | { type: "diatomic"; a: string; b: string; r: number; order: BondOrder }
  | { type: "bent"; center: string; ligand: string; r: number; angle: number; order: BondOrder }
  | {
      type: "linear3";
      left: string;
      center: string;
      right: string;
      rLeft: number;
      rRight: number;
      orderLeft: BondOrder;
      orderRight: BondOrder;
    }
  | { type: "planar3"; center: string; ligand: string; r: number; order: BondOrder }
  | { type: "pyramidal3"; center: string; ligand: string; r: number; angle: number; order: BondOrder }
  | { type: "tetrahedral"; center: string; ligand: string; r: number; order: BondOrder }
  | { type: "ethylene"; rCC: number; rCH: number; hchDeg: number }
  | { type: "acetylene"; rCH: number; rCC: number }
  | { type: "ethane"; rCC: number; rCH: number; cchDeg: number }
  | { type: "benzene"; rCC: number; rCH: number }
  | { type: "formaldehyde"; rCO: number; rCH: number; hchDeg: number }
  | { type: "internal"; sites: readonly InternalSite[]; closures?: readonly RingClosure[] };

/** A bond drawn after the sites are placed. Used to close a ring. It does not move any atom. */
export type RingClosure = {
  a: number;
  b: number;
  order: BondOrder;
};

/**
 * Z-matrix site. The first site is only a symbol. Each later site is placed from
 * a distance, then a bond angle, then a dihedral, and is bonded to `bondTo`.
 * Dihedral zero puts the site on the same side of the bondTo–angleTo axis as `dihedralTo`.
 */
export type InternalSite = {
  symbol: string;
  bondTo?: number;
  r?: number;
  order?: BondOrder;
  angleTo?: number;
  angleDeg?: number;
  dihedralTo?: number;
  dihedralDeg?: number;
};

export type MoleculeRecord = {
  id: string;
  name: string;
  formula: string;
  charge: number;
  kind: "neutral" | "ion";
  geometry: GeometrySpec;
  /** What the stored distances actually are. */
  geometryNote: string;
  source: string;
  summary: string;
};

export type Vec3 = { x: number; y: number; z: number };

export type RenderAtom = {
  index: number;
  symbol: string;
  position: Vec3;
  color: string;
  /** Display radius in Å. Not a measured radius. */
  displayRadius: number;
};

export type RenderBond = {
  a: number;
  b: number;
  order: BondOrder;
  lengthAngstrom: number;
};

export type RenderAngle = {
  i: number;
  j: number;
  k: number;
  degrees: number;
  label: string;
};

/** Renderer input. A future glTF/OBJ loader must produce this and nothing else. */
export type RenderableMolecule = {
  id: string;
  name: string;
  formula: string;
  charge: number;
  atoms: RenderAtom[];
  bonds: RenderBond[];
  angles: RenderAngle[];
  geometryNote: string;
  source: string;
  summary: string;
};

export type MoleculeModelSource = {
  list(): readonly { id: string; formula: string; name: string; kind: "neutral" | "ion" }[];
  get(id: string): RenderableMolecule | undefined;
};

export type ExplainContent = {
  equation: string;
  assumptions: string[];
  typical: string;
  why: string;
};

export type ParsedSpecies = {
  raw: string;
  formula: string;
  coefficient: number;
  counts: Map<string, number>;
  charge: number;
};

export type BalanceTerm = {
  formula: string;
  coefficient: number;
  side: "reactant" | "product";
  charge: number;
};

export type BalanceSuccess = {
  ok: true;
  method: "matrix" | "oxidation";
  terms: BalanceTerm[];
  equation: string;
  redox: string | null;
  explain: ExplainContent;
};

export type BalanceFailure = {
  ok: false;
  error: string;
  explain: ExplainContent;
};

export type BalanceResult = BalanceSuccess | BalanceFailure;

export type StoichAmount = {
  formula: string;
  /** Mass in grams, as typed, so significant figures survive. */
  massG: string;
};

export type StoichSuccess = {
  ok: true;
  limitingFormula: string;
  rows: {
    formula: string;
    side: "reactant" | "product";
    coefficient: number;
    massG: number | null;
    moles: number | null;
    particles: number | null;
    massDisplay: string;
    molesDisplay: string;
    particlesDisplay: string;
    role: string;
  }[];
  theoreticalMassG: number;
  theoreticalDisplay: string;
  percentYield: number | null;
  percentYieldDisplay: string | null;
  explain: ExplainContent;
};

export type StoichResult = StoichSuccess | { ok: false; error: string; explain: ExplainContent };

export type EquilibriumSuccess = {
  ok: true;
  lines: { label: string; value: string }[];
  warning: string | null;
  explain: ExplainContent;
};

export type EquilibriumResult =
  | EquilibriumSuccess
  | { ok: false; error: string; explain: ExplainContent };
