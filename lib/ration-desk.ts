/**
 * Ration Desk: the business rules.
 *
 * This file is the "contract". The lead's hidden tests call these exact names,
 * so keep every name, input and output below. You build the insides.
 *
 * Rules for this file:
 * - Only rules and data here. No React, no page code, no localStorage, no database.
 * - Every function returns a result. It never shows anything on the screen.
 */

export const AREAS = ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"] as const;
export const ITEMS = ["flour", "rice", "sugar", "oil", "daal"] as const;

export type Area = (typeof AREAS)[number];
export type Item = (typeof ITEMS)[number];
export type Status = "eligible" | "review" | "not_eligible";

/** The unit each item is counted in: oil in litres, the other four in kg (R11). */
export const ITEM_UNITS: Record<Item, string> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

/** What the volunteer types when registering a family. */
export type FamilyInput = {
  name: string;
  cnic: string; // like "42101-1234567-1"
  phone: string; // like "03001234567"
  area: string;
  members: number;
  income: number; // monthly income of the whole family, in rupees
};

export type Family = FamilyInput & { status: Status };

/** The package a family gets, with the five amounts in it (R13). */
export type Package = { name: "Small" | "Large"; items: Record<Item, number> };

/** Every action returns { ok: true, ... } or { ok: false, error: "clear message" }. */
export type Fail = { ok: false; error: string };
export type Result<T = object> = ({ ok: true } & T) | Fail;

export type MonthlyReport = {
  familiesServed: number;
  byArea: Record<Area, number>; // every area, 0 if nobody was served there
  stockUsed: Record<Item, number>; // every item, 0 if none was used
  notServed: string[]; // CNICs of eligible families not served in this month, in the order they were registered
};

/** All saved data. The page saves this (for example in localStorage) and gives it back next time. */
export type DeskData = unknown;

export type RationDesk = {
  registerFamily(input: FamilyInput): Result<{ status: Status }>;
  getFamily(cnic: string): Family | undefined;
  addStock(item: string, quantity: number): Result;
  getStock(): Record<Item, number>;
  getLowStockItems(): Item[];
  distribute(cnic: string, date: string, collectedBy?: string): Result<{ slip: string; package: Record<Item, number>; collectedBy: string }>; // date like "2026-12-14"; collectedBy is the optional collector name (Change 1, R27)
  getMonthlyReport(month: string): MonthlyReport; // month like "2026-12"
  getData(): DeskData;
};

const NAME_REQUIRED = "Name is required";
const CNIC_INVALID = "CNIC must look like 42101-1234567-1";
const PHONE_INVALID = "Phone must be 11 digits starting with 03";
const AREA_INVALID = `Area must be one of: ${AREAS.join(", ")}`;
const MEMBERS_INVALID = "Members must be a whole number from 1 to 20";
const INCOME_INVALID = "Income must be a whole number of rupees, 0 or more";
const CNIC_ALREADY_REGISTERED = "This CNIC is already registered";
const ITEM_UNKNOWN = `Item must be one of: ${ITEMS.join(", ")}`;
const QUANTITY_INVALID = "Quantity must be a whole number above 0";
const CNIC_NOT_REGISTERED = "This CNIC is not registered";
const FAMILY_NOT_ELIGIBLE = "This family is not eligible for ration";
const ALREADY_RECEIVED_THIS_MONTH = "This family already received ration this month";
const NOT_ENOUGH_STOCK = "Not enough stock for this ration";
const COLLECTOR_NAME_EMPTY = "Collector name cannot be empty";

/** The smallest and largest number of family members (R5). */
const MIN_MEMBERS = 1;
const MAX_MEMBERS = 20;

/** The income per person limits in rupees (R8). */
const ELIGIBLE_PER_PERSON = 8000;
const REVIEW_PER_PERSON = 12000;

/**
 * What one Large package holds, for a family of 5 or more members (R13).
 * The package amounts do not change; the low line is two of these (R14).
 */
const LARGE_PACKAGE: Record<Item, number> = {
  flour: 20,
  rice: 10,
  sugar: 4,
  oil: 4,
  daal: 4,
};

