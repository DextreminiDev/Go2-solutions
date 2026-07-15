import { describe, expect, it } from 'vitest';
import {
  compareDataModes,
  computeCertificates,
  computeDirect,
  computeIndirect,
  computeLogistics,
  computeShipment,
} from './calculations';
import { ALUMINIUM_DIRECT_DEFAULT_TCO2E_PER_TONNE, DEFAULT_ETS_PRICE_EUR } from './constants';
import type { ShipmentModel, StageInputs } from './types';

const smelting: StageInputs = {
  id: 'smelting',
  category: 'direct',
  tonnage: 100,
  processEmissions: 140, // actual-mode figure, tCO2e
  pfcAnodeEffects: 10,
};

const casting: StageInputs = {
  id: 'casting_rolling',
  category: 'indirect',
  tonnage: 100,
  energyMWh: 1500,
  gridIntensity: 0.45,
};

const seaFreight: StageInputs = {
  id: 'sea_freight',
  category: 'logistics',
  tonnage: 100,
  mode: 'sea',
  distanceKm: 6000,
};

function baseModel(overrides: Partial<ShipmentModel> = {}): ShipmentModel {
  return {
    productTonnage: 100,
    reportingYear: 2026,
    dataMode: 'actual',
    etsPrice: DEFAULT_ETS_PRICE_EUR,
    originCarbonPricePaid: 0,
    stages: [smelting, casting, seaFreight],
    ...overrides,
  };
}

describe('computeIndirect', () => {
  it('is excluded from chargeable emissions for aluminium', () => {
    const result = computeShipment(baseModel());
    expect(result.indirectEmissions).toBeGreaterThan(0);
    expect(result.chargeableEmissions).toBe(result.directEmissions); // actual mode, no markup
    // Indirect must never leak into the chargeable/certificate basis.
    expect(computeIndirect([casting])).toBeCloseTo(1500 * 0.45, 5);
  });
});

describe('computeLogistics', () => {
  it('is excluded from chargeable emissions and certificate cost', () => {
    const result = computeShipment(baseModel());
    const logisticsOnly = computeLogistics([seaFreight]);
    expect(logisticsOnly).toBeGreaterThan(0);
    // chargeableEmissions is driven purely by direct stages.
    expect(result.chargeableEmissions).toBe(result.directEmissions);
    expect(result.logisticsEmissions).toBeCloseTo(logisticsOnly, 5);
  });
});

describe('CBAM phase-in factor', () => {
  it('2026 factor is 2.5%', () => {
    const { cbamFactor } = computeCertificates(1000, 2026, DEFAULT_ETS_PRICE_EUR, 0);
    expect(cbamFactor).toBeCloseTo(0.025, 5);
  });
});

describe('default-mode mark-up', () => {
  it('applies the punitive mark-up on top of the EU default value', () => {
    const stages = [{ ...smelting, processEmissions: undefined, pfcAnodeEffects: undefined }];
    const base = ALUMINIUM_DIRECT_DEFAULT_TCO2E_PER_TONNE * 100; // 150 tCO2e
    const marked = computeDirect(stages, 'default', 2026);
    expect(marked).toBeCloseTo(base * 1.10, 5); // 2026 markup = 10%
  });

  it('actual mode applies no mark-up', () => {
    const marked = computeDirect([smelting], 'actual', 2026);
    expect(marked).toBeCloseTo(150, 5); // 140 + 10 entered directly
  });

  it('compareDataModes reports a non-negative savings figure when default is costlier', () => {
    const comparison = compareDataModes(baseModel());
    expect(comparison.savingsEur).toBeGreaterThanOrEqual(0);
    expect(comparison.actual.savingsVsDefault).toBe(comparison.savingsEur);
  });
});

describe('de-minimis threshold', () => {
  it('flags shipments under 50 tonnes/year as exempt', () => {
    const result = computeShipment(baseModel({ productTonnage: 40 }));
    expect(result.belowDeMinimis).toBe(true);
  });

  it('does not flag shipments at or above 50 tonnes/year', () => {
    const result = computeShipment(baseModel({ productTonnage: 50 }));
    expect(result.belowDeMinimis).toBe(false);
  });
});

describe('origin carbon-price deduction (Article 9)', () => {
  it('reduces certificate cost but floors at 0', () => {
    const { certificateCostEur: withoutDeduction, certificatesOwed } = computeCertificates(
      1000,
      2026,
      DEFAULT_ETS_PRICE_EUR,
      0,
    );
    // A huge origin price should floor the net cost at 0, not go negative.
    const { certificateCostEur: withHugeDeduction } = computeCertificates(
      1000,
      2026,
      DEFAULT_ETS_PRICE_EUR,
      100000,
    );
    expect(withoutDeduction).toBeGreaterThan(0);
    expect(withHugeDeduction).toBe(0);
    expect(certificatesOwed).toBeGreaterThan(0);
  });
});
