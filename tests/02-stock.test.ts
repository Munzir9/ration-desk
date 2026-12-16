import { describe, expect, it } from "vitest";
import { createRationDesk, type Item, type RationDesk } from "@/lib/ration-desk";
// ITEM_UNITS (Task 3) and packageFor (Task 5) are read through the module, so a name
// that is not built yet makes its own test fail instead of breaking the whole file.
import * as rules from "@/lib/ration-desk";

// Tests for specs/02-stock/spec.md, one test per acceptance criterion (R11 to R15).
// Expected values come from the spec, never from the code. All details are made up.

const EMPTY_STOCK: Record<Item, number> = { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };

function makeDesk(): RationDesk {
  return createRationDesk();
}

/** Puts stock in the way a volunteer does, to set up a starting count for a test. */
function add(desk: RationDesk, amounts: Partial<Record<Item, number>>): void {
  for (const item of Object.keys(amounts) as Item[]) {
    const result = desk.addStock(item, amounts[item] as number);
    if (!result.ok) {
      throw new Error(`Setup failed for ${item}: ${result.error}`);
    }
  }
}

/**
 * A refusal must say ok: false and give a clear message. The wording is only proposed
 * in the plan, so the text itself is never compared (a change of wording must not fail a test).
 */
function expectRefused(result: ReturnType<RationDesk["addStock"]>): void {
  expect(result.ok).toBe(false);
  if (result.ok) return;
  expect(typeof result.error).toBe("string");
  expect(result.error.length).toBeGreaterThan(0);
}

/** The stock, and the stock in the saved data, must be exactly this and the families kept (R11). */
function expectStock(desk: RationDesk, expected: Record<Item, number>): void {
  expect(desk.getStock()).toEqual(expected);
  const saved = desk.getData() as { stock?: Record<Item, number>; families?: unknown } | undefined;
  expect(saved?.stock).toEqual(expected);
  expect(Array.isArray(saved?.families)).toBe(true);
}

/** No item's stock may be below 0 (R15). */
function expectNoNegativeStock(desk: RationDesk): void {
  const stock = desk.getStock();
  for (const item of Object.keys(stock) as Item[]) {
    expect(stock[item]).toBeGreaterThanOrEqual(0);
  }
}

describe("R11: the five items and their units", () => {
  it("R11-a: a new desk keeps exactly the five items", () => {
    const desk = makeDesk();

    expect(Object.keys(desk.getStock()).sort()).toEqual(["daal", "flour", "oil", "rice", "sugar"]);
  });

  it("R11-b: every item starts at 0", () => {
    const desk = makeDesk();

    expectStock(desk, { ...EMPTY_STOCK });
  });

  it("R11-c: the units are kg, kg, kg, litres and kg in item order", () => {
    expect(Object.keys(rules.ITEM_UNITS)).toEqual(["flour", "rice", "sugar", "oil", "daal"]);
    expect(Object.values(rules.ITEM_UNITS)).toEqual(["kg", "kg", "kg", "litres", "kg"]);
    expect(rules.ITEM_UNITS.oil).toBe("litres");
  });

  it("R11 edge: an item that is not one of the five is refused and changes nothing", () => {
    const desk = makeDesk();
    add(desk, { flour: 10 });

    const result = desk.addStock("bread", 5);

    expectRefused(result);
    expectStock(desk, { ...EMPTY_STOCK, flour: 10 });
  });
});

