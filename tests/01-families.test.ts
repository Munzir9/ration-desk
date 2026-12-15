import { describe, expect, it } from "vitest";
import { createRationDesk, maskCnic, type Family, type FamilyInput, type RationDesk } from "@/lib/ration-desk";

// Tests for specs/01-families/spec.md, one test per acceptance criterion (R1 to R9 so far).
// Expected values come from the spec, never from the code. All details are made up.

const NAME_MESSAGE = "Name is required";
const CNIC_MESSAGE = "CNIC must look like 42101-1234567-1";
const PHONE_MESSAGE = "Phone must be 11 digits starting with 03";
const AREA_MESSAGE = "Area must be one of: Naya Nazimabad, Orangi, Korangi, Lyari, Malir";
const MEMBERS_MESSAGE = "Members must be a whole number from 1 to 20";
const INCOME_MESSAGE = "Income must be a whole number of rupees, 0 or more";
const DUPLICATE_MESSAGE = "This CNIC is already registered";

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

describe("R3: the phone must be exactly 11 digits starting with 03", () => {
  it("R3-a: an 11-digit phone starting with 03 is accepted", () => {
    const desk = makeDesk();

    const result = desk.registerFamily({ ...baseFamily, phone: "03001234567" });

    expect(result.ok).toBe(true);
    expect(savedFamilies(desk)).toHaveLength(1);
    expect(desk.getFamily(baseFamily.cnic)).toEqual({ ...baseFamily, status: "eligible" });
  });

  it("R3-b: a 10-digit phone is refused", () => {
    const desk = makeDesk();

    const result = desk.registerFamily({ ...baseFamily, phone: "0300123456" });

    expectRefused(result, PHONE_MESSAGE);
    expectNothingSaved(desk);
  });

  it("R3-c: a 12-digit phone is refused", () => {
    const desk = makeDesk();

    const result = desk.registerFamily({ ...baseFamily, phone: "030012345678" });

    expectRefused(result, PHONE_MESSAGE);
    expectNothingSaved(desk);
  });

  it("R3-d: a phone starting with 04 is refused", () => {
    const desk = makeDesk();

    const result = desk.registerFamily({ ...baseFamily, phone: "04001234567" });

    expectRefused(result, PHONE_MESSAGE);
    expectNothingSaved(desk);
  });

  it("R3-e: a phone with a letter is refused", () => {
    const desk = makeDesk();

    const result = desk.registerFamily({ ...baseFamily, phone: "0300123456a" });

    expectRefused(result, PHONE_MESSAGE);
    expectNothingSaved(desk);
  });

  it("R3-f: a phone with a space is refused", () => {
    const desk = makeDesk();

    const result = desk.registerFamily({ ...baseFamily, phone: "0300 1234567" });

    expectRefused(result, PHONE_MESSAGE);
    expectNothingSaved(desk);
  });
});

describe("R4: the area must be one of the five areas, spelled exactly", () => {
  // Each area gets its own CNIC, because one CNIC cannot be registered twice (R7).
  const areaCases = [
    { area: "Naya Nazimabad", cnic: "42101-1234567-1" },
    { area: "Orangi", cnic: "42101-1234567-2" },
    { area: "Korangi", cnic: "42101-1234567-3" },
    { area: "Lyari", cnic: "42101-1234567-4" },
    { area: "Malir", cnic: "42101-1234567-5" },
  ];

  it("R4-a: each of the five areas is accepted", () => {
    const desk = makeDesk();

    areaCases.forEach(({ area, cnic }, index) => {
      const result = desk.registerFamily({ ...baseFamily, area, cnic });

      expect(result.ok).toBe(true);
      expect(savedFamilies(desk)).toHaveLength(index + 1);
      expect(desk.getFamily(cnic)).toEqual({ ...baseFamily, area, cnic, status: "eligible" });
    });
  });

  it("R4-b: the area \"Gulshan\" is refused", () => {
    const desk = makeDesk();

    const result = desk.registerFamily({ ...baseFamily, area: "Gulshan" });

    expectRefused(result, AREA_MESSAGE);
    expectNothingSaved(desk);
  });

  it("R4-c: the area \"orangi\" in lower case is refused", () => {
    const desk = makeDesk();

    const result = desk.registerFamily({ ...baseFamily, area: "orangi" });

    expectRefused(result, AREA_MESSAGE);
    expectNothingSaved(desk);
  });

  it("R4-d: an area with a trailing space is refused", () => {
    const desk = makeDesk();

    const result = desk.registerFamily({ ...baseFamily, area: "Orangi " });

    expectRefused(result, AREA_MESSAGE);
    expectNothingSaved(desk);
  });
});

