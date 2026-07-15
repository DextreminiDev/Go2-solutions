"use client";

import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { formatTco2e } from "@/lib/format";
import type { CbamResult } from "@/lib/cbam/types";

interface EmissionsDonutProps {
  result: CbamResult;
}

// Fixed categorical order — direct (chargeable), indirect, logistics.
// Colors chosen for clear separation on the dark surface; category is also
// carried by the legend and tooltip labels so identity is never color-alone.
const COLORS = {
  direct: "#2dd4bf", // teal-400 — chargeable
  indirect: "#38bdf8", // sky-400 — reported, not charged
  logistics: "#94a3b8", // slate-400 — informational only
};

export function EmissionsDonut({ result }: EmissionsDonutProps) {
  const data = [
    { name: "Direct (chargeable)", key: "direct", value: result.directEmissions },
    { name: "Indirect (not charged)", key: "indirect", value: result.indirectEmissions },
    { name: "Logistics (informational)", key: "logistics", value: result.logisticsEmissions },
  ].filter((d) => d.value > 0);

  const hasData = data.length > 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Emissions breakdown</CardTitle>
      </CardHeader>
      <CardBody>
        {hasData ? (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  innerRadius="55%"
                  outerRadius="85%"
                  paddingAngle={2}
                  stroke="var(--surface)"
                  strokeWidth={2}
                >
                  {data.map((d) => (
                    <Cell key={d.key} fill={COLORS[d.key as keyof typeof COLORS]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatTco2e(Number(value))}
                  contentStyle={{
                    background: "var(--surface-raised)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    color: "#e2e8f0",
                  }}
                />
                <Legend
                  verticalAlign="bottom"
                  height={48}
                  formatter={(value) => <span className="text-xs text-slate-300">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="py-10 text-center text-sm text-slate-400">
            Enter shipment data to see the emissions breakdown.
          </p>
        )}
        <p className="mt-2 text-xs text-slate-400">
          Only <span className="text-teal-400">direct</span> emissions are CBAM-chargeable for
          aluminium (Annex II). Indirect and logistics are shown for full ESG disclosure only.
        </p>
      </CardBody>
    </Card>
  );
}
