import assert from "node:assert/strict";
import test from "node:test";
import { balanceEquation } from "./balance.ts";
import { solveRedox, solveSolubility, solveWeakAcid } from "./equilibrium.ts";
import { parseSpeciesToken } from "./formula.ts";
import { angleDegrees, dihedralDegrees, distance, realizeGeometry } from "./geometry.ts";
import { MOLECULES } from "./molecules.ts";
import { assignOxidation } from "./oxidation.ts";
import { elementRepository, moleculeRepository } from "./repository.ts";
import { countSignificantFigures, formatSig } from "./sigfig.ts";
import { solveStoichiometry } from "./stoichiometry.ts";

function coeffs(equation: string): number[] {
  const result = balanceEquation(equation);
  assert.equal(result.ok, true, result.ok ? "" : result.error);
  if (!result.ok) return [];
  return result.terms.map((term) => term.coefficient);
}

test("formula parser handles groups, charges, and monatomic ions", () => {
  const lime = parseSpeciesToken("Ca(OH)2");
  assert.equal(lime.counts.get("Ca"), 1);
  assert.equal(lime.counts.get("O"), 2);
  assert.equal(lime.counts.get("H"), 2);
  const sulfate = parseSpeciesToken("(NH4)2SO4");
  assert.equal(sulfate.counts.get("N"), 2);
  assert.equal(sulfate.counts.get("H"), 8);
  assert.equal(sulfate.counts.get("S"), 1);
  assert.equal(sulfate.counts.get("O"), 4);
  const ion = parseSpeciesToken("SO4^2-");
  assert.equal(ion.charge, -2);
  assert.equal(ion.counts.get("O"), 4);
  const iron = parseSpeciesToken("Fe^2+");
  assert.equal(iron.charge, 2);
  assert.equal(iron.counts.get("Fe"), 1);
});

test("matrix method matches textbook equations", () => {
  assert.deepEqual(coeffs("H2 + O2 -> H2O"), [2, 1, 2]);
  assert.deepEqual(coeffs("C2H6 + O2 -> CO2 + H2O"), [2, 7, 4, 6]);
  assert.deepEqual(coeffs("C3H8 + O2 -> CO2 + H2O"), [1, 5, 3, 4]);
  assert.deepEqual(coeffs("Fe + O2 -> Fe2O3"), [4, 3, 2]);
  assert.deepEqual(coeffs("Al + HCl -> AlCl3 + H2"), [2, 6, 2, 3]);
  assert.deepEqual(coeffs("KMnO4 + HCl -> KCl + MnCl2 + H2O + Cl2"), [2, 16, 2, 2, 8, 5]);
  assert.deepEqual(coeffs("Ca(OH)2 + H3PO4 -> Ca3(PO4)2 + H2O"), [3, 2, 1, 6]);
  assert.deepEqual(coeffs("NH3 + O2 -> NO + H2O"), [4, 5, 4, 6]);
});

test("oxidation numbers for the permanganate case are the textbook ones", () => {
  const kmno = assignOxidation(parseSpeciesToken("KMnO4").counts, 0);
  assert.equal(kmno.ok && kmno.value.ox.get("Mn"), 7);
  const mncl = assignOxidation(parseSpeciesToken("MnCl2").counts, 0);
  assert.equal(mncl.ok && mncl.value.ox.get("Mn"), 2);
  const water = assignOxidation(parseSpeciesToken("H2O2").counts, 0);
  assert.equal(water.ok && water.value.ox.get("O"), -1);
});

test("oxidation fallback agrees with the matrix on a redox equation", () => {
  const result = balanceEquation("Fe + O2 -> Fe2O3");
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.deepEqual(result.terms.map((t) => t.coefficient), [4, 3, 2]);
    assert.ok(result.redox?.includes("Fe"));
  }
});