describe("R5: the members must be a whole number from 1 to 20", () => {
  it("R5-a: 1 member with Rs 8,000 per person is eligible", () => {
    const desk = makeDesk();

    const result = desk.registerFamily({ ...baseFamily, members: 1, income: 8000 });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.status).toBe("eligible");
    expect(savedFamilies(desk)).toHaveLength(1);
    expect(desk.getFamily(baseFamily.cnic)).toEqual({
      ...baseFamily,
      members: 1,
      income: 8000,
      status: "eligible",
    });
  });

  it("R5-b: 0 members is refused", () => {
    const desk = makeDesk();

    const result = desk.registerFamily({ ...baseFamily, members: 0 });

    expectRefused(result, MEMBERS_MESSAGE);
    expectNothingSaved(desk);
  });

  it("R5-c: 20 members with Rs 8,000 per person is eligible", () => {
    const desk = makeDesk();

    const result = desk.registerFamily({ ...baseFamily, members: 20, income: 160000 });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.status).toBe("eligible");
    expect(savedFamilies(desk)).toHaveLength(1);
    expect(desk.getFamily(baseFamily.cnic)).toEqual({
      ...baseFamily,
      members: 20,
      income: 160000,
      status: "eligible",
    });
  });

  it("R5-d: 21 members is refused", () => {
    const desk = makeDesk();

    const result = desk.registerFamily({ ...baseFamily, members: 21 });

    expectRefused(result, MEMBERS_MESSAGE);
    expectNothingSaved(desk);
  });

  it("R5-e: 2.5 members is refused", () => {
    const desk = makeDesk();

    const result = desk.registerFamily({ ...baseFamily, members: 2.5 });

    expectRefused(result, MEMBERS_MESSAGE);
    expectNothingSaved(desk);
  });

  it("R5-f: -1 members is refused", () => {
    const desk = makeDesk();

    const result = desk.registerFamily({ ...baseFamily, members: -1 });

    expectRefused(result, MEMBERS_MESSAGE);
    expectNothingSaved(desk);
  });
});

describe("R6: the income must be a whole number of rupees, 0 or more", () => {
  it("R6-a: income 0 is accepted as eligible", () => {
    const desk = makeDesk();

    const result = desk.registerFamily({ ...baseFamily, members: 4, income: 0 });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.status).toBe("eligible");
    expect(savedFamilies(desk)).toHaveLength(1);
    expect(desk.getFamily(baseFamily.cnic)).toEqual({
      ...baseFamily,
      members: 4,
      income: 0,
      status: "eligible",
    });
  });

  it("R6-b: income -1 is refused", () => {
    const desk = makeDesk();

    const result = desk.registerFamily({ ...baseFamily, members: 4, income: -1 });

    expectRefused(result, INCOME_MESSAGE);
    expectNothingSaved(desk);
  });

  it("R6-c: income 15000.5 is refused", () => {
    const desk = makeDesk();

    const result = desk.registerFamily({ ...baseFamily, members: 4, income: 15000.5 });

    expectRefused(result, INCOME_MESSAGE);
    expectNothingSaved(desk);
  });

  it("R6-d: income 25000 for 4 members is eligible", () => {
    const desk = makeDesk();

    const result = desk.registerFamily({ ...baseFamily, members: 4, income: 25000 });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.status).toBe("eligible");
    expect(savedFamilies(desk)).toHaveLength(1);
    expect(desk.getFamily(baseFamily.cnic)).toEqual({
      ...baseFamily,
      members: 4,
      income: 25000,
      status: "eligible",
    });
  });

  it("R6-e: income 1000000 for 4 members is not eligible", () => {
    const desk = makeDesk();

    const result = desk.registerFamily({ ...baseFamily, members: 4, income: 1000000 });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    // The spec writes "not eligible"; the fixed Status type in lib/ration-desk.ts
    // spells that value "not_eligible", so that is the value tested here.
    expect(result.status).toBe("not_eligible");
    expect(savedFamilies(desk)).toHaveLength(1);
    expect(desk.getFamily(baseFamily.cnic)).toEqual({
      ...baseFamily,
      members: 4,
      income: 1000000,
      status: "not_eligible",
    });
  });
});

