import Link from "next/link";
import { Button } from "@/components/ui/Button";

const VALUE_TILES = [
  {
    title: "Instant certificate-cost estimate",
    body: "Enter shipment activity data and see your embedded emissions and CBAM certificate exposure in euros — no consultant, no spreadsheet.",
  },
  {
    title: "Default-vs-verified savings",
    body: "See exactly how much switching from EU default values to verified actual data saves you on every shipment.",
  },
  {
    title: "Compliance-calendar clarity",
    body: "De-minimis thresholds, declaration deadlines, and penalty exposure — laid out plainly, no regulatory text to parse.",
  },
];

export default function LandingPage() {
  return (
    <main>
      <section className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 sm:py-24">
        <h1 className="text-balance text-3xl font-semibold tracking-tight text-slate-50 sm:text-5xl">
          Turn CBAM compliance into a competitive advantage.
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-balance text-base text-slate-300 sm:text-lg">
          The EU&apos;s Carbon Border Adjustment Mechanism has been in its definitive phase since
          January 2026. Most aluminium exporters shipping from the Gulf don&apos;t have in-house
          carbon accounting — leaving them exposed to fines, shipment delays, and lost EU
          contracts. Go2 Solutions turns that obligation into a clear number, instantly.
        </p>
        <div className="mt-8 flex justify-center">
          <Link href="/dashboard">
            <Button>Open the dashboard</Button>
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-20 sm:px-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {VALUE_TILES.map((tile) => (
            <div
              key={tile.title}
              className="rounded-lg border border-border bg-surface p-5 shadow-sm shadow-black/20"
            >
              <h2 className="text-sm font-semibold text-teal-400">{tile.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{tile.body}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
