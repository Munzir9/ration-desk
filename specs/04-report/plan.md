# Plan: Monthly report

- Spec: specs/04-report/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Fill the existing `getMonthlyReport(month)` in `lib/ration-desk.ts` inside each desk, keeping its name, input, output and the `MonthlyReport` shape exactly as they are. Compare the ration date's year and month with the chosen month, count served families, fill all five areas and all five items with 0 defaults, and list eligible not-served CNICs in registration order.
Add one new exported plain function, `reportCsv(desk, month)`, in `lib/ration-desk.ts` that builds the exact four-part CSV text from the monthly report, the family name and area, and `maskCnic`. It uses no React, localStorage or browser API, so it can be tested in Vitest; only the download click lives in the page.
Keep report data derived from the existing saved families and rations under `"ration-desk-data"`; the report adds no saved fields. The screen loads that key through `createRationDesk(saved)` and does not write anything back.
Write the 17 tests for R22-a to R26-b first and watch them fail, then build the report calculations and CSV helper, then the `/report` page with its download, then the menu link.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | fill `getMonthlyReport`; add the plain exported `reportCsv(desk, month)`; reuse `AREAS`, `ITEMS`, `maskCnic` and `getFamily`; keep every existing function name, input and output unchanged |
| tests/04-report.test.ts | new | one test for every acceptance criterion, R22-a to R26-b (17 tests) |
| app/report/page.tsx | new | client report screen: month picker, families served, area table, stock used, not-served list with masked CNIC, Download CSV button; loads `"ration-desk-data"` |
| app/menu.tsx | changed | add the Report link to `/report` |
| AGENTS.md | changed | record the new `reportCsv` export in section 10 without changing any existing entry |
| specs/04-report/spec.md | changed | Status set to Done in the Last task |

## 3. Data
```
// getData() shape is unchanged; saved in localStorage under "ration-desk-data"
{
  families: [ /* unchanged families with name, cnic, area, status, ... */ ],
  stock: { flour: 70, rice: 35, sugar: 14, oil: 14, daal: 14 },
  rations: [
    {
      slip: "1",
      cnic: "42101-1234567-1",
      date: "2026-12-05",
      packageName: "Small",
      items: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 }
    }
  ]
}

// getMonthlyReport("2026-12") is computed on demand, never saved
{
  familiesServed: 2,
  byArea: { "Naya Nazimabad": 1, Orangi: 1, Korangi: 0, Lyari: 0, Malir: 0 },
  stockUsed: { flour: 30, rice: 15, sugar: 6, oil: 6, daal: 6 },
  notServed: ["42101-1234567-5"] // full CNICs in registration order; masked only for screen/CSV
}
```
- No new saved data: the report is derived from the existing `families` and `rations` records. A saved object from Features 1 to 3 loads through `createRationDesk(saved)` without change.
- `MonthlyReport.notServed` keeps its contract: full CNICs of eligible families not served in that month, in the order they were registered. The screen and CSV look up the family and call `maskCnic` before showing or writing the CNIC, so the full CNIC never appears in the UI or file.
- The CSV is a generated string in the exact R26 order: month/families served, area table for all five areas, item table for all five items, then not-served families with name, area and masked CNIC, with one blank line between the four parts and no extra part.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `getMonthlyReport(month)` | month like `"2026-12"` | `MonthlyReport`: `{ familiesServed, byArea, stockUsed, notServed }` with all five areas and all five items; existing name/input/output unchanged | R22, R23, R24, R25 |
| `reportCsv(desk, month)` (new, plain) | a `RationDesk` and month like `"2026-12"` | exact four-part CSV text with masked CNICs, no browser API | R25, R26 |
| `maskCnic(cnic)` (existing, reused) | full CNIC | masked CNIC like `42101-*******-1` | R25, R26 |
| `getFamily(cnic)` (existing, reused) | full CNIC | family with name and area, or undefined | R25, R26 |
| `createRationDesk(saved?)`, `getData()` (existing, unchanged) | saved `DeskData` or nothing / nothing | desk with its own data / existing families, stock and rations | R22, R23, R24, R25, R26 |

No existing function name, input or output changes, and no new saved field is added. `reportCsv` is new and is also recorded in AGENTS.md section 10. `getMonthlyReport` reads only that desk's own families and rations; no global state is used.

## 5. Screens
- `/report` is one client page. It opens with `createRationDesk(saved)` from localStorage key `"ration-desk-data"` and never changes the saved data, because a report is read-only.
- The shared menu is at the top; its Report link is added in a separate task.
- A month picker in the existing `YYYY-MM` form (for example `2026-12`) chooses the month and starts on the current month. The page calls `getMonthlyReport(month)` for the chosen month and re-reads the report whenever the month changes.
- The page shows:
  - the number of families served;
  - a table by area with all five areas in `AREAS` order, even when a count is 0;
  - stock used with all five items in `ITEMS` order, even when an amount is 0, with amounts from the report and units from `ITEM_UNITS`;
  - the list of eligible families not served in that month, showing each family's name and masked CNIC from `maskCnic`, never the full CNIC;
  - a "Download CSV" button.
- The Download CSV button calls `reportCsv(desk, month)` for the file text and only handles the browser download (Blob, temporary link click and cleanup). The CSV text is never built in the page.
- No printing, multi-month report, charts, SMS/email, editing, login or other item from the spec's Not included list.