test("stoichiometry: 4.00 g H2 and 32.00 g O2", () => {
  const result = solveStoichiometry({
    equation: "2 H2 + O2 -> 2 H2O",
    amounts: [
      { formula: "H2", massG: "4.00" },
      { formula: "O2", massG: "32.00" },
    ],
    productFormula: "H2O",
    actualMassG: "30.0",
  });
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.limitingFormula, "H2");
  assert.ok(Math.abs(result.theoreticalMassG - 35.744) < 0.01, String(result.theoreticalMassG));
  assert.equal(result.theoreticalDisplay, "35.7 g");
  assert.equal(result.percentYieldDisplay, "83.9 %");
});

test("weak acid quadratic for 0.10 mol/L, Ka 1.8e-5", () => {
  const result = solveWeakAcid("0.10", "1.8e-5");
  assert.equal(result.ok, true);
  if (!result.ok) return;
  const h = result.lines.find((line) => line.label.startsWith("[H⁺] from"));
  assert.ok(h);
  const x = (-1.8e-5 + Math.sqrt((1.8e-5) ** 2 + 4 * 1.8e-5 * 0.1)) / 2;
  assert.ok(Math.abs(x - 0.00133267) < 1e-7);
  assert.equal(result.lines.find((line) => line.label === "pH")?.value, "2.88");
});

test("solubility of a 1:1 salt and redox subtraction", () => {
  const salt = solveSolubility("1.8e-10", "AB");
  assert.equal(salt.ok, true);
  if (salt.ok) assert.match(salt.lines[2].value, /1\.3×10/);
  const cell = solveRedox("1.36", "0.00", "2");
  assert.equal(cell.ok, true);
  if (cell.ok) assert.equal(cell.lines[0].value, "1.36 V");
});

test("significant figures follow the typed string", () => {
  assert.equal(countSignificantFigures("4.00"), 3);
  assert.equal(countSignificantFigures("0.00180"), 3);
  assert.equal(countSignificantFigures("1.8e-5"), 2);
  assert.equal(formatSig(35.744, 3), "35.7");
});

