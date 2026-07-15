"use client";

import { useEffect, useMemo, useReducer } from "react";
import Link from "next/link";
import { ShipmentForm } from "@/components/shipment/ShipmentForm";
import { SummaryCards } from "@/components/results/SummaryCards";
import { EmissionsDonut } from "@/components/results/EmissionsDonut";
import { StageBarChart } from "@/components/results/StageBarChart";
import { SavingsCallout } from "@/components/results/SavingsCallout";
import { ComplianceCalendar } from "@/components/compliance/ComplianceCalendar";
import { compareDataModes, computeShipment } from "@/lib/cbam/calculations";
import { dashboardReducer, initialDashboardState, toShipmentModel } from "@/lib/cbam/shipmentState";
import { saveDashboardState } from "@/lib/cbam/persist";

export default function DashboardPage() {
  const [state, dispatch] = useReducer(dashboardReducer, initialDashboardState);

  const model = useMemo(() => toShipmentModel(state), [state]);
  const result = useMemo(() => computeShipment(model), [model]);
  const comparison = useMemo(() => compareDataModes(model), [model]);

  useEffect(() => {
    saveDashboardState(state);
  }, [state]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-50 sm:text-2xl">
            Shipment calculator
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Enter your shipment activity data to see embedded emissions and CBAM certificate
            exposure, live.
          </p>
        </div>
        <Link href="/report" className="text-sm font-medium text-teal-400 hover:text-teal-300">
          View shareable report →
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="order-2 lg:order-1">
          <ShipmentForm state={state} dispatch={dispatch} />
        </div>

        <div className="order-1 space-y-4 lg:order-2">
          <SummaryCards
            result={result}
            productTonnage={state.productTonnage}
            reportingYear={state.reportingYear}
          />
          <SavingsCallout comparison={comparison} dataMode={state.dataMode} />
          <EmissionsDonut result={result} />
          <StageBarChart result={result} />
          <ComplianceCalendar />
        </div>
      </div>
    </main>
  );
}
