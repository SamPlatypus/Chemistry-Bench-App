import type { ExplainContent } from "@/chemistry/types";

export function Explain({ content }: { content: ExplainContent }) {
  return (
    <section className="panel mt-4 p-4" aria-label="Explain">
      <p className="kicker">Explain</p>
      <h2 className="mt-1 text-lg">Reading the result</h2>
      <dl className="mt-3 space-y-3 text-sm">
        <div>
          <dt className="text-brass">Equation</dt>
          <dd className="text-pretty text-fg">{content.equation}</dd>
        </div>
        <div>
          <dt className="text-brass">Assumptions</dt>
          <dd>
            <ul className="list-disc space-y-1 pl-4 text-pretty text-fg">
              {content.assumptions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </dd>
        </div>
        <div>
          <dt className="text-brass">Typical values</dt>
          <dd className="text-pretty text-fg">{content.typical}</dd>
        </div>
        <div>
          <dt className="text-brass">Why this matters</dt>
          <dd className="text-pretty text-fg">{content.why}</dd>
        </div>
      </dl>
    </section>
  );
}
