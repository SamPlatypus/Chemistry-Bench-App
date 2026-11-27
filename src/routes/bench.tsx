import { createFileRoute } from "@tanstack/react-router";
import { BenchPanel } from "@/components/chemistry/bench-panel";
import { Shell } from "@/components/chemistry/shell";

export const Route = createFileRoute("/bench")({ component: BenchPage });

function BenchPage() {
  return (
    <Shell>
      <BenchPanel />
    </Shell>
  );
}
