# Plan: Keep track of stock

- Spec: specs/02-stock/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Keep the stock rules inside the same desk object in lib/ration-desk.ts, next to the family rules, so one desk owns families and stock and no module-level state is used.
Store the five items in one record that always has all five keys, starting at 0, and read it back from saved data with a default of 0 for any item that is missing.
addStock checks the item and the quantity first, then adds; getStock returns a copy; getLowStockItems compares each item with the Large package amount; packageFor and ITEM_UNITS are the small shared pieces the screen also uses.
Write the 30 tests for R11 to R15 first and watch them fail, then build the stock rules, then the screen. The screen only calls the lib and shows its result.
The stock is saved inside the same DeskData under the same key "ration-desk-data"; a saved object from Feature 1 has no stock, so the desk must start every item at 0 and keep the families list.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | fill in addStock, getStock and getLowStockItems; add packageFor, ITEM_UNITS and the package and quantity helpers; read stock from saved data; getData() keeps families and adds stock |
| tests/02-stock.test.ts | new | one test for every acceptance criterion, R11-a to R15-d (30 tests) plus one edge-case test |
| app/stock/page.tsx | new | client screen: add form, stock table with units, low warning, both packages, saves and loads DeskData in localStorage |
| app/menu.tsx | changed | add the Stock link |
| AGENTS.md | changed | record ITEM_UNITS and packageFor in the section 10 list |
| specs/02-stock/spec.md | changed | Status set to Done in the Last task |

## 3. Data
```
// what getData() returns, and what createRationDesk(saved) reads back
{
  families: [ /* unchanged from Feature 1 */ ],
  stock: { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 }
}
```
- Same one key "ration-desk-data" for the whole project. The shape only grows: families stay, stock is added. The lib never sees the key.
- All five items are always in the record, even when 0, so getStock() can return every item (R11-a, R11-b).
- A saved object from Feature 1 has no `stock`, so a missing or partial record is filled with 0 for each of the five items (R11). The families list is never dropped.
- Quantities are whole numbers in the item's own unit; oil stays in litres and is never converted (R11-c).
- One `LARGE_PACKAGE` constant holds 20 / 10 / 4 / 4 / 4. packageFor (R13) and getLowStockItems (R14) both read it, so the package table and the low line can never drift apart.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| addStock(item, quantity) | item name, quantity | { ok: true } or { ok: false, error } | R11, R12, R15 |
| getStock() | nothing | { flour, rice, sugar, oil, daal } as numbers | R11, R12, R15 |
| getLowStockItems() | nothing | the low items as a list, in ITEMS order | R14 |
| packageFor(members) | number of members | { name: "Small" or "Large", items: { ...five amounts } } | R13 |
| ITEM_UNITS (constant) | nothing | { flour: "kg", rice: "kg", sugar: "kg", oil: "litres", daal: "kg" } | R11 |
| getData() | nothing | families and stock | R11, R12 |

The spec fixes no wording for the two stock refusals, so the plan proposes these two messages; they stay proposed until the client confirms them, which must happen before Task 3:
"Quantity must be a whole number above 0" (R12) and "Item must be one of: flour, rice, sugar, oil, daal" (R11).
A refusal test never compares the full message text with toBe. It checks that result.ok is false and that getStock() and getData() are exactly as they were, so a change of wording cannot break a test.
packageFor only chooses by size: the members are already a whole number from 1 to 20 by the family rules (R5), so it does not check them again.
CLIENT-BRIEF.md R13 gives the packages only as a table by family size (Small 1 to 4, Large 5 or more) and defines no other way to look them up. packageFor is therefore the one lookup for the whole project: distribute() in Feature 3 reuses it, so the five package amounts are written in only one place.
packageFor and ITEM_UNITS are new names, and no existing function name, input or output changes. They are added to lib/ration-desk.ts and written into the section 10 list in AGENTS.md, because the screen must not repeat the five items, the units or the package amounts.

## 5. Screens
- /stock is one client page. It opens with createRationDesk(saved) from "ration-desk-data" and saves getData() after every change.
- A menu at the top, the same one as every other page: Home, Families and Stock as real links.
- The add form: a list of exactly the five items (each with its unit next to it), one quantity box, and an "Add stock" button. The page does no checks of its own; after Add stock it shows the clear message from addStock when refused, and clears the quantity when accepted.
- A table with one row per item, in the order flour, rice, sugar, oil, daal: the item name, the quantity, and the unit from ITEM_UNITS (kg or litres). The quantities come from getStock().
- The low warning: shown only when getLowStockItems() is not empty, and it names every low item and only those. No warning at all when the list is empty (R14-k).
- The two packages: Small (1 to 4 members) and Large (5 or more members) with the five amounts, read from packageFor(4) and packageFor(5) so nothing is typed twice.
- No editing or deleting stock, no delivery history, no SMS (spec section 6). Families is not changed.

