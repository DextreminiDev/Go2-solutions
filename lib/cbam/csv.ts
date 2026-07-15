// CSV import for bulk-filling shipment stage data. Deliberately dependency-free —
// the format is flat numeric fields with no embedded commas, so a small
// hand-rolled parser is enough and keeps the bundle free of a CSV library.

import type { TransportMode } from './types';
import type { LogisticsStageId, ProductionStageId } from './shipmentState';

const PRODUCTION_IDS: ProductionStageId[] = ['smelting', 'casting_rolling'];
const LOGISTICS_IDS: LogisticsStageId[] = [
  'domestic_transport',
  'port_handling',
  'sea_freight',
  'eu_customs',
  'final_delivery',
];
const TRANSPORT_MODES: TransportMode[] = ['road', 'rail', 'sea', 'air'];

const CSV_COLUMNS = [
  'stage_id',
  'tonnage',
  'energy_mwh',
  'grid_intensity',
  'process_emissions',
  'pfc_anode_effects',
  'mode',
  'distance_km',
] as const;

export interface ProductionStageCsvRow {
  id: ProductionStageId;
  tonnage?: number;
  energyMWh?: number;
  gridIntensity?: number;
  processEmissions?: number;
  pfcAnodeEffects?: number;
}

export interface LogisticsStageCsvRow {
  id: LogisticsStageId;
  tonnage?: number;
  mode?: TransportMode;
  distanceKm?: number;
}

export interface ParsedShipmentCsv {
  production: ProductionStageCsvRow[];
  logistics: LogisticsStageCsvRow[];
  errors: string[];
}

function splitCsvLine(line: string): string[] {
  return line.split(',').map((cell) => cell.trim().replace(/^"|"$/g, ''));
}

function parseNumberCell(raw: string | undefined): number | undefined {
  if (raw === undefined || raw === '') return undefined;
  const n = Number(raw);
  return Number.isFinite(n) ? n : undefined;
}

/**
 * Parses the shipment stage CSV format (see `buildCsvTemplate` for the
 * canonical header/example). Unknown or malformed rows are skipped and
 * reported in `errors` rather than throwing — a partial import is more
 * useful than none.
 */
export function parseShipmentCsv(text: string): ParsedShipmentCsv {
  const errors: string[] = [];
  const production: ProductionStageCsvRow[] = [];
  const logistics: LogisticsStageCsvRow[] = [];

  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length === 0) {
    return { production, logistics, errors: ['CSV file is empty.'] };
  }

  const header = splitCsvLine(lines[0]).map((h) => h.toLowerCase());
  const missingColumns = ['stage_id'].filter((c) => !header.includes(c));
  if (missingColumns.length > 0) {
    return {
      production,
      logistics,
      errors: [`Missing required column(s): ${missingColumns.join(', ')}.`],
    };
  }

  const colIndex = (name: (typeof CSV_COLUMNS)[number]) => header.indexOf(name);

  for (let i = 1; i < lines.length; i++) {
    const cells = splitCsvLine(lines[i]);
    const rowNum = i + 1;
    const stageId = cells[colIndex('stage_id')]?.toLowerCase();

    if (!stageId) {
      errors.push(`Row ${rowNum}: missing stage_id — skipped.`);
      continue;
    }

    if ((PRODUCTION_IDS as string[]).includes(stageId)) {
      production.push({
        id: stageId as ProductionStageId,
        tonnage: parseNumberCell(cells[colIndex('tonnage')]),
        energyMWh: parseNumberCell(cells[colIndex('energy_mwh')]),
        gridIntensity: parseNumberCell(cells[colIndex('grid_intensity')]),
        processEmissions: parseNumberCell(cells[colIndex('process_emissions')]),
        pfcAnodeEffects: parseNumberCell(cells[colIndex('pfc_anode_effects')]),
      });
    } else if ((LOGISTICS_IDS as string[]).includes(stageId)) {
      const modeRaw = cells[colIndex('mode')]?.toLowerCase();
      const mode = TRANSPORT_MODES.includes(modeRaw as TransportMode)
        ? (modeRaw as TransportMode)
        : undefined;
      if (cells[colIndex('mode')] && !mode) {
        errors.push(`Row ${rowNum}: unrecognised mode "${cells[colIndex('mode')]}" — ignored.`);
      }
      logistics.push({
        id: stageId as LogisticsStageId,
        tonnage: parseNumberCell(cells[colIndex('tonnage')]),
        mode,
        distanceKm: parseNumberCell(cells[colIndex('distance_km')]),
      });
    } else {
      errors.push(`Row ${rowNum}: unrecognised stage_id "${stageId}" — skipped.`);
    }
  }

  return { production, logistics, errors };
}

export function buildCsvTemplate(): string {
  const header = CSV_COLUMNS.join(',');
  const rows = [
    'smelting,100,15000,0.45,130,20,,',
    'casting_rolling,100,200,0.45,5,0,,',
    'domestic_transport,100,,,,,road,150',
    'port_handling,100,,,,,road,5',
    'sea_freight,100,,,,,sea,6000',
    'eu_customs,100,,,,,road,10',
    'final_delivery,100,,,,,road,200',
  ];
  return [header, ...rows].join('\n');
}
