// CBAM domain model — Go2 Solutions
// Shapes mirror the brief in CLAUDE.md §4. Kept sector-general where cheap
// (e.g. EmissionCategory, SectorConfig) even though the UI ships aluminium-only.

export type StageId =
  | 'smelting'
  | 'casting_rolling' // production (direct + indirect)
  | 'domestic_transport'
  | 'port_handling'
  | 'sea_freight'
  | 'eu_customs'
  | 'final_delivery'; // logistics (informational only)

export type EmissionCategory = 'direct' | 'indirect' | 'logistics';

export type TransportMode = 'road' | 'rail' | 'sea' | 'air';

export type DataMode = 'default' | 'actual';

export interface StageInputs {
  id: StageId;
  category: EmissionCategory;
  // production stages
  energyMWh?: number; // electricity consumed at this stage
  gridIntensity?: number; // tCO2e/MWh — origin grid default provided, editable
  processEmissions?: number; // direct tCO2e entered directly (actual mode)
  pfcAnodeEffects?: number; // optional: PFC contribution, CF4/C2F6 already converted to tCO2e
  // logistics stages
  mode?: TransportMode;
  distanceKm?: number;
  // shared
  tonnage: number; // tonnes of aluminium moved through this stage
}

export interface ShipmentModel {
  productTonnage: number; // total product mass — drives the 50t de-minimis check
  reportingYear: number; // 2026..2034 — selects CBAM factor + default-value markup
  dataMode: DataMode;
  etsPrice: number; // €/tCO2e, default ~75.30
  originCarbonPricePaid: number; // €/tCO2e already paid at origin — Article 9 deduction
  stages: StageInputs[];
}

export interface PerStageResult {
  id: StageId;
  category: EmissionCategory;
  tCO2e: number;
}

export interface CbamResult {
  directEmissions: number; // tCO2e, chargeable (before markup/factor)
  indirectEmissions: number; // tCO2e, reported not charged (aluminium)
  logisticsEmissions: number; // tCO2e, informational only — never chargeable
  totalEmbedded: number; // direct + indirect (full reported figure)
  markupApplied: number; // fraction applied to direct in default mode, e.g. 0.10
  chargeableEmissions: number; // direct after markup (basis for certificates)
  cbamFactor: number; // this year's phase-in factor, e.g. 0.025 for 2026
  certificatesOwed: number; // chargeableEmissions × cbamFactor, tCO2e
  certificateCostEur: number; // certificatesOwed × etsPrice, minus origin deduction, floored at 0
  savingsVsDefault?: number; // €, populated by compareDataModes()
  belowDeMinimis: boolean; // true when productTonnage < 50
  perStage: PerStageResult[];
}

export interface SectorConfig {
  chargeIndirect: boolean; // Annex I sectors (cement, fertiliser) charge indirect; aluminium does not
  directDefaultTco2ePerTonne: number; // EU default value for direct process emissions
}