## 6. Test plan
All tests are in tests/02-stock.test.ts and use only made-up details. Every refusal test re-reads getStock() and getData() to prove that the count is exactly as it was.
No test compares the text of a refusal message with toBe: a refusal is checked with result.ok === false plus the unchanged stock, so the proposed wording can change without breaking a test.
The units on the screen, the wording of the warning and the whole page are checked by hand in the browser, because no DOM test library is installed.

| Test name | Checks criterion | Test file |
|---|---|---|
| R11-a: a new desk keeps exactly the five items | R11-a | tests/02-stock.test.ts |
| R11-b: every item starts at 0 | R11-b | tests/02-stock.test.ts |
| R11-c: the units are kg, kg, kg, litres and kg in item order | R11-c | tests/02-stock.test.ts |
| R11 edge: adding stock for an item that is not one of the five is refused and changes nothing | spec section 5 (R11) | tests/02-stock.test.ts |
| R12-a: adding 1 kg of flour is accepted | R12-a | tests/02-stock.test.ts |
| R12-b: adding 0 kg of flour is refused and flour stays 0 | R12-b | tests/02-stock.test.ts |
| R12-c: adding -1 kg of flour is refused and flour stays 5 | R12-c | tests/02-stock.test.ts |
| R12-d: adding 2.5 kg of flour is refused and flour stays 5 | R12-d | tests/02-stock.test.ts |
| R12-e: 3 kg of rice plus 7 kg is 10 kg | R12-e | tests/02-stock.test.ts |
| R12-f: 19 kg of flour plus 1 kg is 20 kg | R12-f | tests/02-stock.test.ts |
| R12-g: adding 6 litres of oil changes only oil | R12-g | tests/02-stock.test.ts |
| R12-h: 500 kg of flour is accepted with no upper limit | R12-h | tests/02-stock.test.ts |
| R13-a: 4 members get the Small package | R13-a | tests/02-stock.test.ts |
| R13-b: 1 member gets the Small package | R13-b | tests/02-stock.test.ts |
| R13-c: 5 members get the Large package | R13-c | tests/02-stock.test.ts |
| R13-d: 20 members get the Large package | R13-d | tests/02-stock.test.ts |
| R14-a: 19 kg of flour is low | R14-a | tests/02-stock.test.ts |
| R14-b: exactly 20 kg of flour is not low | R14-b | tests/02-stock.test.ts |
| R14-c: 21 kg of flour is not low | R14-c | tests/02-stock.test.ts |
| R14-d: rice 9, sugar 3, oil 3 and daal 3 are all low | R14-d | tests/02-stock.test.ts |
| R14-e: rice 10, sugar 4, oil 4 and daal 4 are not low | R14-e | tests/02-stock.test.ts |
| R14-f: rice 11, sugar 5, oil 5 and daal 5 are not low | R14-f | tests/02-stock.test.ts |
| R14-g: 0 kg of flour is low | R14-g | tests/02-stock.test.ts |
| R14-h: a new desk reports all five items low | R14-h | tests/02-stock.test.ts |
| R14-i: only flour is named when only flour is low | R14-i | tests/02-stock.test.ts |
| R14-j: flour and rice are both named when both are low | R14-j | tests/02-stock.test.ts |
| R14-k: no item low gives an empty list, so no warning | R14-k | tests/02-stock.test.ts |
| R15-a: a new desk has no item below 0 | R15-a | tests/02-stock.test.ts |
| R15-b: a refused 0 leaves flour at 3 kg | R15-b | tests/02-stock.test.ts |
| R15-c: a refused -5 leaves flour at 0 kg, never below 0 | R15-c | tests/02-stock.test.ts |
| R15-d: adding 8 kg to flour leaves rice at 0 and nothing below 0 | R15-d | tests/02-stock.test.ts |

