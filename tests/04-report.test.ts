import { describe, expect, it } from "vitest";
import * as reportModule from "@/lib/ration-desk";
import {
  createRationDesk,
  maskCnic,
  type FamilyInput,
  type Item,
  type RationDesk,
} from "@/lib/ration-desk";

// Tests for specs/04-report/spec.md, one test per acceptance criterion.
// Expected values come from the spec, never from the code. All details are made up.

const FULL_STOCK: Record<Item, number> = { flour: 100, rice: 50, sugar: 20, oil: 20, daal: 20 };
const AREA_ORDER = ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"];
const ITEM_ORDER = ["flour", "rice", "sugar", "oil", "daal"];
const ZERO_AREAS = { "Naya Nazimabad": 0, Orangi: 0, Korangi: 0, Lyari: 0, Malir: 0 };
const ZERO_STOCK_USED: Record<Item, number> = { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };
const EXPECTED_CSV_R26 = [
  "Month,Families served",
  "2026-12,2",
  "",
  "Area,Families served",
  "Naya Nazimabad,1",
  "Orangi,1",
  "Korangi,0",
  "Lyari,0",
  "Malir,0",
  "",
  "Item,Amount used",
  "flour,30",
  "rice,15",
  "sugar,6",
  "oil,6",
  "daal,6",
  "",
  "Name,Area,CNIC",
  "Imran Shah,Malir,42101-*******-5",
].join("\n");

const FATIMA: FamilyInput = {
  name: "Fatima Bibi",
  cnic: "42101-1234567-1",
  phone: "03001234567",
  area: "Orangi",
  members: 4,
  income: 16000,
};

const AYESHA: FamilyInput = {
  name: "Ayesha Khan",
  cnic: "42101-1234567-2",
  phone: "03001234568",
  area: "Naya Nazimabad",
  members: 5,
  income: 20000,
};

const BILAL: FamilyInput = {
  name: "Bilal Ahmed",
  cnic: "42101-1234567-3",
  phone: "03001234569",
  area: "Korangi",
  members: 4,
  income: 32004,
};

const SANA: FamilyInput = {
  name: "Sana Malik",
  cnic: "42101-1234567-4",
  phone: "03001234570",
  area: "Lyari",
  members: 4,
  income: 48004,
};

const IMRAN: FamilyInput = {
  name: "Imran Shah",
  cnic: "42101-1234567-5",
  phone: "03001234571",
  area: "Malir",
  members: 4,
  income: 32000,
};

