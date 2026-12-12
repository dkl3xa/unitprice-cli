import type { Quantity } from "./parse.ts";
import { baseUnit } from "./parse.ts";

export interface Entry {
  readonly raw: string;
  readonly quantity: Quantity;
  readonly price: number;
}

export interface Ranked extends Entry {
  readonly unitPrice: number;
  readonly per: string;
}

export class DimensionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DimensionError";
  }
}

export function describeUnit(quantity: Quantity): string {
  return `per ${baseUnit(quantity.dimension)}`;
}

export function unitPrice(entry: Entry): number {
  const thousands = entry.quantity.base / 1000;
  return entry.price / thousands;
}

export function rank(entries: readonly Entry[]): Ranked[] {
  if (entries.length === 0) {
    return [];
  }
  const dimension = entries[0].quantity.dimension;
  for (const entry of entries) {
    if (entry.quantity.dimension !== dimension) {
      throw new DimensionError(
        `cannot compare ${dimension} with ${entry.quantity.dimension}`,
      );
    }
  }
  return entries
    .map((entry) => ({
      ...entry,
      unitPrice: unitPrice(entry),
      per: describeUnit(entry.quantity),
    }))
    .sort((a, b) => a.unitPrice - b.unitPrice || a.price - b.price);
}

export function savingPercent(cheapest: Ranked, other: Ranked): number {
  if (other.unitPrice <= 0) {
    return 0;
  }
  return ((other.unitPrice - cheapest.unitPrice) / other.unitPrice) * 100;
}
