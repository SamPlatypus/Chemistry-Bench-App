import { S as require_jsx_runtime, b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as ArrowLeft } from "../_libs/lucide-react.mjs";
import { i as isElementSymbol, n as Shell, r as elementRepository } from "./shell-DTU-XRAZ.mjs";
import { t as CATEGORY_LABEL } from "./periodic-table-CvjMibby.mjs";
import { r as Route$1 } from "./router-K6RoiXeF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/element._symbol-5rcoCEsn.js
var import_jsx_runtime = require_jsx_runtime();
function ElementRecordView({ symbol }) {
	const element = elementRepository.getBySymbol(symbol);
	if (!element) {
		const known = isElementSymbol(symbol);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Back, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mt-3 text-2xl",
				children: known ? symbol : "Unknown symbol"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 max-w-lg text-pretty text-sm text-muted",
				children: known ? `${symbol} is a real element symbol. This module has no property record for it. Nothing is filled in.` : "That is not an element symbol, so there is no record to show."
			})
		] });
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RecordBody, { element });
}
function RecordBody({ element }) {
	const visible = element.lines.filter((line) => line.region === "visible");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Back, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "mt-3 flex items-end gap-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "tile size-20 min-h-0 text-center",
				"data-cat": element.category,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "num text-2xs",
					children: element.z
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-display text-4xl leading-none",
					children: element.symbol
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "kicker",
					children: CATEGORY_LABEL[element.category]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-3xl",
					children: element.name
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted",
					children: [
						"Period ",
						element.period,
						" · group ",
						element.group,
						" · ",
						element.block,
						" block · ",
						element.stateAtStp
					]
				})
			] })]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-4 max-w-xl text-pretty text-fg",
			children: element.summary
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "panel mt-4 px-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
					label: "Standard form",
					value: element.standardForm
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
					label: "Atomic weight",
					value: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "num",
						children: element.atomicWeight.conventionalDisplay
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-1 block text-muted",
						children: element.atomicWeight.conventionalValue == null ? element.atomicWeight.source : `Conventional value for arithmetic.${element.atomicWeight.interval ? ` CIAAW interval [${element.atomicWeight.interval[0]}, ${element.atomicWeight.interval[1]}].` : element.atomicWeight.uncertaintyNote ? ` Standard weight ${element.atomicWeight.uncertaintyNote}.` : ""}`
					})] })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
					label: "Configuration",
					value: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "num",
						children: element.electronConfiguration
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
					label: "Oxidation states",
					value: element.oxidationStates.map((state) => `${state.value > 0 ? "+" : ""}${state.value}${state.common ? "" : " (less common)"}`).join(", ")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
					label: "Electronegativity",
					value: element.electronegativityPauling ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "num",
						children: [element.electronegativityPauling.display, " Pauling"]
					}) : "Not assigned on the Pauling scale used here."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
					label: "Ionization",
					value: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: element.ionizationEnergies.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "num",
						children: [
							ordinal(entry.order),
							" ",
							entry.display,
							" eV"
						]
					}, entry.order)) })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
					label: "Radii",
					value: element.radii.length === 0 ? "None embedded." : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: element.radii.map((radius) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "num",
						children: radius.display
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-muted",
						children: [" — ", radius.note]
					})] }, radius.display)) })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuantityRow, {
					label: "Density",
					quantity: element.density
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuantityRow, {
					label: "Melting",
					quantity: element.melting
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuantityRow, {
					label: "Boiling",
					quantity: element.boiling
				}),
				element.thermalNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
					label: "Thermal note",
					value: element.thermalNote
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
					label: "Discovery",
					value: element.discovery
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "panel mt-4 p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-lg",
					children: "Isotopes"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-2xs text-muted",
					children: "Stable or common only. Abundances that vary are not printed as fake constants."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-2",
					children: element.isotopes.map((isotope) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "data-row",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "num text-fg",
							children: [
								element.symbol,
								"-",
								isotope.massNumber
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							isotope.abundanceDisplay,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "mt-0.5 block text-muted",
								children: ["Half-life: ", isotope.halfLife]
							}),
							isotope.note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mt-0.5 block text-muted",
								children: isotope.note
							}) : null
						] })]
					}, isotope.massNumber))
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "panel mt-4 p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-lg",
					children: "Spectrum and flame"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-pretty text-muted",
					children: element.spectrumNote
				}),
				visible.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "spectrum mt-3",
					"aria-hidden": true,
					children: visible.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
						style: { left: `${(line.wavelengthNm - 380) / 370 * 100}%` },
						title: line.display
					}, line.display))
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-3 text-sm",
					children: element.lines.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "text-muted",
						children: "No line is listed. Inventing one would be worse than the gap."
					}) : element.lines.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "num flex justify-between gap-3 border-t border-line py-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: line.display }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-right text-muted",
							children: [
								line.region,
								" · ",
								line.assignment
							]
						})]
					}, line.display))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 flex items-center gap-3",
					children: [element.flame.swatch ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "size-8 rounded-full border border-line",
						style: { background: element.flame.swatch }
					}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-pretty",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-brass",
							children: element.flame.name ?? "No flame color"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mt-0.5 block text-muted",
							children: element.flame.note
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-2xs text-pretty text-muted",
					children: "The strip is a display of wavelength, not a measured spectrum. Swatches are names of colors, not chromaticity data. Ionization energies are NIST values in eV. Radii carry their own sources on each line."
				})
			]
		})
	] });
}
function QuantityRow({ label, quantity }) {
	if (!quantity) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
		label,
		value: "Not stated. This bench does not fill the gap."
	});
	const celsius = quantity.unit === "K" && quantity.value !== null ? kelvinNote(quantity) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
		label,
		value: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "num",
				children: quantity.display
			}),
			quantity.unit && !quantity.display.includes(quantity.unit) ? ` ${quantity.unit}` : "",
			celsius ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "text-muted",
				children: [" · ", celsius]
			}) : null,
			quantity.conditions ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "mt-1 block text-muted",
				children: quantity.conditions
			}) : null,
			quantity.source !== quantity.conditions ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "mt-1 block text-muted",
				children: quantity.source
			}) : null
		] })
	});
}
function kelvinNote(quantity) {
	if (quantity.value === null) return "";
	const c = quantity.value - 273.15;
	const approx = quantity.display.includes("≈");
	const text = Number.isInteger(quantity.value) ? String(Math.round(c)) : c.toFixed(2);
	return `${approx ? "≈ " : ""}${text} °C, converted from the kelvin figure`;
}
function Row({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "data-row",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "text-muted",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "text-pretty text-fg",
			children: value
		})]
	});
}
function Back() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/",
		className: "inline-flex min-h-11 items-center gap-1 text-sm text-brass",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
			size: 16,
			"aria-hidden": true
		}), "Table"]
	});
}
function ordinal(order) {
	if (order === 1) return "1st";
	if (order === 2) return "2nd";
	if (order === 3) return "3rd";
	return `${order}th`;
}
function ElementPage() {
	const { symbol } = Route$1.useParams();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ElementRecordView, { symbol }) });
}
//#endregion
export { ElementPage as component };
