"use client";

import { useRef, useState } from "react";
import type { Dispatch } from "react";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { InfoBadge } from "@/components/ui/Tooltip";
import { buildCsvTemplate, parseShipmentCsv } from "@/lib/cbam/csv";
import type { DashboardAction } from "@/lib/cbam/shipmentState";

interface CsvImportProps {
  dispatch: Dispatch<DashboardAction>;
}

function downloadTemplate() {
  const blob = new Blob([buildCsvTemplate()], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "go2-shipment-template.csv";
  a.click();
  URL.revokeObjectURL(url);
}

export function CsvImport({ dispatch }: CsvImportProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [importedCount, setImportedCount] = useState<number | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-selecting the same file
    if (!file) return;

    const text = await file.text();
    const { production, logistics, errors: parseErrors } = parseShipmentCsv(text);

    dispatch({ type: "IMPORT_STAGES", production, logistics });
    setErrors(parseErrors);
    setImportedCount(production.length + logistics.length);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-1.5">
          Bulk import from CSV
          <InfoBadge text="Upload a CSV to fill in stage tonnage, energy, process emissions and logistics data in one go. Global settings (year, ETS price, data mode) stay set in the form above." />
        </CardTitle>
      </CardHeader>
      <CardBody>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" variant="secondary" onClick={() => inputRef.current?.click()}>
            Upload CSV
          </Button>
          <button
            type="button"
            onClick={downloadTemplate}
            className="text-sm font-medium text-teal-400 hover:text-teal-300"
          >
            Download template
          </button>
          <input
            ref={inputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>

        {importedCount !== null ? (
          <p className="mt-3 text-sm text-teal-300">
            Imported {importedCount} stage row{importedCount === 1 ? "" : "s"}.
          </p>
        ) : null}

        {errors.length > 0 ? (
          <ul className="mt-3 space-y-1 text-xs text-amber-400">
            {errors.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        ) : null}
      </CardBody>
    </Card>
  );
}
