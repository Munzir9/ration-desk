# Plan: Register families

- Spec: specs/01-families/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Put the rules in lib/ration-desk.ts as small helpers (one check per field, one status helper, one mask helper) plus createRationDesk, which keeps its own list of families and uses no module-level state.
registerFamily checks the fields in the R10 order (name, CNIC, phone, area, members, income); the duplicate CNIC check (R7) runs last, only after the fields are valid.
Status comes from comparing income with members × 8,000 and members × 12,000 by multiplication, so nothing is divided and nothing is rounded (R8).
Write the tests for every criterion first, run `npm test`, watch that group fail, then build only the rule that makes that group pass; only registerFamily, getFamily and maskCnic are built here, and the other section 10 methods stay "Not built yet".
The screen is one client page that calls the lib and only displays its result, with the data saved in localStorage through getData() and createRationDesk(saved), plus a small shared menu that links only to pages that exist.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | fill in maskCnic and createRationDesk; add the private field checks, the status helper and the mask helper |
| tests/01-families.test.ts | new | one test for every acceptance criterion, R1-a to R10-c (55 tests) |
| app/menu.tsx | new | small menu with links to the pages that exist: Home and Families. Later features add their own link here |
| app/families/page.tsx | new | client screen: register form, status or error, family list with masked CNICs, saves and loads DeskData in localStorage |
| app/page.tsx | changed | shows the menu and a short line about the families screen |

## 3. Data
```
// what getData() returns, and what createRationDesk(saved) reads back
{
  families: [
    { name: "Fatima Bibi", cnic: "42101-1234567-1", phone: "03001234567",
      area: "Orangi", members: 4, income: 16000, status: "eligible" }
  ]
}
```
- A list, not a map: later features need families "in the order they were registered" (R7 and the monthly report).
- The full CNIC is stored because getFamily and the duplicate check (R7) need it. It is masked only when shown (R9).
- Each desk builds its own array from `saved`, or starts with an empty list. No localStorage code in lib/.
- The page saves `JSON.stringify(desk.getData())` under the key "ration-desk-data". Every feature of the project uses this same one key; later features add their own parts to the same saved object, so the shape only grows and the key never changes. The lib never sees the key.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| registerFamily(input) | FamilyInput | { ok: true, status } or { ok: false, error } | R1, R2, R3, R4, R5, R6, R7, R8, R10 |
| getFamily(cnic) | full CNIC string | Family or undefined | R2, R7 |
| maskCnic(cnic) | full CNIC string | the masked CNIC | R9 |
| createRationDesk(saved?) | DeskData or nothing | a desk with its own data | R7, R9 |

The messages, exactly as in the spec: "Name is required" (R1), "CNIC must look like 42101-1234567-1" (R2),
"Phone must be 11 digits starting with 03" (R3), "Area must be one of: Naya Nazimabad, Orangi, Korangi, Lyari, Malir" (R4),
"Members must be a whole number from 1 to 20" (R5), "Income must be a whole number of rupees, 0 or more" (R6),
"This CNIC is already registered" (R7).

## 5. Screens
- A small menu at the top of every screen: Home and Families as real links. A later feature adds its own link when its page is built; there is never a link to a page that does not exist.
- /families has the register form: name, CNIC, phone, area (a list of exactly the five areas), members, income, and a Register button.
- After Register: the status (eligible / review / not eligible) on one line, or the clear error message on one line. The page does no checks of its own; every message comes from the result of registerFamily.
- Under the form, one row per family: name, masked CNIC, area, members and status. The full CNIC is never shown (R9).
- The page opens with createRationDesk(saved) and saves getData() after every change, so the list is still there after a refresh.
- No editing, deleting, printing or approving a review family (spec section 6).

## 6. Test plan
All tests are in tests/01-families.test.ts and use only made-up details. Every refusal test also re-reads
getData() and getFamily() to prove that nothing was saved and the saved families are unchanged.
The screen itself is checked by hand, because no DOM test library is installed.