describe("R7: the same CNIC cannot be registered twice", () => {
  it("R7-a: the same CNIC is refused and one family stays unchanged", () => {
    const desk = makeDesk();

    const first = desk.registerFamily({ ...baseFamily });
    expect(first.ok).toBe(true);

    const savedBefore = savedFamilies(desk);
    expect(savedBefore).toHaveLength(1);

    // A different name must not help: only the CNIC decides.
    const result = desk.registerFamily({ ...baseFamily, name: "Ayesha Khan" });

    expectRefused(result, DUPLICATE_MESSAGE);
    expect(savedFamilies(desk)).toHaveLength(1);
    expect(savedFamilies(desk)).toEqual(savedBefore);
    expect(desk.getFamily(baseFamily.cnic)).toEqual({ ...baseFamily, status: "eligible" });
  });

  it("R7-b: a registered review family's CNIC is refused again", () => {
    const desk = makeDesk();
    // 40,000 for 4 members is Rs 10,000 per person, so the family needs review (R8).
    const reviewFamily: FamilyInput = {
      ...baseFamily,
      name: "Sana Ali",
      cnic: "42101-1234567-2",
      members: 4,
      income: 40000,
    };

    const first = desk.registerFamily({ ...reviewFamily });
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    expect(first.status).toBe("review");

    const savedBefore = savedFamilies(desk);
    expect(savedBefore).toHaveLength(1);

    const result = desk.registerFamily({ ...reviewFamily, name: "Bilal Ahmed" });

    expectRefused(result, DUPLICATE_MESSAGE);
    expect(savedFamilies(desk)).toHaveLength(1);
    expect(savedFamilies(desk)).toEqual(savedBefore);
    expect(desk.getFamily("42101-1234567-2")).toEqual({ ...reviewFamily, status: "review" });
  });

  it("R7-c: a second, different CNIC is accepted and both are saved", () => {
    const desk = makeDesk();

    const first = desk.registerFamily({ ...baseFamily });
    expect(first.ok).toBe(true);

    const second = desk.registerFamily({ ...baseFamily, cnic: "42101-1234567-2" });
    expect(second.ok).toBe(true);

    expect(savedFamilies(desk)).toHaveLength(2);
    expect(desk.getFamily("42101-1234567-1")).toEqual({ ...baseFamily, status: "eligible" });
    expect(desk.getFamily("42101-1234567-2")).toEqual({
      ...baseFamily,
      cnic: "42101-1234567-2",
      status: "eligible",
    });
  });
});

describe("R8: eligibility from income per person, compared exactly", () => {
  /** Registers the base family with 4 members and this monthly income. */
  function registerForFour(desk: RationDesk, income: number) {
    return desk.registerFamily({ ...baseFamily, members: 4, income });
  }

  it("R8-a: exactly Rs 8,000 per person is eligible", () => {
    const desk = makeDesk();

    const result = registerForFour(desk, 32000);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.status).toBe("eligible");
    expect(savedFamilies(desk)).toHaveLength(1);
    expect(desk.getFamily(baseFamily.cnic)).toEqual({
      ...baseFamily,
      members: 4,
      income: 32000,
      status: "eligible",
    });
  });

  it("R8-b: Rs 7,999 per person is eligible", () => {
    const desk = makeDesk();

    const result = registerForFour(desk, 31996);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.status).toBe("eligible");
    expect(savedFamilies(desk)).toHaveLength(1);
    expect(desk.getFamily(baseFamily.cnic)).toEqual({
      ...baseFamily,
      members: 4,
      income: 31996,
      status: "eligible",
    });
  });

  it("R8-c: Rs 8,001 per person is review", () => {
    const desk = makeDesk();

    const result = registerForFour(desk, 32004);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.status).toBe("review");
    expect(savedFamilies(desk)).toHaveLength(1);
    expect(desk.getFamily(baseFamily.cnic)).toEqual({
      ...baseFamily,
      members: 4,
      income: 32004,
      status: "review",
    });
  });

  it("R8-d: Rs 11,999 per person is review", () => {
    const desk = makeDesk();

    const result = registerForFour(desk, 47996);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.status).toBe("review");
    expect(savedFamilies(desk)).toHaveLength(1);
    expect(desk.getFamily(baseFamily.cnic)).toEqual({
      ...baseFamily,
      members: 4,
      income: 47996,
      status: "review",
    });
  });

  it("R8-e: exactly Rs 12,000 per person is review", () => {
    const desk = makeDesk();

    const result = registerForFour(desk, 48000);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.status).toBe("review");
    expect(savedFamilies(desk)).toHaveLength(1);
    expect(desk.getFamily(baseFamily.cnic)).toEqual({
      ...baseFamily,
      members: 4,
      income: 48000,
      status: "review",
    });
  });

  it("R8-f: Rs 12,001 per person is not eligible", () => {
    const desk = makeDesk();

    const result = registerForFour(desk, 48004);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    // The spec writes "not eligible"; the fixed Status type spells it "not_eligible".
    expect(result.status).toBe("not_eligible");
    expect(savedFamilies(desk)).toHaveLength(1);
    expect(desk.getFamily(baseFamily.cnic)).toEqual({
      ...baseFamily,
      members: 4,
      income: 48004,
      status: "not_eligible",
    });
  });

  /** Registers the base family with 3 members and this monthly income. */
  function registerForThree(desk: RationDesk, income: number) {
    return desk.registerFamily({ ...baseFamily, members: 3, income });
  }

  it("R8-g: exactly Rs 8,000 per person for 3 members is eligible", () => {
    const desk = makeDesk();

    const result = registerForThree(desk, 24000);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.status).toBe("eligible");
    expect(savedFamilies(desk)).toHaveLength(1);
    expect(desk.getFamily(baseFamily.cnic)).toEqual({
      ...baseFamily,
      members: 3,
      income: 24000,
      status: "eligible",
    });
  });

  it("R8-h: Rs 8,000.33 per person for 3 members is review (no rounding)", () => {
    const desk = makeDesk();

    // 24,001 / 3 is 8,000.33..., which is more than 8,000. Rounding would hide this.
    const result = registerForThree(desk, 24001);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.status).toBe("review");
    expect(savedFamilies(desk)).toHaveLength(1);
    expect(desk.getFamily(baseFamily.cnic)).toEqual({
      ...baseFamily,
      members: 3,
      income: 24001,
      status: "review",
    });
  });

  it("R8-i: exactly Rs 12,000 per person for 3 members is review", () => {
    const desk = makeDesk();

    const result = registerForThree(desk, 36000);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.status).toBe("review");
    expect(savedFamilies(desk)).toHaveLength(1);
    expect(desk.getFamily(baseFamily.cnic)).toEqual({
      ...baseFamily,
      members: 3,
      income: 36000,
      status: "review",
    });
  });

  it("R8-j: Rs 12,000.33 per person for 3 members is not eligible (no rounding)", () => {
    const desk = makeDesk();

    // 36,001 / 3 is 12,000.33..., which is more than 12,000. Rounding would hide this.
    const result = registerForThree(desk, 36001);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    // The spec writes "not eligible"; the fixed Status type spells it "not_eligible".
    expect(result.status).toBe("not_eligible");
    expect(savedFamilies(desk)).toHaveLength(1);
    expect(desk.getFamily(baseFamily.cnic)).toEqual({
      ...baseFamily,
      members: 3,
      income: 36001,
      status: "not_eligible",
    });
  });
});

