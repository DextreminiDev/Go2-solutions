// Reducer-backed UI state for the shipment form + a pure selector that
// projects it into the `ShipmentModel` the calculation engine consumes.
// Kept separate from `types.ts`/`calculations.ts` so the engine stays
// UI-agnostic: this file is the only bridge between form state and the
// domain model.

import {
  ALUMINIUM_TYPICAL_ENERGY_MWH_PER_TONNE,
  DEFAULT_ETS_PRICE_EUR,
  UAE_GRID_INTENSITY_TCO2E_PER_MWH,
} from './constants';
import type { DataMode, ShipmentModel, StageInputs, TransportMode } from './types';
import type { LogisticsStageCsvRow, ProductionStageCsvRow } from './csv';

export type ProductionStageId = 'smelting' | 'casting_rolling';
export type LogisticsStageId =
  | 'domestic_transport'
  | 'port_handling'
  | 'sea_freight'
  | 'eu_customs'
  | 'final_delivery';

export interface ProductionStageState {
  id: ProductionStageId;
  label: string;
  tonnage: number;
  energyMWh: number; // indirect — reported only, aluminium
  gridIntensity: number; // tCO2e/MWh
  processEmissions: number; // direct, actual-mode entry
  pfcAnodeEffects: number; // direct, actual-mode entry (CF4/C2F6 already converted to tCO2e)
}

export interface LogisticsStageState {
  id: LogisticsStageId;
  label: string;
  tonnage: number;
  mode: TransportMode;
  distanceKm: number;
}

export interface DashboardState {
  productTonnage: number;
  reportingYear: number;
  dataMode: DataMode;
  etsPrice: number;
  originCarbonPricePaid: number;
  production: ProductionStageState[];
  logistics: LogisticsStageState[];
}

export const initialDashboardState: DashboardState = {
  productTonnage: 100,
  reportingYear: 2026,
  dataMode: 'default',
  etsPrice: DEFAULT_ETS_PRICE_EUR,
  originCarbonPricePaid: 0,
  production: [
    {
      id: 'smelting',
      label: 'Smelting (Hall–Héroult)',
      tonnage: 100,
      energyMWh: ALUMINIUM_TYPICAL_ENERGY_MWH_PER_TONNE * 100,
      gridIntensity: UAE_GRID_INTENSITY_TCO2E_PER_MWH,
      processEmissions: 130,
      pfcAnodeEffects: 20,
    },
    {
      id: 'casting_rolling',
      label: 'Casting & Rolling',
      tonnage: 100,
      energyMWh: 2 * 100,
      gridIntensity: UAE_GRID_INTENSITY_TCO2E_PER_MWH,
      processEmissions: 5,
      pfcAnodeEffects: 0,
    },
  ],
  logistics: [
    { id: 'domestic_transport', label: 'Domestic transport', tonnage: 100, mode: 'road', distanceKm: 150 },
    { id: 'port_handling', label: 'Port handling', tonnage: 100, mode: 'road', distanceKm: 5 },
    { id: 'sea_freight', label: 'Sea freight to EU', tonnage: 100, mode: 'sea', distanceKm: 6000 },
    { id: 'eu_customs', label: 'EU customs handling', tonnage: 100, mode: 'road', distanceKm: 10 },
    { id: 'final_delivery', label: 'Final delivery', tonnage: 100, mode: 'road', distanceKm: 200 },
  ],
};

export type DashboardAction =
  | { type: 'SET_PRODUCT_TONNAGE'; value: number }
  | { type: 'SET_REPORTING_YEAR'; value: number }
  | { type: 'SET_DATA_MODE'; value: DataMode }
  | { type: 'SET_ETS_PRICE'; value: number }
  | { type: 'SET_ORIGIN_CARBON_PRICE'; value: number }
  | { type: 'SET_PRODUCTION_FIELD'; id: ProductionStageId; field: keyof Omit<ProductionStageState, 'id' | 'label'>; value: number }
  | { type: 'SET_LOGISTICS_FIELD'; id: LogisticsStageId; field: 'tonnage' | 'distanceKm'; value: number }
  | { type: 'SET_LOGISTICS_MODE'; id: LogisticsStageId; mode: TransportMode }
  | {
      type: 'IMPORT_STAGES';
      production: ProductionStageCsvRow[];
      logistics: LogisticsStageCsvRow[];
    };

