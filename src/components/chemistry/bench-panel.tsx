import { useMemo, useState, type ReactNode } from "react";
import { formatBalanceEquation } from "@/chemistry/balance";
import { prettifyFormula } from "@/chemistry/sigfig";
import { reactionSolver, type SaltStoichiometry } from "@/chemistry/index";
import type { BalanceResult, EquilibriumResult, StoichResult } from "@/chemistry/types";
import { Explain } from "./explain";

type Tab = "balance" | "amounts" | "equilibrium";
type EqTab = "acid" | "base" | "ksp" | "redox";

export function BenchPanel() {
  const [tab, setTab] = useState<Tab>("balance");
  const [equation, setEquation] = useState("H2 + O2 -> H2O");
  const [balanced, setBalanced] = useState<BalanceResult>(() => reactionSolver.balance("H2 + O2 -> H2O"));

  return (
    <div>
      <p className="max-w-xl text-pretty text-sm text-muted">
        Put spaces around +. Charges look like SO4^2- or Fe^2+. The matrix method is used first. Oxidation numbers are the fallback.
      </p>
      <div className="segment mt-4" role="tablist">
        <button type="button" data-on={tab === "balance"} onClick={() => setTab("balance")}>Balance</button>
        <button type="button" data-on={tab === "amounts"} onClick={() => setTab("amounts")}>Amounts</button>
        <button type="button" data-on={tab === "equilibrium"} onClick={() => setTab("equilibrium")}>Equilibrium</button>
      </div>
      {tab === "balance" ? (
        <BalancePane equation={equation} setEquation={setEquation} result={balanced} setResult={setBalanced} />
      ) : null}
      {tab === "amounts" ? <AmountsPane equation={balanced.ok ? balanced.equation : equation} /> : null}
      {tab === "equilibrium" ? <EquilibriumPane /> : null}
    </div>
  );
}

function BalancePane({
  equation,
  setEquation,
  result,
  setResult,
}: {
  equation: string;
  setEquation: (value: string) => void;
  result: BalanceResult;
  setResult: (value: BalanceResult) => void;
}) {
  return (
    <div className="mt-4">
      <label className="field">
        Equation
        <textarea value={equation} onChange={(event) => setEquation(event.target.value)} spellCheck={false} />
      </label>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary" onClick={() => setResult(reactionSolver.balance(equation))}>
          Balance
        </button>
        {EXAMPLES.map((sample) => (
          <button
            key={sample}
            type="button"
            className="btn"
            onClick={() => {
              setEquation(sample);
              setResult(reactionSolver.balance(sample));
            }}
          >
            {sample}
          </button>
        ))}
      </div>
      <ResultCard>
        {result.ok ? (
          <>
            <p className="font-display text-2xl text-pretty">{formatBalanceEquation(result.equation)}</p>
            <p className="mt-2 text-sm text-muted">
              Method: {result.method === "matrix" ? "matrix, atom and charge conservation" : "oxidation numbers, then conservation"}
              {result.redox ? ` · ${result.redox}` : ""}
            </p>
          </>
        ) : (
          <p className="text-danger">{result.error}</p>
        )}
      </ResultCard>
      <Explain content={result.explain} />
    </div>
  );
}

const EXAMPLES = ["H2 + O2 -> H2O", "C3H8 + O2 -> CO2 + H2O", "Al + HCl -> AlCl3 + H2", "KMnO4 + HCl -> KCl + MnCl2 + H2O + Cl2"];

