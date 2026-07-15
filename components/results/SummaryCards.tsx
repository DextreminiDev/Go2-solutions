import { Card, CardBody } from "@/components/ui/Card";
import { InfoBadge } from "@/components/ui/Tooltip";
import { formatEur, formatPercent, formatTco2e } from "@/lib/format";
import type { CbamResult } from "@/lib/cbam/types";
import { DE_MINIMIS_TONNES_PER_YEAR } from "@/lib/cbam/constants";

interface SummaryCardsProps {
  result: CbamResult;
  productTonnage: number;
  reportingYear: number;
}

function StatCard({
  label,
  value,
  info,
  accent,
}: {
  label: string;
  value: string;
  info?: string;
  accent?: "teal" | "amber";
}) {
  return (
    <Card>
      <CardBody>
        <div className="mb-1 flex items-center gap-1.5 text-xs uppercase tracking-wide text-slate-400">
          {label}
          {info ? <InfoBadge text={info} /> : null}
        </div>
        <p
          className={`num text-2xl font-semibold sm:text-3xl ${
            accent === "teal" ? "text-teal-400" : accent === "amber" ? "text-amber-400" : "text-slate-50"
          }`}
        >
          {value}
        </p>
      </CardBody>
    </Card>
  );
}

export function SummaryCards({ result, productTonnage, reportingYear }: SummaryCardsProps) {
  return (
    <div className="space-y-4">
      {result.belowDeMinimis ? (
        <div className="rounded-lg border border-teal-700/50 bg-teal-900/20 px-4 py-3 text-sm text-teal-200">
          This shipment totals {formatTco2e(productTonnage)} in aluminium, under the{" "}
          {DE_MINIMIS_TONNES_PER_YEAR}t/year de-minimis threshold — CBAM certificate obligations do
          not apply.
        </div>
      ) : null}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard
          label="Total embedded"
          value={formatTco2e(result.totalEmbedded)}
          info="Direct + indirect emissions — the full reported figure, regardless of what's chargeable."
        />
        <StatCard
          label="Chargeable"
          value={formatTco2e(result.chargeableEmissions)}
          info="Direct emissions only, after the default-value mark-up if applicable. This is the certificate basis — logistics and indirect are excluded."
          accent="teal"
        />
        <StatCard
          label="Certificate cost"
          value={formatEur(result.certificateCostEur)}
          info={`Certificates owed (${formatTco2e(result.certificatesOwed)}) × ETS price, minus any origin carbon-price deduction.`}
          accent="amber"
        />
        <StatCard
          label={`${reportingYear} CBAM factor`}
          value={formatPercent(result.cbamFactor)}
          info="Share of embedded emissions actually chargeable this year, as EU ETS free allocation phases out through 2034."
        />
      </div>
    </div>
  );
}