describe("R12: adding stock", () => {
  it("R12-a: adding 1 kg of flour is accepted", () => {
    const desk = makeDesk();

    const result = desk.addStock("flour", 1);

    expect(result.ok).toBe(true);
    expectStock(desk, { ...EMPTY_STOCK, flour: 1 });
  });

  it("R12-b: adding 0 kg of flour is refused and flour stays 0", () => {
    const desk = makeDesk();

    expectRefused(desk.addStock("flour", 0));
    expectStock(desk, { ...EMPTY_STOCK });
  });

  it("R12-c: adding -1 kg of flour is refused and flour stays 5", () => {
    const desk = makeDesk();
    add(desk, { flour: 5 });

    expectRefused(desk.addStock("flour", -1));
    expectStock(desk, { ...EMPTY_STOCK, flour: 5 });
  });

  it("R12-d: adding 2.5 kg of flour is refused and flour stays 5", () => {
    const desk = makeDesk();
    add(desk, { flour: 5 });

    expectRefused(desk.addStock("flour", 2.5));
    expectStock(desk, { ...EMPTY_STOCK, flour: 5 });
  });

  it("R12-e: 3 kg of rice plus 7 kg is 10 kg", () => {
    const desk = makeDesk();
    add(desk, { rice: 3 });

    const result = desk.addStock("rice", 7);

    expect(result.ok).toBe(true);
    expectStock(desk, { ...EMPTY_STOCK, rice: 10 });
  });

  it("R12-f: 19 kg of flour plus 1 kg is 20 kg", () => {
    const desk = makeDesk();
    add(desk, { flour: 19 });

    const result = desk.addStock("flour", 1);

    expect(result.ok).toBe(true);
    expectStock(desk, { ...EMPTY_STOCK, flour: 20 });
  });

  it("R12-g: adding 6 litres of oil changes only oil", () => {
    const desk = makeDesk();
    add(desk, { flour: 10, rice: 5, sugar: 2, oil: 4, daal: 2 });

    const result = desk.addStock("oil", 6);

    expect(result.ok).toBe(true);
    expectStock(desk, { flour: 10, rice: 5, sugar: 2, oil: 10, daal: 2 });
  });

  it("R12-h: 500 kg of flour is accepted with no upper limit", () => {
    const desk = makeDesk();

    const result = desk.addStock("flour", 500);

    expect(result.ok).toBe(true);
    expectStock(desk, { ...EMPTY_STOCK, flour: 500 });
  });
});

describe("R13: the package for a family size", () => {
  it("R13-a: 4 members get the Small package", () => {
    expect(rules.packageFor(4)).toEqual({
      name: "Small",
      items: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 },
    });
  });

  it("R13-b: 1 member gets the Small package", () => {
    expect(rules.packageFor(1)).toEqual({
      name: "Small",
      items: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 },
    });
  });

  it("R13-c: 5 members get the Large package", () => {
    expect(rules.packageFor(5)).toEqual({
      name: "Large",
      items: { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 },
    });
  });

  it("R13-d: 20 members get the Large package", () => {
    expect(rules.packageFor(20)).toEqual({
      name: "Large",
      items: { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 },
    });
  });
});