test("loaded set is H–Og and molar mass still refuses a missing weight", () => {
  const list = elementRepository.list();
  assert.equal(list.length, 118);
  list.forEach((element, index) => assert.equal(element.z, index + 1, element.symbol));
  assert.equal(list[0].symbol, "H");
  assert.equal(list[19].symbol, "Ca");
  assert.equal(list[49].symbol, "Sn");
  assert.equal(list[85].symbol, "Rn");
  assert.equal(list[117].symbol, "Og");
  assert.equal(elementRepository.molarMass("FrCl"), null);
  assert.equal(elementRepository.getBySymbol("Tc")?.atomicWeight.conventionalValue, null);
  assert.equal(elementRepository.molarMass("TcO4^-"), null);
  for (const symbol of ["Pm", "Po", "At", "Rn", "Fr", "Ra", "Pu", "Og"]) {
    assert.equal(elementRepository.getBySymbol(symbol)?.atomicWeight.conventionalValue, null, symbol);
    assert.equal(elementRepository.molarMass(`${symbol}O`), null, symbol);
  }
  const rust = elementRepository.molarMass("Fe2O3");
  assert.ok(rust);
  assert.ok(Math.abs((rust?.gramsPerMole ?? 0) - 159.687) < 1e-9, String(rust?.gramsPerMole));
  const water = elementRepository.molarMass("H2O");
  assert.ok(water);
  assert.ok(Math.abs((water?.gramsPerMole ?? 0) - 18.015) < 1e-9);
  const antimony = elementRepository.molarMass("Sb2O3");
  assert.ok(antimony);
  assert.ok(Math.abs((antimony?.gramsPerMole ?? 0) - (2 * 121.76 + 3 * 15.999)) < 1e-9, String(antimony?.gramsPerMole));
  const dioxide = elementRepository.molarMass("UO2");
  assert.ok(dioxide);
  assert.ok(Math.abs((dioxide?.gramsPerMole ?? 0) - (238.03 + 2 * 15.999)) < 1e-9, String(dioxide?.gramsPerMole));
  const lead = elementRepository.getBySymbol("Pb");
  assert.deepEqual(lead?.atomicWeight.interval, [206.14, 207.94]);
  assert.equal(lead?.atomicWeight.conventionalValue, 207.2);
  const thallium = elementRepository.getBySymbol("Tl");
  assert.deepEqual(thallium?.atomicWeight.interval, [204.382, 204.385]);
  assert.equal(elementRepository.getBySymbol("Cs")?.ionizationEnergies[0]?.eV, 3.89390572743);
  assert.equal(elementRepository.getBySymbol("Pr")?.ionizationEnergies.length, 0);
  assert.equal(elementRepository.getBySymbol("Pa")?.ionizationEnergies.length, 0);
  const lanthanum = elementRepository.getBySymbol("La");
  assert.equal(lanthanum?.period, 6);
  assert.equal(lanthanum?.group, 3);
  assert.equal(lanthanum?.tableRow, undefined);
  const cerium = elementRepository.getBySymbol("Ce");
  assert.equal(cerium?.tableRow, 8);
  assert.equal(cerium?.tableColumn, 4);
  assert.equal(elementRepository.getBySymbol("Lu")?.tableColumn, 17);
  const actinium = elementRepository.getBySymbol("Ac");
  assert.equal(actinium?.period, 7);
  assert.equal(actinium?.group, 3);
  assert.equal(actinium?.tableRow, undefined);
  assert.equal(elementRepository.getBySymbol("Th")?.tableRow, 9);
  assert.equal(elementRepository.getBySymbol("Th")?.tableColumn, 4);
  assert.equal(elementRepository.getBySymbol("Lr")?.tableColumn, 17);
  assert.equal(elementRepository.getBySymbol("Og")?.group, 18);
  assert.equal(elementRepository.getBySymbol("Rn")?.electronegativityPauling, null);
  assert.equal(elementRepository.getBySymbol("At")?.density, null);
  assert.equal(elementRepository.getBySymbol("At")?.melting, null);
  assert.equal(elementRepository.getBySymbol("Fr")?.density, null);
  assert.equal(elementRepository.getBySymbol("Og")?.atomicWeight.conventionalDisplay, "—");
  const seats = new Set(list.map((element) => `${element.tableRow ?? element.period}:${element.tableColumn ?? element.group}`));
  assert.equal(seats.size, 118);
});

