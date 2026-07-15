"use client";

import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { formatTco2e } from "@/lib/format";
import type { CbamResult } from "@/lib/cbam/types";
import { STAGE_LABELS } from "@/lib/cbam/constants";

interface StageBarChartProps {
  result: CbamResult;
}

const CATEGORY_COLORS = {
  direct: "#2dd4bf",
  indirect: "#38bdf8",
  logistics: "#94a3b8",
};

const CATEGORY_LABELS = {
  direct: "Direct (chargeable)",
  indirect: "Indirect (not charged)",
  logistics: "Logistics (informational)",
};

export function StageBarChart({ result }: StageBarChartProps) {
  // Merge duplicate stage ids (production stages have both a direct and an
  // indirect entry) into one bar per id+category so the chart reads as
  // "one row per real-world activity."
  const data = result.perStage
    .filter((s) => s.tCO2e > 0)
    .map((s) => ({
      key: `${s.id}-${s.category}`,
      name: STAGE_LABELS[s.id],
      category: s.category,
      tCO2e: s.tCO2e,
    }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Emissions per stage</CardTitle>
      </CardHeader>
      <CardBody>
        {data.length > 0 ? (
          <>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16 }}>
                  <CartesianGrid horizontal={false} stroke="var(--border)" strokeDasharray="3 3" />
                  <XAxis
                    type="number"
                    tick={{ fill: "#94a3b8", fontSize: 12 }}
                    tickFormatter={(v) => String(v)}
                    stroke="var(--border)"
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={120}
                    tick={{ fill: "#cbd5e1", fontSize: 12 }}
                    stroke="var(--border)"
                  />
                  <Tooltip
                    formatter={(value, _name, item) => [
                      formatTco2e(Number(value)),
                      CATEGORY_LABELS[
                        (item?.payload as { category: keyof typeof CATEGORY_LABELS })?.category
                      ],
                    ]}
                    contentStyle={{
                      background: "var(--surface-raised)",
                      border: "1px solid var(--border)",
                      borderRadius: 8,
                      color: "#e2e8f0",
                    }}
                  />
                  <Bar dataKey="tCO2e" radius={[0, 4, 4, 0]} maxBarSize={22}>
                    {data.map((d) => (
                      <Cell
                        key={d.key}
                        fill={CATEGORY_COLORS[d.category as keyof typeof CATEGORY_COLORS]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
              {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                <span key={key} className="flex items-center gap-1.5 text-xs text-slate-300">
                  <span
                    className="h-2.5 w-2.5 rounded-sm"
                    style={{ background: CATEGORY_COLORS[key as keyof typeof CATEGORY_COLORS] }}
                  />
                  {label}
                </span>
              ))}
            </div>
          </>
        ) : (
          <p className="py-10 text-center text-sm text-slate-400">
            Enter shipment data to see per-stage emissions.
          </p>
        )}
      </CardBody>
    </Card>
  );
}