| Test name | Checks criterion | Test file |
|---|---|---|
| R1-a: the base family is saved with status eligible | R1-a | tests/01-families.test.ts |
| R1-b: an empty name is refused and nothing is saved | R1-b | tests/01-families.test.ts |
| R1-c: a name of spaces only is refused and nothing is saved | R1-c | tests/01-families.test.ts |
| R2-a: a well-formed CNIC is accepted | R2-a | tests/01-families.test.ts |
| R2-b: a CNIC with 4 digits in the first part is refused | R2-b | tests/01-families.test.ts |
| R2-c: a CNIC with 6 digits in the first part is refused | R2-c | tests/01-families.test.ts |
| R2-d: a CNIC with 6 digits in the middle part is refused | R2-d | tests/01-families.test.ts |
| R2-e: a CNIC with 8 digits in the middle part is refused | R2-e | tests/01-families.test.ts |
| R2-f: a CNIC with no last digit is refused | R2-f | tests/01-families.test.ts |
| R2-g: a CNIC with 2 digits in the last part is refused | R2-g | tests/01-families.test.ts |
| R2-h: a CNIC without dashes is refused | R2-h | tests/01-families.test.ts |
| R2-i: a CNIC with a space at the start is refused | R2-i | tests/01-families.test.ts |
| R2-j: a CNIC with spaces instead of dashes is refused | R2-j | tests/01-families.test.ts |
| R2-k: a CNIC with a letter is refused | R2-k | tests/01-families.test.ts |
| R2-l: a CNIC with a space at the end is refused | R2-l | tests/01-families.test.ts |
| R3-a: an 11-digit phone starting with 03 is accepted | R3-a | tests/01-families.test.ts |
| R3-b: a 10-digit phone is refused | R3-b | tests/01-families.test.ts |
| R3-c: a 12-digit phone is refused | R3-c | tests/01-families.test.ts |
| R3-d: a phone starting with 04 is refused | R3-d | tests/01-families.test.ts |
| R3-e: a phone with a letter is refused | R3-e | tests/01-families.test.ts |
| R3-f: a phone with a space is refused | R3-f | tests/01-families.test.ts |
| R4-a: each of the five areas is accepted | R4-a | tests/01-families.test.ts |
| R4-b: the area "Gulshan" is refused | R4-b | tests/01-families.test.ts |
| R4-c: the area "orangi" in lower case is refused | R4-c | tests/01-families.test.ts |
| R4-d: an area with a trailing space is refused | R4-d | tests/01-families.test.ts |
| R5-a: 1 member with Rs 8,000 per person is eligible | R5-a | tests/01-families.test.ts |
| R5-b: 0 members is refused | R5-b | tests/01-families.test.ts |
| R5-c: 20 members with Rs 8,000 per person is eligible | R5-c | tests/01-families.test.ts |
| R5-d: 21 members is refused | R5-d | tests/01-families.test.ts |
| R5-e: 2.5 members is refused | R5-e | tests/01-families.test.ts |
| R5-f: -1 members is refused | R5-f | tests/01-families.test.ts |
| R6-a: income 0 is accepted as eligible | R6-a | tests/01-families.test.ts |
| R6-b: income -1 is refused | R6-b | tests/01-families.test.ts |
| R6-c: income 15000.5 is refused | R6-c | tests/01-families.test.ts |
| R6-d: income 25000 for 4 members is eligible | R6-d | tests/01-families.test.ts |
| R6-e: income 1000000 for 4 members is not eligible | R6-e | tests/01-families.test.ts |
| R7-a: the same CNIC is refused and one family stays unchanged | R7-a | tests/01-families.test.ts |
| R7-b: a registered review family's CNIC is refused again | R7-b | tests/01-families.test.ts |
| R7-c: a second, different CNIC is accepted and both are saved | R7-c | tests/01-families.test.ts |
| R8-a: exactly Rs 8,000 per person is eligible | R8-a | tests/01-families.test.ts |
| R8-b: Rs 7,999 per person is eligible | R8-b | tests/01-families.test.ts |
| R8-c: Rs 8,001 per person is review | R8-c | tests/01-families.test.ts |
| R8-d: Rs 11,999 per person is review | R8-d | tests/01-families.test.ts |
| R8-e: exactly Rs 12,000 per person is review | R8-e | tests/01-families.test.ts |
| R8-f: Rs 12,001 per person is not eligible | R8-f | tests/01-families.test.ts |
| R8-g: exactly Rs 8,000 per person for 3 members is eligible | R8-g | tests/01-families.test.ts |
| R8-h: Rs 8,000.33 per person for 3 members is review (no rounding) | R8-h | tests/01-families.test.ts |
| R8-i: exactly Rs 12,000 per person for 3 members is review | R8-i | tests/01-families.test.ts |
| R8-j: Rs 12,000.33 per person for 3 members is not eligible (no rounding) | R8-j | tests/01-families.test.ts |
| R9-a: 42101-1234567-1 is shown as 42101-*******-1 and the full CNIC is not in it | R9-a | tests/01-families.test.ts |
| R9-b: 03001-7654321-9 is shown as 03001-*******-9 | R9-b | tests/01-families.test.ts |
| R9-c: the duplicate message shows no full CNIC | R9-c | tests/01-families.test.ts |
| R10-a: a wrong phone is refused and no partial family is saved | R10-a | tests/01-families.test.ts |
| R10-b: with phone and area both wrong, only the phone message is shown | R10-b | tests/01-families.test.ts |
| R10-c: a refused registration leaves the saved family and the count unchanged | R10-c | tests/01-families.test.ts |

## 7. Risks
- The screen must not repeat the rules; a copied CNIC or phone check that drifts from the spec would break R1 to R6. The page only shows the result of registerFamily.
- No DOM test library is installed and vitest runs in the node environment, so R9-a/R9-b "on the screen" is tested through maskCnic plus a by-hand browser check. Ask before installing anything.
- Dividing income by members would make Rs 8,000.33 look like Rs 8,000 and break R8-h and R8-j; compare by multiplication and keep both tests.
- One place that prints cnic instead of maskCnic breaks R9; R9-c covers the message, and the browser check looks for the full number with the page search.
- A refusal that saves halfway breaks R1-b, R10-a and R10-c; every refusal test counts the saved families.
- If the page forgets to save after a registration, a refresh loses the family; check the refresh by hand.
- One saved key for the whole project ("ration-desk-data"): a later feature that writes its own separate key, or drops the families list, would lose data. Keep getData() as the only saved shape.
- This Next.js version has breaking changes; read the guide in node_modules/next/dist/docs/ before writing the page.
- The same name and phone must stay allowed (spec edge cases); only the CNIC is unique, and R7-c guards it.
