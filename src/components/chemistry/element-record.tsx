import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { isElementSymbol } from "@/chemistry/symbols";
import { elementRepository } from "@/chemistry/repository";
import type { ElementRecord, Quantity } from "@/chemistry/types";
import { CATEGORY_LABEL } from "./periodic-table";

export function ElementRecordView({ symbol }: { symbol: string }) {
  const element = elementRepository.getBySymbol(symbol);
  if (!element) {
    const known = isElementSymbol(symbol);
    return (
      <div>
        <Back />
        <h2 className="mt-3 text-2xl">{known ? symbol : "Unknown symbol"}</h2>
        <p className="mt-2 max-w-lg text-pretty text-sm text-muted">
          {known
            ? `${symbol} is a real element symbol. This module has no property record for it. Nothing is filled in.`
            : "That is not an element symbol, so there is no record to show."}
        </p>
      </div>
    );
  }
  return <RecordBody element={element} />;
}

function RecordBody({ element }: { element: ElementRecord }) {
  const visible = element.lines.filter((line) => line.region === "visible");
  return (
    <article>
      <Back />
      <header className="mt-3 flex items-end gap-4">
        <div className="tile size-20 min-h-0 text-center" data-cat={element.category}>
          <span className="num text-2xs">{element.z}</span>
          <span className="font-display text-4xl leading-none">{element.symbol}</span>
        </div>
        <div>
          <p className="kicker">{CATEGORY_LABEL[element.category]}</p>
          <h2 className="text-3xl">{element.name}</h2>
          <p className="text-sm text-muted">
            {element.tableRow != null
              ? `Period ${element.period} · f-block series · ${element.block} block · ${element.stateAtStp}`
              : `Period ${element.period} · group ${element.group} · ${element.block} block · ${element.stateAtStp}`}
          </p>
        </div>
      </header>
      <p className="mt-4 max-w-xl text-pretty text-fg">{element.summary}</p>

      <section className="panel mt-4 px-4">
        <Row label="Standard form" value={element.standardForm} />
        <Row
          label="Atomic weight"
          value={
            <>
              <span className="num">{element.atomicWeight.conventionalDisplay}</span>
              <span className="mt-1 block text-muted">
                {element.atomicWeight.conventionalValue == null
                  ? element.atomicWeight.source
                  : `Conventional value for arithmetic.${
                      element.atomicWeight.interval
                        ? ` CIAAW interval [${element.atomicWeight.interval[0]}, ${element.atomicWeight.interval[1]}].`
                        : element.atomicWeight.uncertaintyNote
                          ? ` Standard weight ${element.atomicWeight.uncertaintyNote}.`
                          : ""
                    }`}
              </span>
            </>
          }
        />
        <Row label="Configuration" value={<span className="num">{element.electronConfiguration}</span>} />
        <Row
          label="Oxidation states"
          value={
            element.oxidationStates.length === 0
              ? "Not stated. This bench does not fill the gap."
              : element.oxidationStates
                  .map((state) => `${state.value > 0 ? "+" : ""}${state.value}${state.common ? "" : " (less common)"}`)
                  .join(", ")
          }
        />
        <Row
          label="Electronegativity"
          value={
            element.electronegativityPauling ? (
              <span className="num">{element.electronegativityPauling.display} Pauling</span>
            ) : (
              "Not assigned on the Pauling scale used here."
            )
          }
        />
        <Row
          label="Ionization"
          value={
            <ul>
              {element.ionizationEnergies.map((entry) => (
                <li key={entry.order} className="num">
                  {ordinal(entry.order)} {entry.display} eV
                </li>
              ))}
            </ul>
          }
        />
        <Row
          label="Radii"
          value={
            element.radii.length === 0 ? (
              "None embedded."
            ) : (
              <ul>
                {element.radii.map((radius) => (
                  <li key={radius.display}>
                    <span className="num">{radius.display}</span>
                    <span className="text-muted"> — {radius.note}</span>
                  </li>
                ))}
              </ul>
            )
          }
        />
        <QuantityRow label="Density" quantity={element.density} />
        <QuantityRow label="Melting" quantity={element.melting} />
        <QuantityRow label="Boiling" quantity={element.boiling} />
        {element.thermalNote ? <Row label="Thermal note" value={element.thermalNote} /> : null}
        <Row label="Discovery" value={element.discovery} />
      </section>

      <section className="panel mt-4 p-4">
        <h3 className="text-lg">Isotopes</h3>
        <p className="text-2xs text-muted">Stable or common only. Abundances that vary are not printed as fake constants.</p>
        <ul className="mt-2">
          {element.isotopes.map((isotope) => (
            <li key={isotope.massNumber} className="data-row">
              <span className="num text-fg">
                {element.symbol}-{isotope.massNumber}
              </span>
              <span>
                {isotope.abundanceDisplay}
                <span className="mt-0.5 block text-muted">Half-life: {isotope.halfLife}</span>
                {isotope.note ? <span className="mt-0.5 block text-muted">{isotope.note}</span> : null}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="panel mt-4 p-4">
        <h3 className="text-lg">Spectrum and flame</h3>
        <p className="mt-1 text-sm text-pretty text-muted">{element.spectrumNote}</p>
        {visible.length > 0 ? (
          <div className="spectrum mt-3" aria-hidden>
            {visible.map((line) => (
              <i
                key={line.display}
                style={{ left: `${((line.wavelengthNm - 380) / (750 - 380)) * 100}%` }}
                title={line.display}
              />
            ))}
          </div>
        ) : null}
        <ul className="mt-3 text-sm">
          {element.lines.length === 0 ? (
            <li className="text-muted">No line is listed. Inventing one would be worse than the gap.</li>
          ) : (
            element.lines.map((line) => (
              <li key={line.display} className="num flex justify-between gap-3 border-t border-line py-2">
                <span>{line.display}</span>
                <span className="text-right text-muted">
                  {line.region} · {line.assignment}
                </span>
              </li>
            ))
          )}
        </ul>
        <div className="mt-3 flex items-center gap-3">
          {element.flame.swatch ? (
            <span className="size-8 rounded-full border border-line" style={{ background: element.flame.swatch }} />
          ) : null}
          <p className="text-sm text-pretty">
            <span className="text-brass">{element.flame.name ?? "No flame color"}</span>
            <span className="mt-0.5 block text-muted">{element.flame.note}</span>
          </p>
        </div>
        <p className="mt-3 text-2xs text-pretty text-muted">
          The strip is a display of wavelength, not a measured spectrum. Swatches are names of colors, not chromaticity data.
          Ionization energies are NIST values in eV. Radii carry their own sources on each line.
        </p>
      </section>
    </article>
  );
}

function QuantityRow({ label, quantity }: { label: string; quantity: Quantity | null }) {
  if (!quantity) return <Row label={label} value="Not stated. This bench does not fill the gap." />;
  const celsius = quantity.unit === "K" && quantity.value !== null ? kelvinNote(quantity) : null;
  return (
    <Row
      label={label}
      value={
        <>
          <span className="num">{quantity.display}</span>
          {quantity.unit && !quantity.display.includes(quantity.unit) ? ` ${quantity.unit}` : ""}
          {celsius ? <span className="text-muted"> · {celsius}</span> : null}
          {quantity.conditions ? <span className="mt-1 block text-muted">{quantity.conditions}</span> : null}
          {quantity.source !== quantity.conditions ? <span className="mt-1 block text-muted">{quantity.source}</span> : null}
        </>
      }
    />
  );
}

function kelvinNote(quantity: Quantity): string {
  if (quantity.value === null) return "";
  const c = quantity.value - 273.15;
  const approx = quantity.display.includes("≈");
  const text = Number.isInteger(quantity.value) ? String(Math.round(c)) : c.toFixed(2);
  return `${approx ? "≈ " : ""}${text} °C, converted from the kelvin figure`;
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="data-row">
      <div className="text-muted">{label}</div>
      <div className="text-pretty text-fg">{value}</div>
    </div>
  );
}

function Back() {
  return (
    <Link to="/" className="inline-flex min-h-11 items-center gap-1 text-sm text-brass">
      <ArrowLeft size={16} aria-hidden />
      Table
    </Link>
  );
}

function ordinal(order: number): string {
  if (order === 1) return "1st";
  if (order === 2) return "2nd";
  if (order === 3) return "3rd";
  return `${order}th`;
}
