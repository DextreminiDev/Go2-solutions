import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { COMPLIANCE_CALENDAR, PENALTY_EUR_PER_EXCESS_TONNE } from "@/lib/cbam/constants";

export function ComplianceCalendar() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Compliance calendar</CardTitle>
      </CardHeader>
      <CardBody>
        <ul className="space-y-3">
          {COMPLIANCE_CALENDAR.map((item) => (
            <li key={item.label} className="flex gap-3 text-sm">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" />
              <div>
                <p className="font-medium text-slate-100">{item.label}</p>
                <p className="text-slate-400">{item.detail}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="num mt-4 border-t border-border pt-3 text-xs text-slate-500">
          Penalty for shortfall: €{PENALTY_EUR_PER_EXCESS_TONNE} per excess/unsurrendered tonne
          CO₂e.
        </p>
      </CardBody>
    </Card>
  );
}
