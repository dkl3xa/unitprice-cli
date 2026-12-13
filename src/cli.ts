import { pathToFileURL } from "node:url";

import { parseEntry, ParseError } from "./parse.ts";
import { rank, savingPercent, DimensionError } from "./compare.ts";
import type { Entry, Ranked } from "./compare.ts";

const USAGE = [
  "unitprice <size:price> [<size:price> ...]",
  "",
  "Compare package sizes by unit price.",
  "",
  "Examples:",
  "  unitprice 500g:2.49 1kg:4.20",
  "  unitprice 750ml:3.10 1.5l:5.80",
  "  unitprice --json 250g:1.20 1kg:4.20",
  "",
  "Options:",
  "  --json    print machine readable output",
  "  --help    show this message",
  "",
].join("\n");

export function formatMoney(value: number): string {
  return value.toFixed(2);
}

function toEntries(inputs: readonly string[]): Entry[] {
  return inputs.map((text) => ({ raw: text, ...parseEntry(text) }));
}

export function renderTable(rows: readonly Ranked[]): string {
  const best = rows[0];
  const lines: string[] = [];
  rows.forEach((row, index) => {
    const marker = index === 0 ? "*" : " ";
    const delta =
      index === 0 ? "" : `  (${savingPercent(best, row).toFixed(1)}% more)`;
    const size = row.quantity.label.padEnd(10);
    const price = formatMoney(row.price).padStart(6);
    const unit = formatMoney(row.unitPrice).padStart(7);
    lines.push(`${marker} ${size}${price} ${unit} ${row.per}${delta}`);
  });
  return `${lines.join("\n")}\n`;
}

export function renderJson(rows: readonly Ranked[]): string {
  const payload = rows.map((row, index) => ({
    rank: index + 1,
    size: row.quantity.label,
    price: row.price,
    unit_price: Number(row.unitPrice.toFixed(4)),
    unit: row.per,
  }));
  return `${JSON.stringify(payload, null, 2)}\n`;
}

export function run(argv: readonly string[]): number {
  const inputs: string[] = [];
  let json = false;
  for (const arg of argv) {
    if (arg === "--help" || arg === "-h") {
      process.stdout.write(USAGE);
      return 0;
    }
    if (arg === "--json") {
      json = true;
      continue;
    }
    if (arg.startsWith("-")) {
      process.stderr.write(`unknown option: ${arg}\n`);
      return 2;
    }
    inputs.push(arg);
  }
  if (inputs.length === 0) {
    process.stderr.write(USAGE);
    return 2;
  }
  let rows: Ranked[];
  try {
    rows = rank(toEntries(inputs));
  } catch (error) {
    if (error instanceof ParseError) {
      process.stderr.write(`${error.message}\n`);
      return 2;
    }
    if (error instanceof DimensionError) {
      process.stderr.write(`${error.message}\n`);
      return 3;
    }
    throw error;
  }
  process.stdout.write(json ? renderJson(rows) : renderTable(rows));
  return 0;
}

const script = process.argv[1];
if (script !== undefined && import.meta.url === pathToFileURL(script).href) {
  process.exitCode = run(process.argv.slice(2));
}
