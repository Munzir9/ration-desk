import { describe, expect, it } from "vitest";
import {
  createRationDesk,
  maskCnic,
  packageFor,
  type FamilyInput,
  type Item,
  type RationDesk,
} from "@/lib/ration-desk";

// Tests for specs/03-distribution/spec.md, one test per acceptance criterion (R16 to R21 and R27).
// Expected values come from the spec, never from the code. All details are made up.

const FULL_STOCK: Record<Item, number> = { flour: 100, rice: 50, sugar: 20, oil: 20, daal: 20 };
const EMPTY_STOCK: Record<Item, number> = { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };
const SMALL_PACKAGE: Record<Item, number> = { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 };
const LARGE_PACKAGE: Record<Item, number> = { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 };

const NOT_ELIGIBLE_MESSAGE = "This family is not eligible for ration";
const NOT_REGISTERED_MESSAGE = "This CNIC is not registered";
const ALREADY_RECEIVED_MESSAGE = "This family already received ration this month";
const NOT_ENOUGH_STOCK_MESSAGE = "Not enough stock for this ration";
const COLLECTOR_EMPTY_MESSAGE = "Collector name cannot be empty";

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
    expect(result.package).toEqual(SMALL_PACKAGE);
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
    expect(result.package).toEqual(SMALL_PACKAGE);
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
    expect(result.package).toEqual(SMALL_PACKAGE);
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
    expect(result.package).toEqual(SMALL_PACKAGE);
    expectStock(desk, { flour: 80, rice: 40, sugar: 16, oil: 16, daal: 16 });
  });

  it("R18-e: an already-served family with 0 stock is refused for the month first, not stock", () => {
    const desk = makeDesk();
    fillStock(desk, SMALL_PACKAGE);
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

describe("R19: the package for the family size and the stock check", () => {
  it("R19-a: a family of 4 gets the Small package amounts", () => {
    const desk = makeDesk();
    fillStock(desk, FULL_STOCK);
    register(desk, FATIMA);

    const result = desk.distribute(FATIMA.cnic, "2026-12-05");

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.slip).toBe("1");
    expect(result.package).toEqual(SMALL_PACKAGE);
    expectStock(desk, { flour: 90, rice: 45, sugar: 18, oil: 18, daal: 18 });
  });

  it("R19-b: a family of 5 gets the Large package amounts", () => {
    const desk = makeDesk();
    fillStock(desk, FULL_STOCK);
    register(desk, AYESHA);

    const result = desk.distribute(AYESHA.cnic, "2026-12-05");

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.slip).toBe("1");
    expect(result.package).toEqual(LARGE_PACKAGE);
    expectStock(desk, { flour: 80, rice: 40, sugar: 16, oil: 16, daal: 16 });
  });

  it("R19-c: stock exactly the Large package is accepted, slip 1, stock becomes 0", () => {
    const desk = makeDesk();
    fillStock(desk, LARGE_PACKAGE);
    register(desk, AYESHA);

    const result = desk.distribute(AYESHA.cnic, "2026-12-05");

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.slip).toBe("1");
    expect(result.package).toEqual(LARGE_PACKAGE);
    expectStock(desk, EMPTY_STOCK);
    for (const quantity of Object.values(desk.getStock())) {
      expect(quantity).toBeGreaterThanOrEqual(0);
    }
  });

  it("R19-d: flour one short for Small refuses the whole ration and changes nothing", () => {
    const desk = makeDesk();
    const startingStock: Record<Item, number> = { flour: 9, rice: 5, sugar: 2, oil: 2, daal: 2 };
    fillStock(desk, startingStock);
    register(desk, FATIMA);
    const dataBefore = clone(desk.getData());
    const familyBefore = clone(desk.getFamily(FATIMA.cnic));

    const result = desk.distribute(FATIMA.cnic, "2026-12-05");

    expectRefused(result, NOT_ENOUGH_STOCK_MESSAGE);
    expectStock(desk, startingStock);
    expect(desk.getData()).toEqual(dataBefore);
    expect(desk.getFamily(FATIMA.cnic)).toEqual(familyBefore);
    expect(savedRations(desk)).toHaveLength(0);
  });

  it("R19-e: flour one short for Large refuses even though Small would fit, changes nothing", () => {
    const desk = makeDesk();
    const startingStock: Record<Item, number> = { flour: 19, rice: 10, sugar: 4, oil: 4, daal: 4 };
    fillStock(desk, startingStock);
    register(desk, AYESHA);
    const dataBefore = clone(desk.getData());
    const familyBefore = clone(desk.getFamily(AYESHA.cnic));

    const result = desk.distribute(AYESHA.cnic, "2026-12-05");

    expectRefused(result, NOT_ENOUGH_STOCK_MESSAGE);
    expectStock(desk, startingStock);
    expect(desk.getData()).toEqual(dataBefore);
    expect(desk.getFamily(AYESHA.cnic)).toEqual(familyBefore);
    expect(savedRations(desk)).toHaveLength(0);
  });

  it("R19-f: sugar one short for Small refuses the whole ration and changes nothing", () => {
    const desk = makeDesk();
    const startingStock: Record<Item, number> = { flour: 10, rice: 5, sugar: 1, oil: 2, daal: 2 };
    fillStock(desk, startingStock);
    register(desk, FATIMA);
    const dataBefore = clone(desk.getData());
    const familyBefore = clone(desk.getFamily(FATIMA.cnic));

    const result = desk.distribute(FATIMA.cnic, "2026-12-05");

    expectRefused(result, NOT_ENOUGH_STOCK_MESSAGE);
    expectStock(desk, startingStock);
    expect(desk.getData()).toEqual(dataBefore);
    expect(desk.getFamily(FATIMA.cnic)).toEqual(familyBefore);
    expect(savedRations(desk)).toHaveLength(0);
  });

  it("R19-g: refused for stock changes nothing, then after flour is added the family gets slip 1", () => {
    const desk = makeDesk();
    const startingStock: Record<Item, number> = { flour: 9, rice: 5, sugar: 2, oil: 2, daal: 2 };
    fillStock(desk, startingStock);
    register(desk, FATIMA);
    const dataBefore = clone(desk.getData());
    const familyBefore = clone(desk.getFamily(FATIMA.cnic));

    const refused = desk.distribute(FATIMA.cnic, "2026-12-05");

    expectRefused(refused, NOT_ENOUGH_STOCK_MESSAGE);
    expectStock(desk, startingStock);
    expect(desk.getData()).toEqual(dataBefore);
    expect(desk.getFamily(FATIMA.cnic)).toEqual(familyBefore);
    expect(savedRations(desk)).toHaveLength(0);

    const added = desk.addStock("flour", 10);
    expect(added.ok).toBe(true);
    expectStock(desk, { flour: 19, rice: 5, sugar: 2, oil: 2, daal: 2 });

    const result = desk.distribute(FATIMA.cnic, "2026-12-10");

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.slip).toBe("1");
    expect(result.package).toEqual(SMALL_PACKAGE);
    expectStock(desk, { flour: 9, rice: 0, sugar: 0, oil: 0, daal: 0 });
  });
});

