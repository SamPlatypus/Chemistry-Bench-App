import type { BondOrder, GeometrySpec, InternalSite, RenderAngle, RenderAtom, RenderBond, RingClosure, Vec3 } from "./types.ts";

/** Jmol-like display colors. These are conventions for the viewer, not measured spectra. */
export const ATOM_COLOR: Record<string, string> = {
  H: "#f4f1ea",
  C: "#6e6a64",
  N: "#3d5aab",
  O: "#c4473a",
  F: "#6aa84f",
  Na: "#8d6cc2",
  Mg: "#2f9e6b",
  Al: "#bfa6a6",
  Si: "#d2b48c",
  P: "#d47b2a",
  S: "#d6c53a",
  Cl: "#3aaa3a",
  K: "#8f4ad4",
  Ca: "#3cbf6e",
  B: "#e0a0a0",
  He: "#7eb8c9",
  Ne: "#7eb8c9",
  Ar: "#7eb8c9",
  Li: "#c45b6a",
  Be: "#6f8f4e",
  Br: "#a33b32",
  I: "#6b3d7a",
  Se: "#b5a03a",
  As: "#b07ad4",
  Ti: "#8f9bab",
  Ge: "#6f8f7a",
  Sn: "#8a9a8a",
  Mn: "#b07aaa",
  Fe: "#c47848",
  Cr: "#8aa0c4",
  Zn: "#7a8aa0",
  Cu: "#c47a3a",
};

const DISPLAY_RADIUS: Record<string, number> = { H: 0.22 };

export function displayRadius(symbol: string): number {
  return DISPLAY_RADIUS[symbol] ?? 0.32;
}

export function atomColor(symbol: string): string {
  return ATOM_COLOR[symbol] ?? "#c4b8a4";
}

type DraftAtom = { symbol: string; position: Vec3 };
type DraftBond = { a: number; b: number; order: BondOrder };

