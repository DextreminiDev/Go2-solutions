import { Card, CardBody } from "@/components/ui/Card";
import { formatEur } from "@/lib/format";
import type { DataModeComparison } from "@/lib/cbam/calculations";

interface SavingsCalloutProps {
  comparison: DataModeComparison;
  dataMode: "default" | "actual";
}

/** Live default-vs-actual delta — the core value proposition made numeric. */
export function SavingsCallout({ comparison, dataMode }: SavingsCalloutProps) {
  const { savingsEur } = comparison;

  if (savingsEur <= 0) {
    return (
      <Card>
        <CardBody className="text-sm text-slate-400">
          No default-value mark-up applies to this shipment at the current inputs.
        </CardBody>
      </Card>
    );
  }

  return (
    <Card className="border-teal-700/50 bg-teal-900/10">
      <CardBody>
        <p className="text-xs uppercase tracking-wide text-teal-300">Verified-data savings</p>
        <p className="num mt-1 text-2xl font-semibold text-teal-300 sm:text-3xl">
          {formatEur(savingsEur)}
        </p>
        <p className="mt-2 text-sm text-slate-300">
          {dataMode === "default"
            ? `Switching from EU default values to verified actual data would save you ${formatEur(
                savingsEur,
              )} on this shipment — the default-value mark-up is removed entirely.`
            : `You're already on verified actual data. Using EU default values instead would cost ${formatEur(
                savingsEur,
              )} more on this shipment.`}
        </p>
      </CardBody>
    </Card>
  );
}
