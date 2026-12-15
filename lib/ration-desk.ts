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
  distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }>; // date like "2026-12-14"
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

/** The smallest and largest number of family members (R5). */
const MIN_MEMBERS = 1;
const MAX_MEMBERS = 20;

/** The income per person limits in rupees (R8). */
const ELIGIBLE_PER_PERSON = 8000;
const REVIEW_PER_PERSON = 12000;

/** The name of the head of the family cannot be empty or only spaces (R1). */
function hasName(name: string): boolean {
  return name.trim().length > 0;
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

/** Hides the middle of a CNIC: "42101-1234567-1" becomes "42101-*******-1". */
export function maskCnic(cnic: string): string {
  return `${cnic.slice(0, 5)}-*******-${cnic.slice(-1)}`;
}

/**
 * Makes a desk. With saved data (from getData), it continues from that data.
 * Each desk keeps its own data: two desks never share families, stock or slips.
 */
export function createRationDesk(saved?: DeskData): RationDesk {
  const families: Family[] = readFamilies(saved);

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
    addStock(_item: string, _quantity: number): Result {
      throw new Error("Not built yet");
    },
    getStock(): Record<Item, number> {
      throw new Error("Not built yet");
    },
    getLowStockItems(): Item[] {
      throw new Error("Not built yet");
    },
    distribute(_cnic: string, _date: string): Result<{ slip: string; package: Record<Item, number> }> {
      throw new Error("Not built yet");
    },
    getMonthlyReport(_month: string): MonthlyReport {
      throw new Error("Not built yet");
    },
    getData(): DeskData {
      return { families: families.map((family) => ({ ...family })) };
    },
  };
}
