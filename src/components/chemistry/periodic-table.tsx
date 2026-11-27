import { Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { elementRepository } from "@/chemistry/repository";
import type { Category } from "@/chemistry/types";

const CATEGORY_LABEL: Record<Category, string> = {
  hydrogen: "Hydrogen",
  "alkali-metal": "Alkali metal",
  "alkaline-earth": "Alkaline earth",
  "transition-metal": "Transition metal",
  "post-transition-metal": "Post-transition",
  metalloid: "Metalloid",
  nonmetal: "Nonmetal",
  halogen: "Halogen",
  "noble-gas": "Noble gas",
  lanthanide: "Lanthanide",
  actinide: "Actinide",
};

export function PeriodicTable() {
  const elements = elementRepository.list();
  const [query, setQuery] = useState("");
  const matches = useMemo(() => new Set(elementRepository.search(query).map((el) => el.symbol)), [query]);
  const bySeat = useMemo(() => {
    const map = new Map<string, (typeof elements)[number]>();
    for (const element of elements) {
      const row = element.tableRow ?? element.period;
      const column = element.tableColumn ?? element.group;
      map.set(`${row}:${column}`, element);
    }
    return map;
  }, [elements]);
  const categories = [...new Set(elements.map((el) => el.category))];
  const mainRows = elements.filter((element) => element.tableRow == null).map((element) => element.period);
  const footnoteRows = [...new Set(elements.flatMap((element) => (element.tableRow == null ? [] : [element.tableRow])))].sort(
    (a, b) => a - b,
  );
  const rows = [...new Set(mainRows)].sort((a, b) => a - b);
  for (const row of footnoteRows) {
    if (!rows.includes(row)) rows.push(row);
  }
  const footnotePeriod = new Map<number, number>();
  for (const element of elements) {
    if (element.tableRow != null) footnotePeriod.set(element.tableRow, element.period);
  }
  const first = elements[0];
  const last = elements[elements.length - 1];

  return (
    <div>
      <p className="max-w-xl text-pretty text-sm text-muted">
        Records run from {first?.name.toLowerCase()} through {last?.name.toLowerCase()}. A dashed seat is a gap in the grid. It is not a missing element.
      </p>
      <label className="field mt-4 max-w-md">
        Find
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Symbol, name, or number"
          inputMode="search"
        />
      </label>
      <div className="mt-3 flex flex-wrap gap-2">
        {categories.map((category) => (
          <span key={category} className="inline-flex items-center gap-1.5 text-2xs text-muted">
            <i className="tile inline-block size-3 min-h-0 rounded-sm" data-cat={category} />
            {CATEGORY_LABEL[category]}
          </span>
        ))}
      </div>
      <p className="mt-3 text-2xs text-muted">Swipe sideways. Each cell is a real element in this module.</p>
      <div className="mt-2 overflow-x-auto pb-2">
        <div role="grid" aria-label={`Periodic table, ${first?.name ?? "start"} through ${last?.name ?? "end"}`}>
          {rows.map((row, rowIndex) => {
            const seriesPeriod = footnotePeriod.get(row);
            return (
              <div key={row}>
                {seriesPeriod != null ? (
                  <p className="mt-3 mb-1 text-2xs text-muted">
                    f-block series. The period on each of these records is still {seriesPeriod}.
                  </p>
                ) : null}
                <div className={rowIndex === rows.length - 1 ? "ptable" : "ptable mb-1"}>
                  {Array.from({ length: 18 }, (_, index) => {
                    const group = index + 1;
                    const element = bySeat.get(`${row}:${group}`);
                    if (!element) return <div key={`${row}-${group}`} className="seat" aria-hidden />;
                    const dim = query.trim().length > 0 && !matches.has(element.symbol);
                    return (
                      <Link
                        key={element.symbol}
                        to="/element/$symbol"
                        params={{ symbol: element.symbol }}
                        className="tile"
                        data-cat={element.category}
                        data-dim={dim}
                        role="gridcell"
                        aria-label={`${element.name}, atomic number ${element.z}`}
                      >
                        <span className="num text-2xs leading-none">{element.z}</span>
                        <span className="font-display text-lg leading-none">{element.symbol}</span>
                        <span className="num text-2xs leading-none">{element.atomicWeight.conventionalDisplay}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export { CATEGORY_LABEL };