export function dashboardReducer(state: DashboardState, action: DashboardAction): DashboardState {
  switch (action.type) {
    case 'SET_PRODUCT_TONNAGE':
      return { ...state, productTonnage: action.value };
    case 'SET_REPORTING_YEAR':
      return { ...state, reportingYear: action.value };
    case 'SET_DATA_MODE':
      return { ...state, dataMode: action.value };
    case 'SET_ETS_PRICE':
      return { ...state, etsPrice: action.value };
    case 'SET_ORIGIN_CARBON_PRICE':
      return { ...state, originCarbonPricePaid: action.value };
    case 'SET_PRODUCTION_FIELD':
      return {
        ...state,
        production: state.production.map((s) =>
          s.id === action.id ? { ...s, [action.field]: action.value } : s,
        ),
      };
    case 'SET_LOGISTICS_FIELD':
      return {
        ...state,
        logistics: state.logistics.map((s) =>
          s.id === action.id ? { ...s, [action.field]: action.value } : s,
        ),
      };
    case 'SET_LOGISTICS_MODE':
      return {
        ...state,
        logistics: state.logistics.map((s) => (s.id === action.id ? { ...s, mode: action.mode } : s)),
      };
    case 'IMPORT_STAGES': {
      const productionById = new Map(action.production.map((r) => [r.id, r]));
      const logisticsById = new Map(action.logistics.map((r) => [r.id, r]));
      return {
        ...state,
        production: state.production.map((s) => {
          const row = productionById.get(s.id);
          if (!row) return s;
          return {
            ...s,
            tonnage: row.tonnage ?? s.tonnage,
            energyMWh: row.energyMWh ?? s.energyMWh,
            gridIntensity: row.gridIntensity ?? s.gridIntensity,
            processEmissions: row.processEmissions ?? s.processEmissions,
            pfcAnodeEffects: row.pfcAnodeEffects ?? s.pfcAnodeEffects,
          };
        }),
        logistics: state.logistics.map((s) => {
          const row = logisticsById.get(s.id);
          if (!row) return s;
          return {
            ...s,
            tonnage: row.tonnage ?? s.tonnage,
            mode: row.mode ?? s.mode,
            distanceKm: row.distanceKm ?? s.distanceKm,
          };
        }),
      };
    }
    default:
      return state;
  }
}

/** Projects UI state into the pure ShipmentModel consumed by the calc engine. */
export function toShipmentModel(state: DashboardState): ShipmentModel {
  const stages: StageInputs[] = [];

  for (const p of state.production) {
    stages.push({
      id: p.id,
      category: 'direct',
      tonnage: p.tonnage,
      processEmissions: p.processEmissions,
      pfcAnodeEffects: p.pfcAnodeEffects,
    });
    stages.push({
      id: p.id,
      category: 'indirect',
      tonnage: p.tonnage,
      energyMWh: p.energyMWh,
      gridIntensity: p.gridIntensity,
    });
  }

  for (const l of state.logistics) {
    stages.push({
      id: l.id,
      category: 'logistics',
      tonnage: l.tonnage,
      mode: l.mode,
      distanceKm: l.distanceKm,
    });
  }

  return {
    productTonnage: state.productTonnage,
    reportingYear: state.reportingYear,
    dataMode: state.dataMode,
    etsPrice: state.etsPrice,
    originCarbonPricePaid: state.originCarbonPricePaid,
    stages,
  };
}
