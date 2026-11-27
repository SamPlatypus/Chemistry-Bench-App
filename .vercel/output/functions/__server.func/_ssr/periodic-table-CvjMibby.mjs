import { i as __toESM } from "../_runtime.mjs";
import { J as require_react, S as require_jsx_runtime, b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { r as elementRepository } from "./shell-DTU-XRAZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/periodic-table-CvjMibby.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var CATEGORY_LABEL = {
	hydrogen: "Hydrogen",
	"alkali-metal": "Alkali metal",
	"alkaline-earth": "Alkaline earth",
	"transition-metal": "Transition metal",
	"post-transition-metal": "Post-transition",
	metalloid: "Metalloid",
	nonmetal: "Nonmetal",
	halogen: "Halogen",
	"noble-gas": "Noble gas"
};
function PeriodicTable() {
	const elements = elementRepository.list();
	const [query, setQuery] = (0, import_react.useState)("");
	const matches = (0, import_react.useMemo)(() => new Set(elementRepository.search(query).map((el) => el.symbol)), [query]);
	const bySeat = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const element of elements) map.set(`${element.period}:${element.group}`, element);
		return map;
	}, [elements]);
	const categories = [...new Set(elements.map((el) => el.category))];
	const periods = Array.from({ length: Math.max(...elements.map((el) => el.period)) }, (_, index) => index + 1);
	const first = elements[0];
	const last = elements[elements.length - 1];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "max-w-xl text-pretty text-sm text-muted",
			children: [
				"Records run from ",
				first?.name.toLowerCase(),
				" through ",
				last?.name.toLowerCase(),
				". Empty seats have no record. They are left blank on purpose."
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
			className: "field mt-4 max-w-md",
			children: ["Find", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				value: query,
				onChange: (event) => setQuery(event.target.value),
				placeholder: "Symbol, name, or number",
				inputMode: "search"
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-3 flex flex-wrap gap-2",
			children: categories.map((category) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "inline-flex items-center gap-1.5 text-2xs text-muted",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
					className: "tile inline-block size-3 min-h-0 rounded-sm",
					"data-cat": category
				}), CATEGORY_LABEL[category]]
			}, category))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-3 text-2xs text-muted",
			children: "Swipe sideways. Each cell is a real element in this module."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-2 overflow-x-auto pb-2",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ptable",
				role: "grid",
				"aria-label": `Periodic table, ${first?.name ?? "start"} through ${last?.name ?? "end"}`,
				children: periods.flatMap((period) => Array.from({ length: 18 }, (_, index) => {
					const group = index + 1;
					const element = bySeat.get(`${period}:${group}`);
					if (!element) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "seat",
						"aria-hidden": true
					}, `${period}-${group}`);
					const dim = query.trim().length > 0 && !matches.has(element.symbol);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/element/$symbol",
						params: { symbol: element.symbol },
						className: "tile",
						"data-cat": element.category,
						"data-dim": dim,
						role: "gridcell",
						"aria-label": `${element.name}, atomic number ${element.z}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "num text-2xs leading-none",
								children: element.z
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-display text-lg leading-none",
								children: element.symbol
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "num text-2xs leading-none",
								children: element.atomicWeight.conventionalDisplay
							})
						]
					}, element.symbol);
				}))
			})
		})
	] });
}
//#endregion
export { PeriodicTable as n, CATEGORY_LABEL as t };