/** An item is low below two Large packages of that item (R14). */
const LOW_STOCK_PACKAGES = 2;

/** What one Small package holds, for a family of 1 to 4 members (R13). */
const SMALL_PACKAGE: Record<Item, number> = {
  flour: 10,
  rice: 5,
  sugar: 2,
  oil: 2,
  daal: 2,
};

/** A family of 4 members or fewer gets the Small package; 5 or more gets the Large one (R13). */
const SMALL_MAX_MEMBERS = 4;

/** The name of the head of the family cannot be empty or only spaces (R1). */
function hasName(name: string): boolean {
  return name.trim().length > 0;
}

/** A collector name that is given cannot be empty or only spaces (R27). */
function hasCollectorName(collectedBy: string): boolean {
  return collectedBy.trim().length > 0;
}

/** The CNIC is 5 digits, a dash, 7 digits, a dash, 1 digit, with nothing else (R2). */
function hasCnicShape(cnic: string): boolean {
  return /^[0-9]{5}-[0-9]{7}-[0-9]$/.test(cnic);
}

/** The phone is exactly 11 digits starting with 03, with nothing else (R3). */
function hasPhoneShape(phone: string): boolean {
  return /^03[0-9]{9}$/.test(phone);
}

/** The area must be one of the five areas, spelled and capitalised exactly (R4). */
function hasKnownArea(area: string): boolean {
  return AREAS.some((known) => known === area);
}

/** The members are a whole number from 1 to 20; 1 and 20 are allowed (R5). */
function hasValidMembers(members: number): boolean {
  return Number.isInteger(members) && members >= MIN_MEMBERS && members <= MAX_MEMBERS;
}

/** The income is a whole number of rupees, 0 or more, with no upper limit (R6). */
function hasValidIncome(income: number): boolean {
  return Number.isInteger(income) && income >= 0;
}

/**
 * The status from the income per person (R8). It compares by multiplying the
 * members by the limit, so nothing is divided and nothing is rounded.
 */
function statusFor(members: number, income: number): Status {
  if (income <= members * ELIGIBLE_PER_PERSON) return "eligible";
  if (income <= members * REVIEW_PER_PERSON) return "review";
  return "not_eligible";
}

/** Reads the saved families out of DeskData, or starts with an empty list. */
function readFamilies(saved: DeskData): Family[] {
  if (!saved || typeof saved !== "object") return [];
  const families = (saved as { families?: unknown }).families;
  if (!Array.isArray(families)) return [];
  return families.map((family) => ({ ...(family as Family) }));
}

/** The desk keeps exactly the five items; any other name is not a stock item (R11). */
function isKnownItem(item: string): item is Item {
  return ITEMS.some((known) => known === item);
}

/** A quantity must be a whole number above 0; 1 is allowed (R12). */
function hasValidQuantity(quantity: number): boolean {
  return Number.isInteger(quantity) && quantity > 0;
}

/** All five items at 0, in the ITEMS order (R11). */
function emptyStock(): Record<Item, number> {
  return { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };
}

/** All five areas at 0, in the AREAS order (R23). */
function emptyAreaCounts(): Record<Area, number> {
  const counts = {} as Record<Area, number>;
  for (const area of AREAS) {
    counts[area] = 0;
  }
  return counts;
}

/**
 * Reads the saved stock out of DeskData. Any item that is missing, or whose saved
 * value is not a whole number 0 or more, starts at 0 instead (R11, R15).
 */
function readStock(saved: DeskData): Record<Item, number> {
  const stock = emptyStock();
  if (!saved || typeof saved !== "object") return stock;
  const savedStock = (saved as { stock?: unknown }).stock;
  if (!savedStock || typeof savedStock !== "object") return stock;
  const values = savedStock as Record<string, unknown>;
  for (const item of ITEMS) {
    const value = values[item];
    if (typeof value === "number" && Number.isInteger(value) && value >= 0) {
      stock[item] = value;
    }
  }
  return stock;
}

