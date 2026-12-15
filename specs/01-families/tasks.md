    # Tasks: Register families

- Plan: specs/01-families/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R1, R2): Write the failing tests for the name and the CNIC, R1-a to R2-l | Files: tests/01-families.test.ts | Done when: `npm test` runs and those 15 tests fail
- [x] 2 (R3, R4): Write the failing tests for the phone and the area, R3-a to R4-d | Files: tests/01-families.test.ts | Done when: those 10 tests fail
- [x] 3 (R5, R6): Write the failing tests for members and income, R5-a to R6-e | Files: tests/01-families.test.ts | Done when: those 11 tests fail
- [x] 4 (R7): Write the failing tests for the duplicate CNIC, R7-a to R7-c | Files: tests/01-families.test.ts | Done when: those 3 tests fail, and each one counts the saved families
- [x] 5 (R8): Write the failing tests for Rs 8,000 and Rs 12,000 per person, R8-a to R8-f | Files: tests/01-families.test.ts | Done when: those 6 tests fail
- [x] 6 (R8): Write the failing tests for 3 members and no rounding, R8-g to R8-j | Files: tests/01-families.test.ts | Done when: those 4 tests fail
- [x] 7 (R9): Write the failing tests for masking, R9-a to R9-c | Files: tests/01-families.test.ts | Done when: those 3 tests fail
- [x] 8 (R10): Write the failing tests for one message and nothing saved, R10-a to R10-c | Files: tests/01-families.test.ts | Done when: those 3 tests fail and every refusal test checks the desk is unchanged
- [ ] 9 (R1, R8): Build the desk: createRationDesk with its own families list, getFamily, the name check and the status helper | Files: lib/ration-desk.ts | Done when: R1-a to R1-c and R8-a to R8-j pass
- [ ] 10 (R2): Build the CNIC shape check | Files: lib/ration-desk.ts | Done when: R2-a to R2-l pass
- [ ] 11 (R3): Build the phone check | Files: lib/ration-desk.ts | Done when: R3-a to R3-f pass
- [ ] 12 (R4): Build the area check against the five areas | Files: lib/ration-desk.ts | Done when: R4-a to R4-d pass
- [ ] 13 (R5): Build the members check (whole number, 1 to 20) | Files: lib/ration-desk.ts | Done when: R5-a to R5-f pass
- [ ] 14 (R6): Build the income check (whole number, 0 or more) | Files: lib/ration-desk.ts | Done when: R6-a to R6-e pass
- [ ] 15 (R7): Build the duplicate check, after the field checks | Files: lib/ration-desk.ts | Done when: R7-a to R7-c pass
- [ ] 16 (R10): Confirm one message for the first wrong field in the R10 order and that a refusal saves nothing | Files: lib/ration-desk.ts | Done when: R10-a to R10-c pass and R1 to R8 are still green
- [ ] 17 (R9): Build maskCnic | Files: lib/ration-desk.ts | Done when: R9-a to R9-c pass
- [ ] 18 (R9): Build the families screen: form, status or error line, list, localStorage save and load under "ration-desk-data" | Files: app/families/page.tsx | Done when: by hand, Register shows the status, the row shows name, 42101-*******-1, area, members and status, the full CNIC is nowhere on the page, a refusal shows one clear message and adds nothing, and the row is still there after a refresh
- [ ] 19: Build the menu and show it on both pages | Files: app/menu.tsx, app/page.tsx, app/families/page.tsx | Done when: Home and Families show in the menu on both pages, both links open the right page, and no link points to a page that does not exist
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
