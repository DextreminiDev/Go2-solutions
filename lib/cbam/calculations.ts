// ============================================================================
// CBAM CALCULATION ENGINE — Go2 Solutions
// Pure functions, no React. Every constant is imported from `constants.ts`.
// See CLAUDE.md §5 for the correctness rules this file enforces:
//   1. Logistics never enters chargeableEmissions or certificateCostEur.
//   2. Indirect never enters chargeable for aluminium (SECTOR_CONFIG.chargeIndirect = false).
//   3. Default mode multiplies direct emissions by (1 + markup[year]).
//   4. certificatesOwed = chargeableEmissions × cbamFactor[year].
//   5. certificateCostEur = certificatesOwed × etsPrice, minus origin-carbon
//      deduction, floored at 0.
//   6. belowDeMinimis = productTonnage < 50.
// ============================================================================

import type { CbamResult, DataMode, PerStageResult, ShipmentModel, StageInputs } from './types';
import {
  ACTIVE_SECTOR,
  DE_MINIMIS_TONNES_PER_YEAR,
  SECTOR_CONFIG,
  TRANSPORT_EMISSION_FACTORS_KG_PER_TONNE_KM,
  UAE_GRID_INTENSITY_TCO2E_PER_MWH,
  getFactorForYear,
  getMarkupForYear,
} from './constants';

interface StageContext {
  dataMode: DataMode;
  sectorDirectDefault: number; // tCO2e/tonne, default value for this sector
}

/**
 * Emissions for a single stage, in tCO2e.
 * - direct/production: actual mode sums user-entered process + PFC figures;
 *   default mode applies the sector's EU default value per tonne (§1.2).
 *   The default-value markup (§1.5) is NOT applied here — it is applied once,
 *   at the aggregate level, in computeDirect().
 * - indirect: energy × grid intensity. Reported for aluminium; never charged.
 * - logistics: distance × tonnage × mode factor. Informational/ESG only (§1.1).
 */
export function computeStageEmissions(stage: StageInputs, ctx: StageContext): number {
  switch (stage.category) {
    case 'direct': {
      if (ctx.dataMode === 'actual') {
        return (stage.processEmissions ?? 0) + (stage.pfcAnodeEffects ?? 0);
      }
      return ctx.sectorDirectDefault * stage.tonnage;
    }
    case 'indirect': {
      const intensity = stage.gridIntensity ?? UAE_GRID_INTENSITY_TCO2E_PER_MWH;
      return (stage.energyMWh ?? 0) * intensity;
    }
    case 'logistics': {
      if (!stage.mode) return 0;
      const factorKgPerTonneKm = TRANSPORT_EMISSION_FACTORS_KG_PER_TONNE_KM[stage.mode];
      const kg = (stage.distanceKm ?? 0) * stage.tonnage * factorKgPerTonneKm;
      return kg / 1000; // kg -> tonnes CO2e
    }
    default:
      return 0;
  }
}

/** Sum of raw direct-category stage emissions, before any default-value markup. */
function computeDirectBase(stages: StageInputs[], mode: DataMode): number {
  const ctx: StageContext = {
    dataMode: mode,
    sectorDirectDefault: SECTOR_CONFIG[ACTIVE_SECTOR].directDefaultTco2ePerTonne,
  };
  return stages
    .filter((s) => s.category === 'direct')
    .reduce((sum, s) => sum + computeStageEmissions(s, ctx), 0);
}

/**
 * Direct emissions used as the certificate basis: raw direct emissions with
 * the default-value markup applied when the exporter has not supplied
 * verified actuals (§1.5, rule 3).
 */
export function computeDirect(stages: StageInputs[], mode: DataMode, year: number): number {
  const base = computeDirectBase(stages, mode);
  if (mode === 'default') {
    return base * (1 + getMarkupForYear(year));
  }
  return base;
}

/**
 * Indirect (electricity) emissions. Aluminium is Annex II: indirect is
 * reported for ESG disclosure but never enters the chargeable basis (§1.2).
 * Sum is sector-agnostic here — the chargeIndirect flag is applied by the
 * caller when deciding what feeds chargeableEmissions.
 */