test("every starter molecule rebuilds its stated bond lengths", () => {
  assert.equal(MOLECULES.length, 25);
  for (const record of MOLECULES) {
    const render = moleculeRepository.get(record.id);
    assert.ok(render, record.id);
    if (!render) continue;
    const built = realizeGeometry(record.geometry);
    for (const bond of render.bonds) {
      const d = distance(built.atoms[bond.a].position, built.atoms[bond.b].position);
      assert.ok(Math.abs(d - bond.lengthAngstrom) < 1e-9, record.id);
    }
  }
  const water = moleculeRepository.get("h2o");
  assert.ok(water);
  const angle = water?.angles.find((item) => item.label === "H–O–H");
  assert.ok(angle);
  assert.ok(Math.abs((angle?.degrees ?? 0) - 104.5) < 0.05);
  const methane = moleculeRepository.get("ch4");
  const mch = methane?.angles[0];
  assert.ok(mch);
  assert.ok(Math.abs((mch?.degrees ?? 0) - (Math.acos(-1 / 3) * 180) / Math.PI) < 0.02);
  const co2 = moleculeRepository.get("co2");
  const linear = co2?.angles[0];
  assert.ok(linear && Math.abs(linear.degrees - 180) < 0.01);
  const ethene = realizeGeometry(MOLECULES.find((m) => m.id === "c2h4")!.geometry);
  const hch = angleDegrees(ethene.atoms[2].position, ethene.atoms[0].position, ethene.atoms[3].position);
  assert.ok(Math.abs(hch - 117.4) < 0.05, String(hch));
  assert.equal(moleculeRepository.list().length, 110);
  const benzene = moleculeRepository.get("c6h6");
  const benzeneCC = benzene?.bonds.find((bond) => benzene.atoms[bond.a].symbol === "C" && benzene.atoms[bond.b].symbol === "C");
  assert.ok(benzeneCC && Math.abs(benzeneCC.lengthAngstrom - 1.397) < 1e-9);
  const ethane = moleculeRepository.get("c2h6");
  const ethaneCC = ethane?.bonds.find((bond) => ethane.atoms[bond.a].symbol === "C" && ethane.atoms[bond.b].symbol === "C");
  assert.ok(ethaneCC && Math.abs(ethaneCC.lengthAngstrom - 1.535) < 1e-9);
  const ethaneAngle = ethane?.angles.find((item) => item.label === "C–C–H");
  assert.ok(ethaneAngle && Math.abs(ethaneAngle.degrees - 111.2) < 0.05, String(ethaneAngle?.degrees));
  const formaldehyde = moleculeRepository.get("ch2o");
  const carbonyl = formaldehyde?.bonds.find((bond) => formaldehyde.atoms[bond.a].symbol === "O" || formaldehyde.atoms[bond.b].symbol === "O");
  assert.ok(carbonyl && Math.abs(carbonyl.lengthAngstrom - 1.206) < 1e-9);
  const hydronium = moleculeRepository.get("hydronium");
  const hoh = hydronium?.angles.find((item) => item.label === "H–O–H");
  assert.ok(hoh && Math.abs(hoh.degrees - 111.3) < 0.05, String(hoh?.degrees));
  assert.equal(hydronium?.bonds[0]?.order, 1);
  const azide = moleculeRepository.get("azide");
  assert.ok(azide && Math.abs(azide.bonds[0].lengthAngstrom - 1.16) < 1e-9);
  assert.ok(azide && Math.abs(azide.angles[0].degrees - 180) < 0.01);
  assert.equal(moleculeRepository.get("no3")?.bonds[0]?.order, 1.33);
  assert.equal(moleculeRepository.get("perchlorate")?.bonds.length, 4);
  assert.equal(moleculeRepository.get("h2o")?.bonds[0]?.order, 1);
});