export function realizeGeometry(spec: GeometrySpec): {
  atoms: DraftAtom[];
  bonds: DraftBond[];
} {
  switch (spec.type) {
    case "diatomic":
      return {
        atoms: [
          { symbol: spec.a, position: { x: -spec.r / 2, y: 0, z: 0 } },
          { symbol: spec.b, position: { x: spec.r / 2, y: 0, z: 0 } },
        ],
        bonds: [{ a: 0, b: 1, order: spec.order }],
      };
    case "bent": {
      const h = (spec.angle * Math.PI) / 180 / 2;
      return center({
        atoms: [
          { symbol: spec.center, position: { x: 0, y: 0, z: 0 } },
          { symbol: spec.ligand, position: { x: spec.r * Math.cos(h), y: spec.r * Math.sin(h), z: 0 } },
          { symbol: spec.ligand, position: { x: spec.r * Math.cos(h), y: -spec.r * Math.sin(h), z: 0 } },
        ],
        bonds: [
          { a: 0, b: 1, order: spec.order },
          { a: 0, b: 2, order: spec.order },
        ],
      });
    }
    case "linear3":
      return center({
        atoms: [
          { symbol: spec.left, position: { x: -spec.rLeft, y: 0, z: 0 } },
          { symbol: spec.center, position: { x: 0, y: 0, z: 0 } },
          { symbol: spec.right, position: { x: spec.rRight, y: 0, z: 0 } },
        ],
        bonds: [
          { a: 0, b: 1, order: spec.orderLeft },
          { a: 1, b: 2, order: spec.orderRight },
        ],
      });
    case "planar3": {
      const ligands = [0, 1, 2].map((k) => {
        const phi = (k * 2 * Math.PI) / 3;
        return {
          symbol: spec.ligand,
          position: { x: spec.r * Math.cos(phi), y: spec.r * Math.sin(phi), z: 0 },
        };
      });
      return center({
        atoms: [{ symbol: spec.center, position: { x: 0, y: 0, z: 0 } }, ...ligands],
        bonds: [1, 2, 3].map((b) => ({ a: 0, b, order: spec.order })),
      });
    }
    case "pyramidal3": {
      const placed = pyramid(spec.r, spec.angle);
      return center({
        atoms: [
          { symbol: spec.center, position: { x: 0, y: 0, z: 0 } },
          ...placed.map((position) => ({ symbol: spec.ligand, position })),
        ],
        bonds: [1, 2, 3].map((b) => ({ a: 0, b, order: spec.order })),
      });
    }
    case "tetrahedral": {
      const raw = [
        { x: 1, y: 1, z: 1 },
        { x: 1, y: -1, z: -1 },
        { x: -1, y: 1, z: -1 },
        { x: -1, y: -1, z: 1 },
      ].map((v) => scale(normalize(v), spec.r));
      return center({
        atoms: [
          { symbol: spec.center, position: { x: 0, y: 0, z: 0 } },
          ...raw.map((position) => ({ symbol: spec.ligand, position })),
        ],
        bonds: [1, 2, 3, 4].map((b) => ({ a: 0, b, order: spec.order })),
      });
    }
    case "ethylene": {
      const half = ((spec.hchDeg * Math.PI) / 180) / 2;
      const dx = spec.rCH * Math.cos(half);
      const dy = spec.rCH * Math.sin(half);
      return center({
        atoms: [
          { symbol: "C", position: { x: 0, y: 0, z: 0 } },
          { symbol: "C", position: { x: spec.rCC, y: 0, z: 0 } },
          { symbol: "H", position: { x: -dx, y: dy, z: 0 } },
          { symbol: "H", position: { x: -dx, y: -dy, z: 0 } },
          { symbol: "H", position: { x: spec.rCC + dx, y: dy, z: 0 } },
          { symbol: "H", position: { x: spec.rCC + dx, y: -dy, z: 0 } },
        ],
        bonds: [
          { a: 0, b: 1, order: 2 },
          { a: 0, b: 2, order: 1 },
          { a: 0, b: 3, order: 1 },
          { a: 1, b: 4, order: 1 },
          { a: 1, b: 5, order: 1 },
        ],
      });
    }
    case "acetylene":
      return center({
        atoms: [
          { symbol: "H", position: { x: 0, y: 0, z: 0 } },
          { symbol: "C", position: { x: spec.rCH, y: 0, z: 0 } },
          { symbol: "C", position: { x: spec.rCH + spec.rCC, y: 0, z: 0 } },
          { symbol: "H", position: { x: spec.rCH + spec.rCC + spec.rCH, y: 0, z: 0 } },
        ],
        bonds: [
          { a: 0, b: 1, order: 1 },
          { a: 1, b: 2, order: 3 },
          { a: 2, b: 3, order: 1 },
        ],
      });
    case "ethane": {
      const alpha = (spec.cchDeg * Math.PI) / 180;
      const methyl = (originX: number, towardPositiveX: boolean, phase: number) =>
        [0, 1, 2].map((k) => {
          const phi = phase + (k * 2 * Math.PI) / 3;
          const along = spec.rCH * Math.cos(alpha);
          return {
            symbol: "H",
            position: {
              x: originX + (towardPositiveX ? along : -along),
              y: spec.rCH * Math.sin(alpha) * Math.cos(phi),
              z: spec.rCH * Math.sin(alpha) * Math.sin(phi),
            },
          };
        });
      return center({
        atoms: [
          { symbol: "C", position: { x: 0, y: 0, z: 0 } },
          { symbol: "C", position: { x: spec.rCC, y: 0, z: 0 } },
          ...methyl(0, true, 0),
          ...methyl(spec.rCC, false, Math.PI / 3),
        ],
        bonds: [
          { a: 0, b: 1, order: 1 },
          { a: 0, b: 2, order: 1 },
          { a: 0, b: 3, order: 1 },
          { a: 0, b: 4, order: 1 },
          { a: 1, b: 5, order: 1 },
          { a: 1, b: 6, order: 1 },
          { a: 1, b: 7, order: 1 },
        ],
      });
    }
    case "benzene": {
      const carbons = [0, 1, 2, 3, 4, 5].map((k) => {
        const phi = (k * Math.PI) / 3;
        return { symbol: "C", position: { x: spec.rCC * Math.cos(phi), y: spec.rCC * Math.sin(phi), z: 0 } };
      });
      const hydrogens = [0, 1, 2, 3, 4, 5].map((k) => {
        const phi = (k * Math.PI) / 3;
        const radial = spec.rCC + spec.rCH;
        return { symbol: "H", position: { x: radial * Math.cos(phi), y: radial * Math.sin(phi), z: 0 } };
      });
      const bonds: DraftBond[] = [];
      for (let k = 0; k < 6; k += 1) {
        bonds.push({ a: k, b: (k + 1) % 6, order: 1.5 });
        bonds.push({ a: k, b: k + 6, order: 1 });
      }
      return center({ atoms: [...carbons, ...hydrogens], bonds });
    }
    case "formaldehyde": {
      const half = ((spec.hchDeg * Math.PI) / 180) / 2;
      return center({
        atoms: [
          { symbol: "C", position: { x: 0, y: 0, z: 0 } },
          { symbol: "O", position: { x: spec.rCO, y: 0, z: 0 } },
          { symbol: "H", position: { x: -spec.rCH * Math.cos(half), y: spec.rCH * Math.sin(half), z: 0 } },
          { symbol: "H", position: { x: -spec.rCH * Math.cos(half), y: -spec.rCH * Math.sin(half), z: 0 } },
        ],
        bonds: [
          { a: 0, b: 1, order: 2 },
          { a: 0, b: 2, order: 1 },
          { a: 0, b: 3, order: 1 },
        ],
      });
    }
    case "internal":
      return center(realizeInternal(spec.sites, spec.closures ?? []));
    default:
      return assertNever(spec);
  }
}

