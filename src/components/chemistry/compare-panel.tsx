import { useMemo, useState, type ReactNode } from "react";
import { elementRepository, moleculeRepository } from "@/chemistry/repository";
import { prettifyFormula } from "@/chemistry/sigfig";
import type { ElementRecord } from "@/chemistry/types";
import { CATEGORY_LABEL } from "./periodic-table";

type Mode = "elements" | "molecules";

export function ComparePanel() {
  const elements = elementRepository.list();
  const molecules = moleculeRepository.list();
  const [mode, setMode] = useState<Mode>("elements");
  const [left, setLeft] = useState(elements[0]?.symbol ?? "H");
  const [right, setRight] = useState(elements[7]?.symbol ?? "O");
  const [molLeft, setMolLeft] = useState(molecules[9]?.id ?? "h2o");
  const [molRight, setMolRight] = useState(molecules[13]?.id ?? "co2");

  return (
    <div>
      <div className="segment" role="tablist">
        <button type="button" data-on={mode === "elements"} onClick={() => setMode("elements")}>Elements</button>
        <button type="button" data-on={mode === "molecules"} onClick={() => setMode("molecules")}>Molecules</button>
      </div>
      {mode === "elements" ? (
        <Pair
          left={left}
          right={right}
          setLeft={setLeft}
          setRight={setRight}
          options={elements.map((element) => ({ id: element.symbol, label: `${element.symbol} · ${element.name}` }))}
        >
          <ElementColumns left={elementRepository.getBySymbol(left)} right={elementRepository.getBySymbol(right)} />
        </Pair>
      ) : (
        <Pair
          left={molLeft}
          right={molRight}
          setLeft={setMolLeft}
          setRight={setMolRight}
          options={molecules.map((molecule) => ({ id: molecule.id, label: `${molecule.name}` }))}
        >
          <MoleculeColumns leftId={molLeft} rightId={molRight} />
        </Pair>
      )}
    </div>
  );
}

function Pair({
  left,
  right,
  setLeft,
  setRight,
  options,
  children,
}: {
  left: string;
  right: string;
  setLeft: (value: string) => void;
  setRight: (value: string) => void;
  options: { id: string; label: string }[];
  children: ReactNode;
}) {
  return (
    <div className="mt-4">
      <div className="grid grid-cols-2 gap-3">
        <label className="field">
          Left
          <select value={left} onChange={(event) => setLeft(event.target.value)}>
            {options.map((option) => (
              <option key={option.id} value={option.id}>{option.label}</option>
            ))}
          </select>
        </label>
        <label className="field">
          Right
          <select value={right} onChange={(event) => setRight(event.target.value)}>
            {options.map((option) => (
              <option key={option.id} value={option.id}>{option.label}</option>
            ))}
          </select>
        </label>
      </div>
      {children}
    </div>
  );
}

function ElementColumns({ left, right }: { left: ElementRecord | undefined; right: ElementRecord | undefined }) {
  if (!left || !right) return <p className="mt-4 text-muted">Pick two elements that are in this module.</p>;
  const rows: { label: string; a: string; b: string }[] = [
    { label: "Category", a: CATEGORY_LABEL[left.category], b: CATEGORY_LABEL[right.category] },
    { label: "Atomic weight", a: weight(left), b: weight(right) },
    { label: "Configuration", a: left.electronConfiguration, b: right.electronConfiguration },
    { label: "Electronegativity", a: left.electronegativityPauling?.display ?? "not assigned", b: right.electronegativityPauling?.display ?? "not assigned" },
    { label: "1st ionization", a: `${left.ionizationEnergies[0]?.display ?? "—"} eV`, b: `${right.ionizationEnergies[0]?.display ?? "—"} eV` },
    { label: "Density", a: left.density?.display ?? "not stated", b: right.density?.display ?? "not stated" },
    { label: "Melting", a: left.melting?.display ?? "not stated", b: right.melting?.display ?? "not stated" },
    { label: "Boiling", a: left.boiling?.display ?? "not stated", b: right.boiling?.display ?? "not stated" },
    { label: "Flame", a: left.flame.name ?? "none listed", b: right.flame.name ?? "none listed" },
  ];
  return (
    <section className="panel mt-4 px-4">
      <div className="grid grid-cols-2 gap-3 py-3">
        <h2 className="text-2xl">{left.symbol}</h2>
        <h2 className="text-2xl">{right.symbol}</h2>
      </div>
      {rows.map((row) => (
        <div key={row.label} className="border-t border-line py-3">
          <p className="text-2xs text-muted">{row.label}</p>
          <div className="mt-1 grid grid-cols-2 gap-3 text-sm">
            <p className="num text-pretty break-words">{row.a}</p>
            <p className="num text-pretty break-words">{row.b}</p>
          </div>
        </div>
      ))}
    </section>
  );
}

function weight(element: ElementRecord): string {
  const interval = element.atomicWeight.interval
    ? ` [${element.atomicWeight.interval[0]}, ${element.atomicWeight.interval[1]}]`
    : "";
  return `${element.atomicWeight.conventionalDisplay}${interval}`;
}

function MoleculeColumns({ leftId, rightId }: { leftId: string; rightId: string }) {
  const left = useMemo(() => moleculeRepository.get(leftId), [leftId]);
  const right = useMemo(() => moleculeRepository.get(rightId), [rightId]);
  if (!left || !right) return <p className="mt-4 text-muted">Those models are not loaded.</p>;
  const mass = (id: string, formula: string) => {
    const bare = formula.replace(/\^\d*[+-]$/, "");
    const molar = elementRepository.molarMass(bare);
    return molar ? `${molar.gramsPerMole.toFixed(3)} g/mol` : "no embedded weights";
  };
  const bondLine = (item: NonNullable<typeof left>) =>
    item.bonds.map((bond) => `${item.atoms[bond.a].symbol}–${item.atoms[bond.b].symbol} ${bond.lengthAngstrom.toFixed(3)} Å`).join("; ");
  const angleLine = (item: NonNullable<typeof left>) => {
    const seen = new Set<string>();
    return item.angles
      .filter((angle) => {
        const key = `${angle.label}:${angle.degrees.toFixed(1)}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .map((angle) => `${angle.label} ${angle.degrees.toFixed(1)}°`)
      .join("; ") || "none";
  };
  const rows = [
    { label: "Formula", a: prettifyFormula(left.formula), b: prettifyFormula(right.formula) },
    { label: "Charge", a: String(left.charge), b: String(right.charge) },
    { label: "Molar mass", a: mass(left.id, left.formula), b: mass(right.id, right.formula) },
    { label: "Bonds", a: bondLine(left), b: bondLine(right) },
    { label: "Angles", a: angleLine(left), b: angleLine(right) },
  ];
  return (
    <section className="panel mt-4 px-4">
      <div className="grid grid-cols-2 gap-3 py-3">
        <h2 className="text-xl">{left.name}</h2>
        <h2 className="text-xl">{right.name}</h2>
      </div>
      {rows.map((row) => (
        <div key={row.label} className="border-t border-line py-3">
          <p className="text-2xs text-muted">{row.label}</p>
          <div className="mt-1 grid grid-cols-2 gap-3 text-sm">
            <p className="num text-pretty break-words">{row.a}</p>
            <p className="num text-pretty break-words">{row.b}</p>
          </div>
        </div>
      ))}
    </section>
  );
}
