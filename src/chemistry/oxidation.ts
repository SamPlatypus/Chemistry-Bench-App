/**
 * Oxidation numbers by the textbook assignment order.
 * If the rules leave more than one element free, the result is a refusal — not a guess.
 */

const ALKALI = new Set(["Li", "Na", "K", "Rb", "Cs", "Fr"]);
const ALKALINE = new Set(["Be", "Mg", "Ca", "Sr", "Ba", "Ra"]);
const HYDRIDE_METALS = new Set(["Li", "Na", "K", "Rb", "Cs", "Be", "Mg", "Ca", "Sr", "Ba", "Al"]);

export type OxAssignment = {
  ox: Map<string, number>;
  averaged: boolean;
};

export function assignOxidation(
  counts: Map<string, number>,
  charge: number,
): { ok: true; value: OxAssignment } | { ok: false; error: string } {
  const elements = [...counts.keys()];
  if (elements.length === 1 && charge === 0) {
    return { ok: true, value: { ox: new Map([[elements[0], 0]]), averaged: false } };
  }

  const ox = new Map<string, number>();
  const unknown = new Set(elements);

  if (unknown.has("F")) {
    ox.set("F", -1);
    unknown.delete("F");
  }
  for (const el of [...unknown]) {
    if (ALKALI.has(el)) {
      ox.set(el, 1);
      unknown.delete(el);
    } else if (ALKALINE.has(el)) {
      ox.set(el, 2);
      unknown.delete(el);
    }
  }
  if (unknown.has("H")) {
    const others = elements.filter((el) => el !== "H");
    const hydride = others.length > 0 && others.every((el) => HYDRIDE_METALS.has(el));
    ox.set("H", hydride ? -1 : 1);
    unknown.delete("H");
  }

  // Halogens are −1 unless oxygen or fluorine is still competing for the electrons.
  if (!unknown.has("O") && !unknown.has("F")) {
    for (const halogen of ["Cl", "Br", "I"]) {
      if (!unknown.has(halogen)) continue;
      ox.set(halogen, -1);
      unknown.delete(halogen);
    }
  }

  if (unknown.size === 0) {
    return finish(ox, counts, charge, false);
  }
  if (unknown.size === 1) {
    return assignRemainder([...unknown][0], ox, counts, charge);
  }

  if (unknown.has("O") && unknown.size === 2) {
    const other = [...unknown].find((el) => el !== "O");
    if (!other) return { ok: false, error: "Could not assign oxygen." };
    if (isPeroxide(counts)) {
      ox.set("O", -1);
    } else {
      ox.set("O", -2);
    }
    unknown.delete("O");
    return assignRemainder(other, ox, counts, charge);
  }

  return {
    ok: false,
    error: "Oxidation numbers are ambiguous for this formula, so they are not guessed.",
  };
}

function isPeroxide(counts: Map<string, number>): boolean {
  if (counts.get("O") !== 2) return false;
  if (counts.size === 2 && counts.get("H") === 2) return true;
  const others = [...counts.keys()].filter((el) => el !== "O");
  return others.length === 1 && ALKALI.has(others[0]) && counts.get(others[0]) === 2;
}

function assignRemainder(
  element: string,
  ox: Map<string, number>,
  counts: Map<string, number>,
  charge: number,
): { ok: true; value: OxAssignment } | { ok: false; error: string } {
  const used = sumOx(ox, counts);
  const need = charge - used;
  const count = counts.get(element) ?? 0;
  if (count === 0) return { ok: false, error: "Missing atom count." };
  if (need % count !== 0) {
    ox.set(element, need / count);
    return { ok: true, value: { ox, averaged: true } };
  }
  ox.set(element, need / count);
  return finish(ox, counts, charge, false);
}

function finish(
  ox: Map<string, number>,
  counts: Map<string, number>,
  charge: number,
  averaged: boolean,
): { ok: true; value: OxAssignment } | { ok: false; error: string } {
  if (sumOx(ox, counts) !== charge) {
    return { ok: false, error: "Oxidation numbers do not add up to the charge." };
  }
  return { ok: true, value: { ox, averaged } };
}

function sumOx(ox: Map<string, number>, counts: Map<string, number>): number {
  let total = 0;
  for (const [el, count] of counts) total += (ox.get(el) ?? 0) * count;
  return total;
}