describe("R20: ration takes the package out of stock", () => {
  it("R20-a: two families on different days take the Small and Large packages, slips 1 and 2", () => {
    const desk = makeDesk();
    fillStock(desk, FULL_STOCK);
    register(desk, FATIMA);
    register(desk, AYESHA);

    const first = desk.distribute(FATIMA.cnic, "2026-12-05");
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    expect(first.slip).toBe("1");
    expect(first.package).toEqual(SMALL_PACKAGE);

    const second = desk.distribute(AYESHA.cnic, "2026-12-06");
    expect(second.ok).toBe(true);
    if (!second.ok) return;
    expect(second.slip).toBe("2");
    expect(second.package).toEqual(LARGE_PACKAGE);

    expectStock(desk, { flour: 70, rice: 35, sugar: 14, oil: 14, daal: 14 });
  });

  it("R20-b: each of the five items goes down by exactly the Small amount", () => {
    const desk = makeDesk();
    fillStock(desk, { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 });
    register(desk, FATIMA);

    const result = desk.distribute(FATIMA.cnic, "2026-12-05");

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.slip).toBe("1");
    expect(result.package).toEqual(SMALL_PACKAGE);
    expectStock(desk, { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 });
  });
});

describe("R21: slip numbers and slip details", () => {
  it("R21-a: slip shows slip 1, name, masked CNIC, area, date, Small and the five amounts", () => {
    const desk = makeDesk();
    fillStock(desk, FULL_STOCK);
    register(desk, FATIMA);

    const result = desk.distribute(FATIMA.cnic, "2026-12-05");

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const family = desk.getFamily(FATIMA.cnic);
    expect(family).toBeDefined();
    if (!family) return;
    const masked = maskCnic(FATIMA.cnic);

    expect(result.slip).toBe("1");
    expect(family.name).toBe("Fatima Bibi");
    expect(masked).toBe("42101-*******-1");
    expect(masked).not.toContain(FATIMA.cnic);
    expect(family.area).toBe("Orangi");
    expect(packageFor(family.members).name).toBe("Small");
    expect(result.package).toEqual(SMALL_PACKAGE);

    const rations = savedRations(desk) as Array<Record<string, unknown>>;
    expect(rations).toHaveLength(1);
    expect(rations[0]).toMatchObject({
      slip: "1",
      cnic: FATIMA.cnic,
      date: "2026-12-05",
      packageName: "Small",
      items: SMALL_PACKAGE,
    });
  });

  it("R21-b: two rations get slip numbers 1 and 2", () => {
    const desk = makeDesk();
    fillStock(desk, FULL_STOCK);
    register(desk, FATIMA);
    register(desk, AYESHA);

    const first = desk.distribute(FATIMA.cnic, "2026-12-05");
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    expect(first.slip).toBe("1");
    expect(first.package).toEqual(SMALL_PACKAGE);

    const second = desk.distribute(AYESHA.cnic, "2026-12-06");
    expect(second.ok).toBe(true);
    if (!second.ok) return;
    expect(second.slip).toBe("2");
    expect(second.package).toEqual(LARGE_PACKAGE);

    expectStock(desk, { flour: 70, rice: 35, sugar: 14, oil: 14, daal: 14 });
  });

  it("R21-c: a refused try uses no slip number, so the next accepted ration gets slip 2 not 3", () => {
    const desk = makeDesk();
    fillStock(desk, FULL_STOCK);
    register(desk, FATIMA);
    register(desk, AYESHA);
    const first = desk.distribute(FATIMA.cnic, "2026-12-05");
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    expect(first.slip).toBe("1");
    const stockAfterFirst: Record<Item, number> = { flour: 90, rice: 45, sugar: 18, oil: 18, daal: 18 };
    expectStock(desk, stockAfterFirst);
    const dataBefore = clone(desk.getData());
    const unknownCnic = "42101-1234567-9";

    const refused = desk.distribute(unknownCnic, "2026-12-06");

    expectRefused(refused, NOT_REGISTERED_MESSAGE);
    expectStock(desk, stockAfterFirst);
    expect(desk.getData()).toEqual(dataBefore);
    expect(desk.getFamily(unknownCnic)).toBeUndefined();
    expect(savedRations(desk)).toHaveLength(1);

    const result = desk.distribute(AYESHA.cnic, "2026-12-07");

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.slip).toBe("2");
    expect(result.package).toEqual(LARGE_PACKAGE);
    expectStock(desk, { flour: 70, rice: 35, sugar: 14, oil: 14, daal: 14 });
  });

  it("R21 edge: saved rations keep slip details and continue numbering after reload", () => {
    const desk = makeDesk();
    fillStock(desk, FULL_STOCK);
    register(desk, FATIMA);
    register(desk, AYESHA);
    const first = desk.distribute(FATIMA.cnic, "2026-12-05");
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    expect(first.slip).toBe("1");

    const reloaded = createRationDesk(desk.getData());

    const rations = savedRations(reloaded) as Array<Record<string, unknown>>;
    expect(rations).toHaveLength(1);
    expect(rations[0]).toMatchObject({
      slip: "1",
      cnic: FATIMA.cnic,
      date: "2026-12-05",
      packageName: "Small",
      items: SMALL_PACKAGE,
    });

    const dataBefore = clone(reloaded.getData());
    const refused = reloaded.distribute(FATIMA.cnic, "2026-12-20");
    expectRefused(refused, ALREADY_RECEIVED_MESSAGE);
    expectStock(reloaded, { flour: 90, rice: 45, sugar: 18, oil: 18, daal: 18 });
    expect(reloaded.getData()).toEqual(dataBefore);
    expect(savedRations(reloaded)).toHaveLength(1);

    const second = reloaded.distribute(AYESHA.cnic, "2026-12-06");
    expect(second.ok).toBe(true);
    if (!second.ok) return;
    expect(second.slip).toBe("2");
    expect(second.package).toEqual(LARGE_PACKAGE);
    expectStock(reloaded, { flour: 70, rice: 35, sugar: 14, oil: 14, daal: 14 });
  });

  it("R21-d: slip numbers continue across months, the third ration gets slip 3", () => {
    const desk = makeDesk();
    fillStock(desk, FULL_STOCK);
    register(desk, FATIMA);
    register(desk, AYESHA);

    const first = desk.distribute(FATIMA.cnic, "2026-12-05");
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    expect(first.slip).toBe("1");

    const second = desk.distribute(AYESHA.cnic, "2026-12-06");
    expect(second.ok).toBe(true);
    if (!second.ok) return;
    expect(second.slip).toBe("2");

    const result = desk.distribute(FATIMA.cnic, "2027-01-05");

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.slip).toBe("3");
    expect(result.package).toEqual(SMALL_PACKAGE);
    expectStock(desk, { flour: 60, rice: 30, sugar: 12, oil: 12, daal: 12 });
  });
});

