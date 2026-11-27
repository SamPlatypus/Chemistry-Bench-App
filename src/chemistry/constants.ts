/**
 * Physical constants this bench is willing to stand behind.
 * Exact SI values are products of definitions. Derived displays are rounded on purpose.
 */

/** Exact since the 2019 SI. */
export const ELEMENTARY_CHARGE_C = 1.602176634e-19;
/** Exact since the 2019 SI. Unit: mol⁻¹. */
export const AVOGADRO = 6.02214076e23;
/** Exact: e · N_A. Float64 is ample for the digits we report. Unit: C mol⁻¹. */
export const FARADAY = ELEMENTARY_CHARGE_C * AVOGADRO;
/** Exact derived gas constant. Unit: J mol⁻¹ K⁻¹. */
export const GAS_CONSTANT = 8.314462618;
/** Conventional teaching value of Kw at 25 °C, not the full temperature function. */
export const KW_25_CONVENTIONAL = 1.0e-14;

export const CONSTANT_NOTES = {
  avogadro: "6.02214076×10²³ mol⁻¹, exact by the 2019 SI definition.",
  faraday: "F = e·N_A, exact. Shown as 96485.3321 C mol⁻¹ when a rounded figure is enough.",
  kw: "1.0×10⁻¹⁴ is the conventional 25 °C value used in introductory calculations. The measured Kw is within a percent of that.",
} as const;

/**
 * pH is a logarithm. Two significant figures in Ka do not justify three decimals of pH.
 * Two sig figs → two decimal places. Three or more → three decimal places.
 */
export function phDecimals(significantFigures: number): number {
  return significantFigures >= 3 ? 3 : 2;
}

/** Below this [H⁺] or [OH⁻], water's own ions are no longer a small correction. */
export const WATER_CORRECTION_THRESHOLD = 1e-6;

/** The x << C shortcut is reported as acceptable inside this relative error. */
export const APPROXIMATION_TOLERANCE = 0.05;
