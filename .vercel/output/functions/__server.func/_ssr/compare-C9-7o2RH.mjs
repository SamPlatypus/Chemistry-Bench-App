import { i as __toESM } from "../_runtime.mjs";
import { J as require_react, S as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as moleculeRepository, n as Shell, r as elementRepository } from "./shell-DTU-XRAZ.mjs";
import { i as prettifyFormula } from "./sigfig-3uwimmPU.mjs";
import { t as CATEGORY_LABEL } from "./periodic-table-CvjMibby.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/compare-C9-7o2RH.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ComparePanel() {
	const elements = elementRepository.list();
	const molecules = moleculeRepository.list();
	const [mode, setMode] = (0, import_react.useState)("elements");
	const [left, setLeft] = (0, import_react.useState)(elements[0]?.symbol ?? "H");
	const [right, setRight] = (0, import_react.useState)(elements[7]?.symbol ?? "O");
	const [molLeft, setMolLeft] = (0, import_react.useState)(molecules[9]?.id ?? "h2o");
	const [molRight, setMolRight] = (0, import_react.useState)(molecules[13]?.id ?? "co2");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "segment",
		role: "tablist",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			"data-on": mode === "elements",
			onClick: () => setMode("elements"),
			children: "Elements"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			"data-on": mode === "molecules",
			onClick: () => setMode("molecules"),
			children: "Molecules"
		})]
	}), mode === "elements" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pair, {
		left,
		right,
		setLeft,
		setRight,
		options: elements.map((element) => ({
			id: element.symbol,
			label: `${element.symbol} · ${element.name}`
		})),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ElementColumns, {
			left: elementRepository.getBySymbol(left),
			right: elementRepository.getBySymbol(right)
		})
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pair, {
		left: molLeft,
		right: molRight,
		setLeft: setMolLeft,
		setRight: setMolRight,
		options: molecules.map((molecule) => ({
			id: molecule.id,
			label: `${molecule.name}`
		})),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoleculeColumns, {
			leftId: molLeft,
			rightId: molRight
		})
	})] });
}
function Pair({ left, right, setLeft, setRight, options, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid grid-cols-2 gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "field",
				children: ["Left", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					value: left,
					onChange: (event) => setLeft(event.target.value),
					children: options.map((option) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: option.id,
						children: option.label
					}, option.id))
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "field",
				children: ["Right", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					value: right,
					onChange: (event) => setRight(event.target.value),
					children: options.map((option) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: option.id,
						children: option.label
					}, option.id))
				})]
			})]
		}), children]
	});
}
function ElementColumns({ left, right }) {
	if (!left || !right) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "mt-4 text-muted",
		children: "Pick two elements that are in this module."
	});
	const rows = [
		{
			label: "Category",
			a: CATEGORY_LABEL[left.category],
			b: CATEGORY_LABEL[right.category]
		},
		{
			label: "Atomic weight",
			a: weight(left),
			b: weight(right)
		},
		{
			label: "Configuration",
			a: left.electronConfiguration,
			b: right.electronConfiguration
		},
		{
			label: "Electronegativity",
			a: left.electronegativityPauling?.display ?? "not assigned",
			b: right.electronegativityPauling?.display ?? "not assigned"
		},
		{
			label: "1st ionization",
			a: `${left.ionizationEnergies[0]?.display ?? "—"} eV`,
			b: `${right.ionizationEnergies[0]?.display ?? "—"} eV`
		},
		{
			label: "Density",
			a: left.density.display,
			b: right.density.display
		},
		{
			label: "Melting",
			a: left.melting?.display ?? "not stated",
			b: right.melting?.display ?? "not stated"
		},
		{
			label: "Boiling",
			a: left.boiling?.display ?? "not stated",
			b: right.boiling?.display ?? "not stated"
		},
		{
			label: "Flame",
			a: left.flame.name ?? "none listed",
			b: right.flame.name ?? "none listed"
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "panel mt-4 px-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid grid-cols-2 gap-3 py-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-2xl",
				children: left.symbol
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-2xl",
				children: right.symbol
			})]
		}), rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "border-t border-line py-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-2xs text-muted",
				children: row.label
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-1 grid grid-cols-2 gap-3 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "num text-pretty break-words",
					children: row.a
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "num text-pretty break-words",
					children: row.b
				})]
			})]
		}, row.label))]
	});
}
function weight(element) {
	const interval = element.atomicWeight.interval ? ` [${element.atomicWeight.interval[0]}, ${element.atomicWeight.interval[1]}]` : "";
	return `${element.atomicWeight.conventionalDisplay}${interval}`;
}
function MoleculeColumns({ leftId, rightId }) {
	const left = (0, import_react.useMemo)(() => moleculeRepository.get(leftId), [leftId]);
	const right = (0, import_react.useMemo)(() => moleculeRepository.get(rightId), [rightId]);
	if (!left || !right) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "mt-4 text-muted",
		children: "Those models are not loaded."
	});
	const mass = (id, formula) => {
		const bare = formula.replace(/\^\d*[+-]$/, "");
		const molar = elementRepository.molarMass(bare);
		return molar ? `${molar.gramsPerMole.toFixed(3)} g/mol` : "no embedded weights";
	};
	const bondLine = (item) => item.bonds.map((bond) => `${item.atoms[bond.a].symbol}–${item.atoms[bond.b].symbol} ${bond.lengthAngstrom.toFixed(3)} Å`).join("; ");
	const angleLine = (item) => {
		const seen = /* @__PURE__ */ new Set();
		return item.angles.filter((angle) => {
			const key = `${angle.label}:${angle.degrees.toFixed(1)}`;
			if (seen.has(key)) return false;
			seen.add(key);
			return true;
		}).map((angle) => `${angle.label} ${angle.degrees.toFixed(1)}°`).join("; ") || "none";
	};
	const rows = [
		{
			label: "Formula",
			a: prettifyFormula(left.formula),
			b: prettifyFormula(right.formula)
		},
		{
			label: "Charge",
			a: String(left.charge),
			b: String(right.charge)
		},
		{
			label: "Molar mass",
			a: mass(left.id, left.formula),
			b: mass(right.id, right.formula)
		},
		{
			label: "Bonds",
			a: bondLine(left),
			b: bondLine(right)
		},
		{
			label: "Angles",
			a: angleLine(left),
			b: angleLine(right)
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "panel mt-4 px-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid grid-cols-2 gap-3 py-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-xl",
				children: left.name
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-xl",
				children: right.name
			})]
		}), rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "border-t border-line py-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-2xs text-muted",
				children: row.label
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-1 grid grid-cols-2 gap-3 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "num text-pretty break-words",
					children: row.a
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "num text-pretty break-words",
					children: row.b
				})]
			})]
		}, row.label))]
	});
}
function ComparePage() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ComparePanel, {}) });
}
//#endregion
export { ComparePage as component };
