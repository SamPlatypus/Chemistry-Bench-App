import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/chemistry/shell";
import { PeriodicTable } from "@/components/chemistry/periodic-table";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return (
    <Shell>
      <PeriodicTable />
    </Shell>
  );
}
