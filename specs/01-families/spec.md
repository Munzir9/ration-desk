# Spec: Register families

- Feature: 01 Families
- Status: Checked
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Volunteers at the welfare desk register families on paper and WhatsApp, so some
families are written twice and details are often wrong. This feature lets a
volunteer register a family once, checks every detail, and shows at once
whether the family is eligible, needs a review, or is not eligible. It is the
base for stock, distribution day and the monthly report.

## 2. User stories
- As a volunteer, I want to register a family with its details, so that the desk has a correct record of who needs ration.
- As a volunteer, I want to see at once if a family is eligible, needs review or is not eligible, so that I know what to do next.
- As a volunteer, I want wrong or duplicate entries refused with a clear message, so that bad data is never saved.
- As a volunteer, I want the CNIC hidden on screen, so that a family's full ID is never shown to other people at the desk.

## 3. Rules
All six fields are required: name, CNIC, phone, area, members, income.

- R1: Every family needs the name of the head of the family. The name cannot be empty or only spaces.
- R2: CNIC must be exactly 5 digits, a dash, 7 digits, a dash, 1 digit, like 42101-1234567-1. Only the digits 0 to 9 are allowed. Any other character, including a space before or after, makes it invalid.
- R3: Phone must be exactly 11 digits and start with 03, like 03001234567. Only the digits 0 to 9 are allowed. No spaces, dashes or letters.
- R4: Area must be exactly one of: Naya Nazimabad, Orangi, Korangi, Lyari, Malir. Spelling and capital letters must match exactly.
- R5: Number of family members must be a whole number from 1 to 20 (1 and 20 are allowed).
- R6: Monthly income of the whole family must be a whole number of rupees. 0 is allowed. Negative numbers and decimals are not allowed. There is no upper limit.
- R7: The same CNIC cannot be registered twice. If the CNIC is already registered, whatever its status, the new registration is refused and the existing family is unchanged.
- R8: Eligibility is decided by income per person = monthly income divided by number of members. The comparison is exact, with no rounding:
  - income per person of Rs 8,000 or less (up to and including 8,000): eligible
  - income per person of more than Rs 8,000 and up to Rs 12,000 (including 12,000): review (a supervisor must check; no ration yet)
  - income per person of more than Rs 12,000: not eligible
- R9: A full CNIC is never shown on the screen. It is shown as 42101-*******-1: the first 5 digits, a dash, 7 asterisks, a dash, the last digit. This applies everywhere, including lists and error messages.
- R10: If any rule is broken, nothing is saved and the volunteer sees a clear message that says what is wrong. If more than one field is wrong, one message is shown for the first wrong field, in this order: name, CNIC, phone, area, members, income.

## 4. Acceptance criteria
A valid base family used below: name "Fatima Bibi", CNIC 42101-1234567-1,
phone 03001234567, area Orangi, members 4, income 16000 (Rs 4,000 per person).

- R1-a: Given name "Fatima Bibi" and the other fields of the base family, when the family is registered, then it is accepted and saved with status eligible.
- R1-b: Given the name is empty and the other fields are valid, when the family is registered, then it is refused with "Name is required" and no family is saved.
- R1-c: Given the name is "   " (spaces only) and the other fields are valid, when the family is registered, then it is refused with "Name is required" and no family is saved.

