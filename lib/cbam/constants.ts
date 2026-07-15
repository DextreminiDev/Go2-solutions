// ============================================================================
// CBAM DEFAULT CONSTANTS — Go2 Solutions
// ----------------------------------------------------------------------------
// Every number in this file is a clearly-labelled DEFAULT/PLACEHOLDER value,
// sourced from the best-available public information at the time of writing.
// They must be validated against official EU sources — Implementing
// Regulation (EU) 2025/2621 (default values), Directive 2003/87/EC as
// amended (Art. 10a(1a) phase-in schedule), and the CBAM Registry quarterly
// ETS price bulletins — before being used for any real filing.
// This is the ONLY file that should contain magic numbers for the CBAM
// domain; the calculation engine and UI must import from here.
// ============================================================================

import type { SectorConfig, StageId, TransportMode } from './types';

// ----------------------------------------------------------------------------
// 1. CBAM phase-in factor — % of embedded emissions actually chargeable, as
//    EU ETS free allocation phases out. §1.3 of the brief.
//    Source: Directive 2003/87/EC as amended, Art. 10a(1a).
//    2026-2027 and 2034 figures are set in the amending directive; the
//    intermediate 2028-2033 figures are the commonly-cited phase-in curve.
//    // TODO: confirm 2028-2033 intermediate factors against Art. 10a(1a) Directive 2003/87/EC
// ----------------------------------------------------------------------------
export const CBAM_FACTORS: Record<number, number> = {
  2026: 0.025,
  2027: 0.05,
  2028: 0.10,
  2029: 0.225,
  2030: 0.515,
  2031: 0.61,
  2032: 0.735,
  2033: 0.865,
  2034: 1.0,
};

export const FREE_ALLOCATION_REMAINING: Record<number, number> = {
  2026: 0.975,
  2027: 0.95,
  2028: 0.90,
  2029: 0.775,
  2030: 0.485,
  2031: 0.39,
  2032: 0.265,
  2033: 0.135,
  2034: 0.0,
};

export const REPORTING_YEARS = Object.keys(CBAM_FACTORS).map(Number).sort();

// ----------------------------------------------------------------------------
// 2. Default-value mark-up — punitive surcharge applied to direct emissions
//    when an exporter uses EU default values instead of verified actuals.
//    §1.5 of the brief.
//    // TODO: confirm exact aluminium markup schedule against Implementing Reg. (EU) 2025/2621
// ----------------------------------------------------------------------------
export const DEFAULT_VALUE_MARKUP: Record<number, number> = {
  2026: 0.10,
  2027: 0.20,
  2028: 0.30, // applies 2028 onward per brief ("2028+")
};

export function getMarkupForYear(year: number): number {
  if (year in DEFAULT_VALUE_MARKUP) return DEFAULT_VALUE_MARKUP[year];
  // "2028+" — every year from 2028 onward uses the 2028 markup until updated.
  return year >= 2028 ? DEFAULT_VALUE_MARKUP[2028] : DEFAULT_VALUE_MARKUP[2026];
}

export function getFactorForYear(year: number): number {
  if (year in CBAM_FACTORS) return CBAM_FACTORS[year];
  // Clamp to the nearest defined bound rather than silently extrapolating.
  return year > 2034 ? CBAM_FACTORS[2034] : CBAM_FACTORS[2026];
}

// ----------------------------------------------------------------------------
// 3. Global warming potentials for PFC anode-effect gases (Hall-Héroult
//    smelting). §1.2 of the brief. Source: IPCC AR5 100-yr GWPs, as used in
//    EU MRV / CBAM default-value methodology.
// ----------------------------------------------------------------------------
export const GWP = {
  CF4: 6630,
  C2F6: 11100,
} as const;

// ----------------------------------------------------------------------------
// 4. Aluminium direct-emissions default (Annex II good — only direct process
//    emissions are chargeable). §1.2 of the brief.
//    Source/assumption: ~1.5 tCO2e per tonne primary aluminium (anode
//    combustion CO2 + PFC anode-effect events), consistent with published
//    EU default-value ranges for primary aluminium smelting.
//    // TODO: confirm exact figure against Implementing Reg. (EU) 2025/2621 Annex default value tables
// ----------------------------------------------------------------------------
export const ALUMINIUM_DIRECT_DEFAULT_TCO2E_PER_TONNE = 1.5;

