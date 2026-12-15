import { describe, expect, it } from "vitest";
import { createRationDesk, type FamilyInput, type Item, type RationDesk } from "@/lib/ration-desk";

// Tests for specs/03-distribution/spec.md, Task 1: R16-a to R18-e (11 tests).
// Expected values come from the spec, never from the code. All details are made up.

const FULL_STOCK: Record<Item, number> = { flour: 100, rice: 50, sugar: 20, oil: 20, daal: 20 };
const EMPTY_STOCK: Record<Item, number> = { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };
const SMALL_STOCK: Record<Item, number> = { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 };

const NOT_ELIGIBLE_MESSAGE = "This family is not eligible for ration";
const NOT_REGISTERED_MESSAGE = "This CNIC is not registered";
const ALREADY_RECEIVED_MESSAGE = "This family already received ration this month";

const FATIMA: FamilyInput = {
  name: "Fatima Bibi",
  cnic: "42101-1234567-1",
  phone: "03001234567",
  area: "Orangi",
  members: 4,
  income: 16000,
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

/** The stock, and the stock in the saved data, must be exactly this and the families kept. */
function expectStock(desk: RationDesk, expected: Record<Item, number>): void {
  expect(desk.getStock()).toEqual(expected);
  const saved = desk.getData() as { stock?: Record<Item, number>; families?: unknown } | undefined;
  expect(saved?.stock).toEqual(expected);
  expect(Array.isArray(saved?.families)).toBe(true);
}

/** The saved rations list, used to prove a refusal did not use a slip number (R21). */
function savedRations(desk: RationDesk): unknown[] {
  const data = desk.getData() as { rations?: unknown[] } | undefined;
  return data?.rations ?? [];
}

/** The registration must be refused with exactly the message in the spec. */
function expectRefused(result: ReturnType<RationDesk["distribute"]>, message: string): void {
  expect(result.ok).toBe(false);
  if (result.ok) return;
  expect(result.error).toBe(message);
}

describe("R16: only an eligible family gets ration", () => {
  it("R16-a: a review family is refused and nothing changes", () => {
    const desk = makeDesk();
    fillStock(desk, FULL_STOCK);
    register(desk, BILAL);
    const dataBefore = clone(desk.getData());
    const familyBefore = clone(desk.getFamily(BILAL.cnic));

    const result = desk.distribute(BILAL.cnic, "2026-12-14");

    expectRefused(result, NOT_ELIGIBLE_MESSAGE);
    expectStock(desk, FULL_STOCK);
    expect(desk.getData()).toEqual(dataBefore);
    expect(desk.getFamily(BILAL.cnic)).toEqual(familyBefore);
    expect(savedRations(desk)).toHaveLength(0);
  });

  it("R16-b: a not eligible family is refused and nothing changes", () => {
    const desk = makeDesk();
    fillStock(desk, FULL_STOCK);
    register(desk, SANA);
    const dataBefore = clone(desk.getData());
    const familyBefore = clone(desk.getFamily(SANA.cnic));

    const result = desk.distribute(SANA.cnic, "2026-12-14");

    expectRefused(result, NOT_ELIGIBLE_MESSAGE);
    expectStock(desk, FULL_STOCK);
    expect(desk.getData()).toEqual(dataBefore);
    expect(desk.getFamily(SANA.cnic)).toEqual(familyBefore);
    expect(savedRations(desk)).toHaveLength(0);
  });

  it("R16-c: a review family with 0 stock is refused for eligibility first, not stock", () => {
    const desk = makeDesk();
    register(desk, BILAL);
    const dataBefore = clone(desk.getData());
    const familyBefore = clone(desk.getFamily(BILAL.cnic));

    const result = desk.distribute(BILAL.cnic, "2026-12-14");

    expectRefused(result, NOT_ELIGIBLE_MESSAGE);
    expect(result.ok ? "" : result.error).not.toBe("Not enough stock for this ration");
    expectStock(desk, EMPTY_STOCK);
    expect(desk.getData()).toEqual(dataBefore);
    expect(desk.getFamily(BILAL.cnic)).toEqual(familyBefore);
    expect(savedRations(desk)).toHaveLength(0);
  });

  it("R16-d: exactly Rs 8,000 per person is eligible and gets slip 1 and the Small package", () => {
    const desk = makeDesk();
    fillStock(desk, FULL_STOCK);
    register(desk, IMRAN);

    const result = desk.distribute(IMRAN.cnic, "2026-12-10");

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.slip).toBe("1");
    expect(result.package).toEqual(SMALL_STOCK);
    expectStock(desk, { flour: 90, rice: 45, sugar: 18, oil: 18, daal: 18 });
  });
});