describe("R14: the low stock warning", () => {
  it("R14-a: 39 kg of flour is low", () => {
    const desk = makeDesk();
    add(desk, { flour: 39 });

    expect(desk.getLowStockItems()).toContain("flour");
  });

  it("R14-b: exactly 40 kg of flour is not low", () => {
    const desk = makeDesk();
    add(desk, { flour: 40 });

    expect(desk.getLowStockItems()).not.toContain("flour");
  });

  it("R14-c: 41 kg of flour is not low", () => {
    const desk = makeDesk();
    add(desk, { flour: 41 });

    expect(desk.getLowStockItems()).not.toContain("flour");
  });

  it("R14-d: rice 19, sugar 7, oil 7 and daal 7 are all low", () => {
    const desk = makeDesk();
    add(desk, { rice: 19, sugar: 7, oil: 7, daal: 7 });

    const low = desk.getLowStockItems();
    for (const item of ["rice", "sugar", "oil", "daal"] as const) {
      expect(low).toContain(item);
    }
  });

  it("R14-e: rice 20, sugar 8, oil 8 and daal 8 are not low", () => {
    const desk = makeDesk();
    add(desk, { rice: 20, sugar: 8, oil: 8, daal: 8 });

    const low = desk.getLowStockItems();
    for (const item of ["rice", "sugar", "oil", "daal"] as const) {
      expect(low).not.toContain(item);
    }
  });

  it("R14-f: rice 21, sugar 9, oil 9 and daal 9 are not low", () => {
    const desk = makeDesk();
    add(desk, { rice: 21, sugar: 9, oil: 9, daal: 9 });

    const low = desk.getLowStockItems();
    for (const item of ["rice", "sugar", "oil", "daal"] as const) {
      expect(low).not.toContain(item);
    }
  });

  it("R14-g: 0 kg of flour is low", () => {
    const desk = makeDesk();

    expect(desk.getLowStockItems()).toContain("flour");
  });

  it("R14-h: a new desk reports all five items low", () => {
    const desk = makeDesk();

    expect([...desk.getLowStockItems()].sort()).toEqual(["daal", "flour", "oil", "rice", "sugar"]);
  });

  it("R14-i: only flour is low when flour is 39 and the other four are exactly two Large packages", () => {
    const desk = makeDesk();
    add(desk, { flour: 39, rice: 20, sugar: 8, oil: 8, daal: 8 });

    expect(desk.getLowStockItems()).toEqual(["flour"]);
  });

  it("R14-j: flour 39 and rice 19 are both named", () => {
    const desk = makeDesk();
    add(desk, { flour: 39, rice: 19, sugar: 8, oil: 8, daal: 8 });

    expect(desk.getLowStockItems()).toEqual(["flour", "rice"]);
  });

  it("R14-k: all five at exactly two Large packages gives an empty list, so no warning", () => {
    const desk = makeDesk();
    add(desk, { flour: 40, rice: 20, sugar: 8, oil: 8, daal: 8 });

    expect(desk.getLowStockItems()).toEqual([]);
  });

  it("R14-l: all five just below two Large packages are all low and all five are named", () => {
    const desk = makeDesk();
    add(desk, { flour: 39, rice: 19, sugar: 7, oil: 7, daal: 7 });

    expect([...desk.getLowStockItems()].sort()).toEqual(["daal", "flour", "oil", "rice", "sugar"]);
  });

  it("R14-m: a mix of exactly at and just below two Large packages names only rice and oil", () => {
    const desk = makeDesk();
    add(desk, { flour: 40, rice: 19, sugar: 8, oil: 7, daal: 8 });

    expect(desk.getLowStockItems()).toEqual(["rice", "oil"]);
  });

  it("R14-n: values above one Large package but below two Large packages are all low and all five are named", () => {
    const desk = makeDesk();
    add(desk, { flour: 30, rice: 15, sugar: 6, oil: 6, daal: 6 });

    expect([...desk.getLowStockItems()].sort()).toEqual(["daal", "flour", "oil", "rice", "sugar"]);
  });
});

describe("R15: stock never goes below 0", () => {
  it("R15-a: a new desk has no item below 0", () => {
    const desk = makeDesk();

    expectStock(desk, { ...EMPTY_STOCK });
    expectNoNegativeStock(desk);
  });

  it("R15-b: a refused 0 leaves flour at 3 kg", () => {
    const desk = makeDesk();
    add(desk, { flour: 3 });

    expectRefused(desk.addStock("flour", 0));
    expectStock(desk, { ...EMPTY_STOCK, flour: 3 });
    expectNoNegativeStock(desk);
  });

  it("R15-c: a refused -5 leaves flour at 0 kg, never below 0", () => {
    const desk = makeDesk();

    expectRefused(desk.addStock("flour", -5));
    expectStock(desk, { ...EMPTY_STOCK });
    expectNoNegativeStock(desk);
  });

  it("R15-d: adding 8 kg to flour leaves rice at 0 and nothing below 0", () => {
    const desk = makeDesk();
    add(desk, { flour: 2 });

    const result = desk.addStock("flour", 8);

    expect(result.ok).toBe(true);
    expectStock(desk, { ...EMPTY_STOCK, flour: 10 });
    expectNoNegativeStock(desk);
  });
});