test("internal coordinates place unequal ligands and a torsion", () => {
  const water = realizeGeometry({
    type: "internal",
    sites: [
      { symbol: "O" },
      { symbol: "H", bondTo: 0, r: 0.958, order: 1 },
      { symbol: "H", bondTo: 0, r: 0.958, angleTo: 1, angleDeg: 104.5, order: 1 },
    ],
  });
  assert.ok(Math.abs(distance(water.atoms[0].position, water.atoms[1].position) - 0.958) < 1e-9);
  assert.ok(Math.abs(angleDegrees(water.atoms[1].position, water.atoms[0].position, water.atoms[2].position) - 104.5) < 1e-6);

  // Gas-phase hydrogen peroxide, rounded: O–O 1.475 Å, O–H 0.965 Å, H–O–O 94.8°, dihedral 111.5°.
  const peroxide = realizeGeometry({
    type: "internal",
    sites: [
      { symbol: "O" },
      { symbol: "O", bondTo: 0, r: 1.475, order: 1 },
      { symbol: "H", bondTo: 0, r: 0.965, angleTo: 1, angleDeg: 94.8, order: 1 },
      { symbol: "H", bondTo: 1, r: 0.965, angleTo: 0, angleDeg: 94.8, dihedralTo: 2, dihedralDeg: 111.5, order: 1 },
    ],
  });
  assert.equal(peroxide.bonds.length, 3);
  assert.ok(Math.abs(distance(peroxide.atoms[0].position, peroxide.atoms[1].position) - 1.475) < 1e-9);
  assert.ok(Math.abs(distance(peroxide.atoms[1].position, peroxide.atoms[3].position) - 0.965) < 1e-9);
  assert.ok(Math.abs(angleDegrees(peroxide.atoms[3].position, peroxide.atoms[1].position, peroxide.atoms[0].position) - 94.8) < 1e-6);
  const torsion = dihedralDegrees(
    peroxide.atoms[3].position,
    peroxide.atoms[1].position,
    peroxide.atoms[0].position,
    peroxide.atoms[2].position,
  );
  assert.ok(Math.abs(torsion - 111.5) < 1e-6, String(torsion));

  // Gas-phase chloromethane distances, with a staggered methyl. C–Cl is not a C–H.
  const chloromethane = realizeGeometry({
    type: "internal",
    sites: [
      { symbol: "C" },
      { symbol: "Cl", bondTo: 0, r: 1.781, order: 1 },
      { symbol: "H", bondTo: 0, r: 1.087, angleTo: 1, angleDeg: 108.2, order: 1 },
      { symbol: "H", bondTo: 0, r: 1.087, angleTo: 1, angleDeg: 108.2, dihedralTo: 2, dihedralDeg: 120, order: 1 },
      { symbol: "H", bondTo: 0, r: 1.087, angleTo: 1, angleDeg: 108.2, dihedralTo: 2, dihedralDeg: -120, order: 1 },
    ],
  });
  assert.ok(Math.abs(distance(chloromethane.atoms[0].position, chloromethane.atoms[1].position) - 1.781) < 1e-9);
  assert.ok(Math.abs(distance(chloromethane.atoms[0].position, chloromethane.atoms[3].position) - 1.087) < 1e-9);
  assert.ok(Math.abs(angleDegrees(chloromethane.atoms[1].position, chloromethane.atoms[0].position, chloromethane.atoms[4].position) - 108.2) < 1e-6);
  const twist = dihedralDegrees(
    chloromethane.atoms[3].position,
    chloromethane.atoms[0].position,
    chloromethane.atoms[1].position,
    chloromethane.atoms[2].position,
  );
  assert.ok(Math.abs(twist - 120) < 1e-6, String(twist));
  assert.equal(moleculeRepository.list().length, 110);
});

test("the nine unequal-ligand molecules keep their stated distances", () => {
  const methanol = moleculeRepository.get("methanol");
  assert.ok(methanol);
  const co = methanol.bonds.find((bond) => methanol.atoms[bond.a].symbol === "O" || methanol.atoms[bond.b].symbol === "O");
  assert.ok(co && Math.abs(co.lengthAngstrom - 1.427) < 1e-9 && co.order === 1);
  const peroxide = moleculeRepository.get("peroxide");
  assert.ok(peroxide);
  const torsion = dihedralDegrees(
    peroxide.atoms[3].position,
    peroxide.atoms[1].position,
    peroxide.atoms[0].position,
    peroxide.atoms[2].position,
  );
  assert.ok(Math.abs(torsion - 111.5) < 1e-6, String(torsion));
  const acetate = moleculeRepository.get("acetate");
  assert.ok(acetate);
  const carboxylate = acetate.bonds.filter((bond) => bond.order === 1.5);
  assert.equal(carboxylate.length, 2);
  assert.ok(carboxylate.every((bond) => Math.abs(bond.lengthAngstrom - 1.26) < 1e-9));
  const acetone = moleculeRepository.get("acetone");
  const carbonyl = acetone?.bonds.find((bond) => acetone.atoms[bond.a].symbol === "O" || acetone.atoms[bond.b].symbol === "O");
  assert.ok(carbonyl && carbonyl.order === 2 && Math.abs(carbonyl.lengthAngstrom - 1.215) < 1e-9);
  for (const id of ["ethanol", "formic-acid", "acetic-acid", "bicarbonate", "chloromethane"]) {
    const record = moleculeRepository.get(id);
    assert.ok(record, id);
    assert.ok(record.bonds.length >= 4, id);
    assert.ok(record.bonds.every((bond) => bond.lengthAngstrom > 0.9), id);
  }
  assert.equal(moleculeRepository.get("formic-acid")?.bonds.find((bond) => bond.order === 2)?.lengthAngstrom, 1.202);
  assert.equal(moleculeRepository.get("h2o")?.bonds[0]?.order, 1);
  const benzeneCC = moleculeRepository.get("c6h6")?.bonds.find((bond) => bond.order === 1.5);
  assert.ok(benzeneCC && Math.abs(benzeneCC.lengthAngstrom - 1.397) < 1e-9);
});