/** An item is low when its stock is below two Large packages of that item (R14). */
function isLow(item: Item, quantity: number): boolean {
  return quantity < LARGE_PACKAGE[item] * LOW_STOCK_PACKAGES;
}

/** One ration given; the saved list is used to stop a second ration in the same month (R18). */
type Ration = {
  slip: string;
  cnic: string;
  date: string;
  packageName: Package["name"];
  items: Record<Item, number>;
  collectedBy: string;
};

/** Reads the saved rations out of DeskData, or starts with an empty list (R18, R21). */
function readRations(saved: DeskData): Ration[] {
  if (!saved || typeof saved !== "object") return [];
  const savedRations = (saved as { rations?: unknown }).rations;
  if (!Array.isArray(savedRations)) return [];
  return savedRations.map((ration) => {
    const record = ration as Ration;
    return {
      slip: record.slip,
      cnic: record.cnic,
      date: record.date,
      packageName: record.packageName,
      items: { ...record.items },
      collectedBy: typeof record.collectedBy === "string" ? record.collectedBy : "",
    };
  });
}

/** Sums the package amounts of the rations in one month, for all five items (R24). */
function stockUsedFor(rations: Ration[]): Record<Item, number> {
  const used = emptyStock();
  for (const ration of rations) {
    for (const item of ITEMS) {
      used[item] += ration.items[item];
    }
  }
  return used;
}

/** All five items must be enough before any stock is taken (R19). */
function hasEnoughStock(stock: Record<Item, number>, items: Record<Item, number>): boolean {
  return ITEMS.every((item) => stock[item] >= items[item]);
}

/** The calendar month of a date like "2026-12-05" is its year and month, "2026-12" (R18). */
function monthOf(date: string): string {
  return date.slice(0, 7);
}

/** True when this family already got a ration in the same year and month (R18). */
function alreadyReceivedThisMonth(rations: Ration[], cnic: string, date: string): boolean {
  const month = monthOf(date);
  return rations.some((ration) => ration.cnic === cnic && monthOf(ration.date) === month);
}

/** The first slip is "1" and each next one is one more than the highest saved slip (R21). */
function nextSlipNumber(rations: Ration[]): string {
  let highest = 0;
  for (const ration of rations) {
    const number = Number(ration.slip);
    if (Number.isInteger(number) && number > highest) {
      highest = number;
    }
  }
  return String(highest + 1);
}

/** Hides the middle of a CNIC: "42101-1234567-1" becomes "42101-*******-1". */
export function maskCnic(cnic: string): string {
  return `${cnic.slice(0, 5)}-*******-${cnic.slice(-1)}`;
}

/**
 * The package for a family's size: Small for 1 to 4 members, Large for 5 or more (R13).
 * It reads the one SMALL_PACKAGE and LARGE_PACKAGE, so the amounts live in one place.
 */
export function packageFor(members: number): Package {
  if (members <= SMALL_MAX_MEMBERS) {
    return { name: "Small", items: { ...SMALL_PACKAGE } };
  }
  return { name: "Large", items: { ...LARGE_PACKAGE } };
}

/** Builds the exact four-part monthly report CSV as plain text with masked CNICs (R26). */
export function reportCsv(desk: RationDesk, month: string): string {
  const report = desk.getMonthlyReport(month);
  const lines = [
    "Month,Families served",
    `${month},${report.familiesServed}`,
    "",
    "Area,Families served",
  ];
  for (const area of AREAS) {
    lines.push(`${area},${report.byArea[area]}`);
  }

  lines.push("", "Item,Amount used");
  for (const item of ITEMS) {
    lines.push(`${item},${report.stockUsed[item]}`);
  }

  lines.push("", "Name,Area,CNIC");
  for (const cnic of report.notServed) {
    const family = desk.getFamily(cnic);
    if (family) {
      lines.push(`${family.name},${family.area},${maskCnic(cnic)}`);
    }
  }
  return lines.join("\n");
}

/**
 * Makes a desk. With saved data (from getData), it continues from that data.
 * Each desk keeps its own data: two desks never share families, stock or slips.
 */