describe("R17: an unregistered CNIC is refused", () => {
  it("R17-a: an unregistered CNIC is refused and nothing changes", () => {
    const desk = makeDesk();
    fillStock(desk, FULL_STOCK);
    const dataBefore = clone(desk.getData());
    const unknownCnic = "42101-1234567-9";

    const result = desk.distribute(unknownCnic, "2026-12-14");

    expectRefused(result, NOT_REGISTERED_MESSAGE);
    expectStock(desk, FULL_STOCK);
    expect(desk.getData()).toEqual(dataBefore);
    expect(desk.getFamily(unknownCnic)).toBeUndefined();
    expect((desk.getData() as { families?: unknown[] }).families).toEqual([]);
    expect(savedRations(desk)).toHaveLength(0);
  });

  it("R17-b: an unregistered CNIC with 0 stock is refused for registration first, not stock", () => {
    const desk = makeDesk();
    const dataBefore = clone(desk.getData());
    const unknownCnic = "42101-1234567-9";

    const result = desk.distribute(unknownCnic, "2026-12-14");

    expectRefused(result, NOT_REGISTERED_MESSAGE);
    expect(result.ok ? "" : result.error).not.toBe("Not enough stock for this ration");
    expectStock(desk, EMPTY_STOCK);
    expect(desk.getData()).toEqual(dataBefore);
    expect(desk.getFamily(unknownCnic)).toBeUndefined();
    expect((desk.getData() as { families?: unknown[] }).families).toEqual([]);
    expect(savedRations(desk)).toHaveLength(0);
  });
});

describe("R18: a family gets ration once in a calendar month", () => {
  it("R18-a: a second ration in the same month is refused and nothing changes", () => {
    const desk = makeDesk();
    fillStock(desk, FULL_STOCK);
    register(desk, FATIMA);
    const first = desk.distribute(FATIMA.cnic, "2026-12-05");
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    expect(first.slip).toBe("1");
    const stockAfterFirst: Record<Item, number> = { flour: 90, rice: 45, sugar: 18, oil: 18, daal: 18 };
    expectStock(desk, stockAfterFirst);
    const dataBefore = clone(desk.getData());
    const familyBefore = clone(desk.getFamily(FATIMA.cnic));

    const result = desk.distribute(FATIMA.cnic, "2026-12-20");

    expectRefused(result, ALREADY_RECEIVED_MESSAGE);
    expectStock(desk, stockAfterFirst);
    expect(desk.getData()).toEqual(dataBefore);
    expect(desk.getFamily(FATIMA.cnic)).toEqual(familyBefore);
    expect(savedRations(desk)).toHaveLength(1);
  });

  it("R18-b: 31 December and 1 January are different months and the next slip is 2", () => {
    const desk = makeDesk();
    fillStock(desk, FULL_STOCK);
    register(desk, FATIMA);
    const first = desk.distribute(FATIMA.cnic, "2026-12-31");
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    expect(first.slip).toBe("1");
    expectStock(desk, { flour: 90, rice: 45, sugar: 18, oil: 18, daal: 18 });

    const result = desk.distribute(FATIMA.cnic, "2027-01-01");

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.slip).toBe("2");
    expect(result.package).toEqual(SMALL_STOCK);
    expectStock(desk, { flour: 80, rice: 40, sugar: 16, oil: 16, daal: 16 });
  });

  it("R18-c: 30 November and 1 December are different months and the next slip is 2", () => {
    const desk = makeDesk();
    fillStock(desk, FULL_STOCK);
    register(desk, FATIMA);
    const first = desk.distribute(FATIMA.cnic, "2026-11-30");
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    expect(first.slip).toBe("1");
    expectStock(desk, { flour: 90, rice: 45, sugar: 18, oil: 18, daal: 18 });

    const result = desk.distribute(FATIMA.cnic, "2026-12-01");

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.slip).toBe("2");
    expect(result.package).toEqual(SMALL_STOCK);
    expectStock(desk, { flour: 80, rice: 40, sugar: 16, oil: 16, daal: 16 });
  });

  it("R18-d: the same month in a later year is a new month and the next slip is 2", () => {
    const desk = makeDesk();
    fillStock(desk, FULL_STOCK);
    register(desk, FATIMA);
    const first = desk.distribute(FATIMA.cnic, "2026-12-05");
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    expect(first.slip).toBe("1");
    expectStock(desk, { flour: 90, rice: 45, sugar: 18, oil: 18, daal: 18 });

    const result = desk.distribute(FATIMA.cnic, "2027-12-05");

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.slip).toBe("2");
    expect(result.package).toEqual(SMALL_STOCK);
    expectStock(desk, { flour: 80, rice: 40, sugar: 16, oil: 16, daal: 16 });
  });

  it("R18-e: an already-served family with 0 stock is refused for the month first, not stock", () => {
    const desk = makeDesk();
    fillStock(desk, SMALL_STOCK);
    register(desk, FATIMA);
    const first = desk.distribute(FATIMA.cnic, "2026-12-05");
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    expect(first.slip).toBe("1");
    expectStock(desk, EMPTY_STOCK);
    const dataBefore = clone(desk.getData());
    const familyBefore = clone(desk.getFamily(FATIMA.cnic));

    const result = desk.distribute(FATIMA.cnic, "2026-12-20");

    expectRefused(result, ALREADY_RECEIVED_MESSAGE);
    expect(result.ok ? "" : result.error).not.toBe("Not enough stock for this ration");
    expectStock(desk, EMPTY_STOCK);
    expect(desk.getData()).toEqual(dataBefore);
    expect(desk.getFamily(FATIMA.cnic)).toEqual(familyBefore);
    expect(savedRations(desk)).toHaveLength(1);
  });
});
