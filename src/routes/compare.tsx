import { createFileRoute } from "@tanstack/react-router";
import { ComparePanel } from "@/components/chemistry/compare-panel";
import { Shell } from "@/components/chemistry/shell";

export const Route = createFileRoute("/compare")({ component: ComparePage });

function ComparePage() {
  return (
    <Shell>
      <ComparePanel />
    </Shell>
  );
}