export function createRationDesk(saved?: DeskData): RationDesk {
  const families: Family[] = readFamilies(saved);
  const stock = readStock(saved);
  const rations: Ration[] = readRations(saved);

  return {
    registerFamily(input) {
      if (!hasName(input.name)) {
        return { ok: false, error: NAME_REQUIRED };
      }
      if (!hasCnicShape(input.cnic)) {
        return { ok: false, error: CNIC_INVALID };
      }
      if (!hasPhoneShape(input.phone)) {
        return { ok: false, error: PHONE_INVALID };
      }
      if (!hasKnownArea(input.area)) {
        return { ok: false, error: AREA_INVALID };
      }
      if (!hasValidMembers(input.members)) {
        return { ok: false, error: MEMBERS_INVALID };
      }
      if (!hasValidIncome(input.income)) {
        return { ok: false, error: INCOME_INVALID };
      }
      if (families.some((family) => family.cnic === input.cnic)) {
        return { ok: false, error: CNIC_ALREADY_REGISTERED };
      }

      const status = statusFor(input.members, input.income);
      families.push({ ...input, status });
      return { ok: true, status };
    },
    getFamily(cnic) {
      return families.find((family) => family.cnic === cnic);
    },
    addStock(item, quantity): Result {
      if (!isKnownItem(item)) {
        return { ok: false, error: ITEM_UNKNOWN };
      }
      if (!hasValidQuantity(quantity)) {
        return { ok: false, error: QUANTITY_INVALID };
      }

      stock[item] = stock[item] + quantity;
      return { ok: true };
    },
    getStock(): Record<Item, number> {
      return { ...stock };
    },
    getLowStockItems(): Item[] {
      return ITEMS.filter((item) => isLow(item, stock[item]));
    },
    distribute(cnic: string, date: string, collectedBy?: string): Result<{ slip: string; package: Record<Item, number>; collectedBy: string }> {
      if (collectedBy !== undefined && !hasCollectorName(collectedBy)) {
        return { ok: false, error: COLLECTOR_NAME_EMPTY };
      }
      const family = families.find((entry) => entry.cnic === cnic);
      if (!family) {
        return { ok: false, error: CNIC_NOT_REGISTERED };
      }
      if (family.status !== "eligible") {
        return { ok: false, error: FAMILY_NOT_ELIGIBLE };
      }
      if (alreadyReceivedThisMonth(rations, cnic, date)) {
        return { ok: false, error: ALREADY_RECEIVED_THIS_MONTH };
      }

      const pkg = packageFor(family.members);
      if (!hasEnoughStock(stock, pkg.items)) {
        return { ok: false, error: NOT_ENOUGH_STOCK };
      }
      for (const item of ITEMS) {
        stock[item] = stock[item] - pkg.items[item];
      }
      const slip = nextSlipNumber(rations);
      const collector = collectedBy === undefined ? family.name : collectedBy;
      rations.push({
        slip,
        cnic,
        date,
        packageName: pkg.name,
        items: { ...pkg.items },
        collectedBy: collector,
      });
      return { ok: true, slip, package: { ...pkg.items }, collectedBy: collector };
    },
    getMonthlyReport(month: string): MonthlyReport {
      const monthRations = rations.filter((ration) => monthOf(ration.date) === month);
      const byArea = emptyAreaCounts();
      for (const ration of monthRations) {
        const family = families.find((entry) => entry.cnic === ration.cnic);
        if (family && hasKnownArea(family.area)) {
          byArea[family.area as Area] += 1;
        }
      }

      const notServed = families
        .filter(
          (family) =>
            family.status === "eligible" &&
            !monthRations.some((ration) => ration.cnic === family.cnic),
        )
        .map((family) => family.cnic);

      return {
        familiesServed: monthRations.length,
        byArea,
        stockUsed: stockUsedFor(monthRations),
        notServed,
      };
    },
    getData(): DeskData {
      return {
        families: families.map((family) => ({ ...family })),
        stock: { ...stock },
        rations: rations.map((ration) => ({ ...ration, items: { ...ration.items } })),
      };
    },
  };
}