describe("R9: a full CNIC is never shown, only the masked one", () => {
  it("R9-a: 42101-1234567-1 is shown as 42101-*******-1 and the full CNIC is not in it", () => {
    const masked = maskCnic("42101-1234567-1");

    expect(masked).toBe("42101-*******-1");
    expect(masked).not.toContain("42101-1234567-1");
  });

  it("R9-b: 03001-7654321-9 is shown as 03001-*******-9", () => {
    const masked = maskCnic("03001-7654321-9");

    expect(masked).toBe("03001-*******-9");
    expect(masked).not.toContain("03001-7654321-9");
  });

  it("R9-c: the duplicate message shows no full CNIC", () => {
    const desk = makeDesk();

    const first = desk.registerFamily({ ...baseFamily });
    expect(first.ok).toBe(true);

    const result = desk.registerFamily({ ...baseFamily, name: "Ayesha Khan" });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).not.toContain("42101-1234567-1");
    expect(savedFamilies(desk)).toHaveLength(1);
    expect(desk.getFamily(baseFamily.cnic)).toEqual({ ...baseFamily, status: "eligible" });
  });
});

describe("R10: one clear message for the first wrong field, and nothing saved", () => {
  it("R10-a: a wrong phone is refused and no partial family is saved", () => {
    const desk = makeDesk();

    const result = desk.registerFamily({ ...baseFamily, phone: "12345" });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toBe(PHONE_MESSAGE);
    // No family and no partial family: the list is still empty.
    expect(savedFamilies(desk)).toHaveLength(0);
    expect(desk.getFamily(baseFamily.cnic)).toBeUndefined();
  });

  it("R10-b: with phone and area both wrong, only the phone message is shown", () => {
    const desk = makeDesk();

    const result = desk.registerFamily({ ...baseFamily, phone: "12345", area: "Gulshan" });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    // Phone comes before area in the R10 order, so the phone message is the only one.
    expect(result.error).toBe(PHONE_MESSAGE);
    expect(result.error).not.toContain("Area");
    expect(savedFamilies(desk)).toHaveLength(0);
    expect(desk.getFamily(baseFamily.cnic)).toBeUndefined();
  });

  it("R10-c: a refused registration leaves the saved family and the count unchanged", () => {
    const desk = makeDesk();

    const first = desk.registerFamily({ ...baseFamily });
    expect(first.ok).toBe(true);

    const savedBefore = savedFamilies(desk);
    expect(savedBefore).toHaveLength(1);

    const result = desk.registerFamily({ ...baseFamily, name: "Ayesha Khan", cnic: "42101-12345-1" });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toBe(CNIC_MESSAGE);
    expect(savedFamilies(desk)).toHaveLength(1);
    expect(savedFamilies(desk)).toEqual(savedBefore);
    expect(desk.getFamily(baseFamily.cnic)).toEqual({ ...baseFamily, status: "eligible" });
    expect(desk.getFamily("42101-12345-1")).toBeUndefined();
  });
});