test("amino acids and open-chain sugars are connected zwitterions and aldoses", () => {
  assert.equal(moleculeRepository.list().length, 110);
  const glycine = moleculeRepository.get("glycine");
  assert.ok(glycine);
  assert.equal(glycine.bonds.filter((bond) => bond.order === 1.5).length, 2);
  assert.equal(glycine.atoms.length, 10);
  assert.equal(moleculeRepository.get("alanine")?.atoms.length, 13);
  assert.equal(moleculeRepository.get("serine")?.atoms.length, 14);
  const glucose = moleculeRepository.get("d-glucose");
  assert.ok(glucose);
  assert.equal(glucose.atoms.length, 24);
  assert.equal(glucose.bonds.filter((bond) => bond.order === 2).length, 1);
  assert.equal(moleculeRepository.get("d-fructose")?.bonds.filter((bond) => bond.order === 2).length, 1);
  assert.equal(moleculeRepository.get("d-ribose")?.atoms.length, 20);
  assert.equal(moleculeRepository.get("h2o")?.bonds[0]?.order, 1);
});

test("a ring closure adds the missing bond without moving the chain", () => {
  const chair = realizeGeometry({
    type: "internal",
    sites: [
      { symbol: "C" },
      { symbol: "C", bondTo: 0, r: 1.536, order: 1 },
      { symbol: "C", bondTo: 1, r: 1.536, order: 1, angleTo: 0, angleDeg: 111.4 },
      { symbol: "C", bondTo: 2, r: 1.536, order: 1, angleTo: 1, angleDeg: 111.4, dihedralTo: 0, dihedralDeg: 54.9 },
      { symbol: "C", bondTo: 3, r: 1.536, order: 1, angleTo: 2, angleDeg: 111.4, dihedralTo: 1, dihedralDeg: -54.9 },
      { symbol: "C", bondTo: 4, r: 1.536, order: 1, angleTo: 3, angleDeg: 111.4, dihedralTo: 2, dihedralDeg: 54.9 },
    ],
    closures: [{ a: 5, b: 0, order: 1 }],
  });
  assert.equal(chair.bonds.length, 6);
  assert.equal(chair.bonds[5].order, 1);
  assert.ok(Math.abs(distance(chair.atoms[5].position, chair.atoms[0].position) - 1.536) < 0.003);
  const ringTorsion = dihedralDegrees(chair.atoms[2].position, chair.atoms[1].position, chair.atoms[0].position, chair.atoms[5].position);
  assert.ok(Math.abs(Math.abs(ringTorsion) - 54.9) < 0.5, String(ringTorsion));

  const flat = [
    { symbol: "C" },
    { symbol: "C", bondTo: 0, r: 1.546, order: 1 },
    { symbol: "C", bondTo: 1, r: 1.546, order: 1, angleTo: 0, angleDeg: 108 },
    { symbol: "C", bondTo: 2, r: 1.546, order: 1, angleTo: 1, angleDeg: 108, dihedralTo: 0, dihedralDeg: 0 },
    { symbol: "C", bondTo: 3, r: 1.546, order: 1, angleTo: 2, angleDeg: 108, dihedralTo: 1, dihedralDeg: 0 },
  ] as const;
  const pentagon = realizeGeometry({ type: "internal", sites: flat, closures: [{ a: 4, b: 0, order: 1 }] });
  assert.equal(pentagon.bonds.length, 5);
  assert.equal(pentagon.bonds[4].order, 1);
  assert.ok(Math.abs(distance(pentagon.atoms[4].position, pentagon.atoms[0].position) - 1.546) < 1e-6);
  assert.equal(realizeGeometry({ type: "internal", sites: flat }).bonds.length, 4);
  assert.equal(moleculeRepository.list().length, 110);
  assert.equal(moleculeRepository.get("peroxide")?.bonds.length, 3);
});

