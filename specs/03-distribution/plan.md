# Plan: Give monthly ration

- Spec: specs/03-distribution/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Build `distribute()` inside `createRationDesk` in `lib/ration-desk.ts`, next to the family and stock rules, so each desk still owns its own data and no module-level state is added.
Run the four checks in the spec order: (1) CNIC registered, (2) status eligible, (3) not already served in the same calendar month, (4) enough stock for all five items. Return the exact refusal message for the first failure before changing anything.
On success, take the package amounts from `packageFor(family.members)`, subtract all five from stock, assign the next slip number and append one ration record to the desk.
Save rations in the same `DeskData` object under the same localStorage key `"ration-desk-data"`; saved data from Features 1 and 2 has no rations, so it starts with an empty list and the next slip is 1.
Write the 24 tests for R16 to R21 first and watch them fail, then build the checks, stock and slip rules, then the distribution screen and the menu link.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | fill in `distribute`; read and write rations in `DeskData`; add small helpers for the calendar month, all-five stock check, stock subtraction and next slip; reuse `packageFor` and `maskCnic`; keep every function name, input and output unchanged |
| tests/03-distribution.test.ts | new | one test for every acceptance criterion, R16-a to R21-d (24 tests) |
| app/distribution/page.tsx | new | client screen: CNIC box, date box (today by default), Give ration button, slip on success, simple refusal message, stock table and low-stock warning; loads and saves `DeskData` in localStorage under `"ration-desk-data"` |
| app/menu.tsx | changed | add the Distribution link to `/distribution` |
| specs/03-distribution/spec.md | changed | Status set to Done in the Last task |

## 3. Data
```
// what getData() returns, and what createRationDesk(saved) reads back
{
  families: [ /* unchanged from Feature 1 */ ],
  stock: { flour: 90, rice: 45, sugar: 18, oil: 18, daal: 18 },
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
```
- Same one key `"ration-desk-data"` for the whole project; the lib never sees the key. The shape only grows: families and stock stay, `rations` is added.
- A saved object from Feature 1 or 2 has no `rations`, so the desk starts with an empty list, slip number 1, and keeps the saved families and stock.
- The full CNIC is stored in a ration only because the once-a-month check and the later monthly report need it; the screen never shows it unmasked (R9, R21).
- A calendar month is the year and month together from the date, like `2026-12`, so 31 December and 1 January are different months and the same month in another year is different (R18).
- `slip` is the plain number as a string (`"1"`, `"2"`, ...), matching the existing `distribute` output type. The next slip is one more than the highest saved slip, starting at 1. Refused tries append nothing and use no slip (R21).
- The ration record is the saved proof that a family was served this month and the source for the slip details and the later monthly report.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `distribute(cnic, date)` | full CNIC and date like `"2026-12-05"` | `{ ok: true, slip, package: { flour, rice, sugar, oil, daal } }` or `{ ok: false, error }` | R16, R17, R18, R19, R20, R21 |
| `packageFor(members)` | number of members | `{ name: "Small" or "Large", items: { ...five amounts } }` (already exists) | R13, R19 |
| `maskCnic(cnic)` | full CNIC | the masked CNIC like `42101-*******-1` (already exists) | R9, R21 |
| `getData()` | nothing | families, stock and rations | R18, R21 |
| `createRationDesk(saved?)` | `DeskData` or nothing | a desk that continues saved families, stock and rations | R18, R21 |

The refusal messages, exactly as in the spec: `"This CNIC is not registered"` (R17), `"This family is not eligible for ration"` (R16), `"This family already received ration this month"` (R18), `"Not enough stock for this ration"` (R19).
When more than one check fails, only the first message is returned, in the order registered, eligible, already received, enough stock.
All five items are compared with the package before any stock is taken; if one is short, the whole ration is refused and no stock, slip or ration record changes (R19, R20).
`distribute` keeps its exact existing output shape: the screen builds the slip display from `getFamily(cnic)` (name and area), `maskCnic(cnic)`, the date it sent, `packageFor(members).name`, and the returned `{ slip, package }`. No function name, input or output changes, so AGENTS.md section 10 needs no new entry.

## 5. Screens
- `/distribution` is one client page. It opens with `createRationDesk(saved)` from `"ration-desk-data"` and saves `getData()` after every ration, so families, stock, rations and slip numbering survive a refresh.
- The shared menu is at the top; Home, Families, Stock and Distribution are real links. The menu link is added in its own task.
- The form has a CNIC box, a date box that starts with today's date as `YYYY-MM-DD`, and a "Give ration" button. The page does no rule checks of its own; it passes the typed CNIC and date to `distribute`.
- On success the page shows a slip with the slip number, the family's name, the CNIC masked with `maskCnic` (never the full CNIC), the area, the date, the package size (Small or Large), and the five amounts in the order flour, rice, sugar, oil, daal with units from `ITEM_UNITS` (oil in litres).
- On refusal the page shows the reason from the refused result in simple words: not registered, not eligible, already received this month, or not enough stock. No slip is shown and nothing is saved.
- The stock area shows the five items in the order flour, rice, sugar, oil, daal with the quantities from `getStock()` and units from `ITEM_UNITS`. The low-stock warning is shown only when `getLowStockItems()` is not empty and names every low item and only those, like the stock screen. Both re-read the desk after every ration attempt, so they update after each ration (R14, R20).
- No cancelling, returning ration, editing or reprinting slips, printing, SMS, login or accounts (spec section 6).

