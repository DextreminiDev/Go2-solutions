"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { formatEur, formatPercent, formatTco2e } from "@/lib/format";
import { compareDataModes, computeShipment } from "@/lib/cbam/calculations";
import {
  initialDashboardState,
  toShipmentModel,
  type DashboardState,
} from "@/lib/cbam/shipmentState";
import { loadDashboardState } from "@/lib/cbam/persist";
import { STAGE_LABELS } from "@/lib/cbam/constants";

const CATEGORY_LABELS = {
  direct: "Direct (chargeable)",
  indirect: "Indirect (not charged)",
  logistics: "Logistics (informational)",
};

export default function ReportPage() {
  const [state, setState] = useState<DashboardState | null>(null);

  useEffect(() => {
    setState(loadDashboardState() ?? initialDashboardState);
  }, []);

  if (!state) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <p className="text-sm text-slate-400">Loading report…</p>
      </main>
    );
  }

  const model = toShipmentModel(state);
  const result = computeShipment(model);
  const comparison = compareDataModes(model);

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 print:max-w-none print:px-0">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href="/dashboard" className="text-sm font-medium text-teal-400 hover:text-teal-300">
          ← Back to dashboard
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="min-h-11 rounded-lg border border-border bg-surface-raised px-4 text-sm font-medium text-slate-100 hover:bg-slate-700/40"
        >
          Print / save as PDF
        </button>
      </div>

      <Card className="print:border-0 print:shadow-none">
        <CardHeader>
          <CardTitle>CBAM compliance snapshot</CardTitle>
        </CardHeader>
        <CardBody className="space-y-6">
          <section>
            <p className="text-sm text-slate-400">
              Primary aluminium shipment · Reporting year {state.reportingYear} ·{" "}
              {state.dataMode === "default" ? "EU default values" : "Verified actual data"}
            </p>
            {result.belowDeMinimis ? (
              <p className="mt-2 text-sm text-teal-300">
                Below the 50t/year de-minimis threshold — CBAM obligations do not apply.
              </p>
            ) : null}
          </section>

          <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Total embedded</p>
              <p className="num text-lg font-semibold text-slate-100">
                {formatTco2e(result.totalEmbedded)}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Chargeable</p>
              <p className="num text-lg font-semibold text-teal-400">
                {formatTco2e(result.chargeableEmissions)}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Certificate cost</p>
              <p className="num text-lg font-semibold text-amber-400">
                {formatEur(result.certificateCostEur)}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">
                {state.reportingYear} factor
              </p>
              <p className="num text-lg font-semibold text-slate-100">
                {formatPercent(result.cbamFactor)}
              </p>
            </div>
          </section>

          <section>
            <h3 className="mb-2 text-sm font-semibold text-slate-100">Shipment inputs</h3>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-slate-500">Product tonnage</dt>
                <dd className="num text-slate-200">{state.productTonnage.toLocaleString("en-IE")} t</dd>
              </div>
              <div>
                <dt className="text-slate-500">ETS price</dt>
                <dd className="num text-slate-200">{formatEur(state.etsPrice)}/tCO₂e</dd>
              </div>
              <div>
                <dt className="text-slate-500">Origin carbon price paid</dt>
                <dd className="num text-slate-200">{formatEur(state.originCarbonPricePaid)}/tCO₂e</dd>
              </div>
            </dl>
          </section>

          <section>
            <h3 className="mb-2 text-sm font-semibold text-slate-100">Emissions by stage</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-xs uppercase tracking-wide text-slate-500">
                    <th className="py-2 pr-4 font-medium">Stage</th>
                    <th className="py-2 pr-4 font-medium">Category</th>
                    <th className="num py-2 text-right font-medium">tCO₂e</th>
                  </tr>
                </thead>
                <tbody>
                  {result.perStage
                    .filter((s) => s.tCO2e > 0)
                    .map((s) => (
                      <tr key={`${s.id}-${s.category}`} className="border-b border-border/60">
                        <td className="py-2 pr-4 text-slate-200">{STAGE_LABELS[s.id]}</td>
                        <td className="py-2 pr-4 text-slate-400">{CATEGORY_LABELS[s.category]}</td>
                        <td className="num py-2 text-right text-slate-200">
                          {formatTco2e(s.tCO2e)}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </section>

          {comparison.savingsEur > 0 ? (
            <section className="rounded-lg border border-teal-700/50 bg-teal-900/10 p-4 text-sm text-teal-200">
              Switching to verified actual data would save {formatEur(comparison.savingsEur)} on
              this shipment.
            </section>
          ) : null}

          <section className="border-t border-border pt-4 text-xs leading-relaxed text-slate-500">
            Emission factors and phase-in figures used in this report are default/placeholder
            values (see Go2 Solutions methodology) pending validation against Implementing
            Regulation (EU) 2025/2621 default values and Directive 2003/87/EC Art. 10a(1a). This
            snapshot is indicative and not a substitute for an official CBAM declaration.
          </section>
        </CardBody>
      </Card>
    </main>
  );
}
