import { describe, expect, it } from "vitest";
import { createRationDesk, type Family, type FamilyInput, type RationDesk } from "@/lib/ration-desk";

// Tests for specs/01-families/spec.md. Task 1: the name (R1) and the CNIC (R2).
// Expected values come from the spec, never from the code. All details are made up.

const NAME_MESSAGE = "Name is required";
const CNIC_MESSAGE = "CNIC must look like 42101-1234567-1";

/** The base family from spec section 4: Rs 4,000 per person, so eligible. */
const baseFamily: FamilyInput = {
  name: "Fatima Bibi",
  cnic: "42101-1234567-1",
  phone: "03001234567",
  area: "Orangi",
  members: 4,
  income: 16000,
};

function makeDesk(): RationDesk {
  return createRationDesk();
}

/** Reads the saved families back out of the desk data. */
function savedFamilies(desk: RationDesk): Family[] {
  const data = desk.getData() as { families?: Family[] } | undefined;
  return data?.families ?? [];
}

/** The registration must be refused with exactly this message. */
function expectRefused(result: ReturnType<RationDesk["registerFamily"]>, message: string): void {
  expect(result.ok).toBe(false);
  if (result.ok) return;
  expect(result.error).toBe(message);
}

/** Nothing was saved: no family under the base CNIC and an empty list. */
function expectNothingSaved(desk: RationDesk): void {
  expect(savedFamilies(desk)).toHaveLength(0);
  expect(desk.getFamily(baseFamily.cnic)).toBeUndefined();
}

describe("R1: the name of the head of the family", () => {
  it("R1-a: the base family is saved with status eligible", () => {
    const desk = makeDesk();

    const result = desk.registerFamily({ ...baseFamily });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.status).toBe("eligible");

    const saved = savedFamilies(desk);
    expect(saved).toHaveLength(1);
    expect(saved[0]).toEqual({ ...baseFamily, status: "eligible" });
    expect(desk.getFamily(baseFamily.cnic)).toEqual({ ...baseFamily, status: "eligible" });
  });

  it("R1-b: an empty name is refused and nothing is saved", () => {
    const desk = makeDesk();

    const result = desk.registerFamily({ ...baseFamily, name: "" });

    expectRefused(result, NAME_MESSAGE);
    expectNothingSaved(desk);
  });

  it("R1-c: a name of spaces only is refused and nothing is saved", () => {
    const desk = makeDesk();

    const result = desk.registerFamily({ ...baseFamily, name: "   " });

    expectRefused(result, NAME_MESSAGE);
    expectNothingSaved(desk);
  });
});

describe("R2: the CNIC must be 5 digits, a dash, 7 digits, a dash, 1 digit", () => {
  it("R2-a: a well-formed CNIC is accepted", () => {
    const desk = makeDesk();

    const result = desk.registerFamily({ ...baseFamily, cnic: "42101-1234567-1" });

    expect(result.ok).toBe(true);
    expect(savedFamilies(desk)).toHaveLength(1);
    expect(desk.getFamily("42101-1234567-1")).toEqual({ ...baseFamily, status: "eligible" });
  });

  it("R2-b: a CNIC with 4 digits in the first part is refused", () => {
    const desk = makeDesk();

    const result = desk.registerFamily({ ...baseFamily, cnic: "4210-1234567-1" });

    expectRefused(result, CNIC_MESSAGE);
    expectNothingSaved(desk);
  });

  it("R2-c: a CNIC with 6 digits in the first part is refused", () => {
    const desk = makeDesk();

    const result = desk.registerFamily({ ...baseFamily, cnic: "421011-1234567-1" });

    expectRefused(result, CNIC_MESSAGE);
    expectNothingSaved(desk);
  });

  it("R2-d: a CNIC with 6 digits in the middle part is refused", () => {
    const desk = makeDesk();

    const result = desk.registerFamily({ ...baseFamily, cnic: "42101-123456-1" });

    expectRefused(result, CNIC_MESSAGE);
    expectNothingSaved(desk);
  });

  it("R2-e: a CNIC with 8 digits in the middle part is refused", () => {
    const desk = makeDesk();

    const result = desk.registerFamily({ ...baseFamily, cnic: "42101-12345678-1" });

    expectRefused(result, CNIC_MESSAGE);
    expectNothingSaved(desk);
  });

  it("R2-f: a CNIC with no last digit is refused", () => {
    const desk = makeDesk();

    const result = desk.registerFamily({ ...baseFamily, cnic: "42101-1234567-" });

    expectRefused(result, CNIC_MESSAGE);
    expectNothingSaved(desk);
  });

  it("R2-g: a CNIC with 2 digits in the last part is refused", () => {
    const desk = makeDesk();

    const result = desk.registerFamily({ ...baseFamily, cnic: "42101-1234567-12" });

    expectRefused(result, CNIC_MESSAGE);
    expectNothingSaved(desk);
  });

  it("R2-h: a CNIC without dashes is refused", () => {
    const desk = makeDesk();

    const result = desk.registerFamily({ ...baseFamily, cnic: "4210112345671" });

    expectRefused(result, CNIC_MESSAGE);
    expectNothingSaved(desk);
  });

  it("R2-i: a CNIC with a space at the start is refused", () => {
    const desk = makeDesk();

    const result = desk.registerFamily({ ...baseFamily, cnic: " 42101-1234567-1" });

    expectRefused(result, CNIC_MESSAGE);
    expectNothingSaved(desk);
  });

  it("R2-j: a CNIC with spaces instead of dashes is refused", () => {
    const desk = makeDesk();

    const result = desk.registerFamily({ ...baseFamily, cnic: "42101 1234567 1" });

    expectRefused(result, CNIC_MESSAGE);
    expectNothingSaved(desk);
  });

  it("R2-k: a CNIC with a letter is refused", () => {
    const desk = makeDesk();

    const result = desk.registerFamily({ ...baseFamily, cnic: "4210a-1234567-1" });

    expectRefused(result, CNIC_MESSAGE);
    expectNothingSaved(desk);
  });

  it("R2-l: a CNIC with a space at the end is refused", () => {
    const desk = makeDesk();

    const result = desk.registerFamily({ ...baseFamily, cnic: "42101-1234567-1 " });

    expectRefused(result, CNIC_MESSAGE);
    expectNothingSaved(desk);
  });
});