export function computeIndirect(stages: StageInputs[]): number {
  const ctx: StageContext = { dataMode: 'actual', sectorDirectDefault: 0 };
  return stages
    .filter((s) => s.category === 'indirect')
    .reduce((sum, s) => sum + computeStageEmissions(s, ctx), 0);
}

/**
 * Logistics emissions. Informational/ESG footprint only — never part of the
 * CBAM certificate obligation (§1.1, rule 1).
 */
export function computeLogistics(stages: StageInputs[]): number {
  const ctx: StageContext = { dataMode: 'actual', sectorDirectDefault: 0 };
  return stages
    .filter((s) => s.category === 'logistics')
    .reduce((sum, s) => sum + computeStageEmissions(s, ctx), 0);
}

export interface CertificateComputation {
  cbamFactor: number;
  certificatesOwed: number;
  certificateCostEur: number;
}

/**
 * Certificates owed and their euro cost.
 * certificatesOwed = chargeableEmissions × cbamFactor[year] (rule 4).
 * certificateCostEur = certificatesOwed × etsPrice, minus the Article 9
 * origin-carbon-price deduction, floored at 0 (rule 5, §1.6).
 */
export function computeCertificates(
  chargeableEmissions: number,
  year: number,
  etsPrice: number,
  originCarbonPricePaid: number,
): CertificateComputation {
  const cbamFactor = getFactorForYear(year);
  const certificatesOwed = chargeableEmissions * cbamFactor;
  const grossCostEur = certificatesOwed * etsPrice;
  const deductionEur = certificatesOwed * Math.max(0, originCarbonPricePaid);
  const certificateCostEur = Math.max(0, grossCostEur - deductionEur);
  return { cbamFactor, certificatesOwed, certificateCostEur };
}

function buildPerStage(stages: StageInputs[], mode: DataMode): PerStageResult[] {
  const ctx: StageContext = {
    dataMode: mode,
    sectorDirectDefault: SECTOR_CONFIG[ACTIVE_SECTOR].directDefaultTco2ePerTonne,
  };
  return stages.map((s) => ({
    id: s.id,
    category: s.category,
    tCO2e: computeStageEmissions(s, ctx),
  }));
}

/** Top-level orchestrator: builds the full CbamResult for one shipment model. */
export function computeShipment(model: ShipmentModel): CbamResult {
  const { stages, dataMode, reportingYear, etsPrice, originCarbonPricePaid, productTonnage } = model;

  const directEmissions = computeDirectBase(stages, dataMode); // physical direct, unmarked
  const indirectEmissions = computeIndirect(stages); // reported, never charged (aluminium)
  const logisticsEmissions = computeLogistics(stages); // informational, never charged
  const totalEmbedded = directEmissions + indirectEmissions;

  const markupApplied = dataMode === 'default' ? getMarkupForYear(reportingYear) : 0;
  const chargeableEmissions = computeDirect(stages, dataMode, reportingYear);

  const { cbamFactor, certificatesOwed, certificateCostEur } = computeCertificates(
    chargeableEmissions,
    reportingYear,
    etsPrice,
    originCarbonPricePaid,
  );

  return {
    directEmissions,
    indirectEmissions,
    logisticsEmissions,
    totalEmbedded,
    markupApplied,
    chargeableEmissions,
    cbamFactor,
    certificatesOwed,
    certificateCostEur,
    belowDeMinimis: productTonnage < DE_MINIMIS_TONNES_PER_YEAR,
    perStage: buildPerStage(stages, dataMode),
  };
}

export interface DataModeComparison {
  default: CbamResult;
  actual: CbamResult;
  savingsEur: number;
}

/**
 * Runs the same shipment under both data modes so the UI can show the
 * headline "switching to verified data saves you €X" callout (§1.5).
 */
export function compareDataModes(model: ShipmentModel): DataModeComparison {
  const defaultResult = computeShipment({ ...model, dataMode: 'default' });
  const actualResult = computeShipment({ ...model, dataMode: 'actual' });
  const savingsEur = Math.max(0, defaultResult.certificateCostEur - actualResult.certificateCostEur);

  return {
    default: defaultResult,
    actual: { ...actualResult, savingsVsDefault: savingsEur },
    savingsEur,
  };
}
