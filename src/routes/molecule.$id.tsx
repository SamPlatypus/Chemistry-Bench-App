import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { ArrowLeft } from "lucide-react";
import { elementRepository, moleculeRepository } from "@/chemistry/repository";
import { prettifyFormula } from "@/chemistry/sigfig";
import { GROUP_LABEL, moleculeGroups, sugarForm, sugarPartner } from "@/components/chemistry/molecule-groups";
import { MoleculeStage } from "@/components/chemistry/molecule-view";
import { Shell } from "@/components/chemistry/shell";

export const Route = createFileRoute("/molecule/$id")({ component: MoleculePage });

function MoleculePage() {
  const { id } = Route.useParams();
  const molecule = useMemo(() => moleculeRepository.get(id), [id]);
  const partnerId = molecule ? sugarPartner(molecule.id) : null;
  const partner = partnerId ? moleculeRepository.get(partnerId) : undefined;
  const form = molecule ? sugarForm(molecule.id) : null;
  return (
    <Shell>
      <Link to="/molecules" className="inline-flex min-h-11 items-center gap-1 text-sm text-brass">
        <ArrowLeft size={16} aria-hidden />
        Molecules
      </Link>
      {!molecule ? (
        <p className="mt-4 text-muted">That model is not in the set.</p>
      ) : (
        <>
          <header className="mt-2 mb-3">
            <p className="kicker">
              {molecule.charge === 0 ? "Neutral" : `Charge ${molecule.charge}`}
              {form ? ` · ${form}` : ""}
            </p>
            <h2 className="text-3xl">{molecule.name}</h2>
            <p className="num text-muted">{prettifyFormula(molecule.formula)}</p>
            <p className="text-sm text-brass">{moleculeGroups(molecule).map((group) => GROUP_LABEL[group]).join(" · ")}</p>
            {form && partner ? (
              <p className="mt-1 text-sm text-muted">
                {form === "Open chain" ? "The ring form is " : "The open-chain form is "}
                <Link to="/molecule/$id" params={{ id: partner.id }} className="text-brass underline-offset-2 hover:underline">
                  {partner.name}
                </Link>
                .
              </p>
            ) : null}
            <Mass formula={molecule.formula} />
          </header>
          <MoleculeStage molecule={molecule} />
        </>
      )}
    </Shell>
  );
}

function Mass({ formula }: { formula: string }) {
  const bare = formula.replace(/\^\d*[+-]$/, "");
  const mass = elementRepository.molarMass(bare);
  if (!mass) return <p className="text-sm text-muted">Molar mass is not computed. An element has no embedded weight.</p>;
  return <p className="num text-sm text-fg">{mass.gramsPerMole.toFixed(3)} g/mol, conventional atomic weights</p>;
}