describe("R27: collector name on the slip", () => {
  it("R27-a: without collectedBy the slip shows the head of the family as collector, slip 1 and Small stock taken", () => {
    const desk = makeDesk();
    fillStock(desk, FULL_STOCK);
    register(desk, FATIMA);

    const result = desk.distribute(FATIMA.cnic, "2026-12-05");

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.slip).toBe("1");
    expect(result.collectedBy).toBe("Fatima Bibi");
    expect(result.package).toEqual(SMALL_PACKAGE);
    const rations = savedRations(desk) as Array<Record<string, unknown>>;
    expect(rations).toHaveLength(1);
    expect(rations[0]).toMatchObject({
      slip: "1",
      cnic: FATIMA.cnic,
      collectedBy: "Fatima Bibi",
    });
    expectStock(desk, { flour: 90, rice: 45, sugar: 18, oil: 18, daal: 18 });
  });

  it('R27-b: with collectedBy "Ahmed Ali" the slip shows Ahmed Ali, not Fatima Bibi, and the saved ration keeps it', () => {
    const desk = makeDesk();
    fillStock(desk, FULL_STOCK);
    register(desk, FATIMA);

    const result = desk.distribute(FATIMA.cnic, "2026-12-05", "Ahmed Ali");

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.slip).toBe("1");
    expect(result.collectedBy).toBe("Ahmed Ali");
    expect(result.collectedBy).not.toBe("Fatima Bibi");
    expect(result.package).toEqual(SMALL_PACKAGE);
    const rations = savedRations(desk) as Array<Record<string, unknown>>;
    expect(rations).toHaveLength(1);
    expect(rations[0]).toMatchObject({
      slip: "1",
      cnic: FATIMA.cnic,
      collectedBy: "Ahmed Ali",
    });
    expectStock(desk, { flour: 90, rice: 45, sugar: 18, oil: 18, daal: 18 });
  });

  it('R27-c: a one-character collector name "A" is accepted and shown', () => {
    const desk = makeDesk();
    fillStock(desk, FULL_STOCK);
    register(desk, FATIMA);

    const result = desk.distribute(FATIMA.cnic, "2026-12-05", "A");

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.slip).toBe("1");
    expect(result.collectedBy).toBe("A");
    expect(result.package).toEqual(SMALL_PACKAGE);
    const rations = savedRations(desk) as Array<Record<string, unknown>>;
    expect(rations).toHaveLength(1);
    expect(rations[0]).toMatchObject({
      slip: "1",
      cnic: FATIMA.cnic,
      collectedBy: "A",
    });
    expectStock(desk, { flour: 90, rice: 45, sugar: 18, oil: 18, daal: 18 });
  });

  it('R27-d: empty collectedBy "" is refused and nothing changes, then a valid try still gets slip 1', () => {
    const desk = makeDesk();
    fillStock(desk, FULL_STOCK);
    register(desk, FATIMA);
    const dataBefore = clone(desk.getData());
    const familyBefore = clone(desk.getFamily(FATIMA.cnic));

    const refused = desk.distribute(FATIMA.cnic, "2026-12-05", "");

    expectRefused(refused, COLLECTOR_EMPTY_MESSAGE);
    expectStock(desk, FULL_STOCK);
    expect(desk.getData()).toEqual(dataBefore);
    expect(desk.getFamily(FATIMA.cnic)).toEqual(familyBefore);
    expect(savedRations(desk)).toHaveLength(0);

    const result = desk.distribute(FATIMA.cnic, "2026-12-06", "Ahmed Ali");

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.slip).toBe("1");
    expect(result.collectedBy).toBe("Ahmed Ali");
    expect(result.package).toEqual(SMALL_PACKAGE);
    const rations = savedRations(desk) as Array<Record<string, unknown>>;
    expect(rations).toHaveLength(1);
    expect(rations[0]).toMatchObject({
      slip: "1",
      cnic: FATIMA.cnic,
      collectedBy: "Ahmed Ali",
    });
    expectStock(desk, { flour: 90, rice: 45, sugar: 18, oil: 18, daal: 18 });
  });

  it('R27-e: spaces-only collectedBy "   " is refused and nothing changes', () => {
    const desk = makeDesk();
    fillStock(desk, FULL_STOCK);
    register(desk, FATIMA);
    const dataBefore = clone(desk.getData());
    const familyBefore = clone(desk.getFamily(FATIMA.cnic));

    const result = desk.distribute(FATIMA.cnic, "2026-12-05", "   ");

    expectRefused(result, COLLECTOR_EMPTY_MESSAGE);
    expectStock(desk, FULL_STOCK);
    expect(desk.getData()).toEqual(dataBefore);
    expect(desk.getFamily(FATIMA.cnic)).toEqual(familyBefore);
    expect(savedRations(desk)).toHaveLength(0);
  });

  it("R27-f: an unregistered CNIC with empty collectedBy is refused for the collector first, not for registration", () => {
    const desk = makeDesk();
    fillStock(desk, FULL_STOCK);
    const dataBefore = clone(desk.getData());
    const unknownCnic = "42101-1234567-9";

    const result = desk.distribute(unknownCnic, "2026-12-14", "");

    expectRefused(result, COLLECTOR_EMPTY_MESSAGE);
    expect(result.ok ? "" : result.error).not.toBe(NOT_REGISTERED_MESSAGE);
    expectStock(desk, FULL_STOCK);
    expect(desk.getData()).toEqual(dataBefore);
    expect(desk.getFamily(unknownCnic)).toBeUndefined();
    expect((desk.getData() as { families?: unknown[] }).families).toEqual([]);
    expect(savedRations(desk)).toHaveLength(0);
  });

  it("R27-g: a review family with 0 stock and spaces-only collectedBy is refused for the collector first", () => {
    const desk = makeDesk();
    register(desk, BILAL);
    const dataBefore = clone(desk.getData());
    const familyBefore = clone(desk.getFamily(BILAL.cnic));

    const result = desk.distribute(BILAL.cnic, "2026-12-14", "   ");

    expectRefused(result, COLLECTOR_EMPTY_MESSAGE);
    expect(result.ok ? "" : result.error).not.toBe(NOT_ELIGIBLE_MESSAGE);
    expect(result.ok ? "" : result.error).not.toBe(NOT_ENOUGH_STOCK_MESSAGE);
    expectStock(desk, EMPTY_STOCK);
    expect(desk.getData()).toEqual(dataBefore);
    expect(desk.getFamily(BILAL.cnic)).toEqual(familyBefore);
    expect(savedRations(desk)).toHaveLength(0);
  });

  it("R27-h: two rations in different months keep their own collectors and slip 2 uses the second collector", () => {
    const desk = makeDesk();
    fillStock(desk, FULL_STOCK);
    register(desk, FATIMA);

    const first = desk.distribute(FATIMA.cnic, "2026-12-05", "Ahmed Ali");
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    expect(first.slip).toBe("1");
    expect(first.collectedBy).toBe("Ahmed Ali");
    expectStock(desk, { flour: 90, rice: 45, sugar: 18, oil: 18, daal: 18 });

    const second = desk.distribute(FATIMA.cnic, "2027-01-05", "Sara Noor");

    expect(second.ok).toBe(true);
    if (!second.ok) return;
    expect(second.slip).toBe("2");
    expect(second.collectedBy).toBe("Sara Noor");
    expect(second.package).toEqual(SMALL_PACKAGE);
    const rations = savedRations(desk) as Array<Record<string, unknown>>;
    expect(rations).toHaveLength(2);
    expect(rations[0]).toMatchObject({ slip: "1", collectedBy: "Ahmed Ali" });
    expect(rations[1]).toMatchObject({ slip: "2", collectedBy: "Sara Noor" });
    expectStock(desk, { flour: 80, rice: 40, sugar: 16, oil: 16, daal: 16 });
  });
});
