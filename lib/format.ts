// Formatting helpers — kept out of components so every number renders consistently.

const eurFormatter = new Intl.NumberFormat('en-IE', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
});

const eurFormatterPrecise = new Intl.NumberFormat('en-IE', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 2,
});

const tonnesFormatter = new Intl.NumberFormat('en-IE', {
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
});

const percentFormatter = new Intl.NumberFormat('en-IE', {
  style: 'percent',
  maximumFractionDigits: 1,
});

export function formatEur(value: number): string {
  return eurFormatter.format(value);
}

export function formatEurPrecise(value: number): string {
  return eurFormatterPrecise.format(value);
}

export function formatTco2e(value: number): string {
  return `${tonnesFormatter.format(value)} tCO₂e`;
}

export function formatPercent(value: number): string {
  return percentFormatter.format(value);
}
