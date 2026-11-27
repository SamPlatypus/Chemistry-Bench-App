import type { BondOrder, InternalSite, MoleculeRecord } from "./types.ts";

const AA = "Typical condensed-phase zwitterion, rounded to 0.01 Å. Carboxylate bonds are equal. Side-chain and ammonium torsions are staggered models.";
const SUGAR = "Open-chain form, not the β chair. Typical bond lengths, rounded. The chain is a zigzag and the hydroxyl pattern is the Fischer one. In water the cyclic hemiacetal is the form you mostly meet.";

const CC = 1.53;
const CO = 1.43;
const CH = 1.09;
const OH = 0.96;
const TET = 109.5;

function site(symbol: string, extra: Partial<InternalSite> = {}): InternalSite {
  return { symbol, ...extra };
}

function bond(symbol: string, bondTo: number, r: number, order: BondOrder, angleTo?: number, angleDeg?: number, dihedralTo?: number, dihedralDeg?: number): InternalSite {
  return { symbol, bondTo, r, order, angleTo, angleDeg, dihedralTo, dihedralDeg };
}

/** Open-chain aldose. `right` is true when that carbon’s OH is on the right in a Fischer projection. */
function aldose(carbons: number, right: boolean[]): InternalSite[] {
  const sites: InternalSite[] = [
    site("C"),
    bond("O", 0, 1.21, 2),
    bond("C", 0, 1.51, 1, 1, 124),
  ];
  const cIndex = [0, 2];
  sites.push(bond("H", 0, CH, 1, 1, 121, 2, 180));
  for (let n = 3; n <= carbons; n += 1) {
    const prev = cIndex[n - 2];
    const prev2 = cIndex[n - 3];
    const ref = n === 3 ? 1 : cIndex[n - 4];
    cIndex.push(sites.length);
    sites.push(bond("C", prev, n === 3 ? 1.53 : CC, 1, prev2, TET, ref, 180));
  }
  const o6 = sites.length;
  const cLast = cIndex[carbons - 1];
  const cPrev = cIndex[carbons - 2];
  sites.push(bond("O", cLast, CO, 1, cPrev, TET, cIndex[carbons - 3], 180));
  sites.push(bond("H", cLast, CH, 1, cPrev, TET, cIndex[carbons - 3], 60));
  sites.push(bond("H", cLast, CH, 1, cPrev, TET, cIndex[carbons - 3], -60));
  sites.push(bond("H", o6, OH, 1, cLast, 108, cPrev, 180));
  for (let n = 2; n < carbons; n += 1) {
    const c = cIndex[n - 1];
    const up = cIndex[n - 2];
    const down = cIndex[n];
    const sign = right[n - 2] ? -1 : 1;
    const oxygen = sites.length;
    sites.push(bond("O", c, CO, 1, down, TET, up, sign * 120));
    sites.push(bond("H", c, CH, 1, down, TET, up, -sign * 120));
    sites.push(bond("H", oxygen, OH, 1, c, 108, down, 180));
  }
  return sites;
}

function hexoseKetone(rightFromC3: boolean[]): InternalSite[] {
  const sites: InternalSite[] = [
    site("C"),
    bond("O", 0, 1.21, 2),
    bond("C", 0, 1.52, 1, 1, 122),
    bond("C", 0, 1.52, 1, 1, 122, 2, 180),
  ];
  const c3 = 2;
  const c1 = 3;
  const cIndex = [c1, 0, c3];
  for (let n = 4; n <= 6; n += 1) {
    const prev = cIndex[cIndex.length - 1];
    const prev2 = cIndex[cIndex.length - 2];
    const ref = cIndex[cIndex.length - 3];
    cIndex.push(sites.length);
    sites.push(bond("C", prev, CC, 1, prev2, TET, ref, 180));
  }
  for (const end of [c1, cIndex[5]]) {
    const prev = end === c1 ? 0 : cIndex[4];
    const ref = end === c1 ? c3 : cIndex[3];
    const oxygen = sites.length;
    sites.push(bond("O", end, CO, 1, prev, TET, ref, 180));
    sites.push(bond("H", end, CH, 1, prev, TET, ref, 60));
    sites.push(bond("H", end, CH, 1, prev, TET, ref, -60));
    sites.push(bond("H", oxygen, OH, 1, end, 108, prev, 180));
  }
  for (let n = 3; n <= 5; n += 1) {
    const c = cIndex[n - 1];
    const up = cIndex[n - 2];
    const down = cIndex[n];
    const sign = rightFromC3[n - 3] ? -1 : 1;
    const oxygen = sites.length;
    sites.push(bond("O", c, CO, 1, down, TET, up, sign * 120));
    sites.push(bond("H", c, CH, 1, down, TET, up, -sign * 120));
    sites.push(bond("H", oxygen, OH, 1, c, 108, down, 180));
  }
  return sites;
}

function glycine(): InternalSite[] {
  return zwitterion(null);
}

function alanine(): InternalSite[] {
  return zwitterion("methyl");
}