export function dihedralDegrees(a: Vec3, b: Vec3, c: Vec3, d: Vec3): number {
  const u = sub(b, a);
  const v = sub(c, b);
  const w = sub(d, c);
  const n1 = cross(u, v);
  const n2 = cross(v, w);
  const vn = normalize(v);
  const y = dot(cross(n1, vn), n2);
  const x = dot(n1, n2);
  return (Math.atan2(y, x) * 180) / Math.PI;
}

function realizeInternal(sites: readonly InternalSite[], closures: readonly RingClosure[]): { atoms: DraftAtom[]; bonds: DraftBond[] } {
  const pos: Vec3[] = [];
  const bonds: DraftBond[] = [];
  sites.forEach((site, index) => {
    if (index === 0) {
      pos.push({ x: 0, y: 0, z: 0 });
      return;
    }
    const bondTo = needIndex(site.bondTo, index, "bondTo");
    const r = needNumber(site.r, index, "r");
    const order = site.order;
    if (order == null) throw new Error(`Site ${index} needs a bond order.`);
    bonds.push({ a: bondTo, b: index, order });
    if (index === 1) {
      pos.push({ x: pos[bondTo].x + r, y: pos[bondTo].y, z: pos[bondTo].z });
      return;
    }
    const angleTo = needIndex(site.angleTo, index, "angleTo");
    const angleDeg = needNumber(site.angleDeg, index, "angleDeg");
    if (angleTo === bondTo) throw new Error(`Site ${index} cannot use bondTo as angleTo.`);
    if (site.dihedralTo == null) {
      pos.push(placeAngle(pos[bondTo], pos[angleTo], r, angleDeg));
      return;
    }
    const dihedralTo = needIndex(site.dihedralTo, index, "dihedralTo");
    const dihedralDeg = needNumber(site.dihedralDeg, index, "dihedralDeg");
    if (dihedralTo === bondTo || dihedralTo === angleTo) throw new Error(`Site ${index} has a bad dihedral reference.`);
    pos.push(placeDihedral(pos[bondTo], pos[angleTo], pos[dihedralTo], r, angleDeg, dihedralDeg));
  });
  for (const closure of closures) {
    if (closure.a === closure.b || closure.a < 0 || closure.b < 0 || closure.a >= sites.length || closure.b >= sites.length) {
      throw new Error("A ring closure must join two different sites.");
    }
    bonds.push({ a: closure.a, b: closure.b, order: closure.order });
  }
  return {
    atoms: sites.map((site, index) => ({ symbol: site.symbol, position: pos[index] })),
    bonds,
  };
}

/** Bond angle at `origin`, in the plane fixed by a reference axis. No torsion yet. */
function placeAngle(origin: Vec3, angleAt: Vec3, r: number, angleDeg: number): Vec3 {
  const theta = (angleDeg * Math.PI) / 180;
  const axis = normalize(sub(angleAt, origin));
  const helper = Math.abs(axis.z) < 0.9 ? { x: 0, y: 0, z: 1 } : { x: 1, y: 0, z: 0 };
  const side = normalize(cross(helper, axis));
  return add(origin, scale(axis, r * Math.cos(theta)), scale(side, r * Math.sin(theta)));
}

/**
 * Signed torsion around origin → angleAt.
 * Zero is the side `reference` is on. Positive follows the right-hand rule along that axis.
 */
function placeDihedral(origin: Vec3, angleAt: Vec3, reference: Vec3, r: number, angleDeg: number, dihedralDeg: number): Vec3 {
  const theta = (angleDeg * Math.PI) / 180;
  const phi = (dihedralDeg * Math.PI) / 180;
  const axis = normalize(sub(angleAt, origin));
  let inPlane = reject(sub(reference, origin), axis);
  if (Math.hypot(inPlane.x, inPlane.y, inPlane.z) < 1e-8) {
    const helper = Math.abs(axis.z) < 0.9 ? { x: 0, y: 0, z: 1 } : { x: 1, y: 0, z: 0 };
    inPlane = reject(helper, axis);
  }
  inPlane = normalize(inPlane);
  const perp = normalize(cross(axis, inPlane));
  return add(
    origin,
    scale(axis, r * Math.cos(theta)),
    scale(inPlane, r * Math.sin(theta) * Math.cos(phi)),
    scale(perp, r * Math.sin(theta) * Math.sin(phi)),
  );
}

function needIndex(value: number | undefined, index: number, field: string): number {
  if (value == null || value < 0 || value >= index) throw new Error(`Site ${index} has a bad ${field}.`);
  return value;
}