function makeDesk(): RationDesk {
  return createRationDesk();
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/** Puts stock in the way a volunteer does, to set up a starting count for a test. */
function fillStock(desk: RationDesk, amounts: Record<Item, number>): void {
  for (const item of ["flour", "rice", "sugar", "oil", "daal"] as const) {
    const result = desk.addStock(item, amounts[item]);
    if (!result.ok) {
      throw new Error(`Setup failed for ${item}: ${result.error}`);
    }
  }
}

function register(desk: RationDesk, input: FamilyInput): void {
  const result = desk.registerFamily({ ...input });
  if (!result.ok) {
    throw new Error(`Setup failed for ${input.name}: ${result.error}`);
  }
}

function serve(desk: RationDesk, cnic: string, date: string): void {
  const result = desk.distribute(cnic, date);
  if (!result.ok) {
    throw new Error(`Setup failed for ${cnic}: ${result.error}`);
  }
}

function registerAll(desk: RationDesk): void {
  register(desk, FATIMA);
  register(desk, AYESHA);
  register(desk, BILAL);
  register(desk, SANA);
  register(desk, IMRAN);
}

type CsvBuilder = (desk: RationDesk, month: string) => string;

/** Calls the planned plain CSV function without hiding a missing export as a module load failure. */
function buildCsv(desk: RationDesk, month: string): string {
  const reportCsv = (reportModule as unknown as { reportCsv?: CsvBuilder }).reportCsv;
  expect(reportCsv).toBeTypeOf("function");
  if (!reportCsv) {
    throw new Error("reportCsv is not exported yet");
  }
  return reportCsv(desk, month);
}

function makeR26Desk(): RationDesk {
  const desk = makeDesk();
  fillStock(desk, FULL_STOCK);
  registerAll(desk);
  serve(desk, FATIMA.cnic, "2026-12-05");
  serve(desk, AYESHA.cnic, "2026-12-06");
  return desk;
}

describe("R22: a report counts one calendar month", () => {
  it("R22-a: Fatima on 2026-12-05 and Ayesha on 2026-12-06 give families served 2", () => {
    const desk = makeDesk();
    fillStock(desk, FULL_STOCK);
    register(desk, FATIMA);
    register(desk, AYESHA);

    serve(desk, FATIMA.cnic, "2026-12-05");
    serve(desk, AYESHA.cnic, "2026-12-06");

    const report = desk.getMonthlyReport("2026-12");

    expect(report.familiesServed).toBe(2);
  });

  it("R22-b: Fatima served and Bilal (review) refused on 2026-12-06 give families served 1", () => {
    const desk = makeDesk();
    fillStock(desk, FULL_STOCK);
    register(desk, FATIMA);
    register(desk, BILAL);
    serve(desk, FATIMA.cnic, "2026-12-05");
    const dataBefore = clone(desk.getData());
    const stockBefore = clone(desk.getStock());
    const reportBefore = clone(desk.getMonthlyReport("2026-12"));

    const refused = desk.distribute(BILAL.cnic, "2026-12-06");

    expect(refused.ok).toBe(false);
    expect(desk.getData()).toEqual(dataBefore);
    expect(desk.getStock()).toEqual(stockBefore);

    const report = desk.getMonthlyReport("2026-12");

    expect(report).toEqual(reportBefore);
    expect(report.familiesServed).toBe(1);
  });

  it("R22-c: a 2026-11-30 ration does not count in 2026-12; totals are 0 and eligible not-served families are listed", () => {
    const desk = makeDesk();
    fillStock(desk, FULL_STOCK);
    register(desk, FATIMA);
    register(desk, AYESHA);
    register(desk, BILAL);
    register(desk, SANA);
    register(desk, IMRAN);
    serve(desk, FATIMA.cnic, "2026-11-30");

    const report = desk.getMonthlyReport("2026-12");

    expect(report.familiesServed).toBe(0);
    expect(report.byArea).toEqual(ZERO_AREAS);
    expect(report.stockUsed).toEqual(ZERO_STOCK_USED);
    expect(report.notServed).toEqual([FATIMA.cnic, AYESHA.cnic, IMRAN.cnic]);
    const names = report.notServed.map((cnic) => desk.getFamily(cnic)?.name);
    expect(names).toEqual(["Fatima Bibi", "Ayesha Khan", "Imran Shah"]);
  });

  it("R22-d: a 2026-12-31 ration counts in 2026-12 and a 2027-01-01 ration counts in 2027-01", () => {
    const desk = makeDesk();
    fillStock(desk, FULL_STOCK);
    register(desk, FATIMA);
    register(desk, AYESHA);
    serve(desk, FATIMA.cnic, "2026-12-31");
    serve(desk, AYESHA.cnic, "2027-01-01");

    expect(desk.getMonthlyReport("2026-12").familiesServed).toBe(1);
    expect(desk.getMonthlyReport("2027-01").familiesServed).toBe(1);
  });

  it("R22-e: no ration in 2026-12 gives families served 0", () => {
    const desk = makeDesk();

    const report = desk.getMonthlyReport("2026-12");

    expect(report.familiesServed).toBe(0);
  });

  it("R22-f: 2026-12 and 2027-12 each report families served 1", () => {
    const desk = makeDesk();
    fillStock(desk, FULL_STOCK);
    register(desk, FATIMA);
    serve(desk, FATIMA.cnic, "2026-12-05");
    serve(desk, FATIMA.cnic, "2027-12-05");

    expect(desk.getMonthlyReport("2026-12").familiesServed).toBe(1);
    expect(desk.getMonthlyReport("2027-12").familiesServed).toBe(1);
  });
});

describe("R23: the area table shows all five areas in order", () => {
  it("R23-a: Fatima in Orangi and Ayesha in Naya Nazimabad give area counts 1, 1, 0, 0, 0 in area order", () => {
    const desk = makeDesk();
    fillStock(desk, FULL_STOCK);
    register(desk, FATIMA);
    register(desk, AYESHA);
    serve(desk, FATIMA.cnic, "2026-12-05");
    serve(desk, AYESHA.cnic, "2026-12-06");

    const report = desk.getMonthlyReport("2026-12");

    expect(report.byArea).toEqual({
      "Naya Nazimabad": 1,
      Orangi: 1,
      Korangi: 0,
      Lyari: 0,
      Malir: 0,
    });
    expect(Object.keys(report.byArea)).toEqual(AREA_ORDER);
  });

  it("R23-b: Imran in Malir gives Malir 1 and the other four areas 0", () => {
    const desk = makeDesk();
    fillStock(desk, FULL_STOCK);
    register(desk, IMRAN);
    serve(desk, IMRAN.cnic, "2026-12-05");

    const report = desk.getMonthlyReport("2026-12");

    expect(report.byArea).toEqual({
      "Naya Nazimabad": 0,
      Orangi: 0,
      Korangi: 0,
      Lyari: 0,
      Malir: 1,
    });
    expect(Object.keys(report.byArea)).toEqual(AREA_ORDER);
  });

  it("R23-c: no ration in 2026-12 gives all five areas 0", () => {
    const desk = makeDesk();

    const report = desk.getMonthlyReport("2026-12");

    expect(report.byArea).toEqual(ZERO_AREAS);
    expect(Object.keys(report.byArea)).toEqual(AREA_ORDER);
  });
});

describe("R24: stock used shows all five items in order", () => {
  it("R24-a: Small and Large packages in 2026-12 give stock used flour 30, rice 15, sugar 6, oil 6, daal 6", () => {
    const desk = makeDesk();
    fillStock(desk, FULL_STOCK);
    register(desk, FATIMA);
    register(desk, AYESHA);
    serve(desk, FATIMA.cnic, "2026-12-05");
    serve(desk, AYESHA.cnic, "2026-12-06");

    const report = desk.getMonthlyReport("2026-12");

    expect(report.stockUsed).toEqual({
      flour: 30,
      rice: 15,
      sugar: 6,
      oil: 6,
      daal: 6,
    });
    expect(Object.keys(report.stockUsed)).toEqual(ITEM_ORDER);
  });

  it("R24-b: no ration in 2026-12 gives all five items 0", () => {
    const desk = makeDesk();

    const report = desk.getMonthlyReport("2026-12");

    expect(report.stockUsed).toEqual(ZERO_STOCK_USED);
    expect(Object.keys(report.stockUsed)).toEqual(ITEM_ORDER);
  });

  it("R24-c: Small package and a refused review try give stock used flour 10, rice 5, sugar 2, oil 2, daal 2", () => {
    const desk = makeDesk();
    fillStock(desk, FULL_STOCK);
    register(desk, FATIMA);
    register(desk, BILAL);
    serve(desk, FATIMA.cnic, "2026-12-05");
    const dataBefore = clone(desk.getData());
    const stockBefore = clone(desk.getStock());
    const reportBefore = clone(desk.getMonthlyReport("2026-12"));

    const refused = desk.distribute(BILAL.cnic, "2026-12-06");

    expect(refused.ok).toBe(false);
    expect(desk.getData()).toEqual(dataBefore);
    expect(desk.getStock()).toEqual(stockBefore);

    const report = desk.getMonthlyReport("2026-12");

    expect(report).toEqual(reportBefore);
    expect(report.stockUsed).toEqual({
      flour: 10,
      rice: 5,
      sugar: 2,
      oil: 2,
      daal: 2,
    });
  });
});

describe("R25: eligible families not served are listed with masked CNIC", () => {
  it("R25-a: after Fatima is served, the not-served list selects Ayesha and Imran with masked CNICs, not Fatima, Bilal or Sana", () => {
    const desk = makeDesk();
    fillStock(desk, FULL_STOCK);
    registerAll(desk);
    serve(desk, FATIMA.cnic, "2026-12-05");

    const report = desk.getMonthlyReport("2026-12");

    expect(report.notServed).toEqual([AYESHA.cnic, IMRAN.cnic]);
    const shown = report.notServed.map((cnic) => ({
      name: desk.getFamily(cnic)?.name,
      cnic: maskCnic(cnic),
    }));
    expect(shown).toEqual([
      { name: "Ayesha Khan", cnic: "42101-*******-2" },
      { name: "Imran Shah", cnic: "42101-*******-5" },
    ]);
  });

  it("R25-b: with no 2026-12 rations, the not-served list selects all three eligible families, not Bilal or Sana", () => {
    const desk = makeDesk();
    registerAll(desk);

    const report = desk.getMonthlyReport("2026-12");

    expect(report.notServed).toEqual([FATIMA.cnic, AYESHA.cnic, IMRAN.cnic]);
    const shown = report.notServed.map((cnic) => ({
      name: desk.getFamily(cnic)?.name,
      cnic: maskCnic(cnic),
    }));
    expect(shown).toEqual([
      { name: "Fatima Bibi", cnic: "42101-*******-1" },
      { name: "Ayesha Khan", cnic: "42101-*******-2" },
      { name: "Imran Shah", cnic: "42101-*******-5" },
    ]);
  });

  it("R25-c: Imran is shown with masked CNIC 42101-*******-5 and the full CNIC never appears in the displayed value", () => {
    const desk = makeDesk();
    register(desk, IMRAN);

    const report = desk.getMonthlyReport("2026-12");

    expect(report.notServed).toEqual([IMRAN.cnic]);
    const shownCnics = report.notServed.map((cnic) => maskCnic(cnic));
    expect(shownCnics).toEqual(["42101-*******-5"]);
    expect(shownCnics.join("\n")).not.toContain(IMRAN.cnic);
  });
});

describe("R26: CSV has four parts and never the full CNIC", () => {
  it("R26-a: the 2026-12 CSV is exactly the four-part text in the spec", () => {
    const desk = makeR26Desk();

    const csv = buildCsv(desk, "2026-12");

    expect(csv).toBe(EXPECTED_CSV_R26);
  });

  it("R26-b: the 2026-12 CSV contains 42101-*******-5 for Imran Shah and not the full CNIC 42101-1234567-5", () => {
    const desk = makeR26Desk();

    const csv = buildCsv(desk, "2026-12");

    expect(csv).toContain("Imran Shah,Malir,42101-*******-5");
    expect(csv).not.toContain(IMRAN.cnic);
  });
});