test("cyclic chairs and envelopes close and leave the open-chain sugars in place", () => {
  assert.equal(moleculeRepository.list().length, 110);
  const chair = moleculeRepository.get("cyclohexane");
  assert.ok(chair);
  assert.equal(chair.atoms.length, 18);
  assert.equal(chair.bonds.length, 18);
  const ring = chair.bonds.find((bond) => bond.a === 0 && bond.b === 5 || bond.a === 5 && bond.b === 0);
  assert.ok(ring && Math.abs(ring.lengthAngstrom - 1.536) < 0.003);
  const glucose = moleculeRepository.get("b-d-glucopyranose");
  const open = moleculeRepository.get("d-glucose");
  assert.ok(glucose && open);
  assert.equal(glucose.bonds.length, 24);
  assert.equal(open.bonds.length, 23);
  assert.equal(moleculeRepository.get("b-d-fructofuranose")?.bonds.length, 24);
  assert.equal(moleculeRepository.get("b-d-ribofuranose")?.bonds.length, 20);
  assert.equal(moleculeRepository.get("d-fructose")?.bonds.length, 23);
  assert.equal(moleculeRepository.get("h2o")?.bonds[0]?.order, 1);
});

test("the added L-amino acids are zwitterions and glycine is unchanged", () => {
  assert.equal(moleculeRepository.list().length, 110);
  assert.equal(moleculeRepository.get("glycine")?.atoms.length, 10);
  assert.equal(moleculeRepository.get("alanine")?.atoms.length, 13);
  for (const id of ["valine", "leucine", "threonine", "cysteine", "asparagine", "glutamine"]) {
    const record = moleculeRepository.get(id);
    assert.ok(record, id);
    const carboxylate = record.bonds.filter((bond) => bond.order === 1.5 && Math.abs(bond.lengthAngstrom - 1.25) < 1e-9);
    assert.ok(carboxylate.length >= 2, id);
  }
  assert.equal(moleculeRepository.get("asparagine")?.bonds.some((bond) => bond.order === 1.5 && Math.abs(bond.lengthAngstrom - 1.33) < 1e-9), true);
  assert.equal(moleculeRepository.get("cysteine")?.atoms.some((atom) => atom.symbol === "S"), true);
  assert.equal(moleculeRepository.get("h2o")?.bonds[0]?.order, 1);
});

test("the four nucleobases are closed rings and glycine is unchanged", () => {
  assert.equal(moleculeRepository.list().length, 110);
  assert.equal(moleculeRepository.get("glycine")?.atoms.length, 10);
  const adenine = moleculeRepository.get("adenine");
  assert.ok(adenine);
  assert.equal(adenine.atoms.length, 15);
  assert.equal(adenine.bonds.length, 16);
  const cytosine = moleculeRepository.get("cytosine");
  assert.ok(cytosine);
  assert.equal(cytosine.bonds.filter((bond) => bond.order === 2).length >= 1, true);
  assert.equal(moleculeRepository.get("guanine")?.atoms.length, 16);
  assert.equal(moleculeRepository.get("thymine")?.atoms.length, 15);
  assert.equal(moleculeRepository.get("h2o")?.bonds[0]?.order, 1);
});

