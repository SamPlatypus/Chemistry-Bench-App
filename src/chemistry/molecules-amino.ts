import type { BondOrder, InternalSite, MoleculeRecord } from "./types.ts";

const NOTE = "Typical condensed-phase L-zwitterion, rounded to 0.01 Å. Carboxylate bonds are equal. Side-chain torsions are staggered models, not one crystal rotamer.";

const CH = 1.09;
const TET = 109.5;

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

/** Same backbone as the existing L-alanine: Cα, ammonium nitrogen, carboxylate, then Cβ and Hα. */
function backbone(): InternalSite[] {
  return [
    { symbol: "C" },
    bond("N", 0, 1.49, 1),
    bond("C", 0, 1.53, 1, 1, 111),
    bond("O", 2, 1.25, 1.5, 0, 117.5, 1, 0),
    bond("O", 2, 1.25, 1.5, 0, 117.5, 1, 180),
    bond("C", 0, 1.53, 1, 1, 110, 2, -120),
    bond("H", 0, CH, 1, 1, 110, 2, 120),
  ];
}

function ammonium(sites: InternalSite[]): void {
  sites.push(bond("H", 1, 1.04, 1, 0, TET, 2, 180));
  sites.push(bond("H", 1, 1.04, 1, 0, TET, 2, 60));
  sites.push(bond("H", 1, 1.04, 1, 0, TET, 2, -60));
}

function methyl(sites: InternalSite[], carbon: number, parent: number, ref: number): void {
  sites.push(bond("H", carbon, CH, 1, parent, TET, ref, 180));
  sites.push(bond("H", carbon, CH, 1, parent, TET, ref, 60));
  sites.push(bond("H", carbon, CH, 1, parent, TET, ref, -60));
}

/** Planar primary amide on `carbonyl`, built off `previous`. */
function amide(sites: InternalSite[], carbonyl: number, previous: number, ref: number): void {
  const oxygen = sites.length;
  sites.push(bond("O", carbonyl, 1.23, 2, previous, 121, ref, 0));
  const nitrogen = sites.length;
  sites.push(bond("N", carbonyl, 1.33, 1.5, previous, 116, ref, 180));
  sites.push(bond("H", nitrogen, 1.01, 1, carbonyl, 120, oxygen, 0));
  sites.push(bond("H", nitrogen, 1.01, 1, carbonyl, 120, oxygen, 180));
}

function valine(): InternalSite[] {
  const sites = backbone();
  const beta = 5;
  sites.push(bond("C", beta, 1.53, 1, 0, TET, 1, 180));
  sites.push(bond("C", beta, 1.53, 1, 0, TET, 1, 60));
  sites.push(bond("H", beta, CH, 1, 0, TET, 1, -60));
  methyl(sites, 7, beta, 0);
  methyl(sites, 8, beta, 0);
  ammonium(sites);
  return sites;
}

function leucine(): InternalSite[] {
  const sites = backbone();
  const beta = 5;
  sites.push(bond("C", beta, 1.53, 1, 0, TET, 1, 180));
  sites.push(bond("H", beta, CH, 1, 0, TET, 1, 60));
  sites.push(bond("H", beta, CH, 1, 0, TET, 1, -60));
  const gamma = 7;
  sites.push(bond("C", gamma, 1.53, 1, beta, TET, 0, 180));
  sites.push(bond("C", gamma, 1.53, 1, beta, TET, 0, 60));
  sites.push(bond("H", gamma, CH, 1, beta, TET, 0, -60));
  methyl(sites, 10, gamma, beta);
  methyl(sites, 11, gamma, beta);
  ammonium(sites);
  return sites;
}

/** (2S,3R). The hydroxyl is anti to the nitrogen, as on serine. */
function threonine(): InternalSite[] {
  const sites = backbone();
  const beta = 5;
  sites.push(bond("O", beta, 1.43, 1, 0, TET, 1, 180));
  sites.push(bond("C", beta, 1.53, 1, 0, TET, 1, 60));
  sites.push(bond("H", beta, CH, 1, 0, TET, 1, -60));
  sites.push(bond("H", 7, 0.96, 1, beta, 108, 0, 180));
  methyl(sites, 8, beta, 0);
  ammonium(sites);
  return sites;
}

function cysteine(): InternalSite[] {
  const sites = backbone();
  const beta = 5;
  const sulfur = sites.length;
  sites.push(bond("S", beta, 1.82, 1, 0, TET, 1, 180));
  sites.push(bond("H", beta, CH, 1, 0, TET, 1, 60));
  sites.push(bond("H", beta, CH, 1, 0, TET, 1, -60));
  sites.push(bond("H", sulfur, 1.34, 1, beta, 96, 0, 180));
  ammonium(sites);
  return sites;
}

