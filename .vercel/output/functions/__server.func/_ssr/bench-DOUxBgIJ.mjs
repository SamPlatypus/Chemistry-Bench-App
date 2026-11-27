import { i as __toESM } from "../_runtime.mjs";
import { J as require_react, S as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as Shell, o as parseSpeciesToken, r as elementRepository, s as splitEquation, t as FormulaError } from "./shell-DTU-XRAZ.mjs";
import { i as prettifyFormula, n as formatSig, r as prettifyEquation, t as countSignificantFigures } from "./sigfig-3uwimmPU.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/bench-DOUxBgIJ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Oxidation numbers by the textbook assignment order.
* If the rules leave more than one element free, the result is a refusal — not a guess.
*/
var ALKALI = /* @__PURE__ */ new Set([
	"Li",
	"Na",
	"K",
	"Rb",
	"Cs",
	"Fr"
]);
var ALKALINE = /* @__PURE__ */ new Set([
	"Be",
	"Mg",
	"Ca",
	"Sr",
	"Ba",
	"Ra"
]);
var HYDRIDE_METALS = /* @__PURE__ */ new Set([
	"Li",
	"Na",
	"K",
	"Rb",
	"Cs",
	"Be",
	"Mg",
	"Ca",
	"Sr",
	"Ba",
	"Al"
]);
function assignOxidation(counts, charge) {
	const elements = [...counts.keys()];
	if (elements.length === 1 && charge === 0) return {
		ok: true,
		value: {
			ox: /* @__PURE__ */ new Map([[elements[0], 0]]),
			averaged: false
		}
	};
	const ox = /* @__PURE__ */ new Map();
	const unknown = new Set(elements);
	if (unknown.has("F")) {
		ox.set("F", -1);
		unknown.delete("F");
	}
	for (const el of [...unknown]) if (ALKALI.has(el)) {
		ox.set(el, 1);
		unknown.delete(el);
	} else if (ALKALINE.has(el)) {
		ox.set(el, 2);
		unknown.delete(el);
	}
	if (unknown.has("H")) {
		const others = elements.filter((el) => el !== "H");
		const hydride = others.length > 0 && others.every((el) => HYDRIDE_METALS.has(el));
		ox.set("H", hydride ? -1 : 1);
		unknown.delete("H");
	}
	if (!unknown.has("O") && !unknown.has("F")) for (const halogen of [
		"Cl",
		"Br",
		"I"
	]) {
		if (!unknown.has(halogen)) continue;
		ox.set(halogen, -1);
		unknown.delete(halogen);
	}
	if (unknown.size === 0) return finish(ox, counts, charge, false);
	if (unknown.size === 1) return assignRemainder([...unknown][0], ox, counts, charge);
	if (unknown.has("O") && unknown.size === 2) {
		const other = [...unknown].find((el) => el !== "O");
		if (!other) return {
			ok: false,
			error: "Could not assign oxygen."
		};
		if (isPeroxide(counts)) ox.set("O", -1);
		else ox.set("O", -2);
		unknown.delete("O");
		return assignRemainder(other, ox, counts, charge);
	}
	return {
		ok: false,
		error: "Oxidation numbers are ambiguous for this formula, so they are not guessed."
	};
}
function isPeroxide(counts) {
	if (counts.get("O") !== 2) return false;
	if (counts.size === 2 && counts.get("H") === 2) return true;
	const others = [...counts.keys()].filter((el) => el !== "O");
	return others.length === 1 && ALKALI.has(others[0]) && counts.get(others[0]) === 2;
}
function assignRemainder(element, ox, counts, charge) {
	const need = charge - sumOx(ox, counts);
	const count = counts.get(element) ?? 0;
	if (count === 0) return {
		ok: false,
		error: "Missing atom count."
	};
	if (need % count !== 0) {
		ox.set(element, need / count);
		return {
			ok: true,
			value: {
				ox,
				averaged: true
			}
		};
	}
	ox.set(element, need / count);
	return finish(ox, counts, charge, false);
}
function finish(ox, counts, charge, averaged) {
	if (sumOx(ox, counts) !== charge) return {
		ok: false,
		error: "Oxidation numbers do not add up to the charge."
	};
	return {
		ok: true,
		value: {
			ox,
			averaged
		}
	};
}
function sumOx(ox, counts) {
	let total = 0;
	for (const [el, count] of counts) total += (ox.get(el) ?? 0) * count;
	return total;
}
function q(n, d = 1) {
	let N = BigInt(n);
	let D = BigInt(d);
	if (D === 0n) throw new Error("zero denominator");
	if (D < 0n) {
		N = -N;
		D = -D;
	}
	const g = gcd(abs(N), D);
	return {
		n: N / g,
		d: D / g
	};
}
function qAdd(a, b) {
	return q(a.n * b.d + b.n * a.d, a.d * b.d);
}
function qSub(a, b) {
	return q(a.n * b.d - b.n * a.d, a.d * b.d);
}
function qMul(a, b) {
	return q(a.n * b.n, a.d * b.d);
}
function qDiv(a, b) {
	return q(a.n * b.d, a.d * b.n);
}
function qNeg(a) {
	return {
		n: -a.n,
		d: a.d
	};
}
function qAbsCompare(a, b) {
	const left = abs(a.n) * b.d;
	const right = abs(b.n) * a.d;
	if (left > right) return 1;
	if (left < right) return -1;
	return 0;
}
function abs(n) {
	return n < 0n ? -n : n;
}
function gcd(a, b) {
	let x = abs(a);
	let y = abs(b);
	while (y !== 0n) {
		const t = y;
		y = x % y;
		x = t;
	}
	return x === 0n ? 1n : x;
}
function lcm(a, b) {
	if (a === 0n || b === 0n) return 0n;
	return abs(a / gcd(a, b) * b);
}
/**
* Nullspace of a rational matrix. Each returned vector is one basis column.
* Rows may be shorter than columns; every row must share the column count.
*/
function nullspace(matrix) {
	if (matrix.length === 0) return [];
	const m = matrix.length;
	const n = matrix[0].length;
	const M = matrix.map((row) => row.map((cell) => q(cell.n, cell.d)));
	const pivotColOfRow = Array(m).fill(-1);
	const rowOfCol = Array(n).fill(-1);
	let row = 0;
	for (let col = 0; col < n && row < m; col += 1) {
		let sel = row;
		for (let i = row + 1; i < m; i += 1) if (qAbsCompare(M[i][col], M[sel][col]) > 0) sel = i;
		if (M[sel][col].n === 0n) continue;
		if (sel !== row) {
			const tmp = M[sel];
			M[sel] = M[row];
			M[row] = tmp;
		}
		const piv = M[row][col];
		for (let j = col; j < n; j += 1) M[row][j] = qDiv(M[row][j], piv);
		for (let i = 0; i < m; i += 1) {
			if (i === row || M[i][col].n === 0n) continue;
			const factor = M[i][col];
			for (let j = col; j < n; j += 1) M[i][j] = qSub(M[i][j], qMul(factor, M[row][j]));
		}
		pivotColOfRow[row] = col;
		rowOfCol[col] = row;
		row += 1;
	}
	const basis = [];
	for (let free = 0; free < n; free += 1) {
		if (rowOfCol[free] !== -1) continue;
		const vector = Array.from({ length: n }, () => q(0));
		vector[free] = q(1);
		for (let col = 0; col < n; col += 1) {
			const pr = rowOfCol[col];
			if (pr === -1) continue;
			vector[col] = qNeg(M[pr][free]);
		}
		basis.push(vector);
	}
	return basis;
}
/** Scale a rational vector to the smallest positive integers, if that is possible. */
function toPositiveIntegers(vector) {
	if (vector.length === 0) return null;
	const dens = vector.reduce((acc, cell) => lcm(acc, cell.d), 1n);
	let ints = vector.map((cell) => cell.n * (dens / cell.d));
	const g = ints.reduce((acc, cell) => gcd(acc, cell), 0n);
	if (g === 0n) return null;
	ints = ints.map((cell) => cell / g);
	const first = ints.find((cell) => cell !== 0n);
	if (first === void 0) return null;
	if (first < 0n) ints = ints.map((cell) => -cell);
	if (ints.some((cell) => cell <= 0n)) return null;
	return ints;
}
var MATRIX_EXPLAIN = {
	equation: "A·ν = 0. Each row is an element (plus charge, if any species is an ion). Each column is a species. Product columns are entered with a minus sign, so a positive ν is a set of coefficients.",
	assumptions: [
		"Atoms of each element are conserved.",
		"Charge is conserved.",
		"The smallest positive integer coefficients are reported.",
		"Every species is already on the correct side of the arrow.",
		"If more than one independent solution exists, the equation is left unsolved rather than picking a favorite."
	],
	typical: "Classroom equations — combustion, acid–base, the permanganate–chloride reaction — have a one-dimensional solution. Incomplete combustion written with both CO and CO₂ does not.",
	why: "A yield, a limiting reagent, or a titration factor is only as honest as the coefficients it starts from."
};
/**
* Preferred balancer: conservation laws, exact rationals, one integer solution.
* Oxidation numbers are the fallback when the nullspace has more than one dimension
* and a single redox ratio can pin it down.
*/
function balanceEquation(input) {
	let species;
	try {
		const split = splitEquation(input);
		species = [...split.reactants.map((token) => ({
			parsed: parseSpeciesToken(token),
			side: "reactant"
		})), ...split.products.map((token) => ({
			parsed: parseSpeciesToken(token),
			side: "product"
		}))];
	} catch (error) {
		return {
			ok: false,
			error: error instanceof FormulaError ? error.message : "Could not read that equation.",
			explain: MATRIX_EXPLAIN
		};
	}
	const matrixResult = solveMatrix(species);
	if (matrixResult.ok) return matrixResult;
	const oxidationResult = solveOxidation(species);
	if (oxidationResult.ok) return oxidationResult;
	return matrixResult.error.includes("more than one") ? oxidationResult : matrixResult;
}
function solveMatrix(species) {
	const basis = nullspace(buildMatrix(species).matrix);
	if (basis.length === 0) return {
		ok: false,
		error: "No solution. An element or the charge does not appear on both sides in a way that can balance.",
		explain: MATRIX_EXPLAIN
	};
	if (basis.length > 1) return {
		ok: false,
		error: "More than one independent solution. The matrix method will not invent an extra constraint.",
		explain: MATRIX_EXPLAIN
	};
	const ints = toPositiveIntegers(basis[0]);
	if (!ints) return {
		ok: false,
		error: "The conservation laws want a species to change sides. Check the arrow.",
		explain: MATRIX_EXPLAIN
	};
	return success(species, ints, "matrix", redoxNote(species));
}
function buildMatrix(species) {
	const elements = [...new Set(species.flatMap((s) => [...s.parsed.counts.keys()]))].sort();
	const hasCharge = species.some((s) => s.parsed.charge !== 0);
	const rows = [];
	for (const element of elements) rows.push(species.map((s) => {
		const count = s.parsed.counts.get(element) ?? 0;
		return q(s.side === "product" ? -count : count);
	}));
	if (hasCharge) rows.push(species.map((s) => q(s.side === "product" ? -s.parsed.charge : s.parsed.charge)));
	return {
		matrix: rows,
		elements
	};
}
/**
* Oxidation-number fallback.
* Anchors are the species whose oxidation state for the changed element is unique.
* Their electron counts fix two coefficients; conservation fixes the rest.
*/
function solveOxidation(species) {
	const assigned = [];
	for (const s of species) {
		const result = assignOxidation(s.parsed.counts, s.parsed.charge);
		if (!result.ok) return {
			ok: false,
			error: result.error,
			explain: oxidationExplain("The assignment rules stopped.")
		};
		if (result.value.averaged) return {
			ok: false,
			error: "An element has a fractional average oxidation number. Sites are not invented.",
			explain: oxidationExplain("Fe₃O₄ is the usual example: the average is not a single iron.")
		};
		assigned.push(result.value);
	}
	const elements = [...new Set(species.flatMap((s) => [...s.parsed.counts.keys()]))];
	const changes = [];
	for (const element of elements) {
		const states = /* @__PURE__ */ new Set();
		assigned.forEach((a, i) => {
			if (a && species[i].parsed.counts.has(element)) states.add(a.ox.get(element) ?? 0);
		});
		if (states.size > 2) return {
			ok: false,
			error: `${element} has more than two oxidation states here. The oxidation method stops.`,
			explain: oxidationExplain("Two states per element is the method’s limit.")
		};
		if (states.size === 2) {
			const [a, b] = [...states].sort((x, y) => x - y);
			changes.push({
				element,
				low: a,
				high: b
			});
		}
	}
	if (changes.length === 0) return {
		ok: false,
		error: "No oxidation number changes. Use the matrix method for this equation.",
		explain: oxidationExplain("Acid–base and precipitation reactions are not redox.")
	};
	const anchors = [];
	for (const change of changes) {
		const unique = uniqueCarrier(species, assigned, change.element, change.low, change.high);
		if (!unique) return {
			ok: false,
			error: `Could not find a unique species that carries the oxidation change of ${change.element}.`,
			explain: oxidationExplain("Spectator ions that share an oxidation state are fine only if one species is unique.")
		};
		const delta = change.high - change.low;
		const atoms = species[unique.index].parsed.counts.get(change.element) ?? 0;
		anchors.push({
			index: unique.index,
			electrons: delta * atoms
		});
	}
	const distinct = [...new Map(anchors.map((a) => [a.index, a])).values()];
	if (distinct.length < 2) return {
		ok: false,
		error: "The redox changes sit on fewer than two species.",
		explain: oxidationExplain("The method needs one species being oxidized and one being reduced.")
	};
	if (distinct.length > 2) return {
		ok: false,
		error: "More than one redox pair. This fallback only treats a single pair.",
		explain: oxidationExplain("A second pair needs a second constraint this method will not invent.")
	};
	const [first, second] = distinct;
	const electronScale = lcmSmall(first.electrons, second.electrons);
	const fixed = /* @__PURE__ */ new Map();
	fixed.set(first.index, electronScale / first.electrons);
	fixed.set(second.index, electronScale / second.electrons);
	const solved = solveWithFixed(species, fixed);
	if (!solved) return {
		ok: false,
		error: "The redox ratio does not extend to a unique positive integer equation.",
		explain: oxidationExplain("Conservation disagreed with the electron count.")
	};
	return success(species, solved, "oxidation", `${changes.map((c) => `${c.element} changes between ${signed(c.low)} and ${signed(c.high)}`).join("; ")}. Electron count matched at ${electronScale}.`);
}
function uniqueCarrier(species, assigned, element, low, high) {
	for (const target of [high, low]) {
		const hits = [];
		species.forEach((s, index) => {
			const ox = assigned[index]?.ox.get(element);
			if (s.parsed.counts.has(element) && ox === target) hits.push(index);
		});
		if (hits.length === 1) return { index: hits[0] };
	}
	return null;
}
function solveWithFixed(species, fixed) {
	const freeIndex = species.map((_, i) => i).filter((i) => !fixed.has(i));
	const built = buildMatrix(species);
	const rhs = built.matrix.map((row) => {
		let total = q(0);
		for (const [index, coeff] of fixed) total = qAdd(total, qMul(row[index], q(coeff)));
		return qNeg(total);
	});
	const solution = solveLinear(freeIndex.map((index) => built.matrix.map((row) => row[index])), rhs);
	if (!solution) return null;
	const coeffs = species.map(() => 0);
	for (const [index, coeff] of fixed) coeffs[index] = coeff;
	solution.forEach((value, k) => {
		if (value.d !== 1n) return;
		coeffs[freeIndex[k]] = Number(value.n);
	});
	if (solution.some((value) => value.d !== 1n || value.n <= 0n)) return toPositiveIntegers(species.map((_, i) => {
		if (fixed.has(i)) return q(fixed.get(i) ?? 0);
		const k = freeIndex.indexOf(i);
		return solution[k];
	}));
	if (coeffs.some((c) => !Number.isInteger(c) || c <= 0)) return null;
	const asBig = coeffs.map((c) => BigInt(c));
	const g = asBig.reduce((a, b) => gcdSmall(a, b), asBig[0]);
	return asBig.map((c) => c / g);
}
function solveLinear(columns, rhs) {
	if (columns.length === 0) return rhs.every((cell) => cell.n === 0n) ? [] : null;
	const m = rhs.length;
	const n = columns.length;
	const M = Array.from({ length: m }, (_, row) => [...columns.map((col) => col[row]), rhs[row]]);
	const rowOfCol = Array(n).fill(-1);
	let row = 0;
	for (let col = 0; col < n && row < m; col += 1) {
		let sel = row;
		for (let i = row + 1; i < m; i += 1) if (absN(M[i][col]) > absN(M[sel][col])) sel = i;
		if (M[sel][col].n === 0n) continue;
		if (sel !== row) {
			const tmp = M[sel];
			M[sel] = M[row];
			M[row] = tmp;
		}
		const piv = M[row][col];
		for (let j = col; j <= n; j += 1) M[row][j] = divQ(M[row][j], piv);
		for (let i = 0; i < m; i += 1) {
			if (i === row || M[i][col].n === 0n) continue;
			const factor = M[i][col];
			for (let j = col; j <= n; j += 1) M[i][j] = subQ(M[i][j], mulQ(factor, M[row][j]));
		}
		rowOfCol[col] = row;
		row += 1;
	}
	for (let i = 0; i < m; i += 1) if (M[i].slice(0, n).every((cell) => cell.n === 0n) && M[i][n].n !== 0n) return null;
	if (rowOfCol.some((r) => r === -1)) return null;
	return rowOfCol.map((r) => M[r][n]);
}
function absN(value) {
	return value.n < 0n ? -value.n : value.n;
}
function mulQ(a, b) {
	return q(a.n * b.n, a.d * b.d);
}
function divQ(a, b) {
	return q(a.n * b.d, a.d * b.n);
}
function subQ(a, b) {
	return q(a.n * b.d - b.n * a.d, a.d * b.d);
}
function gcdSmall(a, b) {
	let x = a < 0n ? -a : a;
	let y = b < 0n ? -b : b;
	while (y !== 0n) {
		const t = y;
		y = x % y;
		x = t;
	}
	return x === 0n ? 1n : x;
}
function lcmSmall(a, b) {
	const x = Math.abs(a);
	const y = Math.abs(b);
	return x / gcdNumber(x, y) * y;
}
function gcdNumber(a, b) {
	let x = Math.abs(a);
	let y = Math.abs(b);
	while (y !== 0) {
		const t = y;
		y = x % y;
		x = t;
	}
	return x || 1;
}
function success(species, coeffs, method, redox) {
	const terms = species.map((s, i) => ({
		formula: s.parsed.formula + chargeSuffix(s.parsed.charge),
		coefficient: Number(coeffs[i]),
		side: s.side,
		charge: s.parsed.charge
	}));
	const render = (side) => terms.filter((t) => t.side === side).map((t) => `${t.coefficient === 1 ? "" : `${t.coefficient} `}${t.formula}`).join(" + ");
	return {
		ok: true,
		method,
		terms,
		equation: `${render("reactant")} -> ${render("product")}`,
		redox,
		explain: method === "matrix" ? MATRIX_EXPLAIN : oxidationExplain(redox ?? "One redox pair fixed the ratio.")
	};
}
function chargeSuffix(charge) {
	if (charge === 0) return "";
	const sign = charge > 0 ? "+" : "-";
	const mag = Math.abs(charge);
	return mag === 1 ? `^${sign}` : `^${mag}${sign}`;
}
function redoxNote(species) {
	const notes = [];
	const elements = [...new Set(species.flatMap((s) => [...s.parsed.counts.keys()]))];
	const assigned = species.map((s) => assignOxidation(s.parsed.counts, s.parsed.charge));
	if (assigned.some((a) => !a.ok || a.value.averaged)) return null;
	for (const element of elements) {
		const states = /* @__PURE__ */ new Set();
		assigned.forEach((a, i) => {
			if (a.ok && species[i].parsed.counts.has(element)) states.add(a.value.ox.get(element) ?? 0);
		});
		if (states.size === 2) {
			const [low, high] = [...states].sort((x, y) => x - y);
			notes.push(`${element} ${signed(low)} ↔ ${signed(high)}`);
		}
	}
	return notes.length > 0 ? notes.join("; ") : null;
}
function signed(value) {
	if (value > 0) return `+${value}`;
	return String(value);
}
function oxidationExplain(typical) {
	return {
		equation: "Electrons lost = electrons gained. The species that uniquely holds each extreme oxidation state sets the ratio; every other coefficient then comes from atom and charge conservation.",
		assumptions: [
			"Fluorine is −1. Group 1 is +1. Group 2 is +2.",
			"Hydrogen is +1, except in a metal hydride, where it is −1.",
			"Oxygen is −2, except in H₂O₂ and the alkali peroxides, where it is −1, and except when it is the remainder (as in OF₂).",
			"Chlorine, bromine, and iodine are −1 when oxygen and fluorine are not still unassigned.",
			"One element is left to make the oxidation numbers add to the charge.",
			"A fractional average is reported as a refusal, not split into sites."
		],
		typical,
		why: "The electron count is the reason the coefficients are what they are, not just a row reduction that happened to work."
	};
}
function formatBalanceEquation(equation) {
	return prettifyEquation(equation.replace(/->/g, "→"));
}
/**
* Physical constants this bench is willing to stand behind.
* Exact SI values are products of definitions. Derived displays are rounded on purpose.
*/
/** Exact since the 2019 SI. */
var ELEMENTARY_CHARGE_C = 1602176634e-28;
/** Exact since the 2019 SI. Unit: mol⁻¹. */
var AVOGADRO = 602214076e15;
/** Exact: e · N_A. Float64 is ample for the digits we report. Unit: C mol⁻¹. */
var FARADAY = ELEMENTARY_CHARGE_C * AVOGADRO;
/** Conventional teaching value of Kw at 25 °C, not the full temperature function. */
var KW_25_CONVENTIONAL = 1e-14;
var CONSTANT_NOTES = {
	avogadro: "6.02214076×10²³ mol⁻¹, exact by the 2019 SI definition.",
	faraday: "F = e·N_A, exact. Shown as 96485.3321 C mol⁻¹ when a rounded figure is enough.",
	kw: "1.0×10⁻¹⁴ is the conventional 25 °C value used in introductory calculations. The measured Kw is within a percent of that."
};
/**
* pH is a logarithm. Two significant figures in Ka do not justify three decimals of pH.
* Two sig figs → two decimal places. Three or more → three decimal places.
*/
function phDecimals(significantFigures) {
	return significantFigures >= 3 ? 3 : 2;
}
var ACID = {
	equation: "Ka = x² / (C − x), so x² + Ka·x − Ka·C = 0. x = [H⁺] = (−Ka + √(Ka² + 4·Ka·C)) / 2. pH = −log₁₀[H⁺].",
	assumptions: [
		"One weak acid, ideal dilute solution, no other source of H⁺ except the acid and — if the result says so — water.",
		"The quadratic is solved exactly for that model. The x ≪ C shortcut is shown beside it and accepted only within 5% relative error.",
		"Activity coefficients are ignored. A 0.10 mol/L acetic acid solution is not an ideal 0.10 mol/L.",
		"pH decimals follow the figures in Ka: two figures give two decimal places, three or more give three."
	],
	typical: "0.10 mol/L acetic acid, Ka = 1.8×10⁻⁵, lands near pH 2.88 by the quadratic and near 2.87 if you drop x from the denominator. Both are the same model at textbook precision.",
	why: "That pH is why a weak acid can be concentrated and still milder than a strong acid of the same molarity."
};
var BASE = {
	equation: "Kb = x² / (C − x). x = [OH⁻]. pOH = −log₁₀[OH⁻]. pH = pKw − pOH, with pKw = −log₁₀(Kw).",
	assumptions: [
		"One weak base. The quadratic is the ideal-solution result.",
		"Kw defaults to the conventional 1.0×10⁻¹⁴ at 25 °C. Change it if you are not at that temperature.",
		"Water’s own contribution is flagged when [OH⁻] is below 10⁻⁶ mol/L.",
		"Same significant-figure rule as the acid tool."
	],
	typical: "0.10 mol/L ammonia, Kb = 1.8×10⁻⁵, is near pH 11.13. Household ammonia is stronger than that and is not this ideal solution.",
	why: "The base does not contain H⁺, but it still sets the pH by how far it pushes water."
};
var KSP = {
	equation: "For a salt that dissolves as written: AB → Ksp = s²; AB₂ or A₂B → Ksp = 4s³; AB₃ → Ksp = 27s⁴; A₂B₃ → Ksp = 108s⁵. s is the molar solubility of the formula unit.",
	assumptions: [
		"No common ion, no complexation, ideal dilute solution, and the solid is present.",
		"The stoichiometry type is the one you select. The bench does not infer it from a name.",
		"Tabulated Ksp values move with ionic strength and temperature. A preset is a starting figure, not a universal constant."
	],
	typical: "A 1:1 salt with Ksp = 1.8×10⁻¹⁰ has s = √Ksp ≈ 1.3×10⁻⁵ mol/L. Calcium fluoride is the AB₂ case and is much less soluble than that square-root guess.",
	why: "Solubility, not the size of Ksp alone, is what decides whether a solid stays or disappears in a given volume of water."
};
var REDOX = {
	equation: "E°cell = E°(reduction you wrote first) − E°(the other couple, also written as a reduction). ΔG° = −n·F·E°cell.",
	assumptions: [
		"Both potentials are standard reduction potentials on the same scale (aqueous, 25 °C, 1 mol/L or 1 bar, as the table you took them from).",
		"A positive E°cell means that direction is spontaneous under standard conditions. It says nothing about speed.",
		"n is the electrons in the balanced change, which you supply. F is e·N_A.",
		"Figures follow the less precise of the two potentials you type. A typed zero does not throw away the other figure count; 0 V is the hydrogen reference."
	],
	typical: "The chlorine / chloride couple sits near +1.36 V and the proton / hydrogen couple at 0. By this arithmetic E°cell is +1.36 V for chlorine oxidizing hydrogen under standard acidic conditions.",
	why: "The sign tells you which way the cell wants to run before you build it. It does not tell you that it will run quickly."
};
function solveWeakAcid(concentration, ka) {
	return solveMonoprotic("acid", concentration, ka, KW_25_CONVENTIONAL.toString());
}
function solveWeakBase(concentration, kb, kw) {
	return solveMonoprotic("base", concentration, kb, kw);
}
function solveMonoprotic(kind, concentrationText, kText, kwText) {
	const explain = kind === "acid" ? ACID : BASE;
	let C;
	let K;
	let Kw;
	try {
		C = readPositive(concentrationText, "concentration");
		K = readPositive(kText, kind === "acid" ? "Ka" : "Kb");
		Kw = readPositive(kwText, "Kw");
	} catch (error) {
		return {
			ok: false,
			error: error instanceof Error ? error.message : "Bad input.",
			explain
		};
	}
	const x = quadraticPositive(K, C);
	const approx = Math.sqrt(K * C);
	const relative = Math.abs(approx - x) / x;
	const sigs = Math.min(countSignificantFigures(concentrationText), countSignificantFigures(kText));
	const decimals = phDecimals(sigs);
	const lines = [];
	let warning = null;
	if (kind === "acid") {
		const ph = -Math.log10(x);
		lines.push({
			label: "[H⁺] from the quadratic",
			value: `${formatSig(x, sigs)} mol/L`
		}, {
			label: "[H⁺] if x ≪ C",
			value: `${formatSig(approx, sigs)} mol/L`
		}, {
			label: "pH",
			value: ph.toFixed(decimals)
		}, {
			label: "Shortcut error",
			value: `${formatSig(relative * 100, 2)} %`
		});
		if (x < 1e-6) warning = "This [H⁺] is low enough that water’s own ions matter. The quadratic, which ignores them, is no longer a safe pH.";
	} else {
		const poh = -Math.log10(x);
		const ph = -Math.log10(Kw) - poh;
		lines.push({
			label: "[OH⁻] from the quadratic",
			value: `${formatSig(x, sigs)} mol/L`
		}, {
			label: "[OH⁻] if x ≪ C",
			value: `${formatSig(approx, sigs)} mol/L`
		}, {
			label: "pOH",
			value: poh.toFixed(decimals)
		}, {
			label: "pH",
			value: ph.toFixed(decimals)
		}, {
			label: "Kw in use",
			value: `${formatSig(Kw, countSignificantFigures(kwText))} (${CONSTANT_NOTES.kw})`
		});
		if (x < 1e-6) warning = "This [OH⁻] is low enough that water’s own ions matter. Treat the pH as a sketch, not a result.";
	}
	if (relative > .05) warning = [warning, "The x ≪ C shortcut misses by more than 5%. The quadratic is the number to keep."].filter(Boolean).join(" ");
	return {
		ok: true,
		lines,
		warning,
		explain
	};
}
function solveSolubility(kspText, salt) {
	let ksp;
	try {
		ksp = readPositive(kspText, "Ksp");
	} catch (error) {
		return {
			ok: false,
			error: error instanceof Error ? error.message : "Bad input.",
			explain: KSP
		};
	}
	const model = SALT[salt];
	const s = model.solubility(ksp);
	const sigs = countSignificantFigures(kspText);
	return {
		ok: true,
		warning: null,
		lines: [
			{
				label: "Stoichiometry",
				value: model.label
			},
			{
				label: "Relation",
				value: model.relation
			},
			{
				label: "Molar solubility s",
				value: `${formatSig(s, sigs)} mol/L`
			}
		],
		explain: KSP
	};
}
var SALT = {
	AB: {
		label: "AB (1:1)",
		relation: "Ksp = s²",
		solubility: (k) => Math.sqrt(k)
	},
	AB2: {
		label: "AB₂",
		relation: "Ksp = 4s³",
		solubility: (k) => Math.cbrt(k / 4)
	},
	A2B: {
		label: "A₂B",
		relation: "Ksp = 4s³",
		solubility: (k) => Math.cbrt(k / 4)
	},
	AB3: {
		label: "AB₃",
		relation: "Ksp = 27s⁴",
		solubility: (k) => (k / 27) ** .25
	},
	A2B3: {
		label: "A₂B₃",
		relation: "Ksp = 108s⁵",
		solubility: (k) => (k / 108) ** .2
	}
};
function solveRedox(reduction, other, electrons) {
	let eRed;
	let eOther;
	let n;
	try {
		eRed = readFinite(reduction, "first potential");
		eOther = readFinite(other, "second potential");
		n = readPositive(electrons, "electron count");
		if (!Number.isInteger(n)) throw new Error("Electron count has to be a whole number.");
	} catch (error) {
		return {
			ok: false,
			error: error instanceof Error ? error.message : "Bad input.",
			explain: REDOX
		};
	}
	const eCell = eRed - eOther;
	const deltaG = -n * FARADAY * eCell / 1e3;
	const sigA = countSignificantFigures(reduction);
	const sigB = countSignificantFigures(other);
	const sigs = eRed === 0 ? sigB : eOther === 0 ? sigA : Math.min(sigA, sigB);
	const direction = eCell > 0 ? "Spontaneous left-to-right under standard conditions, as you assigned the first couple." : eCell < 0 ? "Not spontaneous in the direction you wrote. The opposite direction is the spontaneous one under standard conditions." : "E°cell is zero at the precision of this subtraction. Standard conditions sit at equilibrium.";
	return {
		ok: true,
		warning: null,
		lines: [
			{
				label: "E°cell",
				value: `${formatSig(eCell, sigs)} V`
			},
			{
				label: "ΔG°",
				value: `${formatSig(deltaG, sigs)} kJ/mol`
			},
			{
				label: "Direction",
				value: direction
			}
		],
		explain: REDOX
	};
}
function quadraticPositive(K, C) {
	const disc = K * K + 4 * K * C;
	return (-K + Math.sqrt(disc)) / 2;
}
function readPositive(text, label) {
	const value = readFinite(text, label);
	if (value <= 0) throw new Error(`${label} has to be greater than zero.`);
	return value;
}
function readFinite(text, label) {
	const value = Number(text.trim().replace(/×10\^/, "e").replace("×", "e"));
	if (!Number.isFinite(value)) throw new Error(`Enter a number for ${label}.`);
	countSignificantFigures(text);
	return value;
}
var EXPLAIN = {
	equation: "n = m / M. Particles = n · N_A. Divide each reactant’s moles by its coefficient; the smallest quotient is the limiting extent. Theoretical moles of a product = extent · ν. Percent yield = 100 · actual mass / theoretical mass.",
	assumptions: [
		"The equation is balanced first if you did not balance it.",
		"Molar masses use the conventional atomic weights in this module. Where CIAAW publishes an interval, the abridged conventional value is used and the interval is not hidden on the element record.",
		"The theoretical yield assumes the reaction finishes and nothing else consumes the limiting reagent.",
		"Figures follow the masses you type. Trailing zeros count. N_A is exact and does not add uncertainty."
	],
	typical: "A textbook pair is 4.00 g of H₂ with 32.00 g of O₂ making water. Hydrogen runs out first. A real preparation lands below the theoretical mass.",
	why: "The reagent that runs out — not the one you weighed more of — sets the ceiling on the product."
};
function solveStoichiometry(input) {
	const balanced = balanceEquation(input.equation);
	if (!balanced.ok) return {
		ok: false,
		error: balanced.error,
		explain: EXPLAIN
	};
	const wanted = input.productFormula.replace(/\s+/g, "");
	const product = balanced.terms.find((t) => t.side === "product" && bareFormula(t.formula) === wanted);
	if (!product) return {
		ok: false,
		error: `“${input.productFormula}” is not a product of that equation.`,
		explain: EXPLAIN
	};
	const typed = new Map(input.amounts.map((a) => [a.formula.replace(/\s+/g, ""), a.massG.trim()]));
	const limiting = {
		formula: "",
		extent: Number.POSITIVE_INFINITY
	};
	const figures = [];
	const prepared = balanced.terms.map((term) => {
		const bare = bareFormula(term.formula);
		const molar = elementRepository.molarMass(bare);
		if (!molar) return {
			term,
			bare,
			error: `No embedded atomic weight covers every element in ${bare}. A mass is not invented.`
		};
		if (term.side === "product") return {
			term,
			bare,
			molar: molar.gramsPerMole,
			error: null
		};
		const text = typed.get(bare);
		if (!text) return {
			term,
			bare,
			error: `Enter a mass for ${bare}.`
		};
		const mass = Number(text);
		if (!Number.isFinite(mass) || mass < 0) return {
			term,
			bare,
			error: `“${text}” is not a mass in grams.`
		};
		const sigs = countSignificantFigures(text);
		figures.push(sigs);
		const moles = mass / molar.gramsPerMole;
		const extent = moles / term.coefficient;
		if (extent < limiting.extent) {
			limiting.formula = bare;
			limiting.extent = extent;
		}
		return {
			term,
			bare,
			molar: molar.gramsPerMole,
			mass,
			moles,
			sigs,
			error: null
		};
	});
	const problem = prepared.find((row) => row.error);
	if (problem?.error) return {
		ok: false,
		error: problem.error,
		explain: EXPLAIN
	};
	if (!Number.isFinite(limiting.extent)) return {
		ok: false,
		error: "No reactants to compare.",
		explain: EXPLAIN
	};
	let actual = null;
	let actualFigs = null;
	if (input.actualMassG && input.actualMassG.trim() !== "") {
		actual = Number(input.actualMassG);
		if (!Number.isFinite(actual) || actual < 0) return {
			ok: false,
			error: "Actual yield must be a mass in grams.",
			explain: EXPLAIN
		};
		actualFigs = countSignificantFigures(input.actualMassG);
	}
	const sigs = Math.min(...figures);
	const productMolar = prepared.find((row) => row.term === product);
	const molarMass = "molar" in (productMolar ?? {}) ? productMolar.molar : 0;
	const theoreticalMass = limiting.extent * product.coefficient * molarMass;
	const percent = actual === null ? null : actual / theoreticalMass * 100;
	const yieldFigs = actualFigs === null ? sigs : Math.min(sigs, actualFigs);
	return {
		ok: true,
		limitingFormula: limiting.formula,
		theoreticalMassG: theoreticalMass,
		theoreticalDisplay: `${formatSig(theoreticalMass, sigs)} g`,
		percentYield: percent,
		percentYieldDisplay: percent === null ? null : `${formatSig(percent, yieldFigs)} %`,
		rows: prepared.map((row) => {
			const molar = row.molar ?? 0;
			if (row.term.side === "reactant") {
				const moles = row.moles;
				const mass = row.mass;
				return {
					formula: row.bare,
					side: row.term.side,
					coefficient: row.term.coefficient,
					massG: mass,
					moles,
					particles: moles * AVOGADRO,
					massDisplay: `${formatSig(mass, sigs)} g`,
					molesDisplay: `${formatSig(moles, sigs)} mol`,
					particlesDisplay: formatSig(moles * AVOGADRO, sigs),
					role: row.bare === limiting.formula ? "limiting" : "excess"
				};
			}
			const moles = limiting.extent * row.term.coefficient;
			const mass = moles * molar;
			return {
				formula: row.bare,
				side: row.term.side,
				coefficient: row.term.coefficient,
				massG: mass,
				moles,
				particles: moles * AVOGADRO,
				massDisplay: `${formatSig(mass, sigs)} g`,
				molesDisplay: `${formatSig(moles, sigs)} mol`,
				particlesDisplay: formatSig(moles * AVOGADRO, sigs),
				role: row.term === product ? "chosen product" : "other product"
			};
		}),
		explain: EXPLAIN
	};
}
function bareFormula(formula) {
	return formula.replace(/\^\d*[+-]$/, "");
}
var ReactionSolver = class {
	balance(equation) {
		return balanceEquation(equation);
	}
	stoichiometry(input) {
		return solveStoichiometry(input);
	}
	weakAcid(concentration, ka) {
		return solveWeakAcid(concentration, ka);
	}
	weakBase(concentration, kb, kw = "1.0e-14") {
		return solveWeakBase(concentration, kb, kw);
	}
	solubility(ksp, salt) {
		return solveSolubility(ksp, salt);
	}
	redox(reductionPotential, otherReductionPotential, electrons) {
		return solveRedox(reductionPotential, otherReductionPotential, electrons);
	}
};
var reactionSolver = new ReactionSolver();
function Explain({ content }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "panel mt-4 p-4",
		"aria-label": "Explain",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "kicker",
				children: "Explain"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mt-1 text-lg",
				children: "What the number is doing"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
				className: "mt-3 space-y-3 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
						className: "text-brass",
						children: "Equation"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
						className: "text-pretty text-fg",
						children: content.equation
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
						className: "text-brass",
						children: "Assumptions"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "list-disc space-y-1 pl-4 text-pretty text-fg",
						children: content.assumptions.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: item }, item))
					}) })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
						className: "text-brass",
						children: "Typical values"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
						className: "text-pretty text-fg",
						children: content.typical
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
						className: "text-brass",
						children: "Why this matters"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
						className: "text-pretty text-fg",
						children: content.why
					})] })
				]
			})
		]
	});
}
function BenchPanel() {
	const [tab, setTab] = (0, import_react.useState)("balance");
	const [equation, setEquation] = (0, import_react.useState)("H2 + O2 -> H2O");
	const [balanced, setBalanced] = (0, import_react.useState)(() => reactionSolver.balance("H2 + O2 -> H2O"));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "max-w-xl text-pretty text-sm text-muted",
			children: "Put spaces around +. Charges look like SO4^2- or Fe^2+. The matrix method is used first. Oxidation numbers are the fallback."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "segment mt-4",
			role: "tablist",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"data-on": tab === "balance",
					onClick: () => setTab("balance"),
					children: "Balance"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"data-on": tab === "amounts",
					onClick: () => setTab("amounts"),
					children: "Amounts"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"data-on": tab === "equilibrium",
					onClick: () => setTab("equilibrium"),
					children: "Equilibrium"
				})
			]
		}),
		tab === "balance" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BalancePane, {
			equation,
			setEquation,
			result: balanced,
			setResult: setBalanced
		}) : null,
		tab === "amounts" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AmountsPane, { equation: balanced.ok ? balanced.equation : equation }) : null,
		tab === "equilibrium" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EquilibriumPane, {}) : null
	] });
}
function BalancePane({ equation, setEquation, result, setResult }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "field",
				children: ["Equation", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					value: equation,
					onChange: (event) => setEquation(event.target.value),
					spellCheck: false
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "btn btn-primary",
					onClick: () => setResult(reactionSolver.balance(equation)),
					children: "Balance"
				}), EXAMPLES.map((sample) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "btn",
					onClick: () => {
						setEquation(sample);
						setResult(reactionSolver.balance(sample));
					},
					children: sample
				}, sample))]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResultCard, { children: result.ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-display text-2xl text-pretty",
				children: formatBalanceEquation(result.equation)
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-sm text-muted",
				children: [
					"Method: ",
					result.method === "matrix" ? "matrix, atom and charge conservation" : "oxidation numbers, then conservation",
					result.redox ? ` · ${result.redox}` : ""
				]
			})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-danger",
				children: result.error
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Explain, { content: result.explain })
		]
	});
}
var EXAMPLES = [
	"H2 + O2 -> H2O",
	"C3H8 + O2 -> CO2 + H2O",
	"Al + HCl -> AlCl3 + H2",
	"KMnO4 + HCl -> KCl + MnCl2 + H2O + Cl2"
];
function AmountsPane({ equation }) {
	const balanced = (0, import_react.useMemo)(() => reactionSolver.balance(equation), [equation]);
	const reactants = balanced.ok ? balanced.terms.filter((term) => term.side === "reactant") : [];
	const products = balanced.ok ? balanced.terms.filter((term) => term.side === "product") : [];
	const [masses, setMasses] = (0, import_react.useState)({
		H2: "4.00",
		O2: "32.00"
	});
	const [product, setProduct] = (0, import_react.useState)(products[0]?.formula ?? "H2O");
	const [actual, setActual] = (0, import_react.useState)("30.0");
	const [result, setResult] = (0, import_react.useState)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-4",
		children: [
			!balanced.ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-danger",
				children: balanced.error
			}) : null,
			balanced.ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "num text-sm text-brass",
				children: formatBalanceEquation(balanced.equation)
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 grid gap-3",
				children: [
					reactants.map((term) => {
						const formula = bare(term.formula);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "field",
							children: [
								"Mass of ",
								prettifyFormula(formula),
								" (g)",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									inputMode: "decimal",
									value: masses[formula] ?? "",
									onChange: (event) => setMasses((prev) => ({
										...prev,
										[formula]: event.target.value
									}))
								})
							]
						}, formula);
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "field",
						children: ["Product for the yield", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: product,
							onChange: (event) => setProduct(event.target.value),
							children: products.map((term) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: term.formula,
								children: prettifyFormula(bare(term.formula))
							}, term.formula))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "field",
						children: ["Actual mass of that product (g), optional", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							inputMode: "decimal",
							value: actual,
							onChange: (event) => setActual(event.target.value)
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "btn btn-primary",
					disabled: !balanced.ok,
					onClick: () => {
						if (!balanced.ok) return;
						setResult(reactionSolver.stoichiometry({
							equation: balanced.equation,
							amounts: reactants.map((term) => ({
								formula: bare(term.formula),
								massG: masses[bare(term.formula)] ?? ""
							})),
							productFormula: bare(product),
							actualMassG: actual
						}));
					},
					children: "Calculate"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "btn",
					onClick: () => {
						setMasses({
							H2: "4.00",
							O2: "32.00"
						});
						setActual("30.0");
						setResult(reactionSolver.stoichiometry({
							equation: "2 H2 + O2 -> 2 H2O",
							amounts: [{
								formula: "H2",
								massG: "4.00"
							}, {
								formula: "O2",
								massG: "32.00"
							}],
							productFormula: "H2O",
							actualMassG: "30.0"
						}));
					},
					children: "Worked example"
				})]
			}),
			result ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResultCard, { children: result.ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Limiting reagent: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-brass",
					children: prettifyFormula(result.limitingFormula)
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "num mt-1",
					children: ["Theoretical mass ", result.theoreticalDisplay]
				}),
				result.percentYieldDisplay ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "num",
					children: ["Percent yield ", result.percentYieldDisplay]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-3",
					children: result.rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "data-row",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [prettifyFormula(row.formula), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mt-0.5 block text-2xs text-muted",
							children: row.role
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "num",
							children: [
								row.massDisplay,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mt-0.5 block text-muted",
									children: row.molesDisplay
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "mt-0.5 block text-muted",
									children: [row.particlesDisplay, " particles"]
								})
							]
						})]
					}, `${row.side}-${row.formula}`))
				})
			] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-danger",
				children: result.error
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Explain, { content: result.explain })] }) : null
		]
	});
}
function EquilibriumPane() {
	const [tab, setTab] = (0, import_react.useState)("acid");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "segment",
				role: "tablist",
				children: [
					["acid", "Weak acid"],
					["base", "Weak base"],
					["ksp", "Ksp"],
					["redox", "Redox"]
				].map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"data-on": tab === id,
					onClick: () => setTab(id),
					children: label
				}, id))
			}),
			tab === "acid" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AcidForm, {}) : null,
			tab === "base" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BaseForm, {}) : null,
			tab === "ksp" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KspForm, {}) : null,
			tab === "redox" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RedoxForm, {}) : null
		]
	});
}
function AcidForm() {
	const [c, setC] = (0, import_react.useState)("0.10");
	const [k, setK] = (0, import_react.useState)("1.8e-5");
	const [result, setResult] = (0, import_react.useState)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(EqForm, {
		result,
		onRun: () => setResult(reactionSolver.weakAcid(c, k)),
		presets: [{
			label: "0.10 M acetic, Ka 1.8e-5",
			run: () => apply("0.10", "1.8e-5")
		}],
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Num, {
			label: "Concentration (mol/L)",
			value: c,
			set: setC
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Num, {
			label: "Ka",
			value: k,
			set: setK
		})]
	});
	function apply(concentration, ka) {
		setC(concentration);
		setK(ka);
		setResult(reactionSolver.weakAcid(concentration, ka));
	}
}
function BaseForm() {
	const [c, setC] = (0, import_react.useState)("0.10");
	const [k, setK] = (0, import_react.useState)("1.8e-5");
	const [kw, setKw] = (0, import_react.useState)("1.0e-14");
	const [result, setResult] = (0, import_react.useState)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(EqForm, {
		result,
		onRun: () => setResult(reactionSolver.weakBase(c, k, kw)),
		presets: [{
			label: "0.10 M ammonia, Kb 1.8e-5",
			run: () => {
				setC("0.10");
				setK("1.8e-5");
				setResult(reactionSolver.weakBase("0.10", "1.8e-5", kw));
			}
		}],
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Num, {
				label: "Concentration (mol/L)",
				value: c,
				set: setC
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Num, {
				label: "Kb",
				value: k,
				set: setK
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Num, {
				label: "Kw",
				value: kw,
				set: setKw
			})
		]
	});
}
function KspForm() {
	const [ksp, setKsp] = (0, import_react.useState)("1.8e-10");
	const [salt, setSalt] = (0, import_react.useState)("AB");
	const [result, setResult] = (0, import_react.useState)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(EqForm, {
		result,
		onRun: () => setResult(reactionSolver.solubility(ksp, salt)),
		presets: [{
			label: "1:1, Ksp 1.8e-10",
			run: () => {
				setSalt("AB");
				setKsp("1.8e-10");
				setResult(reactionSolver.solubility("1.8e-10", "AB"));
			}
		}, {
			label: "CaF2 as AB2, Ksp 3.45e-11",
			run: () => {
				setSalt("AB2");
				setKsp("3.45e-11");
				setResult(reactionSolver.solubility("3.45e-11", "AB2"));
			}
		}],
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "field",
				children: ["Salt type", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					value: salt,
					onChange: (event) => setSalt(event.target.value),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "AB",
							children: "AB"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "AB2",
							children: "AB2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "A2B",
							children: "A2B"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "AB3",
							children: "AB3"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "A2B3",
							children: "A2B3"
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Num, {
				label: "Ksp",
				value: ksp,
				set: setKsp
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-2xs text-pretty text-muted",
				children: "The calcium fluoride figure is a commonly printed Ksp. Tables disagree past the first digits. Edit it."
			})
		]
	});
}
function RedoxForm() {
	const [a, setA] = (0, import_react.useState)("1.36");
	const [b, setB] = (0, import_react.useState)("0.00");
	const [n, setN] = (0, import_react.useState)("2");
	const [result, setResult] = (0, import_react.useState)(null);
	const go = (red, other, electrons) => {
		setA(red);
		setB(other);
		setN(electrons);
		setResult(reactionSolver.redox(red, other, electrons));
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(EqForm, {
		result,
		onRun: () => setResult(reactionSolver.redox(a, b, n)),
		presets: [{
			label: "Cl2/Cl- minus H+/H2",
			run: () => go("1.36", "0.00", "2")
		}, {
			label: "H+/H2 minus Na+/Na",
			run: () => go("0.00", "-2.71", "1")
		}],
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Num, {
				label: "E° of the reduction you want (V)",
				value: a,
				set: setA
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Num, {
				label: "E° of the other couple, as a reduction (V)",
				value: b,
				set: setB
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Num, {
				label: "Electrons, n",
				value: n,
				set: setN
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-2xs text-pretty text-muted",
				children: "Textbook aqueous potentials at 25 °C, rounded to 0.01 V: Cl2/Cl- +1.36, F2/F- +2.87, H+/H2 0, Na+/Na -2.71, Mg2+/Mg -2.37, Al3+/Al -1.66, K+/K -2.92, Ca2+/Ca -2.87."
			})
		]
	});
}
function EqForm({ children, presets, onRun, result }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-3",
				children
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "btn btn-primary",
					onClick: onRun,
					children: "Calculate"
				}), presets.map((preset) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "btn",
					onClick: preset.run,
					children: preset.label
				}, preset.label))]
			}),
			result ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResultCard, { children: result.ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [result.warning ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-2 text-sm text-pretty text-danger",
				children: result.warning
			}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: result.lines.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "data-row",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-muted",
					children: line.label
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "num text-pretty",
					children: line.value
				})]
			}, line.label)) })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-danger",
				children: result.error
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Explain, { content: result.explain })] }) : null
		]
	});
}
function Num({ label, value, set }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "field",
		children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			inputMode: "decimal",
			value,
			onChange: (event) => set(event.target.value)
		})]
	});
}
function ResultCard({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "panel mt-4 p-4",
		children
	});
}
function bare(formula) {
	return formula.replace(/\^\d*[+-]$/, "");
}
function BenchPage() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BenchPanel, {}) });
}
//#endregion
export { BenchPage as component };