## 6. Test plan
All tests are in `tests/03-distribution.test.ts` and use only the made-up families and numbers from the spec. Tests register families through `registerFamily`, fill stock through `addStock`, and call `distribute` with the date from the criterion. Every refusal test checks `result.ok === false`, the exact spec message, and re-reads `getStock()`, `getData()` and `getFamily()` to prove nothing changed and no slip was used. Every accepted test checks the slip, the package amounts and the exact stock. Reload tests pass `getData()` into a new `createRationDesk` to prove saved rations and slip numbers survive. The screen itself is checked by hand in the browser, because no DOM test library is installed.

| Test name | Checks criterion | Test file |
|---|---|---|
| R16-a: a review family is refused and nothing changes | R16-a | tests/03-distribution.test.ts |
| R16-b: a not eligible family is refused and nothing changes | R16-b | tests/03-distribution.test.ts |
| R16-c: a review family with 0 stock is refused for eligibility first, not stock | R16-c | tests/03-distribution.test.ts |
| R16-d: exactly Rs 8,000 per person is eligible and gets slip 1 and the Small package | R16-d | tests/03-distribution.test.ts |
| R17-a: an unregistered CNIC is refused and nothing changes | R17-a | tests/03-distribution.test.ts |
| R17-b: an unregistered CNIC with 0 stock is refused for registration first, not stock | R17-b | tests/03-distribution.test.ts |
| R18-a: a second ration in the same month is refused and nothing changes | R18-a | tests/03-distribution.test.ts |
| R18-b: 31 December and 1 January are different months and the next slip is 2 | R18-b | tests/03-distribution.test.ts |
| R18-c: 30 November and 1 December are different months and the next slip is 2 | R18-c | tests/03-distribution.test.ts |
| R18-d: the same month in a later year is a new month and the next slip is 2 | R18-d | tests/03-distribution.test.ts |
| R18-e: an already-served family with 0 stock is refused for the month first, not stock | R18-e | tests/03-distribution.test.ts |
| R19-a: a family of 4 gets the Small package amounts | R19-a | tests/03-distribution.test.ts |
| R19-b: a family of 5 gets the Large package amounts | R19-b | tests/03-distribution.test.ts |
| R19-c: stock exactly the Large package is accepted, slip 1, stock becomes 0 | R19-c | tests/03-distribution.test.ts |
| R19-d: flour one short for Small refuses the whole ration and changes nothing | R19-d | tests/03-distribution.test.ts |
| R19-e: flour one short for Large refuses even though Small would fit, changes nothing | R19-e | tests/03-distribution.test.ts |
| R19-f: sugar one short for Small refuses the whole ration and changes nothing | R19-f | tests/03-distribution.test.ts |
| R19-g: refused for stock changes nothing, then after flour is added the family gets slip 1 | R19-g | tests/03-distribution.test.ts |
| R20-a: two families on different days take the Small and Large packages, slips 1 and 2 | R20-a | tests/03-distribution.test.ts |
| R20-b: each of the five items goes down by exactly the Small amount | R20-b | tests/03-distribution.test.ts |
| R21-a: slip shows slip 1, name, masked CNIC, area, date, Small and the five amounts | R21-a | tests/03-distribution.test.ts |
| R21-b: two rations get slip numbers 1 and 2 | R21-b | tests/03-distribution.test.ts |
| R21-c: a refused try uses no slip number, so the next accepted ration gets slip 2 not 3 | R21-c | tests/03-distribution.test.ts |
| R21-d: slip numbers continue across months, the third ration gets slip 3 | R21-d | tests/03-distribution.test.ts |

## 7. Risks
- Running the checks in the wrong order breaks R16-c, R17-b and R18-e. Keep the order registered, eligible, already received, stock, and return on the first failure.
- Comparing the full date or only the month number breaks R18-b, R18-c or R18-d. Compare the year and month together from `date.slice(0, 7)`.
- Taking stock before all five items are checked breaks R19-d to R19-g. Compare all five first, then subtract all five only when every item is enough.
- Copying the package amounts into `distribute` would drift from R13. Always read the package from `packageFor(family.members)`.
- Giving the slip number before all checks pass, or saving a ration on refusal, breaks R21-c and creates gaps. Append the ration and increment the slip only after every check passes and stock is taken.
- A refusal that saves half its work breaks R16-a to R16-c, R17-a, R17-b, R18-a, R18-e and R19-d to R19-f. Every refusal test re-reads stock, saved data and the family record.
- Not reading `rations` back in `createRationDesk` loses the once-a-month rule and slip numbering after a refresh. Tests reload with `createRationDesk(desk.getData())` and the hand check refreshes the page.
- Dropping `rations` from `getData()` loses served history and makes slips repeat. Keep families, stock and rations together in the one saved object under `"ration-desk-data"`.
- Showing the full CNIC on a slip or in a refusal message breaks R9 and R21. The slip uses `maskCnic`, and the four refusal messages contain no CNIC.
- No DOM test library is installed and Vitest runs in the node environment, so the screen slip, refusal wording, stock table and low-stock warning are checked by hand. Ask before installing anything.
- This Next.js version has breaking changes; read the guide in `node_modules/next/dist/docs/` before writing the page.
- The spec is still marked Draft. By AGENTS.md it must be marked Checked before the tests and code tasks start; only the Last task sets it to Done.