// ----------------------------------------------------------------------------
// 5. UAE grid intensity default — used to compute indirect (electricity)
//    emissions for reporting purposes. Aluminium smelting is highly
//    electricity-intensive (~14-16 MWh/tonne) but this is NOT charged for
//    Annex II goods; it is reported for full ESG disclosure only.
//    Source/assumption: UAE grid emission factor, approximate national
//    average (gas-heavy generation mix).
//    // TODO: confirm against IEA / UAE Ministry of Energy published grid factor
// ----------------------------------------------------------------------------
export const UAE_GRID_INTENSITY_TCO2E_PER_MWH = 0.45;

// Typical primary aluminium smelting electricity intensity, for UI defaults/placeholders.
export const ALUMINIUM_TYPICAL_ENERGY_MWH_PER_TONNE = 15;

// ----------------------------------------------------------------------------
// 6. Transport emission factors — informational/ESG only, never chargeable.
//    kgCO2e per tonne-km. §1.1 and the StageInputs.mode field.
//    Source/assumption: commonly-cited DEFRA/GLEC-style average factors.
//    // TODO: confirm against DEFRA/GLEC current-year published factors
// ----------------------------------------------------------------------------
export const TRANSPORT_EMISSION_FACTORS_KG_PER_TONNE_KM: Record<TransportMode, number> = {
  road: 0.10,
  rail: 0.03,
  sea: 0.015,
  air: 0.60,
};

// ----------------------------------------------------------------------------
// 7. ETS certificate price — published quarterly for the relevant import
//    year in the CBAM Registry. §1.4 of the brief.
//    Default seed values below; editable in the UI via `etsPrice`.
// ----------------------------------------------------------------------------
export const ETS_PRICE_DEFAULTS_EUR_PER_TCO2E = {
  '2026-Q1': 75.36,
  '2026-Q2': 75.28,
} as const;

export const DEFAULT_ETS_PRICE_EUR = 75.30;

// ----------------------------------------------------------------------------
// 8. De-minimis threshold. §1.7 of the brief.
// ----------------------------------------------------------------------------
export const DE_MINIMIS_TONNES_PER_YEAR = 50;

// ----------------------------------------------------------------------------
// 9. Compliance calendar — static, display-only reference facts. §1.7.
// ----------------------------------------------------------------------------
export const COMPLIANCE_CALENDAR = [
  {
    label: 'De-minimis exemption',
    detail: `Shipments totalling under ${DE_MINIMIS_TONNES_PER_YEAR} tonnes/year are exempt from CBAM obligations.`,
  },
  {
    label: 'Certificate sales open',
    detail: 'CBAM certificate sales open February 2027.',
  },
  {
    label: 'First annual declaration',
    detail: 'First annual declaration + surrender deadline: 30 September 2027, covering 2026 imports.',
  },
  {
    label: 'Quarterly holding requirement',
    detail: 'From 2027, importers must hold certificates covering ≥50% of embedded emissions to date each quarter.',
  },
  {
    label: 'Penalty for shortfall',
    detail: '€100 per excess/unsurrendered tonne CO2e.',
  },
] as const;

export const PENALTY_EUR_PER_EXCESS_TONNE = 100;

// ----------------------------------------------------------------------------
// 10. Sector configuration — engine is kept general enough to flip
//     chargeIndirect per sector even though the UI ships aluminium-only.
//     §1.2 of the brief: aluminium does NOT charge indirect; cement and
//     fertiliser (Annex I) do.
// ----------------------------------------------------------------------------
export const SECTOR_CONFIG: Record<string, SectorConfig> = {
  aluminium: {
    chargeIndirect: false,
    directDefaultTco2ePerTonne: ALUMINIUM_DIRECT_DEFAULT_TCO2E_PER_TONNE,
  },
  cement: {
    chargeIndirect: true,
    directDefaultTco2ePerTonne: 0.766, // placeholder, not used by v1 UI — TODO: confirm if cement UI is ever built
  },
  fertiliser: {
    chargeIndirect: true,
    directDefaultTco2ePerTonne: 1.6, // placeholder, not used by v1 UI — TODO: confirm if fertiliser UI is ever built
  },
};

export const ACTIVE_SECTOR = 'aluminium';

// ----------------------------------------------------------------------------
// 11. Human-readable stage labels — shared between the bar chart and the
//     report page so naming never drifts between the two views.
// ----------------------------------------------------------------------------
export const STAGE_LABELS: Record<StageId, string> = {
  smelting: 'Smelting',
  casting_rolling: 'Casting & rolling',
  domestic_transport: 'Domestic transport',
  port_handling: 'Port handling',
  sea_freight: 'Sea freight',
  eu_customs: 'EU customs',
  final_delivery: 'Final delivery',
};
