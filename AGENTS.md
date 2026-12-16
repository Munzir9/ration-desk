# AGENTS.md: rules for AI in this project

## 1. About the project
Ration Desk is a web app for a welfare desk in Karachi. Volunteers use it to
register families, keep track of stock, give monthly ration and see a monthly
report. A supervisor checks the difficult cases.

## 2. Tech and folders
<!-- Which tools? Which folder holds what? -->
- Next.js (App Router) with TypeScript. Tests with Vitest.
- app/ holds the pages and screens only (what the user sees).
- lib/ holds the business rules only (lib/ration-desk.ts).
- tests/ holds the Vitest tests, one file for each feature.
- specs/ holds one folder per feature with spec.md, plan.md and tasks.md. Templates are in specs/_templates/.

## 3. Commands
- Install: `npm install`
- Run the app: `npm run dev`, then open http://localhost:3000
- Run tests: `npm test`
- Check the build: `npm run build`

## 4. How we work
- Read AGENTS.md and the feature's spec.md, plan.md and tasks.md before any task.
- Follow this order: spec, then plan and tasks, then tests (they must fail first), then code.
- Do only one task at a time, then stop and wait for me.
- Do not write code for a feature whose spec is not marked Checked.
- Do not add anything that is not in the spec. Check the "Not included" list.
- If something is not clear, ask me. Do not guess.
- If a client rule changes, update the spec first, then the tests, then the code.

## 5. Code rules
- Keep all business rules in lib/ration-desk.ts. No React, localStorage or database code in it.
- Keep every function name, input and output exactly as in section 10.
- Each function does one job. Use small functions and simple names.
- Actions return a result. They do not show messages or alerts by themselves.
- Each desk keeps its own data. Do not use global variables.
- Do not install any new package without asking me.

## 6. Testing rules
- Every acceptance criterion in the spec has at least one test. The test name starts with the criterion ID, like "R8-a: ...".
- Test the limits: exactly at the limit, just below and just above.
- Write the tests first and run them. They must fail before any code is written.
- Take the expected values from the spec, never from the code.
- Never delete, skip or weaken a test to make it pass. If a test and the code disagree, tell me which one is wrong.
- When an action is refused, a test must check that nothing changed.

## 7. Git rules
- Use one branch for each feature or change, for example feature/01-families.
- Never commit or push straight to main. Everything goes in through a pull request.
- Commit in this order: spec, plan and tasks, tests, code.
- Commit after every finished task. Use short messages that start with a verb.

## 8. Safety and data
- Use only made-up names, CNICs and phone numbers. Never use real people's details.
- Never show a full CNIC anywhere (screen, report or CSV). Show it like 42101-*******-1.
- Never put passwords, keys or .env files in Git or in the code.
- Ask me before deleting a file or running a command you cannot explain.

## 9. A task is done when
- All tests pass, old and new (npm test).
- The build passes (npm run build).
- The task is ticked in tasks.md.
- Every rule ID in the spec has a test.
- I tried it by hand in the browser.
- No unrelated file was changed.

## 10. Function names (do not change)
The lead's tests use these. They are written in `lib/ration-desk.ts`.
- Keep every name, input and output in `lib/ration-desk.ts`. Build the insides only.
- `lib/ration-desk.ts` holds the rules only. No React, no localStorage, no database code in it.
- If a change card adds a new input, add it to `lib/ration-desk.ts` and to this list.
- Added in Feature 2 (Stock); keep these names, inputs and outputs:
  - `packageFor(members: number)`: the package for a family size, `{ name: "Small" | "Large", items: Record<Item, number> }` (R13).
  - `ITEM_UNITS`: the unit of each item, `Record<Item, string>` (R11).
- Added in Feature 4 (Report); keep this name, input and output:
  - `reportCsv(desk: RationDesk, month: string): string`: the exact four-part monthly report CSV text with masked CNICs and no browser code (R26).
- Changed in Change 1 (Collector name); keep this name, input and output:
  - `distribute(cnic: string, date: string, collectedBy?: string)`: gives ration and returns `Result<{ slip: string; package: Record<Item, number>; collectedBy: string }>`; `collectedBy` is the optional collector name, with the head of the family as the default (R27).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