## 7. Risks
- A saved object from Feature 1 has no stock. If the desk does not fill the five items with 0, or getData() drops the families list, Feature 1 breaks and every saved family is lost. The tests read getData() after an add to catch it.
- Comparing with "or equal" instead of "below" makes exactly 20 kg of flour low and breaks R14-b, R14-e and R14-k.
- Two places that hold the package numbers (the package and the low line) would drift apart; keep one LARGE_PACKAGE constant and let both read it.
- addStock must refuse before it touches the count, or a refused add changes a number and breaks R12-b, R12-c, R15-b and R15-c.
- Rounding 2.5 to 2 or 3 breaks R12-d; check that the quantity is a whole number before adding.
- The screen must not copy the five items, the units or the package amounts; they come from ITEMS, ITEM_UNITS and packageFor, or the screen drifts from the rules.
- Oil in litres must not be shown or converted as kg (R11-c).
- No DOM test library is installed and vitest runs in the node environment, so the warning wording, the units on the screen and the whole page are checked by hand. Ask before installing anything.
- packageFor and ITEM_UNITS are new exported names, and the lead's hidden tests may not know them. They are recorded in AGENTS.md section 10 so the contract stays written down, and no existing function name, input or output is changed.
- The two refusal messages are only proposed. If the client changes the wording, only the message constant in the lib changes, because no test pins the text; every test checks ok === false and the unchanged stock.
- Feature 3 could write the five package amounts again inside distribute() and drift from packageFor. distribute() must reuse packageFor() so the amounts stay in one place.
- This Next.js version has breaking changes; read the guide in node_modules/next/dist/docs/ before writing the page.

## Change 1: Low stock level

### 1. Approach
Move the low-stock line in `lib/ration-desk.ts` from one Large package to two Large packages per item, without changing the package amounts (R13), `packageFor`, `ITEM_UNITS`, the public function names or the saved data shape. Keep `LARGE_PACKAGE` at 20 / 10 / 4 / 4 / 4 and make `isLow` compare each item with `LARGE_PACKAGE[item] * LOW_STOCK_PACKAGES`, where `LOW_STOCK_PACKAGES = 2`, so the new low line is flour 40, rice 20, sugar 8, oil 8, daal 8 and the package and low numbers cannot drift apart.
Write the new and updated R14 tests first and watch them fail against the old one-Large line, then change only `isLow` in the lib. Both screens already show the warning from `getLowStockItems()`, so no screen code changes; the warning text and the saved data stay the same.
The v1 sections above remain the record of the first build; this section replaces the low-stock line in R14.

### 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | change the low line in `isLow` to two Large packages per item (using `LARGE_PACKAGE` times 2); leave `LARGE_PACKAGE`, `SMALL_PACKAGE`, `packageFor`, `ITEM_UNITS`, the `getLowStockItems` signature, distribution, report and CSV unchanged |
| tests/02-stock.test.ts | changed | review the old R14-a to R14-k tests, update their numbers to the two-Large line, and add R14-l to R14-n (3 new tests); leave R11, R12, R13 and R15 tests unchanged |
| app/stock/page.tsx | unchanged | already calls `getLowStockItems()` and shows the warning from its result |
| app/distribution/page.tsx | unchanged | already calls `getLowStockItems()` and shows the warning from its result |
| AGENTS.md | unchanged | no public name, input or output changes, so section 10 stays the same |
| specs/02-stock/spec.md | changed | Change 1 rule R14, criteria R14-a to R14-n, edge cases, client answer and change log; status set to Done in the new Last task |

### 3. Data
```
// unchanged saved shape; stock values are just whole numbers
{
  families: [ /* unchanged */ ],
  stock: { flour: 40, rice: 20, sugar: 8, oil: 8, daal: 8 }
}
```
| Item | Large package (R13) | Low line: two Large packages (R14) |
|---|---|---|
| flour | 20 kg | 40 kg |
| rice | 10 kg | 20 kg |
| sugar | 4 kg | 8 kg |
| oil | 4 litres | 8 litres |
| daal | 4 kg | 8 kg |

- No new saved key and no new saved field; `getData()` and `createRationDesk(saved)` stay as they are.
- `LOW_STOCK_PACKAGES = 2` multiplies the one `LARGE_PACKAGE` constant in `isLow`, so the low line is exactly two Large packages for every item.
- Below the low line is low, exactly at it is not low, and 0 is low.

### 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `getLowStockItems()` | nothing | the low items as a list, in ITEMS order, using the two-Large-package line | R14 |
| `isLow(item, quantity)` (internal) | item name, quantity | true when `quantity < LARGE_PACKAGE[item] * LOW_STOCK_PACKAGES` | R14 |
| `packageFor(members)` | unchanged | unchanged Small and Large amounts | R13 |
| `addStock`, `getStock`, `getData`, `distribute`, `getMonthlyReport`, `reportCsv` | unchanged | unchanged | R11, R12, R15, R16 to R26 |

