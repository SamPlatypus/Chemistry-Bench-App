import { S as require_jsx_runtime, b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as moleculeRepository, n as Shell, r as elementRepository } from "./shell-DTU-XRAZ.mjs";
import { i as prettifyFormula } from "./sigfig-3uwimmPU.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/molecules-CyDK-Xdf.js
var import_jsx_runtime = require_jsx_runtime();
function MoleculesPage() {
	const molecules = moleculeRepository.list();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "max-w-xl text-pretty text-sm text-muted",
		children: [molecules.length, " models. Lengths are measured from the model, not typed twice."]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "mt-4 grid gap-2",
		children: molecules.map((molecule) => {
			const bare = molecule.formula.replace(/\^\d*[+-]$/, "");
			const mass = elementRepository.molarMass(bare);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/molecule/$id",
				params: { id: molecule.id },
				className: "panel flex min-h-14 items-center justify-between gap-3 px-4 py-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block text-fg",
					children: molecule.name
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "num text-sm text-muted",
					children: prettifyFormula(molecule.formula)
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "num text-right text-sm text-brass",
					children: mass ? `${mass.gramsPerMole.toFixed(3)} g/mol` : molecule.kind
				})]
			}) }, molecule.id);
		})
	})] });
}
//#endregion
export { MoleculesPage as component };
