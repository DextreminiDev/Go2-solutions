"use client";

import { NumberInput } from "@/components/ui/NumberInput";
import { Select } from "@/components/ui/Select";
import type { DataMode, TransportMode } from "@/lib/cbam/types";
import type { LogisticsStageState, ProductionStageState } from "@/lib/cbam/shipmentState";

const TRANSPORT_MODE_OPTIONS: { value: TransportMode; label: string }[] = [
  { value: "road", label: "Road" },
  { value: "rail", label: "Rail" },
  { value: "sea", label: "Sea" },
  { value: "air", label: "Air" },
];

interface ProductionStageInputProps {
  kind: "production";
  stage: ProductionStageState;
  dataMode: DataMode;
  onFieldChange: (field: keyof Omit<ProductionStageState, "id" | "label">, value: number) => void;
}

interface LogisticsStageInputProps {
  kind: "logistics";
  stage: LogisticsStageState;
  onFieldChange: (field: "tonnage" | "distanceKm", value: number) => void;
  onModeChange: (mode: TransportMode) => void;
}

type StageInputProps = ProductionStageInputProps | LogisticsStageInputProps;

/** One production or logistics stage's input row, shown inside ShipmentForm. */
export function StageInput(props: StageInputProps) {
  if (props.kind === "production") {
    const { stage, dataMode, onFieldChange } = props;
    return (
      <div className="rounded-lg border border-border bg-surface p-3">
        <p className="mb-3 text-sm font-medium text-slate-100">{stage.label}</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <NumberInput
            label="Tonnage"
            suffix="t"
            value={stage.tonnage}
            onChange={(v) => onFieldChange("tonnage", v)}
          />
          {dataMode === "actual" ? (
            <>
              <NumberInput
                label="Process CO₂"
                suffix="tCO₂e"
                value={stage.processEmissions}
                onChange={(v) => onFieldChange("processEmissions", v)}
                info="Direct process CO2 — anode combustion etc. Chargeable under CBAM."
              />
              <NumberInput
                label="PFC anode effects"
                suffix="tCO₂e"
                value={stage.pfcAnodeEffects}
                onChange={(v) => onFieldChange("pfcAnodeEffects", v)}
                info="CF4/C2F6 from Hall–Héroult anode effects, already converted to CO2e using their GWPs (6,630 / 11,100). Chargeable under CBAM."
              />
            </>
          ) : null}
          <NumberInput
            label="Electricity"
            suffix="MWh"
            value={stage.energyMWh}
            onChange={(v) => onFieldChange("energyMWh", v)}
            info="Indirect emissions. Reported for ESG disclosure but not charged under CBAM for aluminium."
          />
          <NumberInput
            label="Grid factor"
            suffix="tCO₂e/MWh"
            value={stage.gridIntensity}
            onChange={(v) => onFieldChange("gridIntensity", v)}
            info="Emission factor of the electricity grid supplying this stage."
          />
        </div>
      </div>
    );
  }

  const { stage, onFieldChange, onModeChange } = props;
  return (
    <div className="rounded-lg border border-border bg-surface p-3">
      <p className="mb-3 text-sm font-medium text-slate-100">{stage.label}</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <NumberInput
          label="Tonnage"
          suffix="t"
          value={stage.tonnage}
          onChange={(v) => onFieldChange("tonnage", v)}
        />
        <Select
          label="Mode"
          value={stage.mode}
          onChange={(v) => onModeChange(v as TransportMode)}
          options={TRANSPORT_MODE_OPTIONS}
        />
        <NumberInput
          label="Distance"
          suffix="km"
          value={stage.distanceKm}
          onChange={(v) => onFieldChange("distanceKm", v)}
        />
      </div>
    </div>
  );
}