function serine(): InternalSite[] {
  return zwitterion("hydroxymethyl");
}

/** L configuration when there is a side chain. Carboxylate oxygens are equivalent. */
function zwitterion(side: "methyl" | "hydroxymethyl" | null): InternalSite[] {
  const sideDihedral = -120;
  const sites: InternalSite[] = [
    site("C"),
    bond("N", 0, 1.49, 1),
    bond("C", 0, 1.53, 1, 1, 111),
    bond("O", 2, 1.25, 1.5, 0, 117.5, 1, 0),
    bond("O", 2, 1.25, 1.5, 0, 117.5, 1, 180),
  ];
  if (side == null) {
    sites.push(bond("H", 0, CH, 1, 2, TET, 1, 120));
    sites.push(bond("H", 0, CH, 1, 2, TET, 1, -120));
  } else {
    sites.push(bond("C", 0, 1.53, 1, 1, 110, 2, sideDihedral));
    sites.push(bond("H", 0, CH, 1, 1, 110, 2, -sideDihedral));
    const beta = 5;
    if (side === "methyl") {
      sites.push(bond("H", beta, CH, 1, 0, TET, 1, 180));
      sites.push(bond("H", beta, CH, 1, 0, TET, 1, 60));
      sites.push(bond("H", beta, CH, 1, 0, TET, 1, -60));
    } else {
      const oxygen = sites.length;
      sites.push(bond("O", beta, CO, 1, 0, TET, 1, 180));
      sites.push(bond("H", beta, CH, 1, 0, TET, 1, 60));
      sites.push(bond("H", beta, CH, 1, 0, TET, 1, -60));
      sites.push(bond("H", oxygen, OH, 1, beta, 108, 0, 180));
    }
  }
  sites.push(bond("H", 1, 1.04, 1, 0, TET, 2, 180));
  sites.push(bond("H", 1, 1.04, 1, 0, TET, 2, 60));
  sites.push(bond("H", 1, 1.04, 1, 0, TET, 2, -60));
  return sites;
}

export const MOLECULES_BIO: readonly MoleculeRecord[] = [
  {
    id: "glycine",
    name: "Glycine",
    formula: "C2H5NO2",
    charge: 0,
    kind: "neutral",
    geometry: { type: "internal", sites: glycine() },
    geometryNote: AA,
    source: "Typical glycine zwitterion, rounded.",
    summary: "The smallest amino acid, drawn as the zwitterion. The two carboxylate C–O bonds are equal, at bond order 1.5. There is no side chain and no chiral center.",
  },
  {
    id: "alanine",
    name: "Alanine",
    formula: "C3H7NO2",
    charge: 0,
    kind: "neutral",
    geometry: { type: "internal", sites: alanine() },
    geometryNote: AA,
    source: "Typical L-alanine zwitterion, rounded.",
    summary: "L-alanine, the ordinary one, as the zwitterion. The methyl group is the side chain. The carboxylate is the same equal pair of bonds as in glycine.",
  },
  {
    id: "serine",
    name: "Serine",
    formula: "C3H7NO3",
    charge: 0,
    kind: "neutral",
    geometry: { type: "internal", sites: serine() },
    geometryNote: AA,
    source: "Typical L-serine zwitterion, rounded. The side-chain hydroxyl is staggered.",
    summary: "L-serine as the zwitterion. The side chain is CH₂OH. The carboxylate bonds are equal, at bond order 1.5.",
  },
  {
    id: "d-glucose",
    name: "D-Glucose",
    formula: "C6H12O6",
    charge: 0,
    kind: "neutral",
    geometry: { type: "internal", sites: aldose(6, [true, false, true, true]) },
    geometryNote: SUGAR,
    source: "Open-chain D-glucose. Fischer order from C2: OH right, left, right, right.",
    summary: "Open-chain D-glucose, the aldehyde. This is not the β chair. The hydroxyl pattern is the Fischer one: right, left, right, right from C2 down.",
  },
  {
    id: "d-fructose",
    name: "D-Fructose",
    formula: "C6H12O6",
    charge: 0,
    kind: "neutral",
    geometry: { type: "internal", sites: hexoseKetone([false, true, true]) },
    geometryNote: SUGAR,
    source: "Open-chain D-fructose. Fischer order from C3: OH left, right, right.",
    summary: "Open-chain D-fructose, the ketone. This is not the β ring. From C3 the hydroxyls sit left, right, right, the same pattern as glucose from C3.",
  },
  {
    id: "d-ribose",
    name: "D-Ribose",
    formula: "C5H10O5",
    charge: 0,
    kind: "neutral",
    geometry: { type: "internal", sites: aldose(5, [true, true, true]) },
    geometryNote: SUGAR,
    source: "Open-chain D-ribose. Fischer order from C2: OH right, right, right.",
    summary: "Open-chain D-ribose, the aldehyde. This is not the β furanose. All three hydroxyls are on the right in the Fischer projection.",
  },
];