function needNumber(value: number | undefined, index: number, field: string): number {
  if (value == null || Number.isNaN(value)) throw new Error(`Site ${index} needs ${field}.`);
  return value;
}

function add(a: Vec3, ...rest: Vec3[]): Vec3 {
  return rest.reduce((acc, v) => ({ x: acc.x + v.x, y: acc.y + v.y, z: acc.z + v.z }), a);
}

function sub(a: Vec3, b: Vec3): Vec3 {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
}

function dot(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return { x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x };
}

function reject(v: Vec3, axisUnit: Vec3): Vec3 {
  const along = dot(v, axisUnit);
  return { x: v.x - axisUnit.x * along, y: v.y - axisUnit.y * along, z: v.z - axisUnit.z * along };
}

function pyramid(r: number, angleDeg: number): Vec3[] {
  const theta = (angleDeg * Math.PI) / 180;
  const cosA = Math.sqrt((Math.cos(theta) + 0.5) / 1.5);
  const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
  return [0, 1, 2].map((k) => {
    const phi = (k * 2 * Math.PI) / 3;
    return {
      x: r * sinA * Math.cos(phi),
      y: r * sinA * Math.sin(phi),
      z: -r * cosA,
    };
  });
}

function center(model: { atoms: DraftAtom[]; bonds: DraftBond[] }) {
  const c = model.atoms.reduce(
    (acc, atom) => ({ x: acc.x + atom.position.x, y: acc.y + atom.position.y, z: acc.z + atom.position.z }),
    { x: 0, y: 0, z: 0 },
  );
  const n = model.atoms.length;
  return {
    bonds: model.bonds,
    atoms: model.atoms.map((atom) => ({
      symbol: atom.symbol,
      position: {
        x: atom.position.x - c.x / n,
        y: atom.position.y - c.y / n,
        z: atom.position.z - c.z / n,
      },
    })),
  };
}

export function distance(a: Vec3, b: Vec3): number {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

export function angleDegrees(a: Vec3, vertex: Vec3, b: Vec3): number {
  const u = { x: a.x - vertex.x, y: a.y - vertex.y, z: a.z - vertex.z };
  const v = { x: b.x - vertex.x, y: b.y - vertex.y, z: b.z - vertex.z };
  const denom = Math.hypot(u.x, u.y, u.z) * Math.hypot(v.x, v.y, v.z);
  const cos = clamp((u.x * v.x + u.y * v.y + u.z * v.z) / denom, -1, 1);
  return (Math.acos(cos) * 180) / Math.PI;
}

export function measureBonds(atoms: { position: Vec3 }[], bonds: DraftBond[]): RenderBond[] {
  return bonds.map((bond) => ({
    ...bond,
    lengthAngstrom: distance(atoms[bond.a].position, atoms[bond.b].position),
  }));
}

/** One angle per atom that has two or more neighbors. Avoids listing every symmetry copy twice. */
export function measureAngles(atoms: { symbol: string; position: Vec3 }[], bonds: DraftBond[]): RenderAngle[] {
  const neighbors = new Map<number, number[]>();
  for (const bond of bonds) {
    neighbors.set(bond.a, [...(neighbors.get(bond.a) ?? []), bond.b]);
    neighbors.set(bond.b, [...(neighbors.get(bond.b) ?? []), bond.a]);
  }
  const angles: RenderAngle[] = [];
  for (const [vertex, list] of neighbors) {
    if (list.length < 2) continue;
    for (let i = 0; i < list.length; i += 1) {
      for (let j = i + 1; j < list.length; j += 1) {
        const degrees = angleDegrees(atoms[list[i]].position, atoms[vertex].position, atoms[list[j]].position);
        angles.push({
          i: list[i],
          j: vertex,
          k: list[j],
          degrees,
          label: `${atoms[list[i]].symbol}–${atoms[vertex].symbol}–${atoms[list[j]].symbol}`,
        });
      }
    }
  }
  return angles;
}

export function toRenderAtoms(atoms: DraftAtom[]): RenderAtom[] {
  return atoms.map((atom, index) => ({
    index,
    symbol: atom.symbol,
    position: atom.position,
    color: atomColor(atom.symbol),
    displayRadius: displayRadius(atom.symbol),
  }));
}

function normalize(v: Vec3): Vec3 {
  const n = Math.hypot(v.x, v.y, v.z);
  return { x: v.x / n, y: v.y / n, z: v.z / n };
}

function scale(v: Vec3, r: number): Vec3 {
  return { x: v.x * r, y: v.y * r, z: v.z * r };
}

function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}

function assertNever(value: never): never {
  throw new Error(`Unknown geometry: ${JSON.stringify(value)}`);
}