No public name, input or output changes, so no type change in `lib/ration-desk.ts` and no change to section 10 of `AGENTS.md`.
The new low line is exactly: flour below 40 kg, rice below 20 kg, sugar below 8 kg, oil below 8 litres, daal below 8 kg. Exactly at those numbers is not low; 0 is low.
The package amounts (R13), the amounts given to families, distribution, the report and the CSV stay exactly as they are.

### 5. Screens
- No screen code changes. `/stock` and `/distribution` both get the low items from `getLowStockItems()`, so their warning automatically uses the new two-Large line.
- The stock screen still shows the warning only when the list is not empty and names every low item and only those; with flour 39 kg the warning names flour, and with flour 40 kg (and rice 20 kg, sugar 8 kg, oil 8 litres, daal 8 kg) no warning is shown.
- The two package tables still show the package amounts from `packageFor`, which do not change (R13).
- The localStorage key `"ration-desk-data"` and saved shape stay the same.

### 6. Test plan
First review the 15 old R14 tests in `tests/02-stock.test.ts`. Update the tests whose numbers came from the old one-Large line to the new two-Large line, keeping the same criterion IDs: R14-a 39 kg, R14-b 40 kg, R14-c 41 kg, R14-d 19 / 7 / 7 / 7, R14-e 20 / 8 / 8 / 8, R14-f 21 / 9 / 9 / 9, R14-i 39 / 20 / 8 / 8 / 8, R14-j 39 and 19, and R14-k 40 / 20 / 8 / 8 / 8. R14-g and R14-h keep their numbers and expectations. Leave the R11, R12, R13 and R15 tests untouched. Then add the 3 new tests R14-l to R14-n. Run `npm test` before changing the lib and confirm the R14 tests fail while every other test passes.

| Test name | Checks criterion | Test file |
|---|---|---|
| R14-a: 39 kg of flour is low | R14-a | tests/02-stock.test.ts |
| R14-b: exactly 40 kg of flour is not low | R14-b | tests/02-stock.test.ts |
| R14-c: 41 kg of flour is not low | R14-c | tests/02-stock.test.ts |
| R14-d: rice 19, sugar 7, oil 7 and daal 7 are all low | R14-d | tests/02-stock.test.ts |
| R14-e: rice 20, sugar 8, oil 8 and daal 8 are not low | R14-e | tests/02-stock.test.ts |
| R14-f: rice 21, sugar 9, oil 9 and daal 9 are not low | R14-f | tests/02-stock.test.ts |
| R14-g: 0 kg of flour is low | R14-g | tests/02-stock.test.ts |
| R14-h: a new desk reports all five items low | R14-h | tests/02-stock.test.ts |
| R14-i: only flour is low when flour is 39 and the other four are exactly two Large packages | R14-i | tests/02-stock.test.ts |
| R14-j: flour 39 and rice 19 are both named | R14-j | tests/02-stock.test.ts |
| R14-k: all five at exactly two Large packages gives an empty list, so no warning | R14-k | tests/02-stock.test.ts |
| R14-l: all five just below two Large packages are all low and all five are named | R14-l | tests/02-stock.test.ts |
| R14-m: a mix of exactly at and just below two Large packages names only rice and oil | R14-m | tests/02-stock.test.ts |
| R14-n: values above one Large package but below two Large packages are all low and all five are named | R14-n | tests/02-stock.test.ts |

### 7. Risks
- Multiplying the wrong constant or changing `LARGE_PACKAGE` itself would change the packages (R13) or the amounts given to families. Keep `LARGE_PACKAGE` at 20 / 10 / 4 / 4 / 4 and apply the times-two only inside the low-stock check.
- Comparing with "or equal" instead of "below" makes exactly 40 kg of flour and the other exact limits low, breaking R14-b, R14-e, R14-k and R14-m.
- Using a separate hand-typed threshold table could drift from the package amounts. Read `LARGE_PACKAGE[item] * 2` so the low line stays two Large packages.
- Updating only the code and not the old R14 tests leaves tests expecting 20 kg flour not to be low; review and update the old R14 rows before the code task.
- Adding new criteria without updating the old R14 rows leaves the spec contradicting itself; keep the old criterion IDs on the new numbers and add R14-l to R14-n.
- Touching the screens, distribution, report or CSV is out of scope and risks breaking R13, R16 to R26; they already read `getLowStockItems()` or are unrelated and must stay green without edits.
- No DOM test library is installed, so the warning on the screen is checked by hand in the browser; ask before installing anything.
- The spec is marked Checked during Change 1; only the new Last task sets it back to Done.