function AmountsPane({ equation }: { equation: string }) {
  const balanced = useMemo(() => reactionSolver.balance(equation), [equation]);
  const reactants = balanced.ok ? balanced.terms.filter((term) => term.side === "reactant") : [];
  const products = balanced.ok ? balanced.terms.filter((term) => term.side === "product") : [];
  const [masses, setMasses] = useState<Record<string, string>>({ H2: "4.00", O2: "32.00" });
  const [product, setProduct] = useState(products[0]?.formula ?? "H2O");
  const [actual, setActual] = useState("30.0");
  const [result, setResult] = useState<StoichResult | null>(null);

  return (
    <div className="mt-4">
      {!balanced.ok ? <p className="text-danger">{balanced.error}</p> : null}
      {balanced.ok ? <p className="num text-sm text-brass">{formatBalanceEquation(balanced.equation)}</p> : null}
      <div className="mt-3 grid gap-3">
        {reactants.map((term) => {
          const formula = bare(term.formula);
          return (
            <label key={formula} className="field">
              Mass of {prettifyFormula(formula)} (g)
              <input
                inputMode="decimal"
                value={masses[formula] ?? ""}
                onChange={(event) => setMasses((prev) => ({ ...prev, [formula]: event.target.value }))}
              />
            </label>
          );
        })}
        <label className="field">
          Product for the yield
          <select value={product} onChange={(event) => setProduct(event.target.value)}>
            {products.map((term) => (
              <option key={term.formula} value={term.formula}>
                {prettifyFormula(bare(term.formula))}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          Actual mass of that product (g), optional
          <input inputMode="decimal" value={actual} onChange={(event) => setActual(event.target.value)} />
        </label>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          className="btn btn-primary"
          disabled={!balanced.ok}
          onClick={() => {
            if (!balanced.ok) return;
            setResult(
              reactionSolver.stoichiometry({
                equation: balanced.equation,
                amounts: reactants.map((term) => ({ formula: bare(term.formula), massG: masses[bare(term.formula)] ?? "" })),
                productFormula: bare(product),
                actualMassG: actual,
              }),
            );
          }}
        >
          Calculate
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setMasses({ H2: "4.00", O2: "32.00" });
            setActual("30.0");
            setResult(
              reactionSolver.stoichiometry({
                equation: "2 H2 + O2 -> 2 H2O",
                amounts: [
                  { formula: "H2", massG: "4.00" },
                  { formula: "O2", massG: "32.00" },
                ],
                productFormula: "H2O",
                actualMassG: "30.0",
              }),
            );
          }}
        >
          Worked example
        </button>
      </div>
      {result ? (
        <>
          <ResultCard>
            {result.ok ? (
              <>
                <p>
                  Limiting reagent: <span className="text-brass">{prettifyFormula(result.limitingFormula)}</span>
                </p>
                <p className="num mt-1">Theoretical mass {result.theoreticalDisplay}</p>
                {result.percentYieldDisplay ? <p className="num">Percent yield {result.percentYieldDisplay}</p> : null}
                <ul className="mt-3">
                  {result.rows.map((row) => (
                    <li key={`${row.side}-${row.formula}`} className="data-row">
                      <span>
                        {prettifyFormula(row.formula)}
                        <span className="mt-0.5 block text-2xs text-muted">{row.role}</span>
                      </span>
                      <span className="num">
                        {row.massDisplay}
                        <span className="mt-0.5 block text-muted">{row.molesDisplay}</span>
                        <span className="mt-0.5 block text-muted">{row.particlesDisplay} particles</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="text-danger">{result.error}</p>
            )}
          </ResultCard>
          <Explain content={result.explain} />
        </>
      ) : null}
    </div>
  );
}

function EquilibriumPane() {
  const [tab, setTab] = useState<EqTab>("acid");
  return (
    <div className="mt-4">
      <div className="segment" role="tablist">
        {(
          [
            ["acid", "Weak acid"],
            ["base", "Weak base"],
            ["ksp", "Ksp"],
            ["redox", "Redox"],
          ] as const
        ).map(([id, label]) => (
          <button key={id} type="button" data-on={tab === id} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>
      {tab === "acid" ? <AcidForm /> : null}
      {tab === "base" ? <BaseForm /> : null}
      {tab === "ksp" ? <KspForm /> : null}
      {tab === "redox" ? <RedoxForm /> : null}
    </div>
  );
}

function AcidForm() {
  const [c, setC] = useState("0.10");
  const [k, setK] = useState("1.8e-5");
  const [result, setResult] = useState<EquilibriumResult | null>(null);
  return (
    <EqForm
      result={result}
      onRun={() => setResult(reactionSolver.weakAcid(c, k))}
      presets={[
        { label: "0.10 M acetic, Ka 1.8e-5", run: () => apply("0.10", "1.8e-5") },
      ]}
    >
      <Num label="Concentration (mol/L)" value={c} set={setC} />
      <Num label="Ka" value={k} set={setK} />
    </EqForm>
  );

  function apply(concentration: string, ka: string) {
    setC(concentration);
    setK(ka);
    setResult(reactionSolver.weakAcid(concentration, ka));
  }
}

function BaseForm() {
  const [c, setC] = useState("0.10");
  const [k, setK] = useState("1.8e-5");
  const [kw, setKw] = useState("1.0e-14");
  const [result, setResult] = useState<EquilibriumResult | null>(null);
  return (
    <EqForm
      result={result}
      onRun={() => setResult(reactionSolver.weakBase(c, k, kw))}
      presets={[
        {
          label: "0.10 M ammonia, Kb 1.8e-5",
          run: () => {
            setC("0.10");
            setK("1.8e-5");
            setResult(reactionSolver.weakBase("0.10", "1.8e-5", kw));
          },
        },
      ]}
    >
      <Num label="Concentration (mol/L)" value={c} set={setC} />
      <Num label="Kb" value={k} set={setK} />
      <Num label="Kw" value={kw} set={setKw} />
    </EqForm>
  );
}

function KspForm() {
  const [ksp, setKsp] = useState("1.8e-10");
  const [salt, setSalt] = useState<SaltStoichiometry>("AB");
  const [result, setResult] = useState<EquilibriumResult | null>(null);
  return (
    <EqForm
      result={result}
      onRun={() => setResult(reactionSolver.solubility(ksp, salt))}
      presets={[
        {
          label: "1:1, Ksp 1.8e-10",
          run: () => {
            setSalt("AB");
            setKsp("1.8e-10");
            setResult(reactionSolver.solubility("1.8e-10", "AB"));
          },
        },
        {
          label: "CaF2 as AB2, Ksp 3.45e-11",
          run: () => {
            setSalt("AB2");
            setKsp("3.45e-11");
            setResult(reactionSolver.solubility("3.45e-11", "AB2"));
          },
        },
      ]}
    >
      <label className="field">
        Salt type
        <select value={salt} onChange={(event) => setSalt(event.target.value as SaltStoichiometry)}>
          <option value="AB">AB</option>
          <option value="AB2">AB2</option>
          <option value="A2B">A2B</option>
          <option value="AB3">AB3</option>
          <option value="A2B3">A2B3</option>
        </select>
      </label>
      <Num label="Ksp" value={ksp} set={setKsp} />
      <p className="text-2xs text-pretty text-muted">
        The calcium fluoride figure is a commonly printed Ksp. Tables disagree past the first digits. Edit it.
      </p>
    </EqForm>
  );
}

function RedoxForm() {
  const [a, setA] = useState("1.36");
  const [b, setB] = useState("0.00");
  const [n, setN] = useState("2");
  const [result, setResult] = useState<EquilibriumResult | null>(null);
  const go = (red: string, other: string, electrons: string) => {
    setA(red);
    setB(other);
    setN(electrons);
    setResult(reactionSolver.redox(red, other, electrons));
  };
  return (
    <EqForm
      result={result}
      onRun={() => setResult(reactionSolver.redox(a, b, n))}
      presets={[
        { label: "Cl2/Cl- minus H+/H2", run: () => go("1.36", "0.00", "2") },
        { label: "H+/H2 minus Na+/Na", run: () => go("0.00", "-2.71", "1") },
      ]}
    >
      <Num label="E° of the reduction you want (V)" value={a} set={setA} />
      <Num label="E° of the other couple, as a reduction (V)" value={b} set={setB} />
      <Num label="Electrons, n" value={n} set={setN} />
      <p className="text-2xs text-pretty text-muted">
        Textbook aqueous potentials at 25 °C, rounded to 0.01 V: Cl2/Cl- +1.36, F2/F- +2.87, H+/H2 0, Na+/Na -2.71, Mg2+/Mg -2.37, Al3+/Al -1.66, K+/K -2.92, Ca2+/Ca -2.87.
      </p>
    </EqForm>
  );
}

function EqForm({
  children,
  presets,
  onRun,
  result,
}: {
  children: ReactNode;
  presets: { label: string; run: () => void }[];
  onRun: () => void;
  result: EquilibriumResult | null;
}) {
  return (
    <div className="mt-4">
      <div className="grid gap-3">{children}</div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary" onClick={onRun}>
          Calculate
        </button>
        {presets.map((preset) => (
          <button key={preset.label} type="button" className="btn" onClick={preset.run}>
            {preset.label}
          </button>
        ))}
      </div>
      {result ? (
        <>
          <ResultCard>
            {result.ok ? (
              <>
                {result.warning ? <p className="mb-2 text-sm text-pretty text-danger">{result.warning}</p> : null}
                <ul>
                  {result.lines.map((line) => (
                    <li key={line.label} className="data-row">
                      <span className="text-muted">{line.label}</span>
                      <span className="num text-pretty">{line.value}</span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="text-danger">{result.error}</p>
            )}
          </ResultCard>
          <Explain content={result.explain} />
        </>
      ) : null}
    </div>
  );
}

function Num({ label, value, set }: { label: string; value: string; set: (value: string) => void }) {
  return (
    <label className="field">
      {label}
      <input inputMode="decimal" value={value} onChange={(event) => set(event.target.value)} />
    </label>
  );
}

function ResultCard({ children }: { children: ReactNode }) {
  return <section className="panel mt-4 p-4">{children}</section>;
}

function bare(formula: string): string {
  return formula.replace(/\^\d*[+-]$/, "");
}