## 6. Test plan
All tests are in `tests/04-report.test.ts` and use only the made-up families and numbers from the spec, with the same `FULL_STOCK` and registration/distribution flow as the earlier tests. Each acceptance criterion gets its own test named with its criterion ID. R22 to R25 call `getMonthlyReport(month)`; R26 calls the plain `reportCsv(desk, month)` without a browser. For refused tries, the test checks the refusal and then verifies the report did not change. R25 tests check the selected eligible CNICs and registration order from `notServed`, and check the masked value produced by `maskCnic` for display, because the stored report contract keeps full CNICs; R26-a proves the exact masked CSV output. The screen itself and the download click are checked by hand in the browser, since no DOM test library is installed.

| Test name | Checks criterion | Test file |
|---|---|---|
| R22-a: Fatima on 2026-12-05 and Ayesha on 2026-12-06 give families served 2 | R22-a | tests/04-report.test.ts |
| R22-b: Fatima served and Bilal (review) refused on 2026-12-06 give families served 1 | R22-b | tests/04-report.test.ts |
| R22-c: a 2026-11-30 ration does not count in 2026-12; totals are 0 and eligible not-served families are listed | R22-c | tests/04-report.test.ts |
| R22-d: a 2026-12-31 ration counts in 2026-12 and a 2027-01-01 ration counts in 2027-01 | R22-d | tests/04-report.test.ts |
| R22-e: no ration in 2026-12 gives families served 0 | R22-e | tests/04-report.test.ts |
| R22-f: 2026-12 and 2027-12 each report families served 1 | R22-f | tests/04-report.test.ts |
| R23-a: Fatima in Orangi and Ayesha in Naya Nazimabad give area counts 1, 1, 0, 0, 0 in area order | R23-a | tests/04-report.test.ts |
| R23-b: Imran in Malir gives Malir 1 and the other four areas 0 | R23-b | tests/04-report.test.ts |
| R23-c: no ration in 2026-12 gives all five areas 0 | R23-c | tests/04-report.test.ts |
| R24-a: Small and Large packages in 2026-12 give stock used flour 30, rice 15, sugar 6, oil 6, daal 6 | R24-a | tests/04-report.test.ts |
| R24-b: no ration in 2026-12 gives all five items 0 | R24-b | tests/04-report.test.ts |
| R24-c: Small package and a refused review try give stock used flour 10, rice 5, sugar 2, oil 2, daal 2 | R24-c | tests/04-report.test.ts |
| R25-a: after Fatima is served, the not-served list selects Ayesha and Imran with masked CNICs, not Fatima, Bilal or Sana | R25-a | tests/04-report.test.ts |
| R25-b: with no 2026-12 rations, the not-served list selects all three eligible families, not Bilal or Sana | R25-b | tests/04-report.test.ts |
| R25-c: Imran is shown with masked CNIC 42101-*******-5 and the full CNIC never appears in the displayed value | R25-c | tests/04-report.test.ts |
| R26-a: the 2026-12 CSV is exactly the four-part text in the spec | R26-a | tests/04-report.test.ts |
| R26-b: the 2026-12 CSV contains 42101-*******-5 for Imran Shah and not the full CNIC 42101-1234567-5 | R26-b | tests/04-report.test.ts |

## 7. Risks
- Comparing only the month number, or comparing the full date, breaks the month boundaries in R22-c, R22-d, R22-f and R23/R24. Compare the year and month together from `date.slice(0, 7)` with the chosen month.
- Counting refused tries breaks R22-b and R24-c. Reports must read only saved rations, because refused attempts are never recorded as rations.
- Working out stock used from the stock difference would mix months and other stock changes and break R24-a/R24-b. Sum the saved ration package amounts for the selected month.
- Missing a zero area or zero item, or changing the area/item order, breaks R23 and R24. Start from `AREAS` and `ITEMS` with 0 values and keep their order.
- Filtering the not-served list by the wrong status, dropping eligible families with no recent registration date, or losing registration order breaks R25-a/R25-b/R22-c. Select `status === "eligible"` with no ration in the month, in family registration order.
- Changing `MonthlyReport.notServed` to masked values or objects would change an existing output contract. Keep it as full CNICs in the lib, and mask only in the screen and CSV.
- Putting CSV text logic in the page would make it untestable without a browser. Keep `reportCsv` in `lib/ration-desk.ts` as a plain function and keep only the Blob/link click in the page.
- The CSV is exact: wrong headings, order, missing zero rows, an extra part, wrong blank lines or a full CNIC breaks R26-a/R26-b. Compare the whole string in the test and never pass a full CNIC to the CSV builder.
- Showing a full CNIC on the not-served list breaks R25-c. Always pass the report CNIC through `maskCnic` for display and check the page by hand.
- Reading or writing a different localStorage key, or saving from the report page, breaks the shared desk data. Load only `"ration-desk-data"` and do not write during report viewing.
- No DOM test library is installed and Vitest runs in Node, so the screen layout, month changes and download click are checked by hand; ask before installing any package.
- This Next.js version has breaking changes; read the guide in `node_modules/next/dist/docs/` before writing the report page.
- The new export `reportCsv` must be recorded in AGENTS.md section 10 in the same code task, or the contract list drifts.
