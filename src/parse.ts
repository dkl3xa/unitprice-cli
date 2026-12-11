export type Dimension = "mass" | "volume" | "count";

export interface Quantity {
  readonly dimension: Dimension;
  readonly base: number;
  readonly label: string;
}

export interface ParsedEntry {
  readonly quantity: Quantity;
  readonly price: number;
}

interface UnitInfo {
  readonly dimension: Dimension;
  readonly factor: number;
}

const MASS: Record<string, number> = {
  mg: 0.001,
  g: 1,
  kg: 1000,
  oz: 28.349523125,
  lb: 453.59237,
};

const VOLUME: Record<string, number> = {
  ml: 1,
  cl: 10,
  l: 1000,
};

const COUNT: Record<string, number> = {
  ea: 1,
  pc: 1,
};

const QUANTITY = /^([0-9]+(?:\.[0-9]+)?)\s*([a-z]+)$/;

export class ParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ParseError";
  }
}

function tableFor(unit: string): UnitInfo | null {
  if (Object.hasOwn(MASS, unit)) {
    return { dimension: "mass", factor: MASS[unit] };
  }
  if (Object.hasOwn(VOLUME, unit)) {
    return { dimension: "volume", factor: VOLUME[unit] };
  }
  if (Object.hasOwn(COUNT, unit)) {
    return { dimension: "count", factor: COUNT[unit] };
  }
  return null;
}

export function parseQuantity(text: string): Quantity {
  const match = QUANTITY.exec(text.trim().toLowerCase());
  if (match === null) {
    throw new ParseError(`cannot read quantity: ${text}`);
  }
  const amount = Number(match[1]);
  const unit = match[2];
  const info = tableFor(unit);
  if (info === null) {
    throw new ParseError(`unknown unit: ${unit}`);
  }
  if (!(amount > 0)) {
    throw new ParseError(`quantity must be positive: ${text}`);
  }
  return {
    dimension: info.dimension,
    base: amount * info.factor,
    label: `${amount} ${unit}`,
  };
}

export function parseEntry(text: string): ParsedEntry {
  const parts = text.split(":");
  if (parts.length !== 2) {
    throw new ParseError(`expected <size>:<price>, got: ${text}`);
  }
  const price = Number(parts[1].trim());
  if (!Number.isFinite(price) || price <= 0) {
    throw new ParseError(`price must be a positive number: ${parts[1]}`);
  }
  return { quantity: parseQuantity(parts[0]), price };
}

export function baseUnit(dimension: Dimension): string {
  if (dimension === "mass") {
    return "kg";
  }
  if (dimension === "volume") {
    return "L";
  }
  return "unit";
}
