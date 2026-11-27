import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { moleculeRepository, elementRepository } from "@/chemistry/repository";
import { prettifyFormula } from "@/chemistry/sigfig";
import { GROUP_LABEL, moleculeGroups, moleculeMatches, sugarForm, type MoleculeGroup } from "@/components/chemistry/molecule-groups";
import { Shell } from "@/components/chemistry/shell";

export const Route = createFileRoute("/molecules")({ component: MoleculesPage });

const FILTERS: { id: MoleculeGroup | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "inorganic", label: GROUP_LABEL.inorganic },
  { id: "organic", label: GROUP_LABEL.organic },
  { id: "amino-acid", label: GROUP_LABEL["amino-acid"] },
  { id: "sugar", label: GROUP_LABEL.sugar },
  { id: "ion", label: GROUP_LABEL.ion },
];

function MoleculesPage() {
  const molecules = moleculeRepository.list();
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<MoleculeGroup | "all">("all");
  const shown = useMemo(
    () => molecules.filter((molecule) => moleculeMatches(molecule, query, group)),
    [molecules, query, group],
  );

  return (
    <Shell>
      <p className="max-w-xl text-pretty text-sm text-muted">
        {shown.length === molecules.length ? `${molecules.length} models.` : `${shown.length} of ${molecules.length} models.`} Lengths are measured from the model.
      </p>
      <label className="field mt-4 max-w-md">
        Find
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Name or formula"
          inputMode="search"
        />
      </label>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Molecule categories">
        {FILTERS.map((filter) => (
          <button
            key={filter.id}
            type="button"
            className={filter.id === group ? "btn btn-primary min-h-11" : "btn min-h-11"}
            aria-pressed={filter.id === group}
            onClick={() => setGroup(filter.id)}
          >
            {filter.label}
          </button>
        ))}
      </div>
      {shown.length === 0 ? (
        <p className="mt-4 text-sm text-muted">Nothing matches that search.</p>
      ) : (
        <ul className="mt-4 grid gap-2">
          {shown.map((molecule) => {
            const bare = molecule.formula.replace(/\^\d*[+-]$/, "");
            const mass = elementRepository.molarMass(bare);
            const form = sugarForm(molecule.id);
            const tags = moleculeGroups(molecule).map((item) => GROUP_LABEL[item]);
            return (
              <li key={molecule.id}>
                <Link to="/molecule/$id" params={{ id: molecule.id }} className="panel flex min-h-14 items-center justify-between gap-3 px-4 py-3">
                  <span>
                    <span className="block text-fg">{molecule.name}</span>
                    <span className="num text-sm text-muted">{prettifyFormula(molecule.formula)}</span>
                    <span className="mt-1 block text-2xs text-brass">
                      {form ? `${form} · ` : ""}
                      {tags.join(" · ")}
                    </span>
                  </span>
                  <span className="num text-right text-sm text-brass">
                    {mass ? `${mass.gramsPerMole.toFixed(3)} g/mol` : molecule.kind}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Shell>
  );
}