function asparagine(): InternalSite[] {
  const sites = backbone();
  const beta = 5;
  const gamma = sites.length;
  sites.push(bond("C", beta, 1.52, 1, 0, TET, 1, 180));
  sites.push(bond("H", beta, CH, 1, 0, TET, 1, 60));
  sites.push(bond("H", beta, CH, 1, 0, TET, 1, -60));
  amide(sites, gamma, beta, 0);
  ammonium(sites);
  return sites;
}

function glutamine(): InternalSite[] {
  const sites = backbone();
  const beta = 5;
  const gamma = sites.length;
  sites.push(bond("C", beta, 1.53, 1, 0, TET, 1, 180));
  sites.push(bond("H", beta, CH, 1, 0, TET, 1, 60));
  sites.push(bond("H", beta, CH, 1, 0, TET, 1, -60));
  const delta = sites.length;
  sites.push(bond("C", gamma, 1.52, 1, beta, TET, 0, 180));
  sites.push(bond("H", gamma, CH, 1, beta, TET, 0, 60));
  sites.push(bond("H", gamma, CH, 1, beta, TET, 0, -60));
  amide(sites, delta, gamma, beta);
  ammonium(sites);
  return sites;
}

export const MOLECULES_AMINO: readonly MoleculeRecord[] = [
  {
    id: "valine",
    name: "Valine",
    formula: "C5H11NO2",
    charge: 0,
    kind: "neutral",
    geometry: { type: "internal", sites: valine() },
    geometryNote: NOTE,
    source: "Typical L-valine zwitterion, rounded.",
    summary: "L-valine as the zwitterion. The side chain is a forked isopropyl group. The carboxylate bonds are equal, at bond order 1.5.",
  },
  {
    id: "leucine",
    name: "Leucine",
    formula: "C6H13NO2",
    charge: 0,
    kind: "neutral",
    geometry: { type: "internal", sites: leucine() },
    geometryNote: NOTE,
    source: "Typical L-leucine zwitterion, rounded. The side chain is extended and staggered.",
    summary: "L-leucine as the zwitterion. One extra methylene separates the fork from the backbone, which is what distinguishes it from valine.",
  },
  {
    id: "threonine",
    name: "Threonine",
    formula: "C4H9NO3",
    charge: 0,
    kind: "neutral",
    geometry: { type: "internal", sites: threonine() },
    geometryNote: NOTE + " The side-chain carbon is the R configuration, which is the ordinary L-threonine.",
    source: "Typical L-threonine zwitterion, rounded.",
    summary: "L-threonine as the zwitterion. The side chain has both a hydroxyl and a methyl, and that carbon has the configuration of the natural amino acid.",
  },
  {
    id: "cysteine",
    name: "Cysteine",
    formula: "C3H7NO2S",
    charge: 0,
    kind: "neutral",
    geometry: { type: "internal", sites: cysteine() },
    geometryNote: NOTE + " C–S 1.82 Å and S–H 1.34 Å.",
    source: "Typical L-cysteine zwitterion, rounded.",
    summary: "L-cysteine as the zwitterion. The side chain is CH₂SH, staggered like serine’s hydroxyl, with the longer carbon–sulfur bond.",
  },
  {
    id: "asparagine",
    name: "Asparagine",
    formula: "C4H8N2O3",
    charge: 0,
    kind: "neutral",
    geometry: { type: "internal", sites: asparagine() },
    geometryNote: NOTE + " The amide is planar. The C–N bond is drawn at order 1.5.",
    source: "Typical L-asparagine zwitterion, rounded.",
    summary: "L-asparagine as the zwitterion. The side chain ends in a planar amide. That C–N bond is shorter than a single bond and is drawn at order 1.5.",
  },
  {
    id: "glutamine",
    name: "Glutamine",
    formula: "C5H10N2O3",
    charge: 0,
    kind: "neutral",
    geometry: { type: "internal", sites: glutamine() },
    geometryNote: NOTE + " The amide is planar. The C–N bond is drawn at order 1.5. The extra methylene is what distinguishes it from asparagine.",
    source: "Typical L-glutamine zwitterion, rounded. The side chain is extended.",
    summary: "L-glutamine as the zwitterion. Same amide ending as asparagine, with one more methylene in the chain.",
  },
];