- R2-a: Given CNIC "42101-1234567-1" and the other fields valid, when the family is registered, then it is accepted.
- R2-b: Given CNIC "4210-1234567-1" (first part has 4 digits), when the family is registered, then it is refused with "CNIC must look like 42101-1234567-1" and nothing is saved.
- R2-c: Given CNIC "421011-1234567-1" (first part has 6 digits), when registered, then it is refused with the CNIC message and nothing is saved.
- R2-d: Given CNIC "42101-123456-1" (middle part has 6 digits), when registered, then it is refused with the CNIC message and nothing is saved.
- R2-e: Given CNIC "42101-12345678-1" (middle part has 8 digits), when registered, then it is refused with the CNIC message and nothing is saved.
- R2-f: Given CNIC "42101-1234567-" (last part has 0 digits), when registered, then it is refused with the CNIC message and nothing is saved.
- R2-g: Given CNIC "42101-1234567-12" (last part has 2 digits), when registered, then it is refused with the CNIC message and nothing is saved.
- R2-h: Given CNIC "4210112345671" (no dashes), when registered, then it is refused with the CNIC message and nothing is saved.
- R2-i: Given CNIC " 42101-1234567-1" (space at the start), when registered, then it is refused with the CNIC message and nothing is saved.
- R2-j: Given CNIC "42101 1234567 1" (spaces instead of dashes), when registered, then it is refused with the CNIC message and nothing is saved.
- R2-k: Given CNIC "4210a-1234567-1" (a letter), when registered, then it is refused with the CNIC message and nothing is saved.
- R2-l: Given CNIC "42101-1234567-1 " (space at the end), when registered, then it is refused with the CNIC message and nothing is saved.

- R3-a: Given phone "03001234567" and the other fields valid, when the family is registered, then it is accepted.
- R3-b: Given phone "0300123456" (10 digits), when registered, then it is refused with "Phone must be 11 digits starting with 03" and nothing is saved.
- R3-c: Given phone "030012345678" (12 digits), when registered, then it is refused with the phone message and nothing is saved.
- R3-d: Given phone "04001234567" (starts with 04), when registered, then it is refused with the phone message and nothing is saved.
- R3-e: Given phone "0300123456a" (a letter), when registered, then it is refused with the phone message and nothing is saved.
- R3-f: Given phone "0300 1234567" (a space), when registered, then it is refused with the phone message and nothing is saved.

- R4-a: Given area "Naya Nazimabad", when registered, then it is accepted; the same is true for "Orangi", "Korangi", "Lyari" and "Malir".
- R4-b: Given area "Gulshan", when registered, then it is refused with "Area must be one of: Naya Nazimabad, Orangi, Korangi, Lyari, Malir" and nothing is saved.
- R4-c: Given area "orangi" (lower case), when registered, then it is refused with the area message and nothing is saved.
- R4-d: Given area "Orangi " (trailing space), when registered, then it is refused with the area message and nothing is saved.

- R5-a: Given members 1 and income 8000 (Rs 8,000 per person), when registered, then it is accepted with status eligible.
- R5-b: Given members 0, when registered, then it is refused with "Members must be a whole number from 1 to 20" and nothing is saved.
- R5-c: Given members 20 and income 160000 (Rs 8,000 per person), when registered, then it is accepted with status eligible.
- R5-d: Given members 21, when registered, then it is refused with the members message and nothing is saved.
- R5-e: Given members 2.5, when registered, then it is refused with the members message and nothing is saved.
- R5-f: Given members -1, when registered, then it is refused with the members message and nothing is saved.

- R6-a: Given income 0 and members 4, when registered, then it is accepted with status eligible.
- R6-b: Given income -1 and members 4, when registered, then it is refused with "Income must be a whole number of rupees, 0 or more" and nothing is saved.
- R6-c: Given income 15000.5 and members 4, when registered, then it is refused with the income message and nothing is saved.
- R6-d: Given income 25000 and members 4 (Rs 6,250 per person), when registered, then it is accepted with status eligible.
- R6-e: Given income 1000000 and members 4 (Rs 250,000 per person), when registered, then it is accepted with status not eligible.

- R7-a: Given CNIC 42101-1234567-1 is already registered, when a family with CNIC 42101-1234567-1 is registered again (even with a different name), then it is refused with "This CNIC is already registered" and still only one family is saved, unchanged.
- R7-b: Given a family with CNIC 42101-1234567-2 is registered with status review, when CNIC 42101-1234567-2 is registered again, then it is refused and only one family is saved.
- R7-c: Given CNIC 42101-1234567-1 is registered, when a family with CNIC 42101-1234567-2 is registered, then it is accepted and two families are saved.

