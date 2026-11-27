import type { MoleculeRecord } from "@/chemistry/types";

export type MoleculeGroup = "inorganic" | "organic" | "amino-acid" | "sugar" | "ion";

export const GROUP_LABEL: Record<MoleculeGroup, string> = {
  inorganic: "Inorganic",
  organic: "Organic",
  "amino-acid": "Amino acids",
  sugar: "Sugars",
  ion: "Ions",
};

const AMINO = new Set([
  "glycine",
  "alanine",
  "serine",
  "valine",
  "leucine",
  "threonine",
  "cysteine",
  "asparagine",
  "glutamine",
]);

const SUGAR_FORM: Record<string, "Open chain" | "Ring"> = {
  "d-glucose": "Open chain",
  "d-fructose": "Open chain",
  "d-ribose": "Open chain",
  "b-d-glucopyranose": "Ring",
  "b-d-fructofuranose": "Ring",
  "b-d-ribofuranose": "Ring",
};

/** Carbon oxides, carbonates, and the cyano species stay with the inorganic set. */
const INORGANIC_CARBON = new Set(["co", "co2", "co3", "bicarbonate", "cs2", "ocs", "cyanide", "hcn"]);

const SUGAR_PAIR: Record<string, string> = {
  "d-glucose": "b-d-glucopyranose",
  "b-d-glucopyranose": "d-glucose",
  "d-fructose": "b-d-fructofuranose",
  "b-d-fructofuranose": "d-fructose",
  "d-ribose": "b-d-ribofuranose",
  "b-d-ribofuranose": "d-ribose",
};

export function sugarForm(id: string): "Open chain" | "Ring" | null {
  return SUGAR_FORM[id] ?? null;
}

export function sugarPartner(id: string): string | null {
  return SUGAR_PAIR[id] ?? null;
}

export function moleculeGroups(record: { id: string; formula: string; charge?: number; kind?: "neutral" | "ion" }): MoleculeGroup[] {
  const groups: MoleculeGroup[] = [];
  if (record.kind === "ion" || (record.charge != null && record.charge !== 0)) groups.push("ion");
  if (AMINO.has(record.id)) groups.push("amino-acid");
  else if (record.id in SUGAR_FORM) groups.push("sugar");
  else if (INORGANIC_CARBON.has(record.id) || !/C(?![a-z])/.test(record.formula.replace(/\^.*$/, ""))) groups.push("inorganic");
  else groups.push("organic");
  return groups;
}

export function moleculeHaystack(record: Pick<MoleculeRecord, "id" | "name" | "formula">): string {
  const form = sugarForm(record.id);
  const formWords =
    form === "Open chain" ? "open chain" : form === "Ring" ? `ring cyclic${record.id.includes("pyran") ? " chair" : " envelope"}` : "";
  const aliases = [
    record.id.includes("gluco") ? "glucose" : "",
    record.id.includes("fructo") ? "fructose" : "",
    record.id.includes("ribo") ? "ribose" : "",
  ];
  return [record.name, record.formula, record.id.replace(/-/g, " "), formWords, ...aliases]
    .join(" ")
    .toLowerCase()
    .replaceAll("β", "beta");
}

export function moleculeMatches(
  record: Pick<MoleculeRecord, "id" | "name" | "formula">,
  query: string,
  group: MoleculeGroup | "all",
): boolean {
  if (group !== "all" && !moleculeGroups(record).includes(group)) return false;
  const tokens = query
    .toLowerCase()
    .replaceAll("β", "beta")
    .split(/\s+/)
    .map((token) => token.replace(/[^a-z0-9+-]/g, ""))
    .filter(Boolean);
  if (tokens.length === 0) return true;
  const words = moleculeHaystack(record).replace(/[^a-z0-9+-]/g, "");
  return tokens.every((token) => (/\d/.test(token) ? formulaHit(record.formula, token) : words.includes(token)));
}

function formulaHit(formula: string, token: string): boolean {
  const bare = formula.replace(/\^.*$/, "").toLowerCase();
  if (bare === token) return true;
  if (!bare.startsWith(token)) return false;
  const next = bare[token.length];
  return next != null && !/\d/.test(next);
}
