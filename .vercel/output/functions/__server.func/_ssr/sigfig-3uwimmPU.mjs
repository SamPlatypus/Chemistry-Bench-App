//#region node_modules/.nitro/vite/services/ssr/assets/sigfig-3uwimmPU.js
/**
* Significant-figure rules this bench actually applies.
* Trailing zeros in a plain integer are treated as significant, because guessing
* whether "100" means one or three figures would invent precision. Write 1×10²
* (or 1e2) when only one figure is meant.
*/
function countSignificantFigures(raw) {
	const match = raw.trim().replace(/×/g, "e").replace(/\s+/g, "").replace(/x10\^/i, "e").match(/^([+-]?)(\d+(?:\.\d+)?)(?:e([+-]?\d+))?$/i);
	if (!match) throw new Error(`“${raw}” is not a plain number.`);
	let digits = match[2].replace(".", "");
	digits = digits.replace(/^0+/, "");
	if (digits.length === 0) return 1;
	return digits.length;
}
/** Format a finite number to a fixed number of significant figures. No recursive formatting. */
function formatSig(value, sigs) {
	if (!Number.isFinite(value)) return "—";
	const figures = Math.max(1, Math.min(8, Math.floor(sigs)));
	if (value === 0) return "0";
	const sign = value < 0 ? "−" : "";
	const abs = Math.abs(value);
	let exp = Math.floor(Math.log10(abs));
	if (!Number.isFinite(exp)) return "0";
	let mantissa = abs / 10 ** exp;
	const factor = 10 ** (figures - 1);
	let rounded = Math.round(mantissa * factor) / factor;
	if (rounded >= 10) {
		rounded /= 10;
		exp += 1;
	}
	const digits = rounded.toFixed(figures - 1).replace(".", "");
	if (exp >= -3 && exp <= 5) return sign + placeDecimal(digits, exp);
	return `${sign}${rounded.toFixed(Math.max(0, figures - 1))}×10${superscript(String(exp))}`;
}
function placeDecimal(digits, exp) {
	const point = exp + 1;
	if (point >= digits.length) return digits + "0".repeat(point - digits.length);
	if (point <= 0) return `0.${"0".repeat(-point)}${digits}`;
	const frac = digits.slice(point);
	return frac.length === 0 ? digits.slice(0, point) : `${digits.slice(0, point)}.${frac}`;
}
var SUP = {
	"0": "⁰",
	"1": "¹",
	"2": "²",
	"3": "³",
	"4": "⁴",
	"5": "⁵",
	"6": "⁶",
	"7": "⁷",
	"8": "⁸",
	"9": "⁹",
	"-": "⁻",
	"+": ""
};
function superscript(value) {
	return [...value].map((ch) => SUP[ch] ?? ch).join("");
}
var SUB = {
	"0": "₀",
	"1": "₁",
	"2": "₂",
	"3": "₃",
	"4": "₄",
	"5": "₅",
	"6": "₆",
	"7": "₇",
	"8": "₈",
	"9": "₉"
};
function subscriptDigits(value) {
	return [...value].map((ch) => SUB[ch] ?? ch).join("");
}
/** Subscript atom counts inside a formula. Coefficients and the arrow are left alone. */
function prettifyEquation(equation) {
	return equation.replace(/[A-Z][a-z]?\d+|\(\d+\)|\d+(?=\))/g, (token) => token.replace(/\d+/g, (d) => subscriptDigits(d)));
}
function prettifyFormula(formula) {
	const charge = formula.match(/\^(\d*)([+-])$/);
	const prettyBody = (charge ? formula.slice(0, charge.index) : formula).replace(/\d+/g, (d) => subscriptDigits(d));
	if (!charge) return prettyBody;
	const n = charge[1];
	const sign = charge[2] === "+" ? "⁺" : "⁻";
	return `${prettyBody}${n ? superscript(n) : ""}${sign}`;
}
//#endregion
export { prettifyFormula as i, formatSig as n, prettifyEquation as r, countSignificantFigures as t };
