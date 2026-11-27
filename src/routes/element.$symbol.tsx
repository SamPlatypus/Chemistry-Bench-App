import { createFileRoute } from "@tanstack/react-router";
import { ElementRecordView } from "@/components/chemistry/element-record";
import { Shell } from "@/components/chemistry/shell";

export const Route = createFileRoute("/element/$symbol")({
  component: ElementPage,
});

function ElementPage() {
  const { symbol } = Route.useParams();
  return (
    <Shell>
      <ElementRecordView symbol={symbol} />
    </Shell>
  );
}
