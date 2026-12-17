# unitprice-cli

A small command line helper for the supermarket shelf problem: given several
package sizes and their prices, it reports the price per kilogram (or litre)
and marks the cheapest option.

```console
$ node --experimental-strip-types src/cli.ts 500g:2.49 1kg:4.20
* 1 kg         4.20    4.20 per kg
  500 g        2.49    4.98 per kg  (15.7% more)
```

Both entries are normalised to a common base unit before the comparison, so
metric and imperial packages can be mixed in one call.

## How it works

1. Each argument is split at the colon into a size and a price.
2. The size is parsed into a number and a unit, then converted to grams,
   millilitres, or a plain count.
3. The unit price is computed per kilogram, per litre, or per 1000 items.
4. The list is sorted ascending; the first row is the cheapest and the rest
   show how much more they cost relative to it.

## Supported units

| Dimension | Units | Base for the report |
| --- | --- | --- |
| mass | mg, g, kg, oz, lb | kilogram |
| volume | ml, cl, l | litre |
| count | ea, pc | 1000 items |

Mixing dimensions in a single call is rejected with exit code 3, because a
price per litre cannot be compared with a price per kilogram.

## Options

| Flag | Effect |
| --- | --- |
| `--json` | print the ranking as JSON instead of a table |
| `--help` | print usage and exit 0 |

Exit codes: 0 success, 2 bad arguments, 3 mixed dimensions.

```console
$ node --experimental-strip-types src/cli.ts --json 250g:1.20 1kg:4.20
[
  {
    "rank": 1,
    "size": "1 kg",
    "price": 4.2,
    "unit_price": 4.2,
    "unit": "per kg"
  },
  {
    "rank": 2,
    "size": "250 g",
    "price": 1.2,
    "unit_price": 4.8,
    "unit": "per kg"
  }
]
```

## Project layout

- `src/parse.ts` reads sizes and prices into a normalised quantity.
- `src/compare.ts` ranks entries and computes relative savings.
- `src/cli.ts` handles arguments, formatting, and exit codes.
- `tests/unitprice.test.ts` covers parsing, ranking, and the dimension guard.

## Development and tests

```console
$ git clone https://github.com/dkl3xa/unitprice-cli
$ npm test
```

The runner is `node:test`; nothing is installed, and the sources run directly
under Node 22 with type stripping enabled.
