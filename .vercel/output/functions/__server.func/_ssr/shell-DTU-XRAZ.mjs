import { S as require_jsx_runtime, b as Link, p as useRouterState } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as Atom, i as FlaskConical, n as Table2, r as Scale } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/shell-DTU-XRAZ.js
var import_jsx_runtime = require_jsx_runtime();
var SYMBOL_SET = /* @__PURE__ */ new Set([
	"H",
	"He",
	"Li",
	"Be",
	"B",
	"C",
	"N",
	"O",
	"F",
	"Ne",
	"Na",
	"Mg",
	"Al",
	"Si",
	"P",
	"S",
	"Cl",
	"Ar",
	"K",
	"Ca",
	"Sc",
	"Ti",
	"V",
	"Cr",
	"Mn",
	"Fe",
	"Co",
	"Ni",
	"Cu",
	"Zn",
	"Ga",
	"Ge",
	"As",
	"Se",
	"Br",
	"Kr",
	"Rb",
	"Sr",
	"Y",
	"Zr",
	"Nb",
	"Mo",
	"Tc",
	"Ru",
	"Rh",
	"Pd",
	"Ag",
	"Cd",
	"In",
	"Sn",
	"Sb",
	"Te",
	"I",
	"Xe",
	"Cs",
	"Ba",
	"La",
	"Ce",
	"Pr",
	"Nd",
	"Pm",
	"Sm",
	"Eu",
	"Gd",
	"Tb",
	"Dy",
	"Ho",
	"Er",
	"Tm",
	"Yb",
	"Lu",
	"Hf",
	"Ta",
	"W",
	"Re",
	"Os",
	"Ir",
	"Pt",
	"Au",
	"Hg",
	"Tl",
	"Pb",
	"Bi",
	"Po",
	"At",
	"Rn",
	"Fr",
	"Ra",
	"Ac",
	"Th",
	"Pa",
	"U",
	"Np",
	"Pu",
	"Am",
	"Cm",
	"Bk",
	"Cf",
	"Es",
	"Fm",
	"Md",
	"No",
	"Lr",
	"Rf",
	"Db",
	"Sg",
	"Bh",
	"Hs",
	"Mt",
	"Ds",
	"Rg",
	"Cn",
	"Nh",
	"Fl",
	"Mc",
	"Lv",
	"Ts",
	"Og"
]);
function isElementSymbol(symbol) {
	return SYMBOL_SET.has(symbol);
}
var FormulaError = class extends Error {};
function parseSpeciesToken(token) {
	const trimmed = token.trim();
	if (!trimmed) throw new FormulaError("Empty species.");
	const lead = trimmed.match(/^(\d+)\s*(.+)$/);
	let coefficient = 1;
	let body = trimmed;
	if (lead && /^[A-Z(]/.test(lead[2])) {
		coefficient = Number(lead[1]);
		body = lead[2].trim();
		if (!Number.isInteger(coefficient) || coefficient < 1) throw new FormulaError(`Bad coefficient in “${trimmed}”.`);
	}
	const { formula, charge } = splitCharge(body.replace(/\s+/g, ""));
	const counts = parseBody(formula);
	return {
		raw: trimmed,
		formula,
		coefficient,
		counts,
		charge
	};
}
function splitCharge(compact) {
	const match = compact.match(/^(.*?)(?:\^(\d+)?([+-])|(\d+)([+-]))$/);
	if (!match || match[1].length === 0) {
		if (/[+-]$/.test(compact)) throw new FormulaError(`Could not read the charge on “${compact}”.`);
		return {
			formula: compact,
			charge: 0
		};
	}
	const formula = match[1];
	const digits = match[2] ?? match[4] ?? "";
	const sign = match[3] ?? match[5];
	const magnitude = digits.length === 0 ? 1 : Number(digits);
	if (!Number.isInteger(magnitude) || magnitude < 1) throw new FormulaError(`Bad charge on “${compact}”.`);
	return {
		formula,
		charge: sign === "+" ? magnitude : -magnitude
	};
}
function parseBody(formula) {
	const counts = /* @__PURE__ */ new Map();
	const end = readGroup(formula, 0, counts, false);
	if (end !== formula.length) throw new FormulaError(`Could not read “${formula}” at “${formula.slice(end)}”.`);
	if (counts.size === 0) throw new FormulaError(`“${formula}” has no atoms.`);
	return counts;
}
function readGroup(formula, start, into, nested) {
	let i = start;
	if (i >= formula.length) throw new FormulaError(`Empty group in “${formula}”.`);
	while (i < formula.length) {
		const ch = formula[i];
		if (ch === ")") {
			if (!nested) throw new FormulaError(`Unmatched ) in “${formula}”.`);
			return i;
		}
		if (ch === "(") {
			const inner = /* @__PURE__ */ new Map();
			i = readGroup(formula, i + 1, inner, true);
			if (formula[i] !== ")") throw new FormulaError(`Unmatched ( in “${formula}”.`);
			i += 1;
			const mult = readCount(formula, i);
			addCounts(into, inner, mult.value);
			i = mult.next;
			continue;
		}
		if (!/[A-Z]/.test(ch)) throw new FormulaError(`Unexpected “${ch}” in “${formula}”.`);
		let symbol = ch;
		i += 1;
		if (i < formula.length && /[a-z]/.test(formula[i])) {
			symbol += formula[i];
			i += 1;
		}
		if (!isElementSymbol(symbol)) throw new FormulaError(`“${symbol}” is not an element symbol.`);
		const mult = readCount(formula, i);
		into.set(symbol, (into.get(symbol) ?? 0) + mult.value);
		i = mult.next;
	}
	if (nested) throw new FormulaError(`Unmatched ( in “${formula}”.`);
	return i;
}
function readCount(formula, start) {
	let i = start;
	while (i < formula.length && /\d/.test(formula[i])) i += 1;
	if (i === start) return {
		value: 1,
		next: start
	};
	const value = Number(formula.slice(start, i));
	if (!Number.isInteger(value) || value < 1) throw new FormulaError(`Bad atom count in “${formula}”.`);
	return {
		value,
		next: i
	};
}
function addCounts(into, extra, times) {
	for (const [symbol, count] of extra) into.set(symbol, (into.get(symbol) ?? 0) + count * times);
}
function splitEquation(input) {
	const parts = input.replace(/→/g, "->").replace(/=>/g, "->").trim().split(/\s*(?:->|=)\s*/);
	if (parts.length !== 2 || !parts[0] || !parts[1]) throw new FormulaError("Write the equation as reactants -> products.");
	const reactants = parts[0].split(/\s+\+\s+/).map((s) => s.trim()).filter(Boolean);
	const products = parts[1].split(/\s+\+\s+/).map((s) => s.trim()).filter(Boolean);
	if (reactants.length === 0 || products.length === 0) throw new FormulaError("Both sides need at least one species. Put spaces around +.");
	return {
		reactants,
		products
	};
}
var CIAW$1 = "CIAAW standard atomic weights (2021 table, as maintained on ciaaw.org).";
var PAULING$1 = "Pauling electronegativity, conventional scale. No value is assigned where the scale is blank.";
var CORDERO$1 = "Cordero et al., Dalton Trans. 2008, single-bond covalent radius.";
var BONDI$1 = "Bondi, J. Phys. Chem. 1964, van der Waals radius.";
var SHANNON$1 = "Shannon, Acta Cryst. A 1976, effective ionic radius.";
function qty$1(display, value, unit, source, conditions) {
	return {
		display,
		value,
		unit,
		source,
		conditions
	};
}
function cov$1(pm) {
	return {
		kind: "covalent",
		display: `${pm} pm`,
		pm,
		note: "single-bond covalent radius",
		source: CORDERO$1
	};
}
function vdw$1(pm) {
	return {
		kind: "van-der-waals",
		display: `${pm} pm`,
		pm,
		note: "van der Waals radius",
		source: BONDI$1
	};
}
function ion$1(label, pm, note) {
	return {
		kind: "ionic",
		display: `${label} ${pm} pm`,
		pm,
		note,
		source: SHANNON$1
	};
}
var noFlame$1 = (note) => ({
	name: null,
	swatch: null,
	note
});
/**
* Starter set: Z = 1–20 only.
* Adding a later element means appending a record here. Nothing in the UI is indexed by this length.
*/
var ELEMENTS = [
	{
		z: 1,
		symbol: "H",
		name: "Hydrogen",
		aliases: [],
		period: 1,
		group: 1,
		block: "s",
		category: "hydrogen",
		stateAtStp: "gas",
		standardForm: "H₂ gas",
		atomicWeight: {
			conventionalDisplay: "1.008",
			conventionalValue: 1.008,
			interval: [1.00784, 1.00811],
			uncertaintyNote: null,
			source: CIAW$1
		},
		electronConfiguration: "1s¹",
		oxidationStates: [{
			value: -1,
			common: true
		}, {
			value: 1,
			common: true
		}],
		electronegativityPauling: qty$1("2.20", 2.2, "", PAULING$1),
		ionizationEnergies: [{
			order: 1,
			display: "13.59844",
			eV: 13.59844
		}],
		radii: [cov$1(31), vdw$1(120)],
		density: qty$1("0.08988 g/L", .08988, "g/L", "Gas density of H₂.", "0 °C, 101.325 kPa"),
		melting: qty$1("13.99 K", 13.99, "K", "Normal melting point of H₂."),
		boiling: qty$1("20.28 K", 20.28, "K", "Normal boiling point of H₂."),
		discovery: "Henry Cavendish distinguished the gas in 1766. Lavoisier later named the element.",
		summary: "The lightest element. At room temperature the stable form is H₂, not free atoms.",
		isotopes: [{
			massNumber: 1,
			abundanceDisplay: "the bulk of ordinary hydrogen",
			halfLife: "stable",
			note: "²H in common waters is roughly 0.011–0.016%. The ratio varies, which is why the atomic weight is an interval."
		}, {
			massNumber: 2,
			abundanceDisplay: "about 0.015% in common water",
			halfLife: "stable"
		}],
		lines: [
			{
				wavelengthNm: 656.3,
				display: "656.3 nm",
				region: "visible",
				assignment: "Balmer H-α"
			},
			{
				wavelengthNm: 486.1,
				display: "486.1 nm",
				region: "visible",
				assignment: "Balmer H-β"
			},
			{
				wavelengthNm: 434,
				display: "434.0 nm",
				region: "visible",
				assignment: "Balmer H-γ"
			},
			{
				wavelengthNm: 410.2,
				display: "410.2 nm",
				region: "visible",
				assignment: "Balmer H-δ"
			},
			{
				wavelengthNm: 121.6,
				display: "121.6 nm",
				region: "uv",
				assignment: "Lyman-α, vacuum wavelength"
			}
		],
		spectrumNote: "Visible lines are the Balmer series, air wavelengths rounded to 0.1 nm.",
		flame: noFlame$1("Hydrogen burns with a pale flame. That is combustion of H₂, not a salt flame test.")
	},
	{
		z: 2,
		symbol: "He",
		name: "Helium",
		aliases: [],
		period: 1,
		group: 18,
		block: "s",
		category: "noble-gas",
		stateAtStp: "gas",
		standardForm: "He gas",
		atomicWeight: {
			conventionalDisplay: "4.0026",
			conventionalValue: 4.0026,
			interval: null,
			uncertaintyNote: "4.002602(2)",
			source: CIAW$1
		},
		electronConfiguration: "1s²",
		oxidationStates: [{
			value: 0,
			common: true
		}],
		electronegativityPauling: null,
		ionizationEnergies: [{
			order: 1,
			display: "24.58738",
			eV: 24.58738
		}, {
			order: 2,
			display: "54.41776",
			eV: 54.41776
		}],
		radii: [cov$1(28), vdw$1(140)],
		density: qty$1("0.1786 g/L", .1786, "g/L", "Gas density.", "0 °C, 101.325 kPa"),
		melting: null,
		boiling: qty$1("4.222 K", 4.222, "K", "Normal boiling point of helium-4."),
		thermalNote: "Helium does not freeze at atmospheric pressure. A solid phase needs roughly 2.5 MPa or more. The lambda point of helium-4, near 2.17 K, is a liquid–liquid transition, not melting or boiling.",
		discovery: "Seen in the solar spectrum by Janssen and Lockyer in 1868. Ramsay isolated it on Earth in 1895.",
		summary: "A noble gas that remains liquid, at 1 atm, all the way down to its boiling point near 4 K.",
		isotopes: [{
			massNumber: 4,
			abundanceDisplay: "≈ 99.9998% in air",
			halfLife: "stable",
			note: "Representative atmospheric composition."
		}, {
			massNumber: 3,
			abundanceDisplay: "trace, ≈ 0.0002% in air",
			halfLife: "stable"
		}],
		lines: [
			{
				wavelengthNm: 587.6,
				display: "587.6 nm",
				region: "visible",
				assignment: "He I, the yellow D₃ line"
			},
			{
				wavelengthNm: 667.8,
				display: "667.8 nm",
				region: "visible",
				assignment: "He I"
			},
			{
				wavelengthNm: 501.6,
				display: "501.6 nm",
				region: "visible",
				assignment: "He I"
			},
			{
				wavelengthNm: 447.1,
				display: "447.1 nm",
				region: "visible",
				assignment: "He I"
			}
		],
		spectrumNote: "Prominent helium discharge lines, air wavelengths rounded to 0.1 nm.",
		flame: noFlame$1("No salt flame test. Helium glow discharges are peach-white.")
	},
	{
		z: 3,
		symbol: "Li",
		name: "Lithium",
		aliases: [],
		period: 2,
		group: 1,
		block: "s",
		category: "alkali-metal",
		stateAtStp: "solid",
		standardForm: "Li metal",
		atomicWeight: {
			conventionalDisplay: "6.94",
			conventionalValue: 6.94,
			interval: [6.938, 6.997],
			uncertaintyNote: null,
			source: CIAW$1
		},
		electronConfiguration: "[He] 2s¹",
		oxidationStates: [{
			value: 1,
			common: true
		}],
		electronegativityPauling: qty$1("0.98", .98, "", PAULING$1),
		ionizationEnergies: [{
			order: 1,
			display: "5.39171",
			eV: 5.39171
		}, {
			order: 2,
			display: "75.64009",
			eV: 75.64009
		}],
		radii: [cov$1(128), ion$1("Li⁺ (CN 6)", 76, "Li⁺, coordination 6")],
		density: qty$1("0.534 g/cm³", .534, "g/cm³", "Solid metal, near room temperature."),
		melting: qty$1("453.65 K", 453.65, "K", "Melting point of the metal."),
		boiling: qty$1("1615 K", 1615, "K", "Boiling point of the metal."),
		discovery: "Arfwedson identified the element in petalite in 1817. Davy isolated the metal soon after.",
		summary: "The lightest metal. Its atomic weight is an interval because natural ⁶Li/⁷Li ratios vary.",
		isotopes: [{
			massNumber: 6,
			abundanceDisplay: "varies; often a minority near a few to ~8%",
			halfLife: "stable"
		}, {
			massNumber: 7,
			abundanceDisplay: "the majority isotope; the fraction is not a constant of nature",
			halfLife: "stable"
		}],
		lines: [{
			wavelengthNm: 670.8,
			display: "670.8 nm",
			region: "visible",
			assignment: "Li I resonance doublet, unresolved here"
		}],
		spectrumNote: "The red resonance line dominates lithium spectra. Rounded to 0.1 nm.",
		flame: {
			name: "carmine red",
			swatch: "#9e2b3a",
			note: "Lithium salts color a flame carmine red. Sodium contamination hides it."
		}
	},
	{
		z: 4,
		symbol: "Be",
		name: "Beryllium",
		aliases: [],
		period: 2,
		group: 2,
		block: "s",
		category: "alkaline-earth",
		stateAtStp: "solid",
		standardForm: "Be metal",
		atomicWeight: {
			conventionalDisplay: "9.0122",
			conventionalValue: 9.0122,
			interval: null,
			uncertaintyNote: "9.0121831(5)",
			source: CIAW$1
		},
		electronConfiguration: "[He] 2s²",
		oxidationStates: [{
			value: 2,
			common: true
		}],
		electronegativityPauling: qty$1("1.57", 1.57, "", PAULING$1),
		ionizationEnergies: [{
			order: 1,
			display: "9.32269",
			eV: 9.32269
		}, {
			order: 2,
			display: "18.21115",
			eV: 18.21115
		}],
		radii: [cov$1(96), ion$1("Be²⁺ (CN 4)", 27, "Be²⁺, coordination 4")],
		density: qty$1("1.85 g/cm³", 1.85, "g/cm³", "Solid metal, near room temperature."),
		melting: qty$1("1560 K", 1560, "K", "Melting point of the metal."),
		boiling: qty$1("2742 K", 2742, "K", "Boiling point of the metal, CRC-cited."),
		discovery: "Vauquelin recognized the earth in beryl in 1798. Wöhler and Bussy isolated the metal in 1828.",
		summary: "A stiff, low-density alkaline earth. The free metal and its dust are toxic; that is a handling fact, not a spectral one.",
		isotopes: [{
			massNumber: 9,
			abundanceDisplay: "100%",
			halfLife: "stable",
			note: "Monoisotopic in natural samples."
		}],
		lines: [{
			wavelengthNm: 234.9,
			display: "234.9 nm",
			region: "uv",
			assignment: "Be I resonance line, rounded to 0.1 nm"
		}],
		spectrumNote: "The strongest familiar line is in the ultraviolet, not a visible flame color.",
		flame: noFlame$1("No diagnostic flame color is used for beryllium in ordinary qualitative analysis.")
	},
	{
		z: 5,
		symbol: "B",
		name: "Boron",
		aliases: [],
		period: 2,
		group: 13,
		block: "p",
		category: "metalloid",
		stateAtStp: "solid",
		standardForm: "B solid",
		atomicWeight: {
			conventionalDisplay: "10.81",
			conventionalValue: 10.81,
			interval: [10.806, 10.821],
			uncertaintyNote: null,
			source: CIAW$1
		},
		electronConfiguration: "[He] 2s² 2p¹",
		oxidationStates: [{
			value: 3,
			common: true
		}],
		electronegativityPauling: qty$1("2.04", 2.04, "", PAULING$1),
		ionizationEnergies: [{
			order: 1,
			display: "8.29803",
			eV: 8.29803
		}, {
			order: 2,
			display: "25.15484",
			eV: 25.15484
		}],
		radii: [cov$1(84)],
		density: qty$1("2.34 g/cm³", 2.34, "g/cm³", "Crystalline boron, near room temperature. Amorphous boron is less dense."),
		melting: qty$1("2349 K", 2349, "K", "Crystalline boron. Published melting points scatter by tens of kelvin."),
		boiling: qty$1("≈ 4200 K", 4200, "K", "Approximate. Handbooks differ by hundreds of kelvin."),
		discovery: "Isolated in crude form in 1808 by Davy, and by Gay-Lussac and Thénard.",
		summary: "A metalloid whose atomic weight is an interval because natural ¹⁰B/¹¹B ratios vary.",
		isotopes: [{
			massNumber: 10,
			abundanceDisplay: "varies; often near 20%",
			halfLife: "stable"
		}, {
			massNumber: 11,
			abundanceDisplay: "the majority isotope; often near 80%",
			halfLife: "stable"
		}],
		lines: [{
			wavelengthNm: 249.8,
			display: "249.8 nm",
			region: "uv",
			assignment: "B I doublet, rounded"
		}],
		spectrumNote: "The analytical lines are ultraviolet. No visible flame color is listed.",
		flame: noFlame$1("Boron compounds give a green flame only in some alcohol tests of borate esters. That is not listed here as an elemental flame color.")
	},
	{
		z: 6,
		symbol: "C",
		name: "Carbon",
		aliases: [],
		period: 2,
		group: 14,
		block: "p",
		category: "nonmetal",
		stateAtStp: "solid",
		standardForm: "graphite",
		atomicWeight: {
			conventionalDisplay: "12.011",
			conventionalValue: 12.011,
			interval: [12.0096, 12.0116],
			uncertaintyNote: null,
			source: CIAW$1
		},
		electronConfiguration: "[He] 2s² 2p²",
		oxidationStates: [
			{
				value: -4,
				common: true
			},
			{
				value: 2,
				common: false
			},
			{
				value: 4,
				common: true
			}
		],
		electronegativityPauling: qty$1("2.55", 2.55, "", PAULING$1),
		ionizationEnergies: [{
			order: 1,
			display: "11.26030",
			eV: 11.2603
		}, {
			order: 2,
			display: "24.38332",
			eV: 24.38332
		}],
		radii: [cov$1(76), vdw$1(170)],
		density: qty$1("2.267 g/cm³", 2.267, "g/cm³", "Graphite, near room temperature. Diamond is about 3.51 g/cm³ and is a different allotrope."),
		melting: null,
		boiling: null,
		thermalNote: "Graphite does not have a normal melting or boiling point at 1 atm. It sublimes near 3915 K. The exact figure depends on the pressure you refuse to ignore.",
		discovery: "Known in charcoal, soot, and diamond since antiquity. Lavoisier showed diamond is the same element.",
		summary: "Reference properties here are for graphite unless a line says otherwise.",
		isotopes: [{
			massNumber: 12,
			abundanceDisplay: "98.93%",
			halfLife: "stable",
			note: "Representative; biological carbon varies at the next digit."
		}, {
			massNumber: 13,
			abundanceDisplay: "1.07%",
			halfLife: "stable"
		}],
		lines: [{
			wavelengthNm: 247.9,
			display: "247.9 nm",
			region: "uv",
			assignment: "C I, rounded to 0.1 nm"
		}],
		spectrumNote: "The strong atomic line used in emission work is ultraviolet.",
		flame: noFlame$1("Carbon’s ordinary flame is the chemistry of molecules and soot, not an atomic salt test.")
	},
	{
		z: 7,
		symbol: "N",
		name: "Nitrogen",
		aliases: [],
		period: 2,
		group: 15,
		block: "p",
		category: "nonmetal",
		stateAtStp: "gas",
		standardForm: "N₂ gas",
		atomicWeight: {
			conventionalDisplay: "14.007",
			conventionalValue: 14.007,
			interval: [14.00643, 14.00728],
			uncertaintyNote: null,
			source: CIAW$1
		},
		electronConfiguration: "[He] 2s² 2p³",
		oxidationStates: [
			{
				value: -3,
				common: true
			},
			{
				value: 3,
				common: true
			},
			{
				value: 5,
				common: true
			}
		],
		electronegativityPauling: qty$1("3.04", 3.04, "", PAULING$1),
		ionizationEnergies: [{
			order: 1,
			display: "14.53414",
			eV: 14.53414
		}, {
			order: 2,
			display: "29.6013",
			eV: 29.6013
		}],
		radii: [cov$1(71), vdw$1(155)],
		density: qty$1("1.2506 g/L", 1.2506, "g/L", "Gas density of N₂.", "0 °C, 101.325 kPa"),
		melting: qty$1("63.15 K", 63.15, "K", "Melting point of N₂."),
		boiling: qty$1("77.36 K", 77.36, "K", "Normal boiling point of N₂."),
		discovery: "Daniel Rutherford isolated the gas in 1772. The element name came later.",
		summary: "The stable room-temperature form is N₂, with a very strong triple bond.",
		isotopes: [{
			massNumber: 14,
			abundanceDisplay: "99.636%",
			halfLife: "stable",
			note: "Representative."
		}, {
			massNumber: 15,
			abundanceDisplay: "0.364%",
			halfLife: "stable"
		}],
		lines: [],
		spectrumNote: "No single atomic line is listed. The familiar air-discharge bands are molecular N₂, not a salt flame test.",
		flame: noFlame$1("No elemental flame test.")
	},
	{
		z: 8,
		symbol: "O",
		name: "Oxygen",
		aliases: [],
		period: 2,
		group: 16,
		block: "p",
		category: "nonmetal",
		stateAtStp: "gas",
		standardForm: "O₂ gas",
		atomicWeight: {
			conventionalDisplay: "15.999",
			conventionalValue: 15.999,
			interval: [15.99903, 15.99977],
			uncertaintyNote: null,
			source: CIAW$1
		},
		electronConfiguration: "[He] 2s² 2p⁴",
		oxidationStates: [{
			value: -2,
			common: true
		}, {
			value: -1,
			common: false
		}],
		electronegativityPauling: qty$1("3.44", 3.44, "", PAULING$1),
		ionizationEnergies: [{
			order: 1,
			display: "13.61806",
			eV: 13.61806
		}, {
			order: 2,
			display: "35.11730",
			eV: 35.1173
		}],
		radii: [
			cov$1(66),
			vdw$1(152),
			ion$1("O²⁻ (CN 6)", 140, "oxide, coordination 6")
		],
		density: qty$1("1.429 g/L", 1.429, "g/L", "Gas density of O₂.", "0 °C, 101.325 kPa"),
		melting: qty$1("54.36 K", 54.36, "K", "Melting point of O₂."),
		boiling: qty$1("90.19 K", 90.19, "K", "Normal boiling point of O₂."),
		discovery: "Scheele prepared it by 1772; Priestley published in 1774. Lavoisier named the element.",
		summary: "Oxidation state −1 is the peroxide case, not the ordinary oxide. The reference density is O₂ gas.",
		isotopes: [
			{
				massNumber: 16,
				abundanceDisplay: "99.76%",
				halfLife: "stable",
				note: "Rounded representative composition."
			},
			{
				massNumber: 17,
				abundanceDisplay: "0.04%",
				halfLife: "stable"
			},
			{
				massNumber: 18,
				abundanceDisplay: "0.20%",
				halfLife: "stable"
			}
		],
		lines: [{
			wavelengthNm: 777.4,
			display: "777.4 nm",
			region: "visible",
			assignment: "O I triplet, unresolved here"
		}],
		spectrumNote: "The red triplet near 777 nm is the familiar atomic oxygen emission. Rounded to 0.1 nm.",
		flame: noFlame$1("Oxygen supports combustion. It is not a colored salt flame.")
	},
	{
		z: 9,
		symbol: "F",
		name: "Fluorine",
		aliases: [],
		period: 2,
		group: 17,
		block: "p",
		category: "halogen",
		stateAtStp: "gas",
		standardForm: "F₂ gas",
		atomicWeight: {
			conventionalDisplay: "18.998",
			conventionalValue: 18.998,
			interval: null,
			uncertaintyNote: "18.998403162(5)",
			source: CIAW$1
		},
		electronConfiguration: "[He] 2s² 2p⁵",
		oxidationStates: [{
			value: -1,
			common: true
		}],
		electronegativityPauling: qty$1("3.98", 3.98, "", PAULING$1),
		ionizationEnergies: [{
			order: 1,
			display: "17.42282",
			eV: 17.42282
		}, {
			order: 2,
			display: "34.97082",
			eV: 34.97082
		}],
		radii: [
			cov$1(57),
			vdw$1(147),
			ion$1("F⁻ (CN 6)", 133, "fluoride, coordination 6")
		],
		density: qty$1("1.696 g/L", 1.696, "g/L", "Gas density of F₂.", "0 °C, 101.325 kPa"),
		melting: qty$1("53.48 K", 53.48, "K", "Melting point of F₂."),
		boiling: qty$1("85.03 K", 85.03, "K", "Normal boiling point of F₂."),
		discovery: "Moissan isolated fluorine in 1886 after decades of failed attempts.",
		summary: "The most electronegative element on the Pauling scale used here. The stable form is F₂.",
		isotopes: [{
			massNumber: 19,
			abundanceDisplay: "100%",
			halfLife: "stable",
			note: "Monoisotopic."
		}],
		lines: [],
		spectrumNote: "The strong atomic lines lie in the vacuum ultraviolet. None are listed as visible.",
		flame: noFlame$1("No ordinary flame test. Fluorine gas is dangerous well before a color would matter.")
	},
	{
		z: 10,
		symbol: "Ne",
		name: "Neon",
		aliases: [],
		period: 2,
		group: 18,
		block: "p",
		category: "noble-gas",
		stateAtStp: "gas",
		standardForm: "Ne gas",
		atomicWeight: {
			conventionalDisplay: "20.180",
			conventionalValue: 20.18,
			interval: null,
			uncertaintyNote: "20.1797(6)",
			source: CIAW$1
		},
		electronConfiguration: "[He] 2s² 2p⁶",
		oxidationStates: [{
			value: 0,
			common: true
		}],
		electronegativityPauling: null,
		ionizationEnergies: [{
			order: 1,
			display: "21.5645",
			eV: 21.5645
		}, {
			order: 2,
			display: "40.96328",
			eV: 40.96328
		}],
		radii: [cov$1(58), vdw$1(154)],
		density: qty$1("0.9002 g/L", .9002, "g/L", "Gas density.", "0 °C, 101.325 kPa"),
		melting: qty$1("24.56 K", 24.56, "K", "Melting point."),
		boiling: qty$1("27.07 K", 27.07, "K", "Normal boiling point."),
		discovery: "Ramsay and Travers, 1898, from the residue of liquid air.",
		summary: "A noble gas. The orange-red of a neon sign is a discharge, not a flame test.",
		isotopes: [
			{
				massNumber: 20,
				abundanceDisplay: "90.48%",
				halfLife: "stable",
				note: "Representative atmospheric composition."
			},
			{
				massNumber: 21,
				abundanceDisplay: "0.27%",
				halfLife: "stable"
			},
			{
				massNumber: 22,
				abundanceDisplay: "9.25%",
				halfLife: "stable"
			}
		],
		lines: [{
			wavelengthNm: 585.2,
			display: "585.2 nm",
			region: "visible",
			assignment: "Ne I, strong yellow-orange"
		}, {
			wavelengthNm: 640.2,
			display: "640.2 nm",
			region: "visible",
			assignment: "Ne I"
		}],
		spectrumNote: "Two prominent neon-sign lines, rounded to 0.1 nm. A real discharge has many more.",
		flame: noFlame$1("No flame test. The sign color is an electrical discharge.")
	},
	{
		z: 11,
		symbol: "Na",
		name: "Sodium",
		aliases: [],
		period: 3,
		group: 1,
		block: "s",
		category: "alkali-metal",
		stateAtStp: "solid",
		standardForm: "Na metal",
		atomicWeight: {
			conventionalDisplay: "22.990",
			conventionalValue: 22.99,
			interval: null,
			uncertaintyNote: "22.98976928(2)",
			source: CIAW$1
		},
		electronConfiguration: "[Ne] 3s¹",
		oxidationStates: [{
			value: 1,
			common: true
		}],
		electronegativityPauling: qty$1("0.93", .93, "", PAULING$1),
		ionizationEnergies: [{
			order: 1,
			display: "5.13908",
			eV: 5.13908
		}, {
			order: 2,
			display: "47.2864",
			eV: 47.2864
		}],
		radii: [cov$1(166), ion$1("Na⁺ (CN 6)", 102, "Na⁺, coordination 6")],
		density: qty$1("0.968 g/cm³", .968, "g/cm³", "Solid metal, near room temperature."),
		melting: qty$1("370.944 K", 370.944, "K", "Melting point of the metal."),
		boiling: qty$1("1156 K", 1156, "K", "Boiling point of the metal."),
		discovery: "Davy isolated the metal by electrolysis in 1807. Sodium compounds were already ancient.",
		summary: "One stable isotope. The yellow flame is the D doublet and it overwhelms almost every other flame color.",
		isotopes: [{
			massNumber: 23,
			abundanceDisplay: "100%",
			halfLife: "stable",
			note: "Monoisotopic."
		}],
		lines: [{
			wavelengthNm: 589,
			display: "589.0 nm",
			region: "visible",
			assignment: "Na I D₂"
		}, {
			wavelengthNm: 589.6,
			display: "589.6 nm",
			region: "visible",
			assignment: "Na I D₁"
		}],
		spectrumNote: "The sodium D doublet, air wavelengths rounded to 0.1 nm.",
		flame: {
			name: "persistent yellow",
			swatch: "#e2c84a",
			note: "Sodium salts give an intense yellow that persists and masks other colors. Cobalt glass is the usual way to see past it."
		}
	},
	{
		z: 12,
		symbol: "Mg",
		name: "Magnesium",
		aliases: [],
		period: 3,
		group: 2,
		block: "s",
		category: "alkaline-earth",
		stateAtStp: "solid",
		standardForm: "Mg metal",
		atomicWeight: {
			conventionalDisplay: "24.305",
			conventionalValue: 24.305,
			interval: [24.304, 24.307],
			uncertaintyNote: null,
			source: CIAW$1
		},
		electronConfiguration: "[Ne] 3s²",
		oxidationStates: [{
			value: 2,
			common: true
		}],
		electronegativityPauling: qty$1("1.31", 1.31, "", PAULING$1),
		ionizationEnergies: [{
			order: 1,
			display: "7.64624",
			eV: 7.64624
		}, {
			order: 2,
			display: "15.03528",
			eV: 15.03528
		}],
		radii: [cov$1(141), ion$1("Mg²⁺ (CN 6)", 72, "Mg²⁺, coordination 6")],
		density: qty$1("1.738 g/cm³", 1.738, "g/cm³", "Solid metal, near room temperature."),
		melting: qty$1("923 K", 923, "K", "Melting point of the metal."),
		boiling: qty$1("1363 K", 1363, "K", "Boiling point of the metal."),
		discovery: "Davy recognized the metal in 1808. Bussy prepared a purer sample in 1831.",
		summary: "A light structural metal. The atomic weight is a narrow interval.",
		isotopes: [
			{
				massNumber: 24,
				abundanceDisplay: "78.99%",
				halfLife: "stable",
				note: "Representative."
			},
			{
				massNumber: 25,
				abundanceDisplay: "10.00%",
				halfLife: "stable"
			},
			{
				massNumber: 26,
				abundanceDisplay: "11.01%",
				halfLife: "stable"
			}
		],
		lines: [
			{
				wavelengthNm: 518.4,
				display: "518.4 nm",
				region: "visible",
				assignment: "Mg I b triplet, strongest member, rounded"
			},
			{
				wavelengthNm: 517.3,
				display: "517.3 nm",
				region: "visible",
				assignment: "Mg I b"
			},
			{
				wavelengthNm: 516.7,
				display: "516.7 nm",
				region: "visible",
				assignment: "Mg I b"
			},
			{
				wavelengthNm: 285.2,
				display: "285.2 nm",
				region: "uv",
				assignment: "Mg I resonance"
			}
		],
		spectrumNote: "The green b triplet and the ultraviolet resonance line. Wavelengths rounded to 0.1 nm.",
		flame: noFlame$1("Magnesium salts have no reliable diagnostic flame color. Burning metal is blinding white; that is combustion, not a flame test.")
	},
	{
		z: 13,
		symbol: "Al",
		name: "Aluminium",
		aliases: ["aluminum"],
		period: 3,
		group: 13,
		block: "p",
		category: "post-transition-metal",
		stateAtStp: "solid",
		standardForm: "Al metal",
		atomicWeight: {
			conventionalDisplay: "26.982",
			conventionalValue: 26.982,
			interval: null,
			uncertaintyNote: "26.9815384(3)",
			source: CIAW$1
		},
		electronConfiguration: "[Ne] 3s² 3p¹",
		oxidationStates: [{
			value: 3,
			common: true
		}],
		electronegativityPauling: qty$1("1.61", 1.61, "", PAULING$1),
		ionizationEnergies: [{
			order: 1,
			display: "5.98577",
			eV: 5.98577
		}, {
			order: 2,
			display: "18.82856",
			eV: 18.82856
		}],
		radii: [cov$1(121), ion$1("Al³⁺ (CN 6)", 53.5, "Al³⁺, coordination 6")],
		density: qty$1("2.70 g/cm³", 2.7, "g/cm³", "Solid metal, near room temperature."),
		melting: qty$1("933.47 K", 933.47, "K", "Freezing point used as an ITS-90 fixed point, 660.323 °C."),
		boiling: qty$1("2792 K", 2792, "K", "Boiling point of the metal."),
		discovery: "Ørsted prepared an impure metal in 1825. Wöhler improved the isolation in 1827.",
		summary: "The IUPAC name is aluminium. ‘Aluminum’ is the American spelling and still finds this record.",
		isotopes: [{
			massNumber: 27,
			abundanceDisplay: "100%",
			halfLife: "stable",
			note: "Monoisotopic."
		}],
		lines: [{
			wavelengthNm: 394.4,
			display: "394.4 nm",
			region: "visible",
			assignment: "Al I"
		}, {
			wavelengthNm: 396.2,
			display: "396.2 nm",
			region: "visible",
			assignment: "Al I"
		}],
		spectrumNote: "The violet/near-UV resonance pair, rounded to 0.1 nm.",
		flame: noFlame$1("No characteristic flame color in ordinary qualitative analysis.")
	},
	{
		z: 14,
		symbol: "Si",
		name: "Silicon",
		aliases: [],
		period: 3,
		group: 14,
		block: "p",
		category: "metalloid",
		stateAtStp: "solid",
		standardForm: "Si crystal",
		atomicWeight: {
			conventionalDisplay: "28.085",
			conventionalValue: 28.085,
			interval: [28.084, 28.086],
			uncertaintyNote: null,
			source: CIAW$1
		},
		electronConfiguration: "[Ne] 3s² 3p²",
		oxidationStates: [{
			value: -4,
			common: false
		}, {
			value: 4,
			common: true
		}],
		electronegativityPauling: qty$1("1.90", 1.9, "", PAULING$1),
		ionizationEnergies: [{
			order: 1,
			display: "8.15169",
			eV: 8.15169
		}, {
			order: 2,
			display: "16.34585",
			eV: 16.34585
		}],
		radii: [cov$1(111), ion$1("Si⁴⁺ (CN 6)", 40, "Si⁴⁺, coordination 6")],
		density: qty$1("2.329 g/cm³", 2.329, "g/cm³", "Crystalline silicon, near 20 °C."),
		melting: qty$1("1687 K", 1687, "K", "Melting point of crystalline silicon."),
		boiling: qty$1("3538 K", 3538, "K", "CRC-cited boiling point. Other handbooks differ."),
		discovery: "Berzelius isolated a reasonably pure sample in 1823.",
		summary: "A metalloid. The atomic weight is a narrow interval.",
		isotopes: [
			{
				massNumber: 28,
				abundanceDisplay: "92.22%",
				halfLife: "stable",
				note: "Rounded representative."
			},
			{
				massNumber: 29,
				abundanceDisplay: "4.69%",
				halfLife: "stable"
			},
			{
				massNumber: 30,
				abundanceDisplay: "3.09%",
				halfLife: "stable"
			}
		],
		lines: [{
			wavelengthNm: 288.2,
			display: "288.2 nm",
			region: "uv",
			assignment: "Si I, rounded to 0.1 nm"
		}],
		spectrumNote: "The line listed for analytical emission is ultraviolet.",
		flame: noFlame$1("No characteristic flame color.")
	},
	{
		z: 15,
		symbol: "P",
		name: "Phosphorus",
		aliases: [],
		period: 3,
		group: 15,
		block: "p",
		category: "nonmetal",
		stateAtStp: "solid",
		standardForm: "white phosphorus",
		atomicWeight: {
			conventionalDisplay: "30.974",
			conventionalValue: 30.974,
			interval: null,
			uncertaintyNote: "30.973761998(5)",
			source: CIAW$1
		},
		electronConfiguration: "[Ne] 3s² 3p³",
		oxidationStates: [
			{
				value: -3,
				common: true
			},
			{
				value: 3,
				common: true
			},
			{
				value: 5,
				common: true
			}
		],
		electronegativityPauling: qty$1("2.19", 2.19, "", PAULING$1),
		ionizationEnergies: [{
			order: 1,
			display: "10.48669",
			eV: 10.48669
		}, {
			order: 2,
			display: "19.7694",
			eV: 19.7694
		}],
		radii: [
			cov$1(107),
			vdw$1(180),
			ion$1("P⁵⁺ (CN 4)", 17, "P⁵⁺, coordination 4")
		],
		density: qty$1("1.823 g/cm³", 1.823, "g/cm³", "White phosphorus, near 25 °C. Red phosphorus is a different, denser allotrope."),
		melting: qty$1("317.3 K", 317.3, "K", "White phosphorus. Red and black phosphorus do not share this melting point."),
		boiling: qty$1("553.7 K", 553.7, "K", "White phosphorus, normal boiling point."),
		discovery: "Hennig Brand, 1669, from evaporated urine.",
		summary: "Numbers here are for white phosphorus. It is the reference allotrope and also the dangerous one.",
		isotopes: [{
			massNumber: 31,
			abundanceDisplay: "100%",
			halfLife: "stable",
			note: "Monoisotopic."
		}],
		lines: [],
		spectrumNote: "No visible atomic line is listed. The strong atomic lines are ultraviolet.",
		flame: noFlame$1("Not a salt flame test. White phosphorus burns; that is not a qualitative flame color.")
	},
	{
		z: 16,
		symbol: "S",
		name: "Sulfur",
		aliases: ["sulphur"],
		period: 3,
		group: 16,
		block: "p",
		category: "nonmetal",
		stateAtStp: "solid",
		standardForm: "α-S₈, orthorhombic",
		atomicWeight: {
			conventionalDisplay: "32.06",
			conventionalValue: 32.06,
			interval: [32.059, 32.076],
			uncertaintyNote: null,
			source: CIAW$1
		},
		electronConfiguration: "[Ne] 3s² 3p⁴",
		oxidationStates: [
			{
				value: -2,
				common: true
			},
			{
				value: 4,
				common: true
			},
			{
				value: 6,
				common: true
			}
		],
		electronegativityPauling: qty$1("2.58", 2.58, "", PAULING$1),
		ionizationEnergies: [{
			order: 1,
			display: "10.36001",
			eV: 10.36001
		}, {
			order: 2,
			display: "23.3379",
			eV: 23.3379
		}],
		radii: [
			cov$1(105),
			vdw$1(180),
			ion$1("S²⁻ (CN 6)", 184, "sulfide, coordination 6")
		],
		density: qty$1("2.07 g/cm³", 2.07, "g/cm³", "Orthorhombic α-sulfur, near 20 °C. Some tables print 2.08."),
		melting: qty$1("388.36 K", 388.36, "K", "Melting of β-sulfur. α-Sulfur transforms to β near 368.5 K before it melts."),
		boiling: qty$1("717.8 K", 717.8, "K", "Normal boiling point."),
		discovery: "Known from antiquity as brimstone.",
		summary: "The atomic weight is an interval. The thermal path of the solid is an allotrope change, then melting.",
		isotopes: [
			{
				massNumber: 32,
				abundanceDisplay: "94.99%",
				halfLife: "stable",
				note: "Representative."
			},
			{
				massNumber: 33,
				abundanceDisplay: "0.75%",
				halfLife: "stable"
			},
			{
				massNumber: 34,
				abundanceDisplay: "4.25%",
				halfLife: "stable"
			},
			{
				massNumber: 36,
				abundanceDisplay: "0.01%",
				halfLife: "stable"
			}
		],
		lines: [],
		spectrumNote: "No visible atomic line is listed. The strong lines used in vacuum-UV work are below 200 nm.",
		flame: noFlame$1("Sulfur burns blue as the element combusts. That is not the salt flame test used for metals.")
	},
	{
		z: 17,
		symbol: "Cl",
		name: "Chlorine",
		aliases: [],
		period: 3,
		group: 17,
		block: "p",
		category: "halogen",
		stateAtStp: "gas",
		standardForm: "Cl₂ gas",
		atomicWeight: {
			conventionalDisplay: "35.45",
			conventionalValue: 35.45,
			interval: [35.446, 35.457],
			uncertaintyNote: null,
			source: CIAW$1
		},
		electronConfiguration: "[Ne] 3s² 3p⁵",
		oxidationStates: [
			{
				value: -1,
				common: true
			},
			{
				value: 1,
				common: false
			},
			{
				value: 3,
				common: false
			},
			{
				value: 5,
				common: true
			},
			{
				value: 7,
				common: true
			}
		],
		electronegativityPauling: qty$1("3.16", 3.16, "", PAULING$1),
		ionizationEnergies: [{
			order: 1,
			display: "12.96764",
			eV: 12.96764
		}, {
			order: 2,
			display: "23.814",
			eV: 23.814
		}],
		radii: [
			cov$1(102),
			vdw$1(175),
			ion$1("Cl⁻ (CN 6)", 181, "chloride, coordination 6")
		],
		density: qty$1("3.214 g/L", 3.214, "g/L", "Gas density of Cl₂.", "0 °C, 101.325 kPa"),
		melting: qty$1("171.6 K", 171.6, "K", "Melting point of Cl₂."),
		boiling: qty$1("239.11 K", 239.11, "K", "Normal boiling point of Cl₂."),
		discovery: "Scheele prepared the gas in 1774. Davy argued it was an element in 1810.",
		summary: "The room-temperature form is Cl₂. The atomic weight is an interval because ³⁵Cl/³⁷Cl varies slightly.",
		isotopes: [{
			massNumber: 35,
			abundanceDisplay: "75.76%",
			halfLife: "stable",
			note: "Representative. The ratio varies enough for an atomic-weight interval."
		}, {
			massNumber: 37,
			abundanceDisplay: "24.24%",
			halfLife: "stable"
		}],
		lines: [],
		spectrumNote: "No visible atomic line is singled out here. Chlorine’s analytical lines are mostly ultraviolet.",
		flame: noFlame$1("No metal-style flame test. Chloride is usually confirmed by other reactions.")
	},
	{
		z: 18,
		symbol: "Ar",
		name: "Argon",
		aliases: [],
		period: 3,
		group: 18,
		block: "p",
		category: "noble-gas",
		stateAtStp: "gas",
		standardForm: "Ar gas",
		atomicWeight: {
			conventionalDisplay: "39.95",
			conventionalValue: 39.95,
			interval: [39.792, 39.963],
			uncertaintyNote: null,
			source: CIAW$1
		},
		electronConfiguration: "[Ne] 3s² 3p⁶",
		oxidationStates: [{
			value: 0,
			common: true
		}],
		electronegativityPauling: null,
		ionizationEnergies: [{
			order: 1,
			display: "15.75962",
			eV: 15.75962
		}, {
			order: 2,
			display: "27.62967",
			eV: 27.62967
		}],
		radii: [cov$1(106), vdw$1(188)],
		density: qty$1("1.784 g/L", 1.784, "g/L", "Gas density.", "0 °C, 101.325 kPa"),
		melting: qty$1("83.81 K", 83.81, "K", "Melting point."),
		boiling: qty$1("87.30 K", 87.3, "K", "Normal boiling point."),
		discovery: "Rayleigh and Ramsay, 1894, as the dense residue of air after oxygen and nitrogen were removed.",
		summary: "Most terrestrial ⁴⁰Ar is radiogenic, from ⁴⁰K. That is why the standard atomic weight is now an interval.",
		isotopes: [
			{
				massNumber: 40,
				abundanceDisplay: "typically ≈ 99.6% in air",
				halfLife: "stable",
				note: "The fraction varies because ⁴⁰Ar is produced by decay of ⁴⁰K."
			},
			{
				massNumber: 36,
				abundanceDisplay: "much smaller; air is near 0.3%",
				halfLife: "stable"
			},
			{
				massNumber: 38,
				abundanceDisplay: "trace in air, under 0.1%",
				halfLife: "stable"
			}
		],
		lines: [{
			wavelengthNm: 811.5,
			display: "811.5 nm",
			region: "near-ir",
			assignment: "Ar I, strong line, rounded to 0.1 nm"
		}],
		spectrumNote: "The strongest familiar Ar I line is just past the red, in the near infrared.",
		flame: noFlame$1("No flame test. Argon discharges look violet.")
	},
	{
		z: 19,
		symbol: "K",
		name: "Potassium",
		aliases: [],
		period: 4,
		group: 1,
		block: "s",
		category: "alkali-metal",
		stateAtStp: "solid",
		standardForm: "K metal",
		atomicWeight: {
			conventionalDisplay: "39.098",
			conventionalValue: 39.098,
			interval: null,
			uncertaintyNote: "39.0983(1)",
			source: CIAW$1
		},
		electronConfiguration: "[Ar] 4s¹",
		oxidationStates: [{
			value: 1,
			common: true
		}],
		electronegativityPauling: qty$1("0.82", .82, "", PAULING$1),
		ionizationEnergies: [{
			order: 1,
			display: "4.34066",
			eV: 4.34066
		}, {
			order: 2,
			display: "31.63",
			eV: 31.63
		}],
		radii: [cov$1(203), ion$1("K⁺ (CN 6)", 138, "K⁺, coordination 6")],
		density: qty$1("0.862 g/cm³", .862, "g/cm³", "Solid metal, near 20 °C."),
		melting: qty$1("336.7 K", 336.7, "K", "Melting point of the metal, near 63.5 °C."),
		boiling: qty$1("1032 K", 1032, "K", "Boiling point of the metal."),
		discovery: "Davy isolated the metal in 1807, the same campaign as sodium.",
		summary: "⁴⁰K is a long-lived natural radioisotope and the reason argon-40 accumulates in rocks.",
		isotopes: [
			{
				massNumber: 39,
				abundanceDisplay: "93.258%",
				halfLife: "stable",
				note: "Representative."
			},
			{
				massNumber: 40,
				abundanceDisplay: "0.0117%",
				halfLife: "1.248×10⁹ a",
				note: "Primordial. Branches to ⁴⁰Ca and ⁴⁰Ar."
			},
			{
				massNumber: 41,
				abundanceDisplay: "6.730%",
				halfLife: "stable"
			}
		],
		lines: [{
			wavelengthNm: 766.5,
			display: "766.5 nm",
			region: "visible",
			assignment: "K I resonance"
		}, {
			wavelengthNm: 769.9,
			display: "769.9 nm",
			region: "visible",
			assignment: "K I resonance"
		}],
		spectrumNote: "The deep-red resonance doublet, rounded to 0.1 nm. It sits at the edge of what most eyes call red.",
		flame: {
			name: "lilac",
			swatch: "#b7a4cc",
			note: "Potassium salts are lilac or pale violet. Sodium masks them unless a cobalt-blue glass is used."
		}
	},
	{
		z: 20,
		symbol: "Ca",
		name: "Calcium",
		aliases: [],
		period: 4,
		group: 2,
		block: "s",
		category: "alkaline-earth",
		stateAtStp: "solid",
		standardForm: "Ca metal",
		atomicWeight: {
			conventionalDisplay: "40.078",
			conventionalValue: 40.078,
			interval: null,
			uncertaintyNote: "40.078(4)",
			source: CIAW$1
		},
		electronConfiguration: "[Ar] 4s²",
		oxidationStates: [{
			value: 2,
			common: true
		}],
		electronegativityPauling: qty$1("1.00", 1, "", PAULING$1),
		ionizationEnergies: [{
			order: 1,
			display: "6.11316",
			eV: 6.11316
		}, {
			order: 2,
			display: "11.87172",
			eV: 11.87172
		}],
		radii: [cov$1(176), ion$1("Ca²⁺ (CN 6)", 100, "Ca²⁺, coordination 6")],
		density: qty$1("1.55 g/cm³", 1.55, "g/cm³", "Solid metal, near room temperature."),
		melting: qty$1("1115 K", 1115, "K", "Melting point of the metal."),
		boiling: qty$1("1757 K", 1757, "K", "Boiling point of the metal."),
		discovery: "Davy isolated the metal in 1808. Lime itself is ancient.",
		summary: "The metal is not the form you meet in limestone; Ca²⁺ is.",
		isotopes: [
			{
				massNumber: 40,
				abundanceDisplay: "96.94%",
				halfLife: "stable",
				note: "Rounded representative."
			},
			{
				massNumber: 42,
				abundanceDisplay: "0.647%",
				halfLife: "stable"
			},
			{
				massNumber: 43,
				abundanceDisplay: "0.135%",
				halfLife: "stable"
			},
			{
				massNumber: 44,
				abundanceDisplay: "2.09%",
				halfLife: "stable"
			},
			{
				massNumber: 46,
				abundanceDisplay: "0.004%",
				halfLife: "observationally stable"
			},
			{
				massNumber: 48,
				abundanceDisplay: "0.187%",
				halfLife: "observationally stable"
			}
		],
		lines: [
			{
				wavelengthNm: 422.7,
				display: "422.7 nm",
				region: "visible",
				assignment: "Ca I resonance"
			},
			{
				wavelengthNm: 393.4,
				display: "393.4 nm",
				region: "visible",
				assignment: "Ca II K"
			},
			{
				wavelengthNm: 396.8,
				display: "396.8 nm",
				region: "visible",
				assignment: "Ca II H"
			}
		],
		spectrumNote: "The blue Ca I line and the Ca II H and K pair. Wavelengths rounded to 0.1 nm.",
		flame: {
			name: "brick red",
			swatch: "#c45c32",
			note: "Calcium salts give a brick-red or yellowish-red flame. Strontium is a different, more scarlet red."
		}
	}
];
var CIAW = "CIAAW standard atomic weights (ciaaw.org table, including the 2024 zirconium revision). Abridged value used for arithmetic.";
var PAULING = "Pauling electronegativity, conventional scale. No value is assigned where the scale is blank.";
var CORDERO = "Cordero et al., Dalton Trans. 2008, single-bond covalent radius.";
var BONDI = "Bondi, J. Phys. Chem. 1964, van der Waals radius.";
var SHANNON = "Shannon, Acta Cryst. A 1976, effective ionic radius.";
function qty(display, value, unit, source, conditions) {
	return {
		display,
		value,
		unit,
		source,
		conditions
	};
}
function cov(pm, note = "single-bond covalent radius") {
	return {
		kind: "covalent",
		display: `${pm} pm`,
		pm,
		note,
		source: CORDERO
	};
}
function vdw(pm) {
	return {
		kind: "van-der-waals",
		display: `${pm} pm`,
		pm,
		note: "van der Waals radius",
		source: BONDI
	};
}
function ion(label, pm, note) {
	return {
		kind: "ionic",
		display: `${label} ${pm} pm`,
		pm,
		note,
		source: SHANNON
	};
}
var noFlame = (note) => ({
	name: null,
	swatch: null,
	note
});
function weight(display, value, full) {
	return {
		conventionalDisplay: display,
		conventionalValue: value,
		interval: null,
		uncertaintyNote: full,
		source: CIAW
	};
}
/**
* Z = 21–50. Appended by the repository. H–Ca stay in elements.ts.
* Second ionization energies that NIST prints in brackets are omitted.
*/
var ELEMENTS_21_50 = [
	{
		z: 21,
		symbol: "Sc",
		name: "Scandium",
		aliases: [],
		period: 4,
		group: 3,
		block: "d",
		category: "transition-metal",
		stateAtStp: "solid",
		standardForm: "Sc metal",
		atomicWeight: weight("44.956", 44.956, "44.955907(4)"),
		electronConfiguration: "[Ar] 3d¹ 4s²",
		oxidationStates: [{
			value: 3,
			common: true
		}],
		electronegativityPauling: qty("1.36", 1.36, "", PAULING),
		ionizationEnergies: [{
			order: 1,
			display: "6.56149",
			eV: 6.56149
		}, {
			order: 2,
			display: "12.79977",
			eV: 12.79977
		}],
		radii: [cov(170), ion("Sc³⁺ (CN 6)", 74.5, "Sc³⁺, coordination 6")],
		density: qty("2.985 g/cm³", 2.985, "g/cm³", "Solid metal, near room temperature."),
		melting: qty("1814 K", 1814, "K", "Melting point of the metal."),
		boiling: qty("3109 K", 3109, "K", "CRC-cited normal boiling point, 2836 °C."),
		discovery: "Nilson isolated the oxide from euxenite and gadolinite in 1879.",
		summary: "The first transition metal. Chemistry is almost entirely Sc³⁺, not a spread of oxidation states.",
		isotopes: [{
			massNumber: 45,
			abundanceDisplay: "100%",
			halfLife: "stable",
			note: "Monoisotopic in natural samples."
		}],
		lines: [{
			wavelengthNm: 391.2,
			display: "391.2 nm",
			region: "visible",
			assignment: "Sc I"
		}, {
			wavelengthNm: 402.4,
			display: "402.4 nm",
			region: "visible",
			assignment: "Sc I"
		}],
		spectrumNote: "Blue-violet Sc I lines, air wavelengths rounded to 0.1 nm. Ionization energies are NIST values.",
		flame: noFlame("No diagnostic salt flame test is used for scandium.")
	},
	{
		z: 22,
		symbol: "Ti",
		name: "Titanium",
		aliases: [],
		period: 4,
		group: 4,
		block: "d",
		category: "transition-metal",
		stateAtStp: "solid",
		standardForm: "Ti metal",
		atomicWeight: weight("47.867", 47.867, "47.867(1)"),
		electronConfiguration: "[Ar] 3d² 4s²",
		oxidationStates: [
			{
				value: 4,
				common: true
			},
			{
				value: 3,
				common: true
			},
			{
				value: 2,
				common: false
			}
		],
		electronegativityPauling: qty("1.54", 1.54, "", PAULING),
		ionizationEnergies: [{
			order: 1,
			display: "6.82812",
			eV: 6.82812
		}, {
			order: 2,
			display: "13.5755",
			eV: 13.5755
		}],
		radii: [cov(160), ion("Ti⁴⁺ (CN 6)", 60.5, "Ti⁴⁺, coordination 6")],
		density: qty("4.506 g/cm³", 4.506, "g/cm³", "Solid metal, near room temperature."),
		melting: qty("1941 K", 1941, "K", "Melting point of the metal."),
		boiling: qty("3560 K", 3560, "K", "CRC-cited normal boiling point."),
		discovery: "Gregor found the oxide in ilmenite in 1791. Klaproth named the element.",
		summary: "A light, strong metal. The white pigment in paint is TiO₂, not the metal.",
		isotopes: [{
			massNumber: 48,
			abundanceDisplay: "the majority isotope",
			halfLife: "stable"
		}, {
			massNumber: 46,
			abundanceDisplay: "present",
			halfLife: "stable",
			note: "⁴⁶Ti, ⁴⁷Ti, ⁴⁹Ti, and ⁵⁰Ti are all present. The exact shares are not restated here."
		}],
		lines: [
			{
				wavelengthNm: 498.2,
				display: "498.2 nm",
				region: "visible",
				assignment: "Ti I"
			},
			{
				wavelengthNm: 499.1,
				display: "499.1 nm",
				region: "visible",
				assignment: "Ti I"
			},
			{
				wavelengthNm: 500,
				display: "500.0 nm",
				region: "visible",
				assignment: "Ti I"
			}
		],
		spectrumNote: "The green Ti I group, rounded to 0.1 nm.",
		flame: noFlame("No diagnostic salt flame test is used for titanium.")
	},
	{
		z: 23,
		symbol: "V",
		name: "Vanadium",
		aliases: [],
		period: 4,
		group: 5,
		block: "d",
		category: "transition-metal",
		stateAtStp: "solid",
		standardForm: "V metal",
		atomicWeight: weight("50.942", 50.942, "50.9415(1)"),
		electronConfiguration: "[Ar] 3d³ 4s²",
		oxidationStates: [
			{
				value: 5,
				common: true
			},
			{
				value: 4,
				common: true
			},
			{
				value: 3,
				common: true
			},
			{
				value: 2,
				common: false
			}
		],
		electronegativityPauling: qty("1.63", 1.63, "", PAULING),
		ionizationEnergies: [{
			order: 1,
			display: "6.746187",
			eV: 6.746187
		}, {
			order: 2,
			display: "14.634",
			eV: 14.634
		}],
		radii: [cov(153), ion("V³⁺ (CN 6)", 64, "V³⁺, coordination 6")],
		density: qty("6.11 g/cm³", 6.11, "g/cm³", "Solid metal, near 19 °C."),
		melting: qty("2183 K", 2183, "K", "Melting point of the metal."),
		boiling: qty("3680 K", 3680, "K", "Normal boiling point. Tabulated values differ by about 15 K."),
		discovery: "del Río reported it in 1801. Sefström rediscovered and named it in 1830.",
		summary: "Several oxidation states are ordinary. The +5 state is the one in the catalyst for sulfuric acid.",
		isotopes: [{
			massNumber: 51,
			abundanceDisplay: "the bulk of natural vanadium",
			halfLife: "stable"
		}, {
			massNumber: 50,
			abundanceDisplay: "a long-lived trace",
			halfLife: "long-lived",
			note: "The half-life is far longer than the age of the Earth. A single figure is not stored."
		}],
		lines: [{
			wavelengthNm: 437.9,
			display: "437.9 nm",
			region: "visible",
			assignment: "V I"
		}],
		spectrumNote: "One strong visible V I line, rounded to 0.1 nm. The spectrum is richer than this.",
		flame: noFlame("No diagnostic salt flame test is used for vanadium.")
	},
	{
		z: 24,
		symbol: "Cr",
		name: "Chromium",
		aliases: [],
		period: 4,
		group: 6,
		block: "d",
		category: "transition-metal",
		stateAtStp: "solid",
		standardForm: "Cr metal",
		atomicWeight: weight("51.996", 51.996, "51.9961(6)"),
		electronConfiguration: "[Ar] 3d⁵ 4s¹",
		oxidationStates: [
			{
				value: 3,
				common: true
			},
			{
				value: 6,
				common: true
			},
			{
				value: 2,
				common: true
			}
		],
		electronegativityPauling: qty("1.66", 1.66, "", PAULING),
		ionizationEnergies: [{
			order: 1,
			display: "6.76651",
			eV: 6.76651
		}, {
			order: 2,
			display: "16.486305",
			eV: 16.486305
		}],
		radii: [cov(139), ion("Cr³⁺ (CN 6)", 61.5, "Cr³⁺, coordination 6")],
		density: qty("7.15 g/cm³", 7.15, "g/cm³", "Solid metal, near room temperature."),
		melting: qty("2180 K", 2180, "K", "Melting point of the metal."),
		boiling: qty("2944 K", 2944, "K", "CRC-cited normal boiling point, 2671 °C."),
		discovery: "Vauquelin isolated the metal from crocoite in 1797.",
		summary: "The ground configuration is 3d⁵ 4s¹, not 3d⁴ 4s². Chromate is Cr(VI); the green salts are usually Cr(III).",
		isotopes: [
			{
				massNumber: 52,
				abundanceDisplay: "the large majority",
				halfLife: "stable"
			},
			{
				massNumber: 53,
				abundanceDisplay: "the next share",
				halfLife: "stable"
			},
			{
				massNumber: 50,
				abundanceDisplay: "a minor isotope",
				halfLife: "observationally stable"
			},
			{
				massNumber: 54,
				abundanceDisplay: "a minor isotope",
				halfLife: "stable"
			}
		],
		lines: [
			{
				wavelengthNm: 425.4,
				display: "425.4 nm",
				region: "visible",
				assignment: "Cr I"
			},
			{
				wavelengthNm: 427.5,
				display: "427.5 nm",
				region: "visible",
				assignment: "Cr I"
			},
			{
				wavelengthNm: 429,
				display: "429.0 nm",
				region: "visible",
				assignment: "Cr I"
			}
		],
		spectrumNote: "The blue Cr I triplet, rounded to 0.1 nm.",
		flame: noFlame("Chromium compounds do not give a reliable salt flame color in ordinary qualitative analysis.")
	},
	{
		z: 25,
		symbol: "Mn",
		name: "Manganese",
		aliases: [],
		period: 4,
		group: 7,
		block: "d",
		category: "transition-metal",
		stateAtStp: "solid",
		standardForm: "Mn metal, α",
		atomicWeight: weight("54.938", 54.938, "54.938043(2)"),
		electronConfiguration: "[Ar] 3d⁵ 4s²",
		oxidationStates: [
			{
				value: 2,
				common: true
			},
			{
				value: 4,
				common: true
			},
			{
				value: 7,
				common: true
			},
			{
				value: 3,
				common: false
			},
			{
				value: 6,
				common: false
			}
		],
		electronegativityPauling: qty("1.55", 1.55, "", PAULING),
		ionizationEnergies: [{
			order: 1,
			display: "7.4340380",
			eV: 7.434038
		}, {
			order: 2,
			display: "15.63999",
			eV: 15.63999
		}],
		radii: [
			cov(139, "single-bond covalent radius, low spin"),
			cov(161, "single-bond covalent radius, high spin"),
			ion("Mn²⁺ (CN 6, high spin)", 83, "Mn²⁺, coordination 6, high spin")
		],
		density: qty("7.21 g/cm³", 7.21, "g/cm³", "α-manganese, near 20 °C."),
		melting: qty("1519 K", 1519, "K", "Melting point of the metal."),
		boiling: qty("2334 K", 2334, "K", "CRC-cited normal boiling point, 2061 °C."),
		discovery: "Gahn isolated the metal in 1774. Scheele had recognized the oxide.",
		summary: "Monoisotopic. Permanganate is Mn(VII); the pale-pink salts are Mn(II).",
		isotopes: [{
			massNumber: 55,
			abundanceDisplay: "100%",
			halfLife: "stable",
			note: "Monoisotopic in natural samples."
		}],
		lines: [
			{
				wavelengthNm: 403.1,
				display: "403.1 nm",
				region: "visible",
				assignment: "Mn I"
			},
			{
				wavelengthNm: 403.3,
				display: "403.3 nm",
				region: "visible",
				assignment: "Mn I"
			},
			{
				wavelengthNm: 403.4,
				display: "403.4 nm",
				region: "visible",
				assignment: "Mn I"
			}
		],
		spectrumNote: "The violet Mn I triplet, rounded to 0.1 nm.",
		flame: noFlame("No diagnostic salt flame color. The purple of permanganate is a solution color, not a flame test.")
	},
	{
		z: 26,
		symbol: "Fe",
		name: "Iron",
		aliases: [],
		period: 4,
		group: 8,
		block: "d",
		category: "transition-metal",
		stateAtStp: "solid",
		standardForm: "Fe metal",
		atomicWeight: weight("55.845", 55.845, "55.845(2)"),
		electronConfiguration: "[Ar] 3d⁶ 4s²",
		oxidationStates: [{
			value: 2,
			common: true
		}, {
			value: 3,
			common: true
		}],
		electronegativityPauling: qty("1.83", 1.83, "", PAULING),
		ionizationEnergies: [{
			order: 1,
			display: "7.9024681",
			eV: 7.9024681
		}, {
			order: 2,
			display: "16.19921",
			eV: 16.19921
		}],
		radii: [
			cov(132, "single-bond covalent radius, low spin"),
			cov(152, "single-bond covalent radius, high spin"),
			ion("Fe²⁺ (CN 6, high spin)", 78, "Fe²⁺, coordination 6, high spin"),
			ion("Fe³⁺ (CN 6, high spin)", 64.5, "Fe³⁺, coordination 6, high spin")
		],
		density: qty("7.874 g/cm³", 7.874, "g/cm³", "Solid metal, near 20 °C."),
		melting: qty("1811 K", 1811, "K", "Melting point of the metal."),
		boiling: qty("3134 K", 3134, "K", "CRC-cited normal boiling point."),
		discovery: "Known as a metal since antiquity. The element was distinguished once chemistry had elements.",
		summary: "The common oxidation states are +2 and +3. Rust is the +3 oxide chemistry, not a new element.",
		isotopes: [
			{
				massNumber: 56,
				abundanceDisplay: "the large majority, representative 91.75%",
				halfLife: "stable"
			},
			{
				massNumber: 54,
				abundanceDisplay: "a few percent",
				halfLife: "stable"
			},
			{
				massNumber: 57,
				abundanceDisplay: "about 2%",
				halfLife: "stable"
			},
			{
				massNumber: 58,
				abundanceDisplay: "a fraction of a percent",
				halfLife: "stable"
			}
		],
		lines: [
			{
				wavelengthNm: 372,
				display: "372.0 nm",
				region: "uv",
				assignment: "Fe I"
			},
			{
				wavelengthNm: 373.7,
				display: "373.7 nm",
				region: "uv",
				assignment: "Fe I"
			},
			{
				wavelengthNm: 386,
				display: "386.0 nm",
				region: "visible",
				assignment: "Fe I"
			},
			{
				wavelengthNm: 438.4,
				display: "438.4 nm",
				region: "visible",
				assignment: "Fe I"
			}
		],
		spectrumNote: "Strong Fe I lines, rounded to 0.1 nm. Two sit just short of the visible.",
		flame: noFlame("Iron does not give a clean salt flame color. Sparks from the metal are incandescent iron, not an atomic flame test.")
	},
	{
		z: 27,
		symbol: "Co",
		name: "Cobalt",
		aliases: [],
		period: 4,
		group: 9,
		block: "d",
		category: "transition-metal",
		stateAtStp: "solid",
		standardForm: "Co metal",
		atomicWeight: weight("58.933", 58.933, "58.933194(3)"),
		electronConfiguration: "[Ar] 3d⁷ 4s²",
		oxidationStates: [{
			value: 2,
			common: true
		}, {
			value: 3,
			common: true
		}],
		electronegativityPauling: qty("1.88", 1.88, "", PAULING),
		ionizationEnergies: [{
			order: 1,
			display: "7.88101",
			eV: 7.88101
		}, {
			order: 2,
			display: "17.0844",
			eV: 17.0844
		}],
		radii: [
			cov(126, "single-bond covalent radius, low spin"),
			cov(150, "single-bond covalent radius, high spin"),
			ion("Co²⁺ (CN 6, high spin)", 74.5, "Co²⁺, coordination 6, high spin")
		],
		density: qty("8.90 g/cm³", 8.9, "g/cm³", "Solid metal, near room temperature."),
		melting: qty("1768 K", 1768, "K", "Melting point of the metal."),
		boiling: qty("3200 K", 3200, "K", "CRC-cited normal boiling point."),
		discovery: "Brandt distinguished the metal from bismuth ores around 1735.",
		summary: "Monoisotopic. The blue of some cobalt glasses is Co(II), not a flame test.",
		isotopes: [{
			massNumber: 59,
			abundanceDisplay: "100%",
			halfLife: "stable",
			note: "Monoisotopic in natural samples."
		}],
		lines: [{
			wavelengthNm: 345.4,
			display: "345.4 nm",
			region: "uv",
			assignment: "Co I"
		}],
		spectrumNote: "A strong analytical line is ultraviolet. No visible flame color is listed.",
		flame: noFlame("No diagnostic salt flame test is used for cobalt.")
	},
	{
		z: 28,
		symbol: "Ni",
		name: "Nickel",
		aliases: [],
		period: 4,
		group: 10,
		block: "d",
		category: "transition-metal",
		stateAtStp: "solid",
		standardForm: "Ni metal",
		atomicWeight: weight("58.693", 58.693, "58.6934(4)"),
		electronConfiguration: "[Ar] 3d⁸ 4s²",
		oxidationStates: [{
			value: 2,
			common: true
		}],
		electronegativityPauling: qty("1.91", 1.91, "", PAULING),
		ionizationEnergies: [{
			order: 1,
			display: "7.639878",
			eV: 7.639878
		}, {
			order: 2,
			display: "18.168838",
			eV: 18.168838
		}],
		radii: [cov(124), ion("Ni²⁺ (CN 6)", 69, "Ni²⁺, coordination 6")],
		density: qty("8.908 g/cm³", 8.908, "g/cm³", "Solid metal, near 20 °C."),
		melting: qty("1728 K", 1728, "K", "Melting point of the metal."),
		boiling: qty("3186 K", 3186, "K", "CRC-cited normal boiling point, 2913 °C."),
		discovery: "Cronstedt isolated the metal in 1751.",
		summary: "The NIST ground configuration is 3d⁸ 4s². The common oxidation state in simple salts is +2.",
		isotopes: [
			{
				massNumber: 58,
				abundanceDisplay: "the majority",
				halfLife: "observationally stable"
			},
			{
				massNumber: 60,
				abundanceDisplay: "the next share",
				halfLife: "stable"
			},
			{
				massNumber: 62,
				abundanceDisplay: "a few percent",
				halfLife: "stable"
			}
		],
		lines: [{
			wavelengthNm: 341.5,
			display: "341.5 nm",
			region: "uv",
			assignment: "Ni I"
		}, {
			wavelengthNm: 352.5,
			display: "352.5 nm",
			region: "uv",
			assignment: "Ni I"
		}],
		spectrumNote: "The familiar analytical lines are ultraviolet, rounded to 0.1 nm.",
		flame: noFlame("No diagnostic salt flame test is used for nickel.")
	},
	{
		z: 29,
		symbol: "Cu",
		name: "Copper",
		aliases: [],
		period: 4,
		group: 11,
		block: "d",
		category: "transition-metal",
		stateAtStp: "solid",
		standardForm: "Cu metal",
		atomicWeight: weight("63.546", 63.546, "63.546(3)"),
		electronConfiguration: "[Ar] 3d¹⁰ 4s¹",
		oxidationStates: [{
			value: 2,
			common: true
		}, {
			value: 1,
			common: true
		}],
		electronegativityPauling: qty("1.90", 1.9, "", PAULING),
		ionizationEnergies: [{
			order: 1,
			display: "7.726380",
			eV: 7.72638
		}, {
			order: 2,
			display: "20.29239",
			eV: 20.29239
		}],
		radii: [cov(132), ion("Cu²⁺ (CN 6)", 73, "Cu²⁺, coordination 6")],
		density: qty("8.96 g/cm³", 8.96, "g/cm³", "Solid metal, near 20 °C."),
		melting: qty("1357.77 K", 1357.77, "K", "Melting point of the metal."),
		boiling: null,
		thermalNote: "Handbooks disagree on the boiling point. Common citations cluster near 2835 K and near 3200 K, so none is stored.",
		discovery: "Known as a metal since antiquity.",
		summary: "The ground configuration is 3d¹⁰ 4s¹. Blue and green solution colors are usually Cu(II), not the flame.",
		isotopes: [{
			massNumber: 63,
			abundanceDisplay: "the majority, representative 69.15%",
			halfLife: "stable"
		}, {
			massNumber: 65,
			abundanceDisplay: "the rest, representative 30.85%",
			halfLife: "stable"
		}],
		lines: [
			{
				wavelengthNm: 324.8,
				display: "324.8 nm",
				region: "uv",
				assignment: "Cu I resonance"
			},
			{
				wavelengthNm: 327.4,
				display: "327.4 nm",
				region: "uv",
				assignment: "Cu I resonance"
			},
			{
				wavelengthNm: 510.6,
				display: "510.6 nm",
				region: "visible",
				assignment: "Cu I"
			},
			{
				wavelengthNm: 578.2,
				display: "578.2 nm",
				region: "visible",
				assignment: "Cu I"
			}
		],
		spectrumNote: "The resonance pair is ultraviolet. The green and yellow lines are the ones a flame shows. Rounded to 0.1 nm.",
		flame: {
			name: "blue-green",
			swatch: "#2f8f86",
			note: "Copper halide salts color a flame blue-green. Borates and other contaminants can shift it."
		}
	},
	{
		z: 30,
		symbol: "Zn",
		name: "Zinc",
		aliases: [],
		period: 4,
		group: 12,
		block: "d",
		category: "transition-metal",
		stateAtStp: "solid",
		standardForm: "Zn metal",
		atomicWeight: weight("65.38", 65.38, "65.38(2)"),
		electronConfiguration: "[Ar] 3d¹⁰ 4s²",
		oxidationStates: [{
			value: 2,
			common: true
		}],
		electronegativityPauling: qty("1.65", 1.65, "", PAULING),
		ionizationEnergies: [{
			order: 1,
			display: "9.394197",
			eV: 9.394197
		}, {
			order: 2,
			display: "17.96439",
			eV: 17.96439
		}],
		radii: [cov(122), ion("Zn²⁺ (CN 6)", 74, "Zn²⁺, coordination 6")],
		density: qty("7.14 g/cm³", 7.14, "g/cm³", "Solid metal, near room temperature."),
		melting: qty("692.68 K", 692.68, "K", "Melting point of the metal."),
		boiling: qty("1180 K", 1180, "K", "Normal boiling point. The usual tables agree."),
		discovery: "The metal was smelted in India and China long before European isolation. Marggraf described it carefully in 1746.",
		summary: "A filled d shell and one common oxidation state, +2. It behaves more like a post-transition metal than like iron.",
		isotopes: [
			{
				massNumber: 64,
				abundanceDisplay: "the largest share, near half",
				halfLife: "stable"
			},
			{
				massNumber: 66,
				abundanceDisplay: "the next share",
				halfLife: "stable"
			},
			{
				massNumber: 68,
				abundanceDisplay: "present",
				halfLife: "stable"
			}
		],
		lines: [{
			wavelengthNm: 213.9,
			display: "213.9 nm",
			region: "uv",
			assignment: "Zn I resonance"
		}, {
			wavelengthNm: 481.1,
			display: "481.1 nm",
			region: "visible",
			assignment: "Zn I"
		}],
		spectrumNote: "The resonance line is ultraviolet. One visible line is listed. Rounded to 0.1 nm.",
		flame: noFlame("No diagnostic salt flame color is used for zinc.")
	},
	{
		z: 31,
		symbol: "Ga",
		name: "Gallium",
		aliases: [],
		period: 4,
		group: 13,
		block: "p",
		category: "post-transition-metal",
		stateAtStp: "solid",
		standardForm: "Ga metal",
		atomicWeight: weight("69.723", 69.723, "69.723(1)"),
		electronConfiguration: "[Ar] 3d¹⁰ 4s² 4p¹",
		oxidationStates: [{
			value: 3,
			common: true
		}],
		electronegativityPauling: qty("1.81", 1.81, "", PAULING),
		ionizationEnergies: [{
			order: 1,
			display: "5.9993020",
			eV: 5.999302
		}, {
			order: 2,
			display: "20.51514",
			eV: 20.51514
		}],
		radii: [cov(122), ion("Ga³⁺ (CN 6)", 62, "Ga³⁺, coordination 6")],
		density: qty("5.91 g/cm³", 5.91, "g/cm³", "Solid metal, near room temperature, below the melting point."),
		melting: qty("302.9146 K", 302.9146, "K", "Normal melting point. This is the ITS-90 gallium point."),
		boiling: qty("2477 K", 2477, "K", "CRC-cited normal boiling point, 2204 °C."),
		discovery: "Boisbaudran found it spectroscopically in 1875, in a zinc blende.",
		summary: "Solid at 0 °C and liquid in a warm hand. The chemistry is mostly Ga³⁺.",
		isotopes: [{
			massNumber: 69,
			abundanceDisplay: "the majority",
			halfLife: "stable"
		}, {
			massNumber: 71,
			abundanceDisplay: "the rest",
			halfLife: "stable"
		}],
		lines: [{
			wavelengthNm: 403.3,
			display: "403.3 nm",
			region: "visible",
			assignment: "Ga I"
		}, {
			wavelengthNm: 417.2,
			display: "417.2 nm",
			region: "visible",
			assignment: "Ga I"
		}],
		spectrumNote: "The violet Ga I pair, rounded to 0.1 nm.",
		flame: noFlame("Gallium is not one of the standard salt flame tests.")
	},
	{
		z: 32,
		symbol: "Ge",
		name: "Germanium",
		aliases: [],
		period: 4,
		group: 14,
		block: "p",
		category: "metalloid",
		stateAtStp: "solid",
		standardForm: "Ge solid",
		atomicWeight: weight("72.630", 72.63, "72.630(8)"),
		electronConfiguration: "[Ar] 3d¹⁰ 4s² 4p²",
		oxidationStates: [{
			value: 4,
			common: true
		}, {
			value: 2,
			common: true
		}],
		electronegativityPauling: qty("2.01", 2.01, "", PAULING),
		ionizationEnergies: [{
			order: 1,
			display: "7.899435",
			eV: 7.899435
		}, {
			order: 2,
			display: "15.934610",
			eV: 15.93461
		}],
		radii: [cov(120), ion("Ge⁴⁺ (CN 6)", 53, "Ge⁴⁺, coordination 6")],
		density: qty("5.323 g/cm³", 5.323, "g/cm³", "Solid, near room temperature."),
		melting: qty("1211.40 K", 1211.4, "K", "Melting point of the element."),
		boiling: qty("3106 K", 3106, "K", "CRC-cited normal boiling point, 2833 °C."),
		discovery: "Winkler isolated it in 1886 from argyrodite. Mendeleev had left a gap for it.",
		summary: "A metalloid. The +4 state is the usual one in the oxide and in the semiconductor.",
		isotopes: [
			{
				massNumber: 74,
				abundanceDisplay: "the largest share",
				halfLife: "stable"
			},
			{
				massNumber: 72,
				abundanceDisplay: "the next share",
				halfLife: "stable"
			},
			{
				massNumber: 70,
				abundanceDisplay: "present",
				halfLife: "stable"
			}
		],
		lines: [{
			wavelengthNm: 265.1,
			display: "265.1 nm",
			region: "uv",
			assignment: "Ge I"
		}],
		spectrumNote: "The strong familiar line is ultraviolet. No flame color is listed.",
		flame: noFlame("No diagnostic salt flame test is used for germanium.")
	},
	{
		z: 33,
		symbol: "As",
		name: "Arsenic",
		aliases: [],
		period: 4,
		group: 15,
		block: "p",
		category: "metalloid",
		stateAtStp: "solid",
		standardForm: "grey arsenic",
		atomicWeight: weight("74.922", 74.922, "74.921595(6)"),
		electronConfiguration: "[Ar] 3d¹⁰ 4s² 4p³",
		oxidationStates: [
			{
				value: 3,
				common: true
			},
			{
				value: 5,
				common: true
			},
			{
				value: -3,
				common: true
			}
		],
		electronegativityPauling: qty("2.18", 2.18, "", PAULING),
		ionizationEnergies: [{
			order: 1,
			display: "9.78855",
			eV: 9.78855
		}, {
			order: 2,
			display: "18.5892",
			eV: 18.5892
		}],
		radii: [cov(119), ion("As⁵⁺ (CN 4)", 33.5, "As⁵⁺, coordination 4")],
		density: qty("5.727 g/cm³", 5.727, "g/cm³", "Grey arsenic, near 25 °C."),
		melting: null,
		boiling: null,
		thermalNote: "At 1 atm grey arsenic sublimes, near 887 K in several tables, rather than melting. The triple point is near 1090 K at a few megapascals. Neither temperature is stored as a normal melting or boiling point.",
		discovery: "Compounds were known in antiquity. Albertus Magnus is credited with isolating the element in the 13th century.",
		summary: "Monoisotopic. Grey arsenic is the reference form. The element sublimes at atmospheric pressure.",
		isotopes: [{
			massNumber: 75,
			abundanceDisplay: "100%",
			halfLife: "stable",
			note: "Monoisotopic in natural samples."
		}],
		lines: [{
			wavelengthNm: 189,
			display: "189.0 nm",
			region: "uv",
			assignment: "As I"
		}, {
			wavelengthNm: 193.7,
			display: "193.7 nm",
			region: "uv",
			assignment: "As I"
		}],
		spectrumNote: "The analytical lines are ultraviolet. A faint blue flame is sometimes described and is not listed as a standard test.",
		flame: noFlame("No standard salt flame color is assigned here.")
	},
	{
		z: 34,
		symbol: "Se",
		name: "Selenium",
		aliases: [],
		period: 4,
		group: 16,
		block: "p",
		category: "nonmetal",
		stateAtStp: "solid",
		standardForm: "grey selenium",
		atomicWeight: weight("78.971", 78.971, "78.971(8)"),
		electronConfiguration: "[Ar] 3d¹⁰ 4s² 4p⁴",
		oxidationStates: [
			{
				value: -2,
				common: true
			},
			{
				value: 4,
				common: true
			},
			{
				value: 6,
				common: true
			}
		],
		electronegativityPauling: qty("2.55", 2.55, "", PAULING),
		ionizationEnergies: [{
			order: 1,
			display: "9.752368",
			eV: 9.752368
		}, {
			order: 2,
			display: "21.196",
			eV: 21.196
		}],
		radii: [cov(120), ion("Se²⁻ (CN 6)", 198, "selenide, coordination 6")],
		density: qty("4.81 g/cm³", 4.81, "g/cm³", "Grey selenium, near 20 °C. Other allotropes differ."),
		melting: qty("494 K", 494, "K", "Melting point of grey selenium."),
		boiling: qty("958 K", 958, "K", "Normal boiling point. The usual tables agree."),
		discovery: "Berzelius found it in 1817 in the residue of a sulfuric acid plant.",
		summary: "The sulfur analogue one period down. Grey selenium is the reference solid.",
		isotopes: [
			{
				massNumber: 80,
				abundanceDisplay: "the largest share, near half",
				halfLife: "stable"
			},
			{
				massNumber: 78,
				abundanceDisplay: "the next share",
				halfLife: "stable"
			},
			{
				massNumber: 82,
				abundanceDisplay: "present",
				halfLife: "observationally stable"
			}
		],
		lines: [{
			wavelengthNm: 196.1,
			display: "196.1 nm",
			region: "uv",
			assignment: "Se I"
		}],
		spectrumNote: "The strong analytical line is ultraviolet.",
		flame: noFlame("No diagnostic salt flame test is used for selenium.")
	},
	{
		z: 35,
		symbol: "Br",
		name: "Bromine",
		aliases: [],
		period: 4,
		group: 17,
		block: "p",
		category: "halogen",
		stateAtStp: "liquid",
		standardForm: "Br₂ liquid",
		atomicWeight: {
			conventionalDisplay: "79.904",
			conventionalValue: 79.904,
			interval: [79.901, 79.907],
			uncertaintyNote: null,
			source: CIAW
		},
		electronConfiguration: "[Ar] 3d¹⁰ 4s² 4p⁵",
		oxidationStates: [
			{
				value: -1,
				common: true
			},
			{
				value: 5,
				common: true
			},
			{
				value: 1,
				common: false
			},
			{
				value: 7,
				common: false
			}
		],
		electronegativityPauling: qty("2.96", 2.96, "", PAULING),
		ionizationEnergies: [{
			order: 1,
			display: "11.81381",
			eV: 11.81381
		}, {
			order: 2,
			display: "21.591",
			eV: 21.591
		}],
		radii: [
			cov(120),
			vdw(185),
			ion("Br⁻ (CN 6)", 196, "bromide, coordination 6")
		],
		density: qty("3.1028 g/cm³", 3.1028, "g/cm³", "Liquid Br₂, near room temperature."),
		melting: qty("265.8 K", 265.8, "K", "Melting point of Br₂."),
		boiling: qty("332.0 K", 332, "K", "Normal boiling point of Br₂, CRC 58.8 °C."),
		discovery: "Balard announced the element in 1826. Löwig had prepared it the year before.",
		summary: "The only element besides mercury that is liquid at ordinary room temperature. The atomic weight is an interval because ⁷⁹Br and ⁸¹Br vary.",
		isotopes: [{
			massNumber: 79,
			abundanceDisplay: "near half; the fraction is an interval",
			halfLife: "stable"
		}, {
			massNumber: 81,
			abundanceDisplay: "near half; the fraction is an interval",
			halfLife: "stable"
		}],
		lines: [],
		spectrumNote: "No visible or UV line is stored. A confident rounded wavelength was not embedded.",
		flame: noFlame("Bromide salts do not give a useful flame color. Free bromine is a brown liquid, which is not a flame test.")
	},
	{
		z: 36,
		symbol: "Kr",
		name: "Krypton",
		aliases: [],
		period: 4,
		group: 18,
		block: "p",
		category: "noble-gas",
		stateAtStp: "gas",
		standardForm: "Kr gas",
		atomicWeight: weight("83.798", 83.798, "83.798(2)"),
		electronConfiguration: "[Ar] 3d¹⁰ 4s² 4p⁶",
		oxidationStates: [{
			value: 0,
			common: true
		}, {
			value: 2,
			common: false
		}],
		electronegativityPauling: qty("3.00", 3, "", PAULING),
		ionizationEnergies: [{
			order: 1,
			display: "13.9996055",
			eV: 13.9996055
		}, {
			order: 2,
			display: "24.35984",
			eV: 24.35984
		}],
		radii: [cov(116, "single-bond covalent radius, interpolated in that set"), vdw(202)],
		density: qty("3.749 g/L", 3.749, "g/L", "Gas density.", "0 °C, 101.325 kPa"),
		melting: qty("115.78 K", 115.78, "K", "Melting point of the element."),
		boiling: qty("119.93 K", 119.93, "K", "Normal boiling point."),
		discovery: "Ramsay and Travers isolated it from liquid air in 1898.",
		summary: "A noble gas with a real boiling point and a real melting point at 1 atm. KrF₂ is known; the ordinary oxidation state is still 0.",
		isotopes: [
			{
				massNumber: 84,
				abundanceDisplay: "the majority",
				halfLife: "stable"
			},
			{
				massNumber: 86,
				abundanceDisplay: "the next share",
				halfLife: "stable"
			},
			{
				massNumber: 83,
				abundanceDisplay: "present",
				halfLife: "stable",
				note: "Several other stable isotopes are present. The shares are not restated."
			}
		],
		lines: [{
			wavelengthNm: 557,
			display: "557.0 nm",
			region: "visible",
			assignment: "Kr I"
		}, {
			wavelengthNm: 587.1,
			display: "587.1 nm",
			region: "visible",
			assignment: "Kr I"
		}],
		spectrumNote: "Prominent discharge lines, rounded to 0.1 nm.",
		flame: noFlame("No salt flame test. Krypton discharges look pale violet to white.")
	},
	{
		z: 37,
		symbol: "Rb",
		name: "Rubidium",
		aliases: [],
		period: 5,
		group: 1,
		block: "s",
		category: "alkali-metal",
		stateAtStp: "solid",
		standardForm: "Rb metal",
		atomicWeight: weight("85.468", 85.468, "85.4678(3)"),
		electronConfiguration: "[Kr] 5s¹",
		oxidationStates: [{
			value: 1,
			common: true
		}],
		electronegativityPauling: qty("0.82", .82, "", PAULING),
		ionizationEnergies: [{
			order: 1,
			display: "4.1771281",
			eV: 4.1771281
		}, {
			order: 2,
			display: "27.28954",
			eV: 27.28954
		}],
		radii: [cov(220), ion("Rb⁺ (CN 6)", 152, "Rb⁺, coordination 6")],
		density: qty("1.532 g/cm³", 1.532, "g/cm³", "Solid metal, near room temperature."),
		melting: qty("312.45 K", 312.45, "K", "Melting point of the metal."),
		boiling: qty("961 K", 961, "K", "CRC-cited normal boiling point, 688 °C."),
		discovery: "Bunsen and Kirchhoff found it by flame spectroscopy in 1861.",
		summary: "An alkali metal whose name is the flame color. ⁸⁷Rb is naturally radioactive.",
		isotopes: [{
			massNumber: 85,
			abundanceDisplay: "the majority",
			halfLife: "stable"
		}, {
			massNumber: 87,
			abundanceDisplay: "the smaller natural isotope, near 28%",
			halfLife: "4.97×10¹⁰ a"
		}],
		lines: [{
			wavelengthNm: 780,
			display: "780.0 nm",
			region: "near-ir",
			assignment: "Rb I resonance"
		}, {
			wavelengthNm: 794.8,
			display: "794.8 nm",
			region: "near-ir",
			assignment: "Rb I resonance"
		}],
		spectrumNote: "The resonance doublet is at the red edge and is stored as near-infrared, rounded to 0.1 nm.",
		flame: {
			name: "red-violet",
			swatch: "#b45cc4",
			note: "Rubidium salts give a red-violet flame. Sodium hides it."
		}
	},
	{
		z: 38,
		symbol: "Sr",
		name: "Strontium",
		aliases: [],
		period: 5,
		group: 2,
		block: "s",
		category: "alkaline-earth",
		stateAtStp: "solid",
		standardForm: "Sr metal",
		atomicWeight: weight("87.62", 87.62, "87.62(1)"),
		electronConfiguration: "[Kr] 5s²",
		oxidationStates: [{
			value: 2,
			common: true
		}],
		electronegativityPauling: qty("0.95", .95, "", PAULING),
		ionizationEnergies: [{
			order: 1,
			display: "5.69486745",
			eV: 5.69486745
		}, {
			order: 2,
			display: "11.0302765",
			eV: 11.0302765
		}],
		radii: [cov(195), ion("Sr²⁺ (CN 6)", 118, "Sr²⁺, coordination 6")],
		density: qty("2.64 g/cm³", 2.64, "g/cm³", "Solid metal, near room temperature."),
		melting: qty("1050 K", 1050, "K", "Melting point of the metal."),
		boiling: qty("1650 K", 1650, "K", "CRC-cited normal boiling point, 1377 °C."),
		discovery: "Crawford recognized the earth in 1790. Davy isolated the metal in 1808.",
		summary: "An alkaline earth. The scarlet flame is the practical distinction from calcium.",
		isotopes: [
			{
				massNumber: 88,
				abundanceDisplay: "the large majority",
				halfLife: "stable"
			},
			{
				massNumber: 86,
				abundanceDisplay: "present",
				halfLife: "stable"
			},
			{
				massNumber: 87,
				abundanceDisplay: "present",
				halfLife: "stable"
			}
		],
		lines: [{
			wavelengthNm: 460.7,
			display: "460.7 nm",
			region: "visible",
			assignment: "Sr I resonance"
		}],
		spectrumNote: "The blue Sr I resonance line, rounded to 0.1 nm. The flame looks red because other bands carry the color.",
		flame: {
			name: "scarlet",
			swatch: "#d13b3b",
			note: "Strontium salts give a scarlet flame, redder than calcium and less carmine than lithium."
		}
	},
	{
		z: 39,
		symbol: "Y",
		name: "Yttrium",
		aliases: [],
		period: 5,
		group: 3,
		block: "d",
		category: "transition-metal",
		stateAtStp: "solid",
		standardForm: "Y metal",
		atomicWeight: weight("88.906", 88.906, "88.905838(2)"),
		electronConfiguration: "[Kr] 4d¹ 5s²",
		oxidationStates: [{
			value: 3,
			common: true
		}],
		electronegativityPauling: qty("1.22", 1.22, "", PAULING),
		ionizationEnergies: [{
			order: 1,
			display: "6.21726",
			eV: 6.21726
		}, {
			order: 2,
			display: "12.2236",
			eV: 12.2236
		}],
		radii: [cov(190), ion("Y³⁺ (CN 6)", 90, "Y³⁺, coordination 6")],
		density: qty("4.472 g/cm³", 4.472, "g/cm³", "Solid metal, near room temperature."),
		melting: qty("1799 K", 1799, "K", "Melting point of the metal."),
		boiling: qty("3618 K", 3618, "K", "CRC-cited normal boiling point, 3345 °C."),
		discovery: "Gadolin found the earth in a mineral from Ytterby in 1794.",
		summary: "Monoisotopic, and chemically closer to the lanthanides than to titanium. The oxidation state is +3.",
		isotopes: [{
			massNumber: 89,
			abundanceDisplay: "100%",
			halfLife: "stable",
			note: "Monoisotopic in natural samples."
		}],
		lines: [{
			wavelengthNm: 371,
			display: "371.0 nm",
			region: "uv",
			assignment: "Y II"
		}],
		spectrumNote: "One strong ultraviolet line, rounded to 0.1 nm.",
		flame: noFlame("No diagnostic salt flame test is used for yttrium.")
	},
	{
		z: 40,
		symbol: "Zr",
		name: "Zirconium",
		aliases: [],
		period: 5,
		group: 4,
		block: "d",
		category: "transition-metal",
		stateAtStp: "solid",
		standardForm: "Zr metal",
		atomicWeight: weight("91.222", 91.222, "91.222(3)"),
		electronConfiguration: "[Kr] 4d² 5s²",
		oxidationStates: [{
			value: 4,
			common: true
		}],
		electronegativityPauling: qty("1.33", 1.33, "", PAULING),
		ionizationEnergies: [{
			order: 1,
			display: "6.634126",
			eV: 6.634126
		}, {
			order: 2,
			display: "13.13",
			eV: 13.13
		}],
		radii: [cov(175), ion("Zr⁴⁺ (CN 6)", 72, "Zr⁴⁺, coordination 6")],
		density: qty("6.52 g/cm³", 6.52, "g/cm³", "Solid metal, near room temperature."),
		melting: qty("2128 K", 2128, "K", "Melting point of the metal."),
		boiling: qty("4682 K", 4682, "K", "CRC-cited normal boiling point, 4409 °C."),
		discovery: "Klaproth identified the earth in zircon in 1789. Berzelius isolated an impure metal in 1824.",
		summary: "The atomic weight was revised by CIAAW in 2024. The chemistry is dominated by Zr⁴⁺.",
		isotopes: [
			{
				massNumber: 90,
				abundanceDisplay: "about half",
				halfLife: "stable"
			},
			{
				massNumber: 94,
				abundanceDisplay: "present",
				halfLife: "stable"
			},
			{
				massNumber: 92,
				abundanceDisplay: "present",
				halfLife: "stable"
			}
		],
		lines: [],
		spectrumNote: "No line is stored. A confidently rounded visible or UV wavelength was not embedded.",
		flame: noFlame("No diagnostic salt flame test is used for zirconium.")
	},
	{
		z: 41,
		symbol: "Nb",
		name: "Niobium",
		aliases: ["columbium"],
		period: 5,
		group: 5,
		block: "d",
		category: "transition-metal",
		stateAtStp: "solid",
		standardForm: "Nb metal",
		atomicWeight: weight("92.906", 92.906, "92.90637(1)"),
		electronConfiguration: "[Kr] 4d⁴ 5s¹",
		oxidationStates: [{
			value: 5,
			common: true
		}, {
			value: 3,
			common: false
		}],
		electronegativityPauling: qty("1.6", 1.6, "", PAULING),
		ionizationEnergies: [{
			order: 1,
			display: "6.75885",
			eV: 6.75885
		}],
		radii: [cov(164), ion("Nb⁵⁺ (CN 6)", 64, "Nb⁵⁺, coordination 6")],
		density: qty("8.57 g/cm³", 8.57, "g/cm³", "Solid metal, near 20 °C."),
		melting: qty("2750 K", 2750, "K", "Melting point of the metal."),
		boiling: qty("5017 K", 5017, "K", "CRC-cited normal boiling point, 4744 °C."),
		discovery: "Hatchett reported the element, as columbium, in 1801. The name niobium won.",
		summary: "Monoisotopic. The ground configuration is 4d⁴ 5s¹. NIST prints the second ionization energy in brackets, so it is omitted.",
		isotopes: [{
			massNumber: 93,
			abundanceDisplay: "100%",
			halfLife: "observationally stable",
			note: "The only natural isotope."
		}],
		lines: [],
		spectrumNote: "No line is stored.",
		flame: noFlame("No diagnostic salt flame test is used for niobium.")
	},
	{
		z: 42,
		symbol: "Mo",
		name: "Molybdenum",
		aliases: [],
		period: 5,
		group: 6,
		block: "d",
		category: "transition-metal",
		stateAtStp: "solid",
		standardForm: "Mo metal",
		atomicWeight: weight("95.95", 95.95, "95.95(1)"),
		electronConfiguration: "[Kr] 4d⁵ 5s¹",
		oxidationStates: [{
			value: 6,
			common: true
		}, {
			value: 4,
			common: true
		}],
		electronegativityPauling: qty("2.16", 2.16, "", PAULING),
		ionizationEnergies: [{
			order: 1,
			display: "7.09243",
			eV: 7.09243
		}],
		radii: [cov(154), ion("Mo⁶⁺ (CN 6)", 59, "Mo⁶⁺, coordination 6")],
		density: qty("10.28 g/cm³", 10.28, "g/cm³", "Solid metal, near room temperature."),
		melting: qty("2896 K", 2896, "K", "Melting point of the metal."),
		boiling: qty("4912 K", 4912, "K", "CRC-cited normal boiling point, 4639 °C."),
		discovery: "Scheele recognized the oxide in 1778. Hjelm reduced it to the metal in 1781.",
		summary: "The ground configuration is 4d⁵ 5s¹. The second ionization energy is omitted because NIST brackets it.",
		isotopes: [
			{
				massNumber: 98,
				abundanceDisplay: "the largest share",
				halfLife: "stable"
			},
			{
				massNumber: 96,
				abundanceDisplay: "present",
				halfLife: "stable"
			},
			{
				massNumber: 95,
				abundanceDisplay: "present",
				halfLife: "stable"
			},
			{
				massNumber: 92,
				abundanceDisplay: "present",
				halfLife: "stable"
			}
		],
		lines: [{
			wavelengthNm: 379.8,
			display: "379.8 nm",
			region: "uv",
			assignment: "Mo I"
		}],
		spectrumNote: "One strong line just short of the visible, rounded to 0.1 nm.",
		flame: noFlame("No diagnostic salt flame test is used for molybdenum.")
	},
	{
		z: 43,
		symbol: "Tc",
		name: "Technetium",
		aliases: [],
		period: 5,
		group: 7,
		block: "d",
		category: "transition-metal",
		stateAtStp: "solid",
		standardForm: "Tc metal",
		atomicWeight: {
			conventionalDisplay: "—",
			conventionalValue: null,
			interval: null,
			uncertaintyNote: null,
			source: "CIAAW assigns no standard atomic weight. Technetium has no stable isotope, so no conventional value is used for molar mass."
		},
		electronConfiguration: "[Kr] 4d⁵ 5s²",
		oxidationStates: [{
			value: 7,
			common: true
		}, {
			value: 4,
			common: true
		}],
		electronegativityPauling: qty("1.9", 1.9, "", PAULING),
		ionizationEnergies: [{
			order: 1,
			display: "7.11938",
			eV: 7.11938
		}],
		radii: [cov(147)],
		density: qty("11 g/cm³", 11, "g/cm³", "Solid metal. The usual handbook figure is coarse, one part in ten."),
		melting: qty("2430 K", 2430, "K", "Melting point of the metal. Tabulated values are coarse."),
		boiling: qty("4538 K", 4538, "K", "CRC-cited, 4265 °C. Other estimates differ by hundreds of kelvin."),
		discovery: "Perrier and Segrè isolated it in 1937 from molybdenum that had been bombarded with deuterons.",
		summary: "No stable isotope and no CIAAW atomic weight. A formula that contains Tc is refused by the molar-mass calculator.",
		isotopes: [{
			massNumber: 99,
			abundanceDisplay: "none in ordinary materials; this is the common fission product",
			halfLife: "2.111×10⁵ a"
		}],
		lines: [],
		spectrumNote: "No line is stored. The second ionization energy is omitted because NIST brackets it.",
		flame: noFlame("No flame test. This is a synthetic element in ordinary samples.")
	},
	{
		z: 44,
		symbol: "Ru",
		name: "Ruthenium",
		aliases: [],
		period: 5,
		group: 8,
		block: "d",
		category: "transition-metal",
		stateAtStp: "solid",
		standardForm: "Ru metal",
		atomicWeight: weight("101.07", 101.07, "101.07(2)"),
		electronConfiguration: "[Kr] 4d⁷ 5s¹",
		oxidationStates: [
			{
				value: 3,
				common: true
			},
			{
				value: 4,
				common: true
			},
			{
				value: 2,
				common: false
			}
		],
		electronegativityPauling: qty("2.2", 2.2, "", PAULING),
		ionizationEnergies: [{
			order: 1,
			display: "7.36050",
			eV: 7.3605
		}],
		radii: [cov(146), ion("Ru⁴⁺ (CN 6)", 62, "Ru⁴⁺, coordination 6")],
		density: qty("12.45 g/cm³", 12.45, "g/cm³", "Solid metal, near 20 °C."),
		melting: qty("2607 K", 2607, "K", "Melting point of the metal."),
		boiling: qty("4423 K", 4423, "K", "CRC-cited normal boiling point, 4150 °C."),
		discovery: "Klaus isolated the metal from platinum residues in 1844.",
		summary: "A platinum-group metal. The second ionization energy is omitted because NIST brackets it.",
		isotopes: [
			{
				massNumber: 102,
				abundanceDisplay: "the largest share",
				halfLife: "stable"
			},
			{
				massNumber: 104,
				abundanceDisplay: "present",
				halfLife: "stable"
			},
			{
				massNumber: 101,
				abundanceDisplay: "present",
				halfLife: "stable"
			}
		],
		lines: [],
		spectrumNote: "No line is stored.",
		flame: noFlame("No diagnostic salt flame test is used for ruthenium.")
	},
	{
		z: 45,
		symbol: "Rh",
		name: "Rhodium",
		aliases: [],
		period: 5,
		group: 9,
		block: "d",
		category: "transition-metal",
		stateAtStp: "solid",
		standardForm: "Rh metal",
		atomicWeight: weight("102.91", 102.91, "102.90549(2)"),
		electronConfiguration: "[Kr] 4d⁸ 5s¹",
		oxidationStates: [{
			value: 3,
			common: true
		}],
		electronegativityPauling: qty("2.28", 2.28, "", PAULING),
		ionizationEnergies: [{
			order: 1,
			display: "7.45890",
			eV: 7.4589
		}],
		radii: [cov(142), ion("Rh³⁺ (CN 6)", 66.5, "Rh³⁺, coordination 6")],
		density: qty("12.41 g/cm³", 12.41, "g/cm³", "Solid metal, near 20 °C."),
		melting: qty("2237 K", 2237, "K", "Melting point of the metal."),
		boiling: qty("3968 K", 3968, "K", "CRC-cited normal boiling point, 3695 °C."),
		discovery: "Wollaston isolated it from platinum ore in 1803.",
		summary: "Monoisotopic. The common oxidation state in its complexes is +3. The second ionization energy is omitted.",
		isotopes: [{
			massNumber: 103,
			abundanceDisplay: "100%",
			halfLife: "stable",
			note: "Monoisotopic in natural samples."
		}],
		lines: [],
		spectrumNote: "No line is stored.",
		flame: noFlame("No diagnostic salt flame test is used for rhodium.")
	},
	{
		z: 46,
		symbol: "Pd",
		name: "Palladium",
		aliases: [],
		period: 5,
		group: 10,
		block: "d",
		category: "transition-metal",
		stateAtStp: "solid",
		standardForm: "Pd metal",
		atomicWeight: weight("106.42", 106.42, "106.42(1)"),
		electronConfiguration: "[Kr] 4d¹⁰",
		oxidationStates: [{
			value: 2,
			common: true
		}, {
			value: 4,
			common: false
		}],
		electronegativityPauling: qty("2.20", 2.2, "", PAULING),
		ionizationEnergies: [{
			order: 1,
			display: "8.336839",
			eV: 8.336839
		}],
		radii: [cov(139), ion("Pd²⁺ (CN 6)", 86, "Pd²⁺, coordination 6")],
		density: qty("12.023 g/cm³", 12.023, "g/cm³", "Solid metal, near 20 °C."),
		melting: qty("1828.05 K", 1828.05, "K", "Melting point of the metal."),
		boiling: qty("3236 K", 3236, "K", "CRC-cited normal boiling point, 2963 °C."),
		discovery: "Wollaston isolated it in 1803 and named it after the asteroid Pallas.",
		summary: "The ground configuration is 4d¹⁰, with no 5s electron. The second ionization energy is omitted.",
		isotopes: [
			{
				massNumber: 106,
				abundanceDisplay: "the largest share",
				halfLife: "stable"
			},
			{
				massNumber: 108,
				abundanceDisplay: "present",
				halfLife: "stable"
			},
			{
				massNumber: 105,
				abundanceDisplay: "present",
				halfLife: "stable"
			}
		],
		lines: [],
		spectrumNote: "No line is stored.",
		flame: noFlame("No diagnostic salt flame test is used for palladium.")
	},
	{
		z: 47,
		symbol: "Ag",
		name: "Silver",
		aliases: [],
		period: 5,
		group: 11,
		block: "d",
		category: "transition-metal",
		stateAtStp: "solid",
		standardForm: "Ag metal",
		atomicWeight: weight("107.87", 107.87, "107.8682(2)"),
		electronConfiguration: "[Kr] 4d¹⁰ 5s¹",
		oxidationStates: [{
			value: 1,
			common: true
		}],
		electronegativityPauling: qty("1.93", 1.93, "", PAULING),
		ionizationEnergies: [{
			order: 1,
			display: "7.576234",
			eV: 7.576234
		}, {
			order: 2,
			display: "21.4844",
			eV: 21.4844
		}],
		radii: [cov(145), ion("Ag⁺ (CN 6)", 115, "Ag⁺, coordination 6")],
		density: qty("10.49 g/cm³", 10.49, "g/cm³", "Solid metal, near room temperature."),
		melting: qty("1234.93 K", 1234.93, "K", "Melting point of the metal."),
		boiling: qty("2435 K", 2435, "K", "CRC-cited normal boiling point, 2162 °C."),
		discovery: "Known as a metal since antiquity.",
		summary: "The common oxidation state is +1. The metal is not the Ag⁺ you meet in the halide salts.",
		isotopes: [{
			massNumber: 107,
			abundanceDisplay: "slightly more than half, representative 51.839%",
			halfLife: "stable"
		}, {
			massNumber: 109,
			abundanceDisplay: "the rest, representative 48.161%",
			halfLife: "stable"
		}],
		lines: [{
			wavelengthNm: 328.1,
			display: "328.1 nm",
			region: "uv",
			assignment: "Ag I resonance"
		}, {
			wavelengthNm: 338.3,
			display: "338.3 nm",
			region: "uv",
			assignment: "Ag I resonance"
		}],
		spectrumNote: "The resonance pair is ultraviolet, rounded to 0.1 nm.",
		flame: noFlame("Silver salts do not give a useful flame color.")
	},
	{
		z: 48,
		symbol: "Cd",
		name: "Cadmium",
		aliases: [],
		period: 5,
		group: 12,
		block: "d",
		category: "transition-metal",
		stateAtStp: "solid",
		standardForm: "Cd metal",
		atomicWeight: weight("112.41", 112.41, "112.414(4)"),
		electronConfiguration: "[Kr] 4d¹⁰ 5s²",
		oxidationStates: [{
			value: 2,
			common: true
		}],
		electronegativityPauling: qty("1.69", 1.69, "", PAULING),
		ionizationEnergies: [{
			order: 1,
			display: "8.993820",
			eV: 8.99382
		}, {
			order: 2,
			display: "16.908313",
			eV: 16.908313
		}],
		radii: [cov(144), ion("Cd²⁺ (CN 6)", 95, "Cd²⁺, coordination 6")],
		density: qty("8.65 g/cm³", 8.65, "g/cm³", "Solid metal, near 25 °C."),
		melting: qty("594.22 K", 594.22, "K", "Melting point of the metal."),
		boiling: qty("1040 K", 1040, "K", "CRC-cited normal boiling point, 767 °C."),
		discovery: "Stromeyer found it in a zinc carbonate in 1817.",
		summary: "A filled d shell and one common oxidation state, +2, like zinc one period up.",
		isotopes: [
			{
				massNumber: 114,
				abundanceDisplay: "the largest share",
				halfLife: "stable"
			},
			{
				massNumber: 112,
				abundanceDisplay: "present",
				halfLife: "stable"
			},
			{
				massNumber: 111,
				abundanceDisplay: "present",
				halfLife: "stable"
			}
		],
		lines: [{
			wavelengthNm: 228.8,
			display: "228.8 nm",
			region: "uv",
			assignment: "Cd I resonance"
		}, {
			wavelengthNm: 508.6,
			display: "508.6 nm",
			region: "visible",
			assignment: "Cd I"
		}],
		spectrumNote: "The resonance line is ultraviolet. One green line is listed. Rounded to 0.1 nm.",
		flame: noFlame("No diagnostic salt flame test is used for cadmium.")
	},
	{
		z: 49,
		symbol: "In",
		name: "Indium",
		aliases: [],
		period: 5,
		group: 13,
		block: "p",
		category: "post-transition-metal",
		stateAtStp: "solid",
		standardForm: "In metal",
		atomicWeight: weight("114.82", 114.82, "114.818(1)"),
		electronConfiguration: "[Kr] 4d¹⁰ 5s² 5p¹",
		oxidationStates: [{
			value: 3,
			common: true
		}],
		electronegativityPauling: qty("1.78", 1.78, "", PAULING),
		ionizationEnergies: [{
			order: 1,
			display: "5.7863558",
			eV: 5.7863558
		}, {
			order: 2,
			display: "18.87041",
			eV: 18.87041
		}],
		radii: [cov(142), ion("In³⁺ (CN 6)", 80, "In³⁺, coordination 6")],
		density: qty("7.31 g/cm³", 7.31, "g/cm³", "Solid metal, near room temperature."),
		melting: qty("429.75 K", 429.75, "K", "Melting point of the metal."),
		boiling: qty("2345 K", 2345, "K", "CRC-cited normal boiling point, 2072 °C."),
		discovery: "Reich and Richter found the indigo line spectroscopically in 1863.",
		summary: "Named for the indigo spectral line. ¹¹⁵In is naturally radioactive with a very long half-life.",
		isotopes: [{
			massNumber: 115,
			abundanceDisplay: "the large majority",
			halfLife: "4.41×10¹⁴ a"
		}, {
			massNumber: 113,
			abundanceDisplay: "a few percent",
			halfLife: "stable"
		}],
		lines: [{
			wavelengthNm: 451.1,
			display: "451.1 nm",
			region: "visible",
			assignment: "In I"
		}, {
			wavelengthNm: 410.2,
			display: "410.2 nm",
			region: "visible",
			assignment: "In I"
		}],
		spectrumNote: "The blue In I lines, rounded to 0.1 nm.",
		flame: {
			name: "blue-violet",
			swatch: "#4a5ec4",
			note: "Indium salts give a blue to indigo flame. It is easy to miss beside sodium."
		}
	},
	{
		z: 50,
		symbol: "Sn",
		name: "Tin",
		aliases: [],
		period: 5,
		group: 14,
		block: "p",
		category: "post-transition-metal",
		stateAtStp: "solid",
		standardForm: "white tin, β",
		atomicWeight: weight("118.71", 118.71, "118.710(7)"),
		electronConfiguration: "[Kr] 4d¹⁰ 5s² 5p²",
		oxidationStates: [{
			value: 4,
			common: true
		}, {
			value: 2,
			common: true
		}],
		electronegativityPauling: qty("1.96", 1.96, "", PAULING),
		ionizationEnergies: [{
			order: 1,
			display: "7.343918",
			eV: 7.343918
		}, {
			order: 2,
			display: "14.63307",
			eV: 14.63307
		}],
		radii: [cov(139), ion("Sn⁴⁺ (CN 6)", 69, "Sn⁴⁺, coordination 6")],
		density: qty("7.265 g/cm³", 7.265, "g/cm³", "White tin, β, near room temperature. Grey tin is a different, less dense allotrope."),
		melting: qty("505.08 K", 505.08, "K", "Melting point of white tin."),
		boiling: qty("2875 K", 2875, "K", "CRC-cited normal boiling point, 2602 °C."),
		discovery: "Known as a metal since antiquity.",
		summary: "The last element loaded in this module. Both +2 and +4 are ordinary. Seats after tin stay empty.",
		isotopes: [
			{
				massNumber: 120,
				abundanceDisplay: "the largest share, about a third",
				halfLife: "stable"
			},
			{
				massNumber: 118,
				abundanceDisplay: "the next share",
				halfLife: "stable"
			},
			{
				massNumber: 116,
				abundanceDisplay: "present",
				halfLife: "stable",
				note: "Tin has ten natural isotopes. The smaller ones are not listed."
			}
		],
		lines: [{
			wavelengthNm: 284,
			display: "284.0 nm",
			region: "uv",
			assignment: "Sn I"
		}, {
			wavelengthNm: 286.3,
			display: "286.3 nm",
			region: "uv",
			assignment: "Sn I"
		}],
		spectrumNote: "Strong Sn I lines in the ultraviolet, rounded to 0.1 nm.",
		flame: noFlame("Tin salts do not give a useful flame color.")
	}
];
/** Jmol-like display colors. These are conventions for the viewer, not measured spectra. */
var ATOM_COLOR = {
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
	Cu: "#c47a3a"
};
var DISPLAY_RADIUS = { H: .22 };
function displayRadius(symbol) {
	return DISPLAY_RADIUS[symbol] ?? .32;
}
function atomColor(symbol) {
	return ATOM_COLOR[symbol] ?? "#c4b8a4";
}
function realizeGeometry(spec) {
	switch (spec.type) {
		case "diatomic": return {
			atoms: [{
				symbol: spec.a,
				position: {
					x: -spec.r / 2,
					y: 0,
					z: 0
				}
			}, {
				symbol: spec.b,
				position: {
					x: spec.r / 2,
					y: 0,
					z: 0
				}
			}],
			bonds: [{
				a: 0,
				b: 1,
				order: spec.order
			}]
		};
		case "bent": {
			const h = spec.angle * Math.PI / 180 / 2;
			return center({
				atoms: [
					{
						symbol: spec.center,
						position: {
							x: 0,
							y: 0,
							z: 0
						}
					},
					{
						symbol: spec.ligand,
						position: {
							x: spec.r * Math.cos(h),
							y: spec.r * Math.sin(h),
							z: 0
						}
					},
					{
						symbol: spec.ligand,
						position: {
							x: spec.r * Math.cos(h),
							y: -spec.r * Math.sin(h),
							z: 0
						}
					}
				],
				bonds: [{
					a: 0,
					b: 1,
					order: spec.order
				}, {
					a: 0,
					b: 2,
					order: spec.order
				}]
			});
		}
		case "linear3": return center({
			atoms: [
				{
					symbol: spec.left,
					position: {
						x: -spec.rLeft,
						y: 0,
						z: 0
					}
				},
				{
					symbol: spec.center,
					position: {
						x: 0,
						y: 0,
						z: 0
					}
				},
				{
					symbol: spec.right,
					position: {
						x: spec.rRight,
						y: 0,
						z: 0
					}
				}
			],
			bonds: [{
				a: 0,
				b: 1,
				order: spec.orderLeft
			}, {
				a: 1,
				b: 2,
				order: spec.orderRight
			}]
		});
		case "planar3": {
			const ligands = [
				0,
				1,
				2
			].map((k) => {
				const phi = k * 2 * Math.PI / 3;
				return {
					symbol: spec.ligand,
					position: {
						x: spec.r * Math.cos(phi),
						y: spec.r * Math.sin(phi),
						z: 0
					}
				};
			});
			return center({
				atoms: [{
					symbol: spec.center,
					position: {
						x: 0,
						y: 0,
						z: 0
					}
				}, ...ligands],
				bonds: [
					1,
					2,
					3
				].map((b) => ({
					a: 0,
					b,
					order: spec.order
				}))
			});
		}
		case "pyramidal3": {
			const placed = pyramid(spec.r, spec.angle);
			return center({
				atoms: [{
					symbol: spec.center,
					position: {
						x: 0,
						y: 0,
						z: 0
					}
				}, ...placed.map((position) => ({
					symbol: spec.ligand,
					position
				}))],
				bonds: [
					1,
					2,
					3
				].map((b) => ({
					a: 0,
					b,
					order: spec.order
				}))
			});
		}
		case "tetrahedral": {
			const raw = [
				{
					x: 1,
					y: 1,
					z: 1
				},
				{
					x: 1,
					y: -1,
					z: -1
				},
				{
					x: -1,
					y: 1,
					z: -1
				},
				{
					x: -1,
					y: -1,
					z: 1
				}
			].map((v) => scale(normalize(v), spec.r));
			return center({
				atoms: [{
					symbol: spec.center,
					position: {
						x: 0,
						y: 0,
						z: 0
					}
				}, ...raw.map((position) => ({
					symbol: spec.ligand,
					position
				}))],
				bonds: [
					1,
					2,
					3,
					4
				].map((b) => ({
					a: 0,
					b,
					order: spec.order
				}))
			});
		}
		case "ethylene": {
			const half = spec.hchDeg * Math.PI / 180 / 2;
			const dx = spec.rCH * Math.cos(half);
			const dy = spec.rCH * Math.sin(half);
			return center({
				atoms: [
					{
						symbol: "C",
						position: {
							x: 0,
							y: 0,
							z: 0
						}
					},
					{
						symbol: "C",
						position: {
							x: spec.rCC,
							y: 0,
							z: 0
						}
					},
					{
						symbol: "H",
						position: {
							x: -dx,
							y: dy,
							z: 0
						}
					},
					{
						symbol: "H",
						position: {
							x: -dx,
							y: -dy,
							z: 0
						}
					},
					{
						symbol: "H",
						position: {
							x: spec.rCC + dx,
							y: dy,
							z: 0
						}
					},
					{
						symbol: "H",
						position: {
							x: spec.rCC + dx,
							y: -dy,
							z: 0
						}
					}
				],
				bonds: [
					{
						a: 0,
						b: 1,
						order: 2
					},
					{
						a: 0,
						b: 2,
						order: 1
					},
					{
						a: 0,
						b: 3,
						order: 1
					},
					{
						a: 1,
						b: 4,
						order: 1
					},
					{
						a: 1,
						b: 5,
						order: 1
					}
				]
			});
		}
		case "acetylene": return center({
			atoms: [
				{
					symbol: "H",
					position: {
						x: 0,
						y: 0,
						z: 0
					}
				},
				{
					symbol: "C",
					position: {
						x: spec.rCH,
						y: 0,
						z: 0
					}
				},
				{
					symbol: "C",
					position: {
						x: spec.rCH + spec.rCC,
						y: 0,
						z: 0
					}
				},
				{
					symbol: "H",
					position: {
						x: spec.rCH + spec.rCC + spec.rCH,
						y: 0,
						z: 0
					}
				}
			],
			bonds: [
				{
					a: 0,
					b: 1,
					order: 1
				},
				{
					a: 1,
					b: 2,
					order: 3
				},
				{
					a: 2,
					b: 3,
					order: 1
				}
			]
		});
		case "ethane": {
			const alpha = spec.cchDeg * Math.PI / 180;
			const methyl = (originX, towardPositiveX, phase) => [
				0,
				1,
				2
			].map((k) => {
				const phi = phase + k * 2 * Math.PI / 3;
				const along = spec.rCH * Math.cos(alpha);
				return {
					symbol: "H",
					position: {
						x: originX + (towardPositiveX ? along : -along),
						y: spec.rCH * Math.sin(alpha) * Math.cos(phi),
						z: spec.rCH * Math.sin(alpha) * Math.sin(phi)
					}
				};
			});
			return center({
				atoms: [
					{
						symbol: "C",
						position: {
							x: 0,
							y: 0,
							z: 0
						}
					},
					{
						symbol: "C",
						position: {
							x: spec.rCC,
							y: 0,
							z: 0
						}
					},
					...methyl(0, true, 0),
					...methyl(spec.rCC, false, Math.PI / 3)
				],
				bonds: [
					{
						a: 0,
						b: 1,
						order: 1
					},
					{
						a: 0,
						b: 2,
						order: 1
					},
					{
						a: 0,
						b: 3,
						order: 1
					},
					{
						a: 0,
						b: 4,
						order: 1
					},
					{
						a: 1,
						b: 5,
						order: 1
					},
					{
						a: 1,
						b: 6,
						order: 1
					},
					{
						a: 1,
						b: 7,
						order: 1
					}
				]
			});
		}
		case "benzene": {
			const carbons = [
				0,
				1,
				2,
				3,
				4,
				5
			].map((k) => {
				const phi = k * Math.PI / 3;
				return {
					symbol: "C",
					position: {
						x: spec.rCC * Math.cos(phi),
						y: spec.rCC * Math.sin(phi),
						z: 0
					}
				};
			});
			const hydrogens = [
				0,
				1,
				2,
				3,
				4,
				5
			].map((k) => {
				const phi = k * Math.PI / 3;
				const radial = spec.rCC + spec.rCH;
				return {
					symbol: "H",
					position: {
						x: radial * Math.cos(phi),
						y: radial * Math.sin(phi),
						z: 0
					}
				};
			});
			const bonds = [];
			for (let k = 0; k < 6; k += 1) {
				bonds.push({
					a: k,
					b: (k + 1) % 6,
					order: 1
				});
				bonds.push({
					a: k,
					b: k + 6,
					order: 1
				});
			}
			return center({
				atoms: [...carbons, ...hydrogens],
				bonds
			});
		}
		case "formaldehyde": {
			const half = spec.hchDeg * Math.PI / 180 / 2;
			return center({
				atoms: [
					{
						symbol: "C",
						position: {
							x: 0,
							y: 0,
							z: 0
						}
					},
					{
						symbol: "O",
						position: {
							x: spec.rCO,
							y: 0,
							z: 0
						}
					},
					{
						symbol: "H",
						position: {
							x: -spec.rCH * Math.cos(half),
							y: spec.rCH * Math.sin(half),
							z: 0
						}
					},
					{
						symbol: "H",
						position: {
							x: -spec.rCH * Math.cos(half),
							y: -spec.rCH * Math.sin(half),
							z: 0
						}
					}
				],
				bonds: [
					{
						a: 0,
						b: 1,
						order: 2
					},
					{
						a: 0,
						b: 2,
						order: 1
					},
					{
						a: 0,
						b: 3,
						order: 1
					}
				]
			});
		}
		default: return assertNever(spec);
	}
}
function pyramid(r, angleDeg) {
	const theta = angleDeg * Math.PI / 180;
	const cosA = Math.sqrt((Math.cos(theta) + .5) / 1.5);
	const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
	return [
		0,
		1,
		2
	].map((k) => {
		const phi = k * 2 * Math.PI / 3;
		return {
			x: r * sinA * Math.cos(phi),
			y: r * sinA * Math.sin(phi),
			z: -r * cosA
		};
	});
}
function center(model) {
	const c = model.atoms.reduce((acc, atom) => ({
		x: acc.x + atom.position.x,
		y: acc.y + atom.position.y,
		z: acc.z + atom.position.z
	}), {
		x: 0,
		y: 0,
		z: 0
	});
	const n = model.atoms.length;
	return {
		bonds: model.bonds,
		atoms: model.atoms.map((atom) => ({
			symbol: atom.symbol,
			position: {
				x: atom.position.x - c.x / n,
				y: atom.position.y - c.y / n,
				z: atom.position.z - c.z / n
			}
		}))
	};
}
function distance(a, b) {
	return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}
function angleDegrees(a, vertex, b) {
	const u = {
		x: a.x - vertex.x,
		y: a.y - vertex.y,
		z: a.z - vertex.z
	};
	const v = {
		x: b.x - vertex.x,
		y: b.y - vertex.y,
		z: b.z - vertex.z
	};
	const denom = Math.hypot(u.x, u.y, u.z) * Math.hypot(v.x, v.y, v.z);
	const cos = clamp((u.x * v.x + u.y * v.y + u.z * v.z) / denom, -1, 1);
	return Math.acos(cos) * 180 / Math.PI;
}
function measureBonds(atoms, bonds) {
	return bonds.map((bond) => ({
		...bond,
		lengthAngstrom: distance(atoms[bond.a].position, atoms[bond.b].position)
	}));
}
/** One angle per atom that has two or more neighbors. Avoids listing every symmetry copy twice. */
function measureAngles(atoms, bonds) {
	const neighbors = /* @__PURE__ */ new Map();
	for (const bond of bonds) {
		neighbors.set(bond.a, [...neighbors.get(bond.a) ?? [], bond.b]);
		neighbors.set(bond.b, [...neighbors.get(bond.b) ?? [], bond.a]);
	}
	const angles = [];
	for (const [vertex, list] of neighbors) {
		if (list.length < 2) continue;
		for (let i = 0; i < list.length; i += 1) for (let j = i + 1; j < list.length; j += 1) {
			const degrees = angleDegrees(atoms[list[i]].position, atoms[vertex].position, atoms[list[j]].position);
			angles.push({
				i: list[i],
				j: vertex,
				k: list[j],
				degrees,
				label: `${atoms[list[i]].symbol}–${atoms[vertex].symbol}–${atoms[list[j]].symbol}`
			});
		}
	}
	return angles;
}
function toRenderAtoms(atoms) {
	return atoms.map((atom, index) => ({
		index,
		symbol: atom.symbol,
		position: atom.position,
		color: atomColor(atom.symbol),
		displayRadius: displayRadius(atom.symbol)
	}));
}
function normalize(v) {
	const n = Math.hypot(v.x, v.y, v.z);
	return {
		x: v.x / n,
		y: v.y / n,
		z: v.z / n
	};
}
function scale(v, r) {
	return {
		x: v.x * r,
		y: v.y * r,
		z: v.z * r
	};
}
function clamp(n, lo, hi) {
	return Math.max(lo, Math.min(hi, n));
}
function assertNever(value) {
	throw new Error(`Unknown geometry: ${JSON.stringify(value)}`);
}
var GAS$1 = "Gas-phase experimental geometry, rounded to 0.001 Å and 0.1°.";
var ION$1 = "Typical condensed-phase geometry, resonance-averaged, rounded to 0.01 Å. Not a unique gas-phase structure.";
/** Curated starter set. Add a record to extend the viewer; the renderer does not know this list. */
var MOLECULES = [
	{
		id: "h2",
		name: "Hydrogen",
		formula: "H2",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "diatomic",
			a: "H",
			b: "H",
			r: .741,
			order: 1
		},
		geometryNote: GAS$1,
		source: "Experimental bond length, rounded.",
		summary: "The simplest molecule. One σ bond, no angle."
	},
	{
		id: "n2",
		name: "Nitrogen",
		formula: "N2",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "diatomic",
			a: "N",
			b: "N",
			r: 1.098,
			order: 3
		},
		geometryNote: GAS$1,
		source: "Experimental bond length, rounded.",
		summary: "A triple bond. That is why N₂ is so reluctant to react at room temperature."
	},
	{
		id: "o2",
		name: "Oxygen",
		formula: "O2",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "diatomic",
			a: "O",
			b: "O",
			r: 1.208,
			order: 2
		},
		geometryNote: GAS$1,
		source: "Experimental bond length, rounded.",
		summary: "Drawn here as a double bond. The ground state is a triplet; the Lewis picture is only a sketch."
	},
	{
		id: "f2",
		name: "Fluorine",
		formula: "F2",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "diatomic",
			a: "F",
			b: "F",
			r: 1.412,
			order: 1
		},
		geometryNote: GAS$1,
		source: "Experimental bond length, rounded.",
		summary: "A long, weak single bond between two very electronegative atoms."
	},
	{
		id: "cl2",
		name: "Chlorine",
		formula: "Cl2",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "diatomic",
			a: "Cl",
			b: "Cl",
			r: 1.988,
			order: 1
		},
		geometryNote: GAS$1,
		source: "Experimental bond length, rounded.",
		summary: "The elemental form at room temperature is this gas, not the chloride ion."
	},
	{
		id: "hf",
		name: "Hydrogen fluoride",
		formula: "HF",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "diatomic",
			a: "H",
			b: "F",
			r: .917,
			order: 1
		},
		geometryNote: GAS$1,
		source: "Experimental bond length, rounded.",
		summary: "A short, very polar bond. Liquid HF hydrogen-bonds far beyond this gas-phase length."
	},
	{
		id: "hcl",
		name: "Hydrogen chloride",
		formula: "HCl",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "diatomic",
			a: "H",
			b: "Cl",
			r: 1.275,
			order: 1
		},
		geometryNote: GAS$1,
		source: "Experimental bond length, rounded.",
		summary: "The gas-phase molecule. Aqueous HCl is a different problem: the ions, not this bond."
	},
	{
		id: "co",
		name: "Carbon monoxide",
		formula: "CO",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "diatomic",
			a: "C",
			b: "O",
			r: 1.128,
			order: 3
		},
		geometryNote: GAS$1,
		source: "Experimental bond length, rounded.",
		summary: "Drawn as a triple bond. The dipole is small and points, unusually, toward carbon."
	},
	{
		id: "no",
		name: "Nitric oxide",
		formula: "NO",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "diatomic",
			a: "N",
			b: "O",
			r: 1.151,
			order: 2
		},
		geometryNote: GAS$1,
		source: "Experimental bond length, rounded. Bond order is about 2.5; the extra stick is not drawn.",
		summary: "A radical. The bond order is nearer 2.5 than 2; one stick pair is the display, not the electron count."
	},
	{
		id: "h2o",
		name: "Water",
		formula: "H2O",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "bent",
			center: "O",
			ligand: "H",
			r: .958,
			angle: 104.5,
			order: 1
		},
		geometryNote: GAS$1,
		source: "Experimental gas-phase structure, rounded.",
		summary: "Bent, not linear. The 104.5° angle is the gas-phase molecule, not ice."
	},
	{
		id: "h2s",
		name: "Hydrogen sulfide",
		formula: "H2S",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "bent",
			center: "S",
			ligand: "H",
			r: 1.336,
			angle: 92.1,
			order: 1
		},
		geometryNote: GAS$1,
		source: "Experimental gas-phase structure, rounded.",
		summary: "Bent more tightly than water. The angle is near 90°, not the tetrahedral 109.5°."
	},
	{
		id: "nh3",
		name: "Ammonia",
		formula: "NH3",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "pyramidal3",
			center: "N",
			ligand: "H",
			r: 1.012,
			angle: 106.7,
			order: 1
		},
		geometryNote: GAS$1,
		source: "Experimental gas-phase structure, rounded.",
		summary: "A trigonal pyramid. The lone pair is not drawn; it is why the angle is under 109.5°."
	},
	{
		id: "ch4",
		name: "Methane",
		formula: "CH4",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "tetrahedral",
			center: "C",
			ligand: "H",
			r: 1.087,
			order: 1
		},
		geometryNote: "Gas-phase C–H distance rounded to 0.001 Å. The angle is the tetrahedral angle, arccos(−1/3).",
		source: "Experimental bond length; ideal tetrahedral angles.",
		summary: "Four equivalent C–H bonds. Any H–C–H angle you measure here is the tetrahedral angle."
	},
	{
		id: "co2",
		name: "Carbon dioxide",
		formula: "CO2",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "linear3",
			left: "O",
			center: "C",
			right: "O",
			rLeft: 1.16,
			rRight: 1.16,
			orderLeft: 2,
			orderRight: 2
		},
		geometryNote: GAS$1,
		source: "Experimental gas-phase structure, rounded.",
		summary: "Linear. Two equal C=O bonds. The molecule has no permanent dipole."
	},
	{
		id: "so2",
		name: "Sulfur dioxide",
		formula: "SO2",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "bent",
			center: "S",
			ligand: "O",
			r: 1.431,
			angle: 119.3,
			order: 2
		},
		geometryNote: GAS$1,
		source: "Experimental gas-phase structure, rounded.",
		summary: "Bent, unlike CO₂. The lone pair on sulfur is the difference the shape is advertising."
	},
	{
		id: "o3",
		name: "Ozone",
		formula: "O3",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "bent",
			center: "O",
			ligand: "O",
			r: 1.278,
			angle: 116.8,
			order: 1
		},
		geometryNote: "Gas-phase distances rounded to 0.001 Å. Both bonds are equivalent; a single stick understates the bond order, which is about 1.5.",
		source: "Experimental gas-phase structure, rounded.",
		summary: "Both O–O bonds are equal. The bond order is about 1.5; the stick is a display, not a claim of a single bond."
	},
	{
		id: "bf3",
		name: "Boron trifluoride",
		formula: "BF3",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "planar3",
			center: "B",
			ligand: "F",
			r: 1.307,
			order: 1
		},
		geometryNote: GAS$1,
		source: "Experimental gas-phase structure, rounded.",
		summary: "Trigonal planar. Boron has an empty orbital perpendicular to the plane, which is why BF₃ is a Lewis acid."
	},
	{
		id: "no2",
		name: "Nitrogen dioxide",
		formula: "NO2",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "bent",
			center: "N",
			ligand: "O",
			r: 1.193,
			angle: 134.1,
			order: 2
		},
		geometryNote: "Gas-phase structure, rounded. Bond order is about 1.5; double sticks are the Lewis habit, not a precise count.",
		source: "Experimental gas-phase structure, rounded.",
		summary: "A bent radical. It dimerizes to N₂O₄, which is a different shape and is not this model."
	},
	{
		id: "hcn",
		name: "Hydrogen cyanide",
		formula: "HCN",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "linear3",
			left: "H",
			center: "C",
			right: "N",
			rLeft: 1.066,
			rRight: 1.153,
			orderLeft: 1,
			orderRight: 3
		},
		geometryNote: GAS$1,
		source: "Experimental gas-phase structure, rounded.",
		summary: "Linear. A C–H single bond and a C≡N triple bond, with different lengths."
	},
	{
		id: "c2h2",
		name: "Acetylene",
		formula: "C2H2",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "acetylene",
			rCH: 1.06,
			rCC: 1.203
		},
		geometryNote: GAS$1,
		source: "Experimental gas-phase structure, rounded.",
		summary: "Linear. The C≡C bond is short; the two C–H bonds point straight out from it."
	},
	{
		id: "c2h4",
		name: "Ethene",
		formula: "C2H4",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "ethylene",
			rCC: 1.339,
			rCH: 1.087,
			hchDeg: 117.4
		},
		geometryNote: GAS$1,
		source: "Experimental gas-phase structure, rounded.",
		summary: "Planar. The H–C–H angle is wider than 109.5° and narrower than 120°."
	},
	{
		id: "so3",
		name: "Sulfur trioxide",
		formula: "SO3",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "planar3",
			center: "S",
			ligand: "O",
			r: 1.42,
			order: 2
		},
		geometryNote: "Gas-phase S–O distance rounded to 0.01 Å. Trigonal planar.",
		source: "Experimental gas-phase structure, rounded.",
		summary: "Trigonal planar in the gas. The solid is a different, polymeric story."
	},
	{
		id: "nh4",
		name: "Ammonium",
		formula: "NH4^+",
		charge: 1,
		kind: "ion",
		geometry: {
			type: "tetrahedral",
			center: "N",
			ligand: "H",
			r: 1.03,
			order: 1
		},
		geometryNote: ION$1,
		source: "Typical ammonium N–H distance, rounded to 0.01 Å.",
		summary: "Tetrahedral. There is no lone pair left; the angle opens to the tetrahedral value."
	},
	{
		id: "no3",
		name: "Nitrate",
		formula: "NO3^-",
		charge: -1,
		kind: "ion",
		geometry: {
			type: "planar3",
			center: "N",
			ligand: "O",
			r: 1.24,
			order: 1
		},
		geometryNote: ION$1,
		source: "Typical nitrate, rounded to 0.01 Å.",
		summary: "Trigonal planar. All three N–O bonds are equal; the bond order is about 1⅓."
	},
	{
		id: "co3",
		name: "Carbonate",
		formula: "CO3^2-",
		charge: -2,
		kind: "ion",
		geometry: {
			type: "planar3",
			center: "C",
			ligand: "O",
			r: 1.29,
			order: 1
		},
		geometryNote: ION$1,
		source: "Typical carbonate, rounded to 0.01 Å.",
		summary: "Trigonal planar, like nitrate, with slightly longer bonds. Limestone’s CO₃²⁻ is this shape."
	}
];
var GAS = "Gas-phase experimental geometry, rounded to 0.001 Å and 0.1°.";
var ION = "Typical condensed-phase geometry, resonance-averaged, rounded to 0.01 Å. Not a unique gas-phase structure.";
/** Thirty geometries added after the original twenty-five. The viewer never sees this list. */
var MOLECULES_MORE = [
	{
		id: "br2",
		name: "Bromine",
		formula: "Br2",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "diatomic",
			a: "Br",
			b: "Br",
			r: 2.281,
			order: 1
		},
		geometryNote: GAS,
		source: "Experimental bond length, rounded.",
		summary: "The elemental form. A liquid at room temperature, drawn here as the gas-phase molecule."
	},
	{
		id: "hbr",
		name: "Hydrogen bromide",
		formula: "HBr",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "diatomic",
			a: "H",
			b: "Br",
			r: 1.414,
			order: 1
		},
		geometryNote: GAS,
		source: "Experimental bond length, rounded.",
		summary: "The gas-phase molecule. Aqueous HBr is the separated ions."
	},
	{
		id: "hi",
		name: "Hydrogen iodide",
		formula: "HI",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "diatomic",
			a: "H",
			b: "I",
			r: 1.609,
			order: 1
		},
		geometryNote: GAS,
		source: "Experimental bond length, rounded.",
		summary: "Iodine itself is not loaded as an element record. The bond length still is."
	},
	{
		id: "hydroxide",
		name: "Hydroxide",
		formula: "OH^-",
		charge: -1,
		kind: "ion",
		geometry: {
			type: "diatomic",
			a: "O",
			b: "H",
			r: .964,
			order: 1
		},
		geometryNote: GAS,
		source: "Experimental gas-phase bond length, rounded.",
		summary: "The gas-phase ion. In water the proton hops, and this length is not the hydrogen bond."
	},
	{
		id: "cyanide",
		name: "Cyanide",
		formula: "CN^-",
		charge: -1,
		kind: "ion",
		geometry: {
			type: "diatomic",
			a: "C",
			b: "N",
			r: 1.16,
			order: 3
		},
		geometryNote: ION,
		source: "Typical cyanide distance, rounded to 0.01 Å.",
		summary: "Drawn as a triple bond. This is the condensed-phase ion, not the CN radical at 1.172 Å."
	},
	{
		id: "nacl",
		name: "Sodium chloride",
		formula: "NaCl",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "diatomic",
			a: "Na",
			b: "Cl",
			r: 2.361,
			order: 1
		},
		geometryNote: GAS,
		source: "Experimental gas-phase bond length, rounded.",
		summary: "The gas-phase molecule. Table salt is a lattice, and the nearest-neighbor distance there is longer."
	},
	{
		id: "cs2",
		name: "Carbon disulfide",
		formula: "CS2",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "linear3",
			left: "S",
			center: "C",
			right: "S",
			rLeft: 1.553,
			rRight: 1.553,
			orderLeft: 2,
			orderRight: 2
		},
		geometryNote: GAS,
		source: "Experimental gas-phase structure, rounded.",
		summary: "Linear, like CO₂, with longer bonds. The sulfur atoms are equivalent."
	},
	{
		id: "n2o",
		name: "Nitrous oxide",
		formula: "N2O",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "linear3",
			left: "N",
			center: "N",
			right: "O",
			rLeft: 1.128,
			rRight: 1.184,
			orderLeft: 2,
			orderRight: 2
		},
		geometryNote: GAS,
		source: "Experimental gas-phase structure, rounded.",
		summary: "Linear and unsymmetric. The N–N distance is shorter than the N–O distance. The sticks do not settle the resonance."
	},
	{
		id: "ocs",
		name: "Carbonyl sulfide",
		formula: "OCS",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "linear3",
			left: "O",
			center: "C",
			right: "S",
			rLeft: 1.154,
			rRight: 1.563,
			orderLeft: 2,
			orderRight: 2
		},
		geometryNote: GAS,
		source: "Experimental gas-phase structure, rounded.",
		summary: "Linear. The C=O bond is close to the one in CO₂. The C=S bond is much longer."
	},
	{
		id: "of2",
		name: "Oxygen difluoride",
		formula: "OF2",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "bent",
			center: "O",
			ligand: "F",
			r: 1.405,
			angle: 103.1,
			order: 1
		},
		geometryNote: GAS,
		source: "Experimental gas-phase structure, rounded.",
		summary: "Bent. Fluorine is the ligand, so oxygen is the center. That is the reverse of water’s polarity story."
	},
	{
		id: "h2se",
		name: "Hydrogen selenide",
		formula: "H2Se",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "bent",
			center: "Se",
			ligand: "H",
			r: 1.46,
			angle: 91,
			order: 1
		},
		geometryNote: "Gas-phase distance rounded to 0.01 Å and the angle to 1°.",
		source: "Experimental gas-phase structure, rounded.",
		summary: "Bent, and closer to a right angle than water is. The same trend already shows in H₂S."
	},
	{
		id: "clo2",
		name: "Chlorine dioxide",
		formula: "ClO2",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "bent",
			center: "Cl",
			ligand: "O",
			r: 1.47,
			angle: 117.4,
			order: 2
		},
		geometryNote: "Gas-phase structure rounded to 0.01 Å. Bond order is nearer 1.5; double sticks are the display habit.",
		source: "Experimental gas-phase structure, rounded.",
		summary: "A bent radical, the chlorine analogue of the shape of NO₂."
	},
	{
		id: "nitrite",
		name: "Nitrite",
		formula: "NO2^-",
		charge: -1,
		kind: "ion",
		geometry: {
			type: "bent",
			center: "N",
			ligand: "O",
			r: 1.24,
			angle: 115,
			order: 1
		},
		geometryNote: ION,
		source: "Typical nitrite, rounded to 0.01 Å and 1°.",
		summary: "Bent, unlike nitrate. Both N–O bonds are drawn equal. The bond order is about 1.5."
	},
	{
		id: "bcl3",
		name: "Boron trichloride",
		formula: "BCl3",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "planar3",
			center: "B",
			ligand: "Cl",
			r: 1.742,
			order: 1
		},
		geometryNote: GAS,
		source: "Experimental gas-phase structure, rounded.",
		summary: "Trigonal planar, like BF₃, with longer bonds. It is still a Lewis acid."
	},
	{
		id: "ph3",
		name: "Phosphine",
		formula: "PH3",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "pyramidal3",
			center: "P",
			ligand: "H",
			r: 1.42,
			angle: 93.3,
			order: 1
		},
		geometryNote: "Gas-phase distance rounded to 0.01 Å and the angle to 0.1°.",
		source: "Experimental gas-phase structure, rounded.",
		summary: "A trigonal pyramid with an angle near 93°, much tighter than ammonia."
	},
	{
		id: "pf3",
		name: "Phosphorus trifluoride",
		formula: "PF3",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "pyramidal3",
			center: "P",
			ligand: "F",
			r: 1.561,
			angle: 97.8,
			order: 1
		},
		geometryNote: GAS,
		source: "Experimental gas-phase structure, rounded.",
		summary: "Pyramidal. The angle opens a little from phosphine once the ligands are fluorine."
	},
	{
		id: "pcl3",
		name: "Phosphorus trichloride",
		formula: "PCl3",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "pyramidal3",
			center: "P",
			ligand: "Cl",
			r: 2.039,
			angle: 100.2,
			order: 1
		},
		geometryNote: GAS,
		source: "Experimental equilibrium structure, rounded.",
		summary: "Pyramidal. The P–Cl bonds are long. This is the molecule, not the phosphate ion."
	},
	{
		id: "nf3",
		name: "Nitrogen trifluoride",
		formula: "NF3",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "pyramidal3",
			center: "N",
			ligand: "F",
			r: 1.365,
			angle: 102.2,
			order: 1
		},
		geometryNote: GAS,
		source: "Experimental gas-phase structure, rounded.",
		summary: "Pyramidal, like ammonia, with a slightly tighter angle and a much less basic nitrogen."
	},
	{
		id: "sih4",
		name: "Silane",
		formula: "SiH4",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "tetrahedral",
			center: "Si",
			ligand: "H",
			r: 1.48,
			order: 1
		},
		geometryNote: "Gas-phase Si–H distance rounded to 0.01 Å. The angle is the tetrahedral angle.",
		source: "Experimental bond length; ideal tetrahedral angles.",
		summary: "The silicon analogue of methane. Any H–Si–H angle here is the tetrahedral angle."
	},
	{
		id: "cf4",
		name: "Tetrafluoromethane",
		formula: "CF4",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "tetrahedral",
			center: "C",
			ligand: "F",
			r: 1.323,
			order: 1
		},
		geometryNote: "Gas-phase C–F distance rounded to 0.001 Å. The angle is the tetrahedral angle.",
		source: "Experimental bond length; ideal tetrahedral angles.",
		summary: "A tetrahedral halomethane. Four equal C–F bonds and no dipole."
	},
	{
		id: "ccl4",
		name: "Tetrachloromethane",
		formula: "CCl4",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "tetrahedral",
			center: "C",
			ligand: "Cl",
			r: 1.767,
			order: 1
		},
		geometryNote: "Gas-phase C–Cl distance rounded to 0.001 Å. The angle is the tetrahedral angle.",
		source: "Experimental bond length; ideal tetrahedral angles.",
		summary: "Tetrahedral. The liquid you meet in a bottle is this molecule, not an ionic lattice."
	},
	{
		id: "sif4",
		name: "Silicon tetrafluoride",
		formula: "SiF4",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "tetrahedral",
			center: "Si",
			ligand: "F",
			r: 1.552,
			order: 1
		},
		geometryNote: GAS,
		source: "Experimental gas-phase bond length; ideal tetrahedral angles.",
		summary: "Tetrahedral. Silicon can go beyond four ligands, but this gas-phase molecule does not."
	},
	{
		id: "ticl4",
		name: "Titanium tetrachloride",
		formula: "TiCl4",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "tetrahedral",
			center: "Ti",
			ligand: "Cl",
			r: 2.17,
			order: 1
		},
		geometryNote: "Gas-phase Ti–Cl distance rounded to 0.01 Å. The angle is the tetrahedral angle.",
		source: "Experimental electron-diffraction distance; ideal tetrahedral angles.",
		summary: "A molecular tetrahedron, not an ionic salt. It fumes in moist air because the real reaction is hydrolysis."
	},
	{
		id: "sncl4",
		name: "Tin(IV) chloride",
		formula: "SnCl4",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "tetrahedral",
			center: "Sn",
			ligand: "Cl",
			r: 2.281,
			order: 1
		},
		geometryNote: "Gas-phase Sn–Cl distance rounded to 0.001 Å. The angle is the tetrahedral angle.",
		source: "Experimental electron-diffraction distance; ideal tetrahedral angles.",
		summary: "Tetrahedral and molecular. Tin(II) chloride is a different compound and is not this model."
	},
	{
		id: "sulfate",
		name: "Sulfate",
		formula: "SO4^2-",
		charge: -2,
		kind: "ion",
		geometry: {
			type: "tetrahedral",
			center: "S",
			ligand: "O",
			r: 1.49,
			order: 1
		},
		geometryNote: ION,
		source: "Typical sulfate, rounded to 0.01 Å.",
		summary: "Tetrahedral. All four S–O bonds are equal. The bond order is about 1.5, not the single stick."
	},
	{
		id: "phosphate",
		name: "Phosphate",
		formula: "PO4^3-",
		charge: -3,
		kind: "ion",
		geometry: {
			type: "tetrahedral",
			center: "P",
			ligand: "O",
			r: 1.54,
			order: 1
		},
		geometryNote: ION,
		source: "Typical phosphate, rounded to 0.01 Å.",
		summary: "Tetrahedral. This is the ion in phosphate rock, not the P₄ molecule."
	},
	{
		id: "permanganate",
		name: "Permanganate",
		formula: "MnO4^-",
		charge: -1,
		kind: "ion",
		geometry: {
			type: "tetrahedral",
			center: "Mn",
			ligand: "O",
			r: 1.63,
			order: 1
		},
		geometryNote: ION,
		source: "Typical permanganate, rounded to 0.01 Å.",
		summary: "Tetrahedral Mn(VII). The purple color is the ion in solution, not a flame test."
	},
	{
		id: "c2h6",
		name: "Ethane",
		formula: "C2H6",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "ethane",
			rCC: 1.535,
			rCH: 1.094,
			cchDeg: 111.2
		},
		geometryNote: GAS,
		source: "Experimental gas-phase structure, staggered, rounded.",
		summary: "Staggered. The C–C–H angle is a little wider than the tetrahedral angle, which is why the H–C–H angle is a little tighter."
	},
	{
		id: "ch2o",
		name: "Formaldehyde",
		formula: "CH2O",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "formaldehyde",
			rCO: 1.206,
			rCH: 1.108,
			hchDeg: 116.5
		},
		geometryNote: GAS,
		source: "Experimental gas-phase structure, rounded.",
		summary: "Planar. The C=O bond is short. The H–C–H angle is wider than the tetrahedral angle and narrower than 120°."
	},
	{
		id: "c6h6",
		name: "Benzene",
		formula: "C6H6",
		charge: 0,
		kind: "neutral",
		geometry: {
			type: "benzene",
			rCC: 1.397,
			rCH: 1.084
		},
		geometryNote: GAS,
		source: "Experimental gas-phase structure, rounded. All C–C bonds are equal.",
		summary: "A regular hexagon. Every C–C bond is the same length. A single stick understates the bond order, which is about 1.5."
	}
];
/**
* Element records live only here. UI code asks the repository; it does not import the array.
* Extending the starter set is an edit to the data file, not to a screen.
*/
var ElementRepository = class {
	records;
	constructor(records) {
		this.records = records;
	}
	list() {
		return this.records;
	}
	getByZ(z) {
		return this.records.find((record) => record.z === z);
	}
	getBySymbol(symbol) {
		const key = symbol.trim();
		return this.records.find((record) => record.symbol.toLowerCase() === key.toLowerCase() || record.aliases.some((a) => a.toLowerCase() === key.toLowerCase()));
	}
	search(query) {
		const q = query.trim().toLowerCase();
		if (!q) return [...this.records];
		return this.records.filter((record) => {
			return [
				record.symbol,
				record.name,
				...record.aliases,
				record.category,
				String(record.z)
			].join(" ").toLowerCase().includes(q);
		});
	}
	/**
	* Molar mass in g/mol from conventional atomic weights.
	* Returns null if any element has no embedded weight — the mass is not invented.
	*/
	molarMass(formula) {
		const parsed = parseSpeciesToken(formula);
		const parts = [];
		let total = 0;
		for (const [symbol, count] of parsed.counts) {
			const element = this.getBySymbol(symbol);
			if (!element) return null;
			if (element.atomicWeight.conventionalValue == null) return null;
			const contribution = element.atomicWeight.conventionalValue * count;
			parts.push({
				symbol,
				count,
				contribution
			});
			total += contribution;
		}
		return {
			gramsPerMole: total,
			parts
		};
	}
};
var MoleculeRepository = class {
	records;
	constructor(records) {
		this.records = records;
	}
	list() {
		return this.records.map((record) => ({
			id: record.id,
			formula: record.formula,
			name: record.name,
			kind: record.kind
		}));
	}
	record(id) {
		return this.records.find((record) => record.id === id);
	}
	/** Geometry adapter. A glTF loader would implement MoleculeModelSource the same way. */
	get(id) {
		const record = this.record(id);
		if (!record) return void 0;
		const built = realizeGeometry(record.geometry);
		const atoms = toRenderAtoms(built.atoms);
		return {
			id: record.id,
			name: record.name,
			formula: record.formula,
			charge: record.charge,
			atoms,
			bonds: measureBonds(atoms, built.bonds),
			angles: measureAngles(atoms, built.bonds),
			geometryNote: record.geometryNote,
			source: record.source,
			summary: record.summary
		};
	}
};
var elementRepository = new ElementRepository([...ELEMENTS, ...ELEMENTS_21_50]);
var moleculeRepository = new MoleculeRepository([...MOLECULES, ...MOLECULES_MORE]);
var LINKS = [
	{
		to: "/",
		label: "Table",
		icon: Table2,
		match: (path) => path === "/" || path.startsWith("/element")
	},
	{
		to: "/molecules",
		label: "Molecules",
		icon: Atom,
		match: (path) => path.startsWith("/molecule")
	},
	{
		to: "/bench",
		label: "Bench",
		icon: FlaskConical,
		match: (path) => path.startsWith("/bench")
	},
	{
		to: "/compare",
		label: "Compare",
		icon: Scale,
		match: (path) => path.startsWith("/compare")
	}
];
function Shell({ children }) {
	const pathname = useRouterState({ select: (state) => state.location.pathname });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bench-shell",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "mx-auto flex w-full max-w-5xl items-end justify-between gap-3 px-4 pt-4 pb-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "kicker",
					children: "Materia · module 01"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl text-fg",
					children: "Chemistry Bench"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "num text-right text-2xs text-muted",
					children: [
						"H–Sn",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
						"offline"
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				className: "mx-auto w-full max-w-5xl px-4 pb-6",
				children
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				className: "nav-bar",
				"aria-label": "Chemistry bench",
				children: LINKS.map((link) => {
					const Icon = link.icon;
					const active = link.match(pathname);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: link.to,
						"data-active": active,
						"aria-current": active ? "page" : void 0,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
							size: 18,
							strokeWidth: 1.75,
							"aria-hidden": true
						}), link.label]
					}, link.to);
				})
			})
		]
	});
}
//#endregion
export { moleculeRepository as a, isElementSymbol as i, Shell as n, parseSpeciesToken as o, elementRepository as r, splitEquation as s, FormulaError as t };
