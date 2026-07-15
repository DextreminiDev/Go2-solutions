"use client";

import type { Dispatch } from "react";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { NumberInput } from "@/components/ui/NumberInput";
import { Select } from "@/components/ui/Select";
import { DataModeToggle } from "./DataModeToggle";
import { StageInput } from "./StageInput";
import { CsvImport } from "./CsvImport";
import type { DashboardAction, DashboardState } from "@/lib/cbam/shipmentState";
import { REPORTING_YEARS } from "@/lib/cbam/constants";

interface ShipmentFormProps {
  state: DashboardState;
  dispatch: Dispatch<DashboardAction>;
}

export function ShipmentForm({ state, dispatch }: ShipmentFormProps) {
  return (
    <div className="space-y-4">
      <CsvImport dispatch={dispatch} />

      <Card>
        <CardHeader>
          <CardTitle>Shipment settings</CardTitle>
        </CardHeader>
        <CardBody className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <NumberInput
            label="Product tonnage"
            suffix="t / year"
            value={state.productTonnage}
            onChange={(v) => dispatch({ type: "SET_PRODUCT_TONNAGE", value: v })}
            info="Total annual aluminium tonnage for this exporter/route. Below 50t/year, CBAM does not apply (de-minimis exemption)."
          />
          <Select
            label="Reporting year"
            value={String(state.reportingYear)}
            onChange={(v) => dispatch({ type: "SET_REPORTING_YEAR", value: Number(v) })}
            options={REPORTING_YEARS.map((y) => ({ value: String(y), label: String(y) }))}
            info="CBAM's certificate obligation phases in from 2.5% (2026) to 100% (2034) as EU ETS free allocation phases out."
          />
          <NumberInput
            label="ETS certificate price"
            suffix="€/tCO₂e"
            value={state.etsPrice}
            onChange={(v) => dispatch({ type: "SET_ETS_PRICE", value: v })}
            info="Tracks the EU ETS allowance price, published quarterly in the CBAM Registry. Seeded at Q2 2026 = €75.28."
          />
          <NumberInput
            label="Origin carbon price paid"
            suffix="€/tCO₂e"
            value={state.originCarbonPricePaid}
            onChange={(v) => dispatch({ type: "SET_ORIGIN_CARBON_PRICE", value: v })}
            info="Article 9: a carbon price already paid in the country of origin is deductible from the CBAM obligation. Typically €0 for UAE origin today."
          />
          <div className="sm:col-span-2">
            <DataModeToggle
              value={state.dataMode}
              onChange={(v) => dispatch({ type: "SET_DATA_MODE", value: v })}
            />
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Production stages — chargeable under CBAM</CardTitle>
        </CardHeader>
        <CardBody className="space-y-3">
          {state.production.map((stage) => (
            <StageInput
              key={stage.id}
              kind="production"
              stage={stage}
              dataMode={state.dataMode}
              onFieldChange={(field, value) =>
                dispatch({ type: "SET_PRODUCTION_FIELD", id: stage.id, field, value })
              }
            />
          ))}
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Logistics stages — informational, not CBAM-chargeable</CardTitle>
        </CardHeader>
        <CardBody className="space-y-3">
          {state.logistics.map((stage) => (
            <StageInput
              key={stage.id}
              kind="logistics"
              stage={stage}
              onFieldChange={(field, value) =>
                dispatch({ type: "SET_LOGISTICS_FIELD", id: stage.id, field, value })
              }
              onModeChange={(mode) => dispatch({ type: "SET_LOGISTICS_MODE", id: stage.id, mode })}
            />
          ))}
        </CardBody>
      </Card>
    </div>
  );
}