- R8-a: Given members 4 and income 32000 (exactly Rs 8,000 per person), when registered, then status is eligible.
- R8-b: Given members 4 and income 31996 (Rs 7,999 per person, just below 8,000), when registered, then status is eligible.
- R8-c: Given members 4 and income 32004 (Rs 8,001 per person, just above 8,000), when registered, then status is review.
- R8-d: Given members 4 and income 47996 (Rs 11,999 per person, just below 12,000), when registered, then status is review.
- R8-e: Given members 4 and income 48000 (exactly Rs 12,000 per person), when registered, then status is review.
- R8-f: Given members 4 and income 48004 (Rs 12,001 per person, just above 12,000), when registered, then status is not eligible.
- R8-g: Given members 3 and income 24000 (exactly Rs 8,000 per person), when registered, then status is eligible.
- R8-h: Given members 3 and income 24001 (Rs 8,000.33... per person, which would round down to 8,000), when registered, then status is review.
- R8-i: Given members 3 and income 36000 (exactly Rs 12,000 per person), when registered, then status is review.
- R8-j: Given members 3 and income 36001 (Rs 12,000.33... per person, which would round down to 12,000), when registered, then status is not eligible.

- R9-a: Given the family with CNIC 42101-1234567-1, when it is shown on the screen, then the CNIC is shown as "42101-*******-1" and the full CNIC does not appear anywhere on the screen.
- R9-b: Given CNIC 03001-7654321-9, when it is shown, then it is shown as "03001-*******-9".
- R9-c: Given CNIC 42101-1234567-1 is already registered, when the duplicate is refused and the message is shown, then the message does not contain the full CNIC.

- R10-a: Given a valid name and CNIC but phone "12345", when the family is registered, then it is refused with the phone message and no family (and no partial family) is saved.
- R10-b: Given phone "12345" and area "Gulshan" (two things wrong), when the family is registered, then it is refused with only the phone message (phone comes before area in the order name, CNIC, phone, area, members, income) and nothing is saved.
- R10-c: Given one family is already saved, when a registration with a wrong CNIC is refused, then the saved family is unchanged and the number of saved families is still 1.

## 5. Edge cases
- A name that is empty or only spaces is refused.
- A space before or after a CNIC or phone makes it invalid; spaces are never cleaned automatically.
- Only the digits 0 to 9 are accepted in a CNIC or phone; letters and other digit scripts are refused.
- Area names with different capital letters or an extra space are refused.
- Boundaries: members 1 and 20 are accepted; 0 and 21 are refused. Income 0 is accepted; -1 is refused.
- Income per person is never rounded: 24,001 divided by 3 is about 8,000.33, which is more than 8,000, so the family is "review".
- Very large income has no cap; it is accepted and the family is not eligible.
- Two different families may have the same name or the same phone number; only the CNIC must be unique.
- A CNIC with the right shape but unusual digits, such as 00000-0000000-0, is accepted because the rules only check the shape.
- Registering again a CNIC that belongs to a review or not-eligible family is still refused.
- If more than one field is wrong, the registration is refused, nothing is saved, and one clear message is shown for the first wrong field, in this order: name, CNIC, phone, area, members, income.

## 6. Not included
- Deleting or editing a family
- SMS or WhatsApp messages
- Printing
- A supervisor approving or refusing a review family
- Login or user accounts

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Is a monthly income of 0 allowed? | Yes. The family is accepted and is eligible. |
| Is a negative monthly income allowed? | No. It is refused as invalid. |
| Is income per person rounded before comparing? | No. It is compared exactly. For example 24,001 / 3 = 8,000.33... is more than 8,000, so the status is review. |
| What rule does the name follow besides being required? | From the brief (R1). |
| Are spaces in a CNIC or phone removed automatically? | From the brief (R2) and (R3). |
| Must the area match exactly? | From the brief (R4). |
| Is a CNIC like 00000-0000000-0 accepted? | Yes. The rules only check the shape of the CNIC. |
| If two fields are wrong, do we show one message or all messages? | Show one clear message for the first wrong field, in this order: name, CNIC, phone, area, members, income. |

## 8. Change log
- v1 (2026-12-15): first version
- v2: removed extra rules, answered open questions