test("ether, amine, amide, and ester keep their stated heavy-atom distances", () => {
  assert.equal(moleculeRepository.list().length, 110);
  const ether = moleculeRepository.get("diethyl-ether");
  const amine = moleculeRepository.get("ethylamine");
  const amide = moleculeRepository.get("acetamide");
  const ester = moleculeRepository.get("methyl-acetate");
  assert.ok(ether && amine && amide && ester);
  assert.equal(ether.atoms.length, 15);
  assert.equal(amine.atoms.length, 10);
  assert.equal(amide.bonds.filter((bond) => bond.order === 1.5).length, 1);
  assert.equal(ester.bonds.filter((bond) => bond.order === 1.5).length, 1);
  assert.equal(ester.bonds.filter((bond) => bond.order === 2).length, 1);
  assert.equal(moleculeRepository.get("ethanol")?.atoms.length, 9);
  assert.equal(moleculeRepository.get("h2o")?.bonds[0]?.order, 1);
});

test("the added oxo-anions keep equivalent bonds at one order", () => {
  assert.equal(moleculeRepository.list().length, 110);
  const dichromate = moleculeRepository.get("dichromate");
  const thiosulfate = moleculeRepository.get("thiosulfate");
  assert.ok(dichromate && thiosulfate);
  assert.equal(dichromate.bonds.filter((bond) => bond.order === 1.5).length, 6);
  assert.equal(dichromate.bonds.filter((bond) => bond.order === 1).length, 2);
  assert.equal(thiosulfate.bonds.filter((bond) => bond.order === 1.5).length, 3);
  assert.equal(moleculeRepository.get("chlorite")?.bonds.length, 2);
  assert.equal(moleculeRepository.get("hypochlorite")?.bonds[0]?.order, 1);
  assert.equal(moleculeRepository.get("chromate")?.bonds[0]?.order, 1.5);
});

test("cyclopentane, tetrahydropyran, phenol, and acetonitrile are connected", () => {
  assert.equal(moleculeRepository.list().length, 110);
  assert.equal(moleculeRepository.get("cyclopentane")?.atoms.length, 15);
  assert.equal(moleculeRepository.get("tetrahydropyran")?.atoms.length, 16);
  const phenol = moleculeRepository.get("phenol");
  assert.ok(phenol);
  assert.equal(phenol.bonds.filter((bond) => bond.order === 1.5).length, 6);
  assert.equal(moleculeRepository.get("acetonitrile")?.bonds.some((bond) => bond.order === 3), true);
  assert.equal(moleculeRepository.get("cyclohexane")?.atoms.length, 18);
  assert.equal(moleculeRepository.get("c6h6")?.bonds[0]?.order, 1.5);
});

test("glycol, aniline, pyridine, and nitromethane keep their bond orders", () => {
  assert.equal(moleculeRepository.list().length, 110);
  assert.equal(moleculeRepository.get("ethylene-glycol")?.atoms.length, 10);
  const aniline = moleculeRepository.get("aniline");
  assert.ok(aniline);
  assert.equal(aniline.bonds.filter((bond) => bond.order === 1.33).length, 1);
  assert.equal(moleculeRepository.get("pyridine")?.bonds.filter((bond) => bond.order === 1.5).length, 6);
  assert.equal(moleculeRepository.get("nitromethane")?.bonds.filter((bond) => bond.order === 1.5).length, 2);
  assert.equal(moleculeRepository.get("phenol")?.atoms.length, 13);
  assert.equal(moleculeRepository.get("ethylamine")?.bonds.every((bond) => bond.order === 1), true);
});

test("urea, imidazole, furan, and DMSO are connected", () => {
  assert.equal(moleculeRepository.list().length, 110);
  assert.equal(moleculeRepository.get("urea")?.bonds.filter((bond) => bond.order === 1.5).length, 2);
  assert.equal(moleculeRepository.get("imidazole")?.atoms.length, 9);
  assert.equal(moleculeRepository.get("furan")?.bonds.filter((bond) => bond.order === 1.5).length, 5);
  assert.equal(moleculeRepository.get("dmso")?.bonds.filter((bond) => bond.order === 2).length, 1);
  assert.equal(moleculeRepository.get("acetamide")?.bonds.filter((bond) => bond.order === 1.5).length, 1);
});
